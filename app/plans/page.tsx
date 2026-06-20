import { createClient } from "@supabase/supabase-js";
import PlanCard from "@/components/PlanCard";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const revalidate = 0;

export default async function PlansPage() {
  const { data: plans, error } = await supabase
    .from("study_plans")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="text-center text-red-400 mt-20">
        <p>⚠️ Failed to load plans: {error.message}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl font-bold text-white">
          📋 Saved Study Plans
        </h1>
        
          <Link href="/"
          className="font-display text-sm bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg transition-colors font-medium"
        >
          + New Plan
        </Link>
      </div>

      {plans?.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-lg">No plans yet.</p>
          
            <Link href="/"
            className="font-display text-base text-purple-400 hover:underline mt-2 inline-block"
          >
            Generate your first plan →
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {plans?.map((p) => (
            <PlanCard
              key={p.id}
              subject={p.subject}
              topics={p.topics}
              examDate={p.exam_date}
              plan={p.plan}
              saved={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}