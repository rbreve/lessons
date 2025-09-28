import { LessonPackage, LessonChapter } from "@/lib/lesson-schema";
import { formatDuration } from "@/lib/lesson-utils";

type LessonViewerProps = {
  lesson: LessonPackage;
};

const renderChapter = (chapter: LessonChapter) => (
  <article key={chapter.id} className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-950/40 p-5">
    <header className="flex flex-col gap-1">
      <h3 className="text-lg font-semibold text-white">{chapter.title}</h3>
      <p className="text-sm text-slate-300">{chapter.summary}</p>
    </header>

    <section>
      <h4 className="text-xs uppercase tracking-[0.3em] text-slate-500">Objectives</h4>
      <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-300">
        {chapter.objective.map((objective) => (
          <li key={objective}>{objective}</li>
        ))}
      </ul>
    </section>

    <section className="flex flex-col gap-3">
      <h4 className="text-xs uppercase tracking-[0.3em] text-slate-500">Core Content</h4>
      <div className="flex flex-col gap-3">
        {chapter.coreContent.map((content) => (
          <div key={content.id} className="rounded-xl border border-slate-800/60 bg-slate-900/50 p-4">
            <div className="mb-1 text-xs uppercase tracking-wide text-brand-300">{content.type}</div>
            {content.title && <h5 className="text-sm font-semibold text-white">{content.title}</h5>}
            <p className="text-sm text-slate-300 whitespace-pre-wrap">{content.body}</p>
          </div>
        ))}
      </div>
    </section>

    {chapter.vocabulary.length > 0 && (
      <section>
        <h4 className="text-xs uppercase tracking-[0.3em] text-slate-500">Vocabulary</h4>
        <ul className="mt-3 grid gap-2 md:grid-cols-2">
          {chapter.vocabulary.map((entry) => (
            <li key={entry.term} className="rounded-xl border border-slate-800 bg-slate-900/40 p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-white">{entry.term}</span>
                {entry.partOfSpeech && <span className="text-xs uppercase text-slate-400">{entry.partOfSpeech}</span>}
              </div>
              <p className="text-sm text-slate-300">{entry.definition}</p>
              {entry.example && <p className="mt-2 text-xs text-slate-400">Example: {entry.example}</p>}
            </li>
          ))}
        </ul>
      </section>
    )}

    {chapter.reflectionPrompts.length > 0 && (
      <section>
        <h4 className="text-xs uppercase tracking-[0.3em] text-slate-500">Reflection</h4>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-300">
          {chapter.reflectionPrompts.map((prompt) => (
            <li key={prompt}>{prompt}</li>
          ))}
        </ul>
      </section>
    )}
  </article>
);

const LessonViewer = ({ lesson }: LessonViewerProps) => (
  <div className="flex flex-col gap-6">
    <header className="flex flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-brand-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-200">
          {lesson.lesson.level}
        </span>
        <span className="rounded-full border border-slate-800 px-3 py-1 text-xs uppercase tracking-wide text-slate-300">
          {lesson.lesson.language}
        </span>
        <span className="text-xs text-slate-400">{formatDuration(lesson.lesson.estimatedDurationMinutes)}</span>
      </div>
      <h2 className="text-2xl font-semibold text-white">{lesson.lesson.topic}</h2>
      <p className="text-sm text-slate-300">{lesson.lesson.overview}</p>
      <div>
        <h4 className="text-xs uppercase tracking-[0.3em] text-slate-500">Learning Objectives</h4>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-300">
          {lesson.lesson.learningObjectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
      </div>
    </header>

    <div className="flex flex-col gap-6">
      {lesson.lesson.chapters.map((chapter) => renderChapter(chapter))}
    </div>

    {lesson.lesson.practiceIdeas.length > 0 && (
      <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
        <h3 className="text-lg font-semibold text-white">Practice Ideas</h3>
        <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-slate-300">
          {lesson.lesson.practiceIdeas.map((idea) => (
            <li key={idea}>{idea}</li>
          ))}
        </ul>
      </section>
    )}
  </div>
);

export default LessonViewer;