import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Polyglot Path",
  description: "Interactive language lessons with AI-generated content",
};

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="en">
    <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 sm:px-10">
        <header className="flex flex-col gap-4 border-b border-slate-800 pb-6">
          <div>
            <span className="text-xs uppercase tracking-[0.4em] text-slate-400">Polyglot Path</span>
            <h1 className="text-3xl font-semibold text-slate-50 sm:text-4xl">
              AI-Powered Language Learning Studio
            </h1>
          </div>
          <p className="max-w-3xl text-base text-slate-300">
            Upload JSON lessons, review AI-generated learning paths, and test comprehension with dynamic quizzes.
          </p>
        </header>
        <main className="flex flex-1 flex-col gap-8">{children}</main>
        <footer className="border-t border-slate-800 pt-6 text-sm text-slate-500">
          Built with Next.js · Droid-assisted
        </footer>
      </div>
    </body>
  </html>
);

export default RootLayout;