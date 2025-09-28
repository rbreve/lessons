import { lessonLoader } from "@/lib/lesson-service";
import LessonWorkspace from "./lesson-workspace";

const LessonDashboard = async () => {
  const summaries = await lessonLoader.listSummaries();
  const initialLesson = summaries.length > 0 ? await lessonLoader.read(summaries[0].id) : null;

  return <LessonWorkspace initialSummaries={summaries} initialLesson={initialLesson} />;
};

export default LessonDashboard;