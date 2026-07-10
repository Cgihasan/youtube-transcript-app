import { FileText, Github, Youtube } from "lucide-react";

import { TranscriptGenerator } from "@/components/TranscriptGenerator";

/**
 * Home page — the single user-visible route.
 *
 * Layout uses `min-h-screen flex flex-col` so the footer sticks to the
 * bottom on short viewports and is pushed down naturally on long ones.
 */
export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-red-50/40 via-background to-background dark:from-red-950/10">
      {/* Top banner */}
      <header className="border-b border-red-100 bg-gradient-to-r from-red-600 to-rose-600 text-white dark:border-red-900/50 dark:from-red-700 dark:to-rose-800">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <Youtube className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-lg font-bold leading-tight sm:text-xl">
                YouTube Transcript Generator
              </h1>
              <p className="text-xs text-white/80 sm:text-sm">
                Turn any YouTube video into readable, searchable text
              </p>
            </div>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium backdrop-blur-sm transition-colors hover:bg-white/20 sm:inline-flex"
            aria-label="View source on GitHub"
          >
            <Github className="h-4 w-4" />
            Source
          </a>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <section className="mb-8 text-center sm:mb-12">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            <FileText className="h-3.5 w-3.5" />
            Free &middot; No sign-up &middot; English captions
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-4xl">
            Get the transcript of any YouTube video
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Paste a video link below to instantly extract its captions. Search,
            copy, or download the full transcript as a text file — perfect for
            notes, summaries, and accessibility.
          </p>
        </section>

        <TranscriptGenerator />
      </main>

      {/* Sticky footer */}
      <footer className="mt-auto border-t border-border bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <p>
            Built with Next.js, TypeScript &amp; the{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
              youtube-transcript
            </code>{" "}
            package.
          </p>
          <p className="flex items-center gap-1.5">
            <Youtube className="h-4 w-4 text-red-600" />
            For personal &amp; accessibility use. Respect creators&apos; rights.
          </p>
        </div>
      </footer>
    </div>
  );
}
