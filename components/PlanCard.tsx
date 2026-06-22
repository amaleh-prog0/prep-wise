"use client";

interface DayBlock {
  day: string;
  date: string;
  topic: string;
  time: string;
  goal: string;
}

interface PlanCardProps {
  subject: string;
  topics: string;
  examDate: string;
  plan: string;
  days?: DayBlock[];
  tips?: string[];
  saved?: boolean;
}

// Fallback parser for saved plans page
function parsePlan(raw: string): { days: DayBlock[]; tips: string[] } {
  const days: DayBlock[] = [];
  const tips: string[] = [];

  const normalized = raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/(?<!\n)(Day\s+\d+)/gi, "\n$1")
    .replace(/(?<!\n)(\d+\.\s[A-Z])/g, "\n$1");

  const lines = normalized.split("\n").map((l) => l.trim()).filter(Boolean);
  let inTips = false;

  for (const line of lines) {
    if (/practical study tips|study tips/i.test(line)) {
      inTips = true;
      continue;
    }

    if (inTips && /^\d+\.\s/.test(line)) {
      tips.push(line.replace(/^\d+\.\s*/, "").trim());
      continue;
    }

    const dayMatch = line.match(/^Day\s+(\d+)[:\s]\s*([\d-]+)?\s*[-–]?\s*(.*)/i);
    if (dayMatch) {
      const rest = dayMatch[3] || "";
      const getField = (key: string) => {
        const regex = new RegExp(`${key}:\\s*([^-]+?)(?=\\s+-\\s+\\w|$)`, "i");
        const match = rest.match(regex);
        return match ? match[1].trim() : "";
      };
      days.push({
        day: `Day ${dayMatch[1]}`,
        date: dayMatch[2] || "",
        topic: getField("topic"),
        time: getField("time allocation") || getField("time"),
        goal: getField("daily goal") || getField("goal"),
      });
    }
  }

  return { days, tips };
}

export default function PlanCard({
  subject, topics, examDate, plan, days: propDays, tips: propTips, saved,
}: PlanCardProps) {
  // Use server-parsed data if available, otherwise fall back to client parser
  const { days: fallbackDays, tips: fallbackTips } = parsePlan(plan);
  const days = (propDays && propDays.length > 0) ? propDays : fallbackDays;
  const tips = (propTips && propTips.length > 0) ? propTips : fallbackTips;

  const formattedDate = new Date(examDate).toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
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
      </div>

      {/* Day Cards */}
      <div className="px-6 py-5 space-y-3">
        {days.length > 0 ? (
          <>
            {days.map((d, i) => {
              const isRevision = /revision/i.test(d.topic);
              const isExam = /exam day|final revision/i.test(d.topic);

              return (
                <div key={i} className={`rounded-xl border px-4 py-3 ${
                  isExam
                    ? "border-amber-800/50 bg-amber-950/20"
                    : isRevision
                    ? "border-indigo-800/50 bg-indigo-950/20"
                    : "border-gray-800 bg-gray-800/30"
                }`}>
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
                      {d.date && (
                        <span className="text-gray-500 text-xs">{d.date}</span>
                      )}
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
            })}

            {/* Tips */}
            {tips.length > 0 && (
              <div className="mt-2 bg-amber-950/20 border border-amber-900/40 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span>💡</span>
                  <span className="font-display text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Study Tips
                  </span>
                </div>
                <div className="space-y-2">
                  {tips.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className="text-amber-500 font-bold text-xs shrink-0 mt-0.5">{i + 1}.</span>
                      <p className="text-amber-200/70 text-sm leading-relaxed">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          // Last resort fallback
          <pre className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed font-sans">
            {plan}
          </pre>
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