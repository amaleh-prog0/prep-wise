"use client";

interface PlanCardProps {
  subject: string;
  topics: string;
  examDate: string;
  plan: string;
  saved?: boolean;
}

interface DayBlock {
  day: string;
  date: string;
  topic: string;
  time: string;
  goal: string;
}

function parsePlan(raw: string): {
  intro: string;
  days: DayBlock[];
  tips: string[];
  notes: string[];
} {
  const result = { intro: "", days: [] as DayBlock[], tips: [] as string[], notes: [] as string[] };

  // Split into lines — handle both newlines and sentences ending before "Day"
  const lines = raw
    .replace(/([.!?])\s+(Day\s+\d+:)/g, "$1\n$2")
    .replace(/([.!?])\s+(Here is|However|Practical|Note)/g, "$1\n$2")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    // Match: Day 1: 2026-06-20 - Topic: ... - Time Allocation: ... - Daily Goal: ...
    const dayMatch = line.match(/^Day\s+(\d+):\s*([\d-]+)\s*[-–]?\s*(.*)/i);

    if (dayMatch) {
      const dayNum = dayMatch[1];
      const date = dayMatch[2];
      const rest = dayMatch[3];

      // Split remaining by " - " to get fields
      const parts = rest.split(/\s+-\s+/);
      const getField = (key: string) => {
        const part = parts.find((p) => new RegExp(`^${key}:`, "i").test(p));
        return part ? part.replace(new RegExp(`^${key}:\\s*`, "i"), "").trim() : "";
      };

      result.days.push({
        day: `Day ${dayNum}`,
        date,
        topic: getField("topic"),
        time: getField("time allocation") || getField("time"),
        goal: getField("daily goal") || getField("goal"),
      });

    } else if (/^(\d+)\.\s/.test(line)) {
      // Numbered tip
      result.tips.push(line.replace(/^\d+\.\s*/, "").trim());

    } else if (/practical study tips|study tips/i.test(line)) {
      // Skip tips header line
      continue;

    } else if (/^(however|here is the corrected|note:)/i.test(line)) {
      // Skip AI meta-commentary
      continue;

    } else if (result.days.length === 0) {
      // Before any days = intro
      result.intro = line;

    } else {
      result.notes.push(line);
    }
  }

  return result;
}

export default function PlanCard({ subject, topics, examDate, plan, saved }: PlanCardProps) {
  const { intro, days, tips } = parsePlan(plan);

  const formattedDate = new Date(examDate).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const today = new Date();
  const exam = new Date(examDate);
  const daysLeft = Math.ceil(
    (exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  const totalHours = days.reduce((sum, d) => {
    const h = parseFloat(d.time);
    return sum + (isNaN(h) ? 0 : h);
  }, 0);

  return (
    <div className="bg-gray-900 border border-purple-900/40 rounded-2xl overflow-hidden shadow-xl shadow-purple-950/20">

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900/60 to-indigo-900/40 px-6 py-5 border-b border-purple-900/30">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h2 className="font-display text-2xl font-bold text-white tracking-tight">
              {subject}
            </h2>
            <p className="text-gray-400 text-sm mt-1">📅 {formattedDate}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {topics.split(",").map((t, i) => (
                <span key={i} className="bg-purple-900/50 text-purple-300 text-xs px-2.5 py-1 rounded-full border border-purple-800/50">
                  {t.trim()}
                </span>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-3 shrink-0">
            {daysLeft > 0 && (
              <div className="bg-gray-900/60 rounded-xl px-3 py-2 text-center min-w-[60px]">
                <p className="font-display text-2xl font-bold text-purple-400">{daysLeft}</p>
                <p className="text-gray-500 text-xs">days left</p>
              </div>
            )}
            {totalHours > 0 && (
              <div className="bg-gray-900/60 rounded-xl px-3 py-2 text-center min-w-[60px]">
                <p className="font-display text-2xl font-bold text-indigo-400">{totalHours}</p>
                <p className="text-gray-500 text-xs">total hrs</p>
              </div>
            )}
            {saved && (
              <span className="self-start mt-1 bg-green-900/40 text-green-400 text-xs px-2.5 py-1 rounded-full border border-green-800/50">
                ✓ Saved
              </span>
            )}
          </div>
        </div>

        {/* Intro */}
        {intro && (
          <p className="text-gray-400 text-sm mt-4 leading-relaxed">{intro}</p>
        )}
      </div>

      {/* Day Cards */}
      <div className="px-6 py-5 space-y-3">
        {days.length > 0 ? (
          days.map((d, i) => {
            const isRevision = /revision/i.test(d.topic);
            const isExam = /exam day/i.test(d.topic) || /final revision/i.test(d.topic);

            return (
              <div
                key={i}
                className={`rounded-xl border px-4 py-3 ${
                  isExam
                    ? "border-amber-800/50 bg-amber-950/20"
                    : isRevision
                    ? "border-indigo-800/50 bg-indigo-950/20"
                    : "border-gray-800 bg-gray-800/30"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`font-display text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                      isExam
                        ? "bg-amber-900/50 text-amber-400 border border-amber-800/50"
                        : isRevision
                        ? "bg-indigo-900/50 text-indigo-400 border border-indigo-800/50"
                        : "bg-purple-900/50 text-purple-400 border border-purple-800/50"
                    }`}>
                      {d.day}
                    </span>
                    <span className="text-gray-500 text-xs">{d.date}</span>
                  </div>
                  {d.time && (
                    <span className="text-xs text-gray-500 bg-gray-900/60 px-2 py-0.5 rounded-full">
                      ⏱ {d.time}
                    </span>
                  )}
                </div>

                {d.topic && (
                  <p className="text-white text-sm font-medium mb-1">{d.topic}</p>
                )}
                {d.goal && (
                  <p className="text-gray-400 text-xs leading-relaxed">→ {d.goal}</p>
                )}
              </div>
            );
          })
        ) : (
          // Fallback: raw text if parsing fails
          <pre className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed font-sans">
            {plan}
          </pre>
        )}

        {/* Tips Section */}
        {tips.length > 0 && (
          <div className="mt-4 bg-amber-950/20 border border-amber-900/40 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <span>💡</span>
              <span className="font-display text-xs font-bold text-amber-400 uppercase tracking-wider">
                Study Tips
              </span>
            </div>
            <div className="space-y-2">
              {tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="text-amber-500 font-bold text-xs shrink-0 mt-0.5">
                    {i + 1}.
                  </span>
                  <p className="text-amber-200/70 text-sm leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-800 flex items-center justify-between">
        <a href="/plans" className="text-sm text-purple-400 hover:text-purple-300 transition-colors font-medium">
          View all saved plans →
        </a>
        <button
          onClick={() => window.print()}
          className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
        >
          🖨️ Print
        </button>
      </div>
    </div>
  );
}