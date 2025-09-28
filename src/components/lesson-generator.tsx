"use client";

import { useState } from "react";
import { LessonGeneratorService, LessonGenerationInput } from "@/server/lesson-generator";

type LessonGeneratorProps = {
  onSuccess: () => void;
};

const defaultForm: LessonGenerationInput = {
  topic: "Ordering food at a restaurant",
  language: "Spanish",
  level: "beginner",
  focus: "Useful phrases and polite questions",
  chapterCount: 3,
};

const LessonGenerator = ({ onSuccess }: LessonGeneratorProps) => {
  const [form, setForm] = useState<LessonGenerationInput>(defaultForm);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setStatus("loading");
      const service = new LessonGeneratorService(process.env.NEXT_PUBLIC_OPENAI_API_KEY || process.env.OPENAI_API_KEY);
      const lesson = await service.generateLesson(form);
      const response = await fetch(`/api/lessons/upload?id=${encodeURIComponent(lesson.lesson.id)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lesson),
      });
      if (!response.ok) {
        throw new Error(`Failed to store generated lesson (${response.status})`);
      }
      setStatus("success");
      setMessage(`Generated lesson "${lesson.lesson.topic}" successfully.`);
      onSuccess();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Lesson generation failed");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h2 className="text-xl font-semibold text-white">Generate a new lesson</h2>
        <p className="text-sm text-slate-300">
          Provide a topic and optional focus. The AI will create a lesson package and quiz matching the JSON schema.
        </p>
      </header>

      <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Topic</span>
          <input
            type="text"
            value={form.topic}
            onChange={(event) => setForm((prev) => ({ ...prev, topic: event.target.value }))}
            className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-white focus:border-brand-400/60 focus:outline-none"
            required
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Language</span>
          <input
            type="text"
            value={form.language}
            onChange={(event) => setForm((prev) => ({ ...prev, language: event.target.value }))}
            className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-white focus:border-brand-400/60 focus:outline-none"
            required
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Level</span>
          <select
            value={form.level}
            onChange={(event) => setForm((prev) => ({ ...prev, level: event.target.value as LessonGenerationInput["level"] }))}
            className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-white focus:border-brand-400/60 focus:outline-none"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Chapter count</span>
          <input
            type="number"
            min={1}
            max={6}
            value={form.chapterCount}
            onChange={(event) => setForm((prev) => ({ ...prev, chapterCount: Number(event.target.value) }))}
            className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-white focus:border-brand-400/60 focus:outline-none"
          />
        </label>

        <label className="md:col-span-2 flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Focus (optional)</span>
          <textarea
            value={form.focus ?? ""}
            onChange={(event) => setForm((prev) => ({ ...prev, focus: event.target.value }))}
            className="rounded-xl border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-white focus:border-brand-400/60 focus:outline-none"
            rows={3}
          />
        </label>

        <div className="md:col-span-2 flex items-center gap-3">
          <button
            type="submit"
            disabled={status === "loading"}
            className="rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-brand-400 disabled:opacity-60"
          >
            {status === "loading" ? "Generating…" : "Generate lesson"}
          </button>
          <button
            type="button"
            onClick={() => {
              setForm(defaultForm);
              setStatus("idle");
              setMessage(null);
            }}
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:bg-slate-800"
          >
            Reset form
          </button>
        </div>
      </form>

      {status !== "idle" && message && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            status === "success"
              ? "border-green-500/60 bg-green-500/10 text-green-200"
              : status === "error"
                ? "border-red-500/60 bg-red-500/10 text-red-200"
                : "border-slate-700 bg-slate-900/40 text-slate-300"
          }`}
        >
          {status === "loading" ? "Generating lesson…" : message}
        </div>
      )}
    </div>
  );
};

export default LessonGenerator;