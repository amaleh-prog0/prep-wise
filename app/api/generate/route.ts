import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { subject, topics, examDate } = await req.json();

    if (!subject || !topics || !examDate) {
      return NextResponse.json(
        { error: "Subject, topics, and exam date are required." },
        { status: 400 }
      );
    }

    // Check key exists
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing from .env.local" },
        { status: 500 }
      );
    }

    const today = new Date().toISOString().split("T")[0];
    const daysLeft = Math.ceil(
      (new Date(examDate).getTime() - new Date(today).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    const prompt = `You are an expert academic tutor and study planner.

A student needs help preparing for their ${subject} exam on ${examDate} (${daysLeft} days from today).

Topics to cover: ${topics}

Create a detailed day-by-day study plan. Use EXACTLY this format with real line breaks:

Day <number>: YYYY-MM-DD
- Topic: [topic name]
- Time Allocation: [X hours]
- Daily Goal: [goal description]

Day <number>: YYYY-MM-DD
- Topic: [topic name]
- Time Allocation: [X hours]
- Daily Goal: [goal description]

Add a revision day before the exam. End with:

Study Tips:
1. [tip one]
2. [tip two]
3. [tip three]

IMPORTANT: Use real line breaks between every section. Never put two sections on the same line.`;

    // Use fetch directly instead of groq-sdk to avoid connection issues
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 1500,
      }),
    });

    if (!groqRes.ok) {
      const errData = await groqRes.json();
      throw new Error(errData.error?.message || "Groq API failed");
    }

    const groqData = await groqRes.json();
    const plan = groqData.choices[0]?.message?.content || "Could not generate plan.";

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

    return NextResponse.json({ plan, saved: !dbError });

  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error("API error:", err.message);
      return NextResponse.json({ error: err.message }, { status: 500 });
    } else {
      console.error("API error: Unknown error");
      return NextResponse.json({ error: "An unknown error occurred" }, { status: 500 });
    }
  }
}