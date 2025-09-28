import { LessonPackage, LessonQuizQuestion } from "./lesson-schema";

export const calculateScore = (answers: Map<string, string>, lesson: LessonPackage) => {
  const total = lesson.quiz.questions.length;
  let correct = 0;
  const detailed = lesson.quiz.questions.map((question) => {
    const userAnswer = answers.get(question.id);
    const isCorrect = evaluateAnswer(question, userAnswer);
    if (isCorrect) correct += 1;

    return {
      questionId: question.id,
      userAnswer: userAnswer ?? null,
      isCorrect,
      explanation: question.explanation ?? null,
    };
  });

  return {
    total,
    correct,
    percentage: Math.round((correct / total) * 100),
    detailed,
  };
};

export const evaluateAnswer = (question: LessonQuizQuestion, userAnswer: string | undefined) => {
  if (!userAnswer) return false;

  if (question.type === "multiple_choice") {
    return (
      typeof question.correctOptionIndex === "number" &&
      question.options?.[question.correctOptionIndex] === userAnswer
    );
  }

  if (!question.acceptableAnswers) {
    return false;
  }

  return question.acceptableAnswers.some((answer) =>
    answer.trim().toLowerCase() === userAnswer.trim().toLowerCase(),
  );
};

export const formatDuration = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
};