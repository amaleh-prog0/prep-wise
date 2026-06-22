import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface DayBlock {
  day: string;
  date: string;
  topic: string;
  time: string;
  goal: string;
}

function parseStructured(raw: string): { days: DayBlock[]; tips: string[] } {
  const days: DayBlock[] = [];
  const tips: string[] = [];

  // Normalize — force newline before every "Day N"
  const normalized = raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/(?<!\n)(Day\s+\d+)/gi, "\n$1")
    .replace(/(?<!\n)(\d+\.\s)/g, "\n$1");

  const lines = normalized.split("\n").map((l) => l.trim()).filter(Boolean);

  for (const line of lines) {
    // Match: Day 1: 2026-06-20 - Topic: ... - Time Allocation: ... - Daily Goal: ...
    const dayMatch = line.match(/^Day\s+(\d+)[:\s]\s*([\d-]+)?\s*[-–]?\s*(.*)/i);

    if (dayMatch) {
      const dayNum = dayMatch[1];
      const date = dayMatch[2] || "";
      const rest = dayMatch[3] || "";

      const getField = (key: string) => {
        const regex = new RegExp(`${key}:\\s*([^-]+?)(?=\\s+-\\s+\\w|$)`, "i");
        const match = rest.match(regex);
        return match ? match[1].trim() : "";
      };

      days.push({
        day: `Day ${dayNum}`,
        date,
        topic: getField("topic"),
        time: getField("time allocation") || getField("time"),
        goal: getField("daily goal") || getField("goal"),
      });

    } else if (/^\d+\.\s/.test(line) && days.length > 0) {
      tips.push(line.replace(/^\d+\.\s*/, "").trim());
    }
  }

  return { days, tips };
}

export async function POST(req: NextRequest) {
  try {
    const { subject, topics, examDate } = await req.json();

    if (!subject || !topics || !examDate) {
      return NextResponse.json(
        { error: "Subject, topics, and exam date are required." },
        { status: 400 }
      );
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing." },
        { status: 500 }
      );
    }

    const today = new Date().toISOString().split("T")[0];
    const daysLeft = Math.ceil(
      (new Date(examDate).getTime() - new Date(today).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    const prompt = `You are an expert academic tutor. Create a day-by-day study plan for a ${subject} exam on ${examDate} (${daysLeft} days from today).

Topics: ${topics}

Use EXACTLY this format for each day, one day per line:
Day 1: YYYY-MM-DD - Topic: [topic] - Time Allocation: [X hours] - Daily Goal: [goal]
Day 2: YYYY-MM-DD - Topic: [topic] - Time Allocation: [X hours] - Daily Goal: [goal]

After all days, add:
Practical Study Tips:
1. [tip]
2. [tip]
3. [tip]

RULES:
- Each day MUST be on its own separate line
- Always include Topic, Time Allocation, and Daily Goal for every day
- Include revision days near the end
- Do not add extra commentary or preamble`;

    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
        max_tokens: 1500,
      }),
    });

    if (!groqRes.ok) {
      const errData = await groqRes.json();
      throw new Error(errData.error?.message || "Groq API failed");
    }

    const groqData = await groqRes.json();
    const plan = groqData.choices[0]?.message?.content || "Could not generate plan.";

    // Parse structured data server-side
    const { days, tips } = parseStructured(plan);

    // Save to Supabase
    const { error: dbError } = await supabase.from("study_plans").insert([
      {
        subject,
        topics,
        exam_date: examDate,
        plan,
        created_at: new Date().toISOString(),
      },
    ]);

    if (dbError) console.error("Supabase error:", dbError.message);

    return NextResponse.json({ plan, days, tips, saved: !dbError });

  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error("API error:", err.message);
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
    console.error("API error:", err);
    return NextResponse.json({ error: "Unknown error" }, { status: 500 });
  }
}