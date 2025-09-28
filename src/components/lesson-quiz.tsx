"use client";

import { useMemo, useState } from "react";
import { LessonPackage } from "@/lib/lesson-schema";
import { calculateScore } from "@/lib/lesson-utils";

type LessonQuizProps = {
  lesson: LessonPackage;
  onBack: () => void;
};

const LessonQuiz = ({ lesson, onBack }: LessonQuizProps) => {
  const [answers, setAnswers] = useState<Map<string, string>>(new Map());
  const [submitted, setSubmitted] = useState(false);

  const quizResult = useMemo(() => calculateScore(answers, lesson), [answers, lesson]);
  const passingScore = lesson.quiz.passingScore ?? 80;
  const hasPassed = quizResult.percentage >= passingScore;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Lesson Quiz</h2>
          <p className="text-sm text-slate-300">
            Answer the questions below to assess your understanding. Passing score: {passingScore}%.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:bg-slate-800"
        >
          Back to lesson
        </button>
      </header>

      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        {lesson.quiz.questions.map((question, index) => {
          const userAnswer = answers.get(question.id) ?? "";
          const isCorrect = submitted && calculateScore(new Map([[question.id, userAnswer]]), {
            ...lesson,
            quiz: { ...lesson.quiz, questions: [question] },
          }).correct === 1;

          return (
            <div key={question.id} className="rounded-2xl border border-slate-800 bg-slate-950/40 p-5">
              <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Question {index + 1}</span>
              <p className="mt-2 text-sm font-semibold text-white">{question.prompt}</p>

              {question.type === "multiple_choice" && question.options ? (
                <div className="mt-3 grid gap-2">
                  {question.options.map((option) => {
                    const isSelected = userAnswer === option;
                    const showState = submitted && isSelected;
                    const stateClass = showState
                      ? isCorrect
                        ? "border-green-500/80 bg-green-500/10"
                        : "border-red-500/70 bg-red-500/10"
                      : "border-slate-800 bg-slate-900/50 hover:border-brand-400/40";

                    return (
                      <label
                        key={option}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm text-slate-200 transition ${stateClass}`}
                      >
                        <input
                          type="radio"
                          name={question.id}
                          value={option}
                          checked={isSelected}
                          onChange={() => {
                            const next = new Map(answers);
                            next.set(question.id, option);
                            setAnswers(next);
                          }}
                          className="h-4 w-4 rounded border-slate-700 bg-slate-900"
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <textarea
                  className="mt-3 min-h-[120px] w-full rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-sm text-white shadow-inner focus:border-brand-400/60 focus:outline-none"
                  placeholder="Type your answer here..."
                  value={userAnswer}
                  onChange={(event) => {
                    const next = new Map(answers);
                    next.set(question.id, event.target.value);
                    setAnswers(next);
                  }}
                />
              )}

              {submitted && (
                <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-sm">
                  <p className={`font-semibold ${isCorrect ? "text-green-400" : "text-red-400"}`}>
                    {isCorrect ? "Correct" : "Not quite"}
                  </p>
                  {question.type === "multiple_choice" && question.options && typeof question.correctOptionIndex === "number" && (
                    <p className="text-slate-300">
                      Correct answer: <span className="font-semibold text-white">{question.options[question.correctOptionIndex]}</span>
                    </p>
                  )}
                  {question.acceptableAnswers && question.type === "free_response" && (
                    <p className="text-slate-300">
                      Acceptable answers: {question.acceptableAnswers.join(", ")}
                    </p>
                  )}
                  {question.explanation && <p className="mt-2 text-slate-400">Explanation: {question.explanation}</p>}
                </div>
              )}
            </div>
          );
        })}

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setAnswers(new Map());
            }}
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:bg-slate-800"
          >
            Reset
          </button>

          <button
            type="submit"
            className="rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-brand-400"
          >
            Submit answers
          </button>
        </div>
      </form>

      {submitted && (
        <section className={`rounded-2xl border ${hasPassed ? "border-green-500/60" : "border-red-500/60"} bg-slate-950/40 p-6`}
        >
          <h3 className="text-lg font-semibold text-white">Quiz results</h3>
          <p className="mt-2 text-sm text-slate-300">
            You answered {quizResult.correct} out of {quizResult.total} questions correctly — {quizResult.percentage}%.
          </p>
          <p className={`mt-2 text-sm font-semibold ${hasPassed ? "text-green-400" : "text-red-400"}`}>
            {hasPassed ? "Great job!" : "Keep practicing and try again."}
          </p>
        </section>
      )}
    </div>
  );
};

export default LessonQuiz;