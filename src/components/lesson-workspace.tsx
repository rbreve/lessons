"use client";

import { useCallback, useMemo, useState } from "react";
import { LessonPackage, LessonSummary } from "@/lib/lesson-schema";
import LessonViewer from "./lesson-viewer";
import LessonQuiz from "./lesson-quiz";
import LessonUpload from "./lesson-upload";
import LessonGenerator from "./lesson-generator";
import SchemaModal from "./schema-modal";

type LessonWorkspaceProps = {
  initialSummaries: LessonSummary[];
  initialLesson: LessonPackage | null;
};

type ActiveTab = "view" | "quiz" | "upload" | "generate";

const tabOptions: { id: ActiveTab; label: string; description: string }[] = [
  { id: "view", label: "Lessons", description: "Browse chapters and content" },
  { id: "quiz", label: "Quiz", description: "Take comprehension checks" },
  { id: "upload", label: "Upload", description: "Import JSON lesson files" },
  { id: "generate", label: "Generate", description: "Use AI to create a lesson" },
];

const LessonWorkspace = ({ initialLesson, initialSummaries }: LessonWorkspaceProps) => {
  const [summaries, setSummaries] = useState(initialSummaries);
  const [activeLesson, setActiveLesson] = useState<LessonPackage | null>(initialLesson);
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialLesson ? "view" : "upload");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSummaries = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/lessons/list", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Unable to list lessons (${response.status})`);
      }
      const data = (await response.json()) as LessonSummary[];
      setSummaries(data);
      if (data.length && !activeLesson) {
        const lesson = await fetch(`/api/lessons/read?id=${encodeURIComponent(data[0].id)}`, { cache: "no-store" });
        const payload = await lesson.json();
        setActiveLesson(payload);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh lessons");
    } finally {
      setLoading(false);
    }
  }, [activeLesson]);

  const pickLesson = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/lessons/read?id=${encodeURIComponent(id)}`, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Unable to load lesson (${response.status})`);
      }
      const lesson = (await response.json()) as LessonPackage;
      setActiveLesson(lesson);
      setActiveTab("view");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load this lesson");
    } finally {
      setLoading(false);
    }
  }, []);

  const tabs = useMemo(() => tabOptions, []);

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Lesson Library</h2>
              <p className="text-xs text-slate-400">Stored JSON lessons grouped by chapters.</p>
            </div>
            <button
              type="button"
              className="text-sm font-medium text-brand-400 hover:text-brand-300"
              onClick={() => void loadSummaries()}
            >
              Refresh
            </button>
          </div>

          {loading && <p className="text-sm text-slate-400">Loading…</p>}
          {error && <p className="text-sm text-red-400">{error}</p>}

          {summaries.length === 0 ? (
            <p className="text-sm text-slate-400">No lessons yet. Upload or generate to get started.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {summaries.map((summary) => {
                const isActive = activeLesson?.lesson.id === summary.id;
                return (
                  <li key={summary.id}>
                    <button
                      type="button"
                      className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                        isActive
                          ? "border-brand-400 bg-brand-400/10 text-white shadow-glow"
                          : "border-transparent bg-slate-800/60 text-slate-300 hover:border-slate-700 hover:bg-slate-800"
                      }`}
                      onClick={() => void pickLesson(summary.id)}
                    >
                      <div className="flex items-center justify-between text-sm font-semibold">
                        <span>{summary.topic}</span>
                        <span className="text-xs uppercase tracking-wide text-slate-400">{summary.level}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400 line-clamp-2">{summary.overview}</p>
                      <div className="mt-3 grid grid-cols-3 text-xs text-slate-400">
                        <span>{summary.chapterCount} chapters</span>
                        <span>{summary.questionCount} questions</span>
                        <span>{summary.language}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-4 text-xs text-slate-500">
            <p className="font-semibold uppercase tracking-[0.3em] text-slate-400">JSON schema</p>
            <p className="mt-2 text-slate-400">
              Need the exact lesson format? Toggle the schema preview below.
            </p>
            <div className="mt-3">
              <SchemaModal />
            </div>
          </div>
        </aside>

        <div className="flex flex-col gap-6">
          <nav className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col rounded-xl px-4 py-3 text-left transition ${
                    isActive
                      ? "bg-brand-500/20 text-white shadow-glow"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <span className="text-sm font-semibold">{tab.label}</span>
                  <span className="text-xs text-slate-400">{tab.description}</span>
                </button>
              );
            })}
          </nav>

          <section className="min-h-[420px] rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
            {activeTab === "view" && activeLesson ? (
              <LessonViewer lesson={activeLesson} />
            ) : activeTab === "quiz" && activeLesson ? (
              <LessonQuiz lesson={activeLesson} onBack={() => setActiveTab("view")} />
            ) : activeTab === "upload" ? (
              <LessonUpload onSuccess={() => void loadSummaries()} />
            ) : activeTab === "generate" ? (
              <LessonGenerator onSuccess={() => void loadSummaries()} />
            ) : (
              <p className="text-sm text-slate-400">Select a lesson to begin.</p>
            )}
          </section>
        </div>
      </section>
    </div>
  );
};

export default LessonWorkspace;