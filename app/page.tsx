import StudyForm from "@/components/StudyForm";

export default function Home() {
  return (
    <div>
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-white mb-3">
          Your AI Study Planner
        </h1>
        <p className="text-gray-400 text-lg">
          Enter your subject, topics, and exam date — get a personalized study
          schedule instantly.
        </p>
      </div>
      <StudyForm />
    </div>
  );
}