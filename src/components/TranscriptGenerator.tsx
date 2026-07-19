"use client";

import { useState, useRef, useEffect } from "react";
import {
  AlertCircle,
  FileText,
  Loader2,
  Sparkles,
  Youtube,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { VideoInfo } from "@/components/VideoInfo";
import { TranscriptDisplay } from "@/components/TranscriptDisplay";
import { isValidYouTubeUrl } from "@/utils/youtube";
import type { TranscriptResponse, ApiError } from "@/types";

/** A few well-known videos that reliably have English captions. */
const EXAMPLE_URLS: string[] = [
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
];

type Status = "idle" | "loading" | "success" | "error";

interface ResultState {
  data?: TranscriptResponse;
  error?: string;
}

/**
 * Main interactive component: collects a YouTube URL, calls the
 * /api/transcript endpoint, and renders the video info + transcript.
 */
export function TranscriptGenerator() {
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<ResultState>({});
  const resultsRef = useRef<HTMLDivElement>(null);

  const loading = status === "loading";

  // Scroll the results into view once they appear (or while loading).
  useEffect(() => {
    if (status === "success" || status === "loading") {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [status]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!url.trim()) {
      toast({
        title: "Enter a URL",
        description: "Paste a YouTube link to generate its transcript.",
        variant: "destructive",
      });
      return;
    }

    // Defensive input validation: Limit URL length to mitigate DoS / ReDoS risks
    if (url.length > 2048) {
      toast({
        title: "URL is too long",
        description: "YouTube URLs must be under 2048 characters.",
        variant: "destructive",
      });
      return;
    }

    if (!isValidYouTubeUrl(url)) {
      toast({
        title: "Invalid URL",
        description: "That doesn't look like a YouTube link.",
        variant: "destructive",
      });
      return;
    }

    setStatus("loading");
    setResult({});

    try {
      const res = await fetch("/api/transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const payload = (await res.json()) as TranscriptResponse | ApiError;

      if (!res.ok || "error" in payload) {
        const message =
          (payload as ApiError).error ??
          "Failed to fetch the transcript. Please try again.";
        setStatus("error");
        setResult({ error: message });
        return;
      }

      setStatus("success");
      setResult({ data: payload });
      toast({
        title: "Transcript ready",
        description: `Found ${payload.transcript.length} segments.`,
      });
    } catch {
      setStatus("error");
      setResult({
        error:
          "A network error occurred while fetching the transcript. Check your connection and try again.",
      });
    }
  }

  function handleClear() {
    setUrl("");
    setStatus("idle");
    setResult({});
  }

  function handleExample() {
    setUrl(EXAMPLE_URLS[0]);
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Input card */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white">
              <Youtube className="h-5 w-5" />
            </span>
            <div>
              <CardTitle className="text-xl">Generate a transcript</CardTitle>
              <CardDescription>
                Paste any YouTube URL and we&apos;ll pull the English captions.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Youtube className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="url"
                  inputMode="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=…"
                  aria-label="YouTube video URL"
                  aria-invalid={status === "error"}
                  className="h-11 pl-9 text-base sm:text-sm"
                  disabled={loading}
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={2048}
                />
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={loading || !url.trim()}
                className="h-11 bg-red-600 text-white hover:bg-red-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate
                  </>
                )}
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="text-muted-foreground">
                Supports watch, youtu.be, Shorts and embed links.
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleExample}
                  disabled={loading}
                  className="font-medium text-red-600 hover:underline disabled:opacity-50 dark:text-red-400"
                >
                  Try an example
                </button>
                {(url || status !== "idle") && (
                  <button
                    type="button"
                    onClick={handleClear}
                    disabled={loading}
                    className="text-muted-foreground hover:text-foreground hover:underline disabled:opacity-50"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Results area */}
      <div ref={resultsRef} className="scroll-mt-6">
        {status === "error" && result.error && (
          <ErrorAlert message={result.error} />
        )}

        {status === "loading" && <LoadingState />}

        {status === "success" && result.data && (
          <div className="flex flex-col gap-6">
            <VideoInfo video={result.data.video} />
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="h-5 w-5 text-red-600" />
                  Transcript
                </CardTitle>
                <CardDescription>
                  Read, search, copy or download the full transcript below.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TranscriptDisplay
                  transcript={result.data.transcript}
                  videoId={result.data.video.videoId}
                />
              </CardContent>
            </Card>
          </div>
        )}

        {status === "idle" && <EmptyState />}
      </div>
    </div>
  );
}

/** Friendly empty state shown before the user generates anything. */
function EmptyState() {
  const steps = [
    {
      title: "Paste a link",
      body: "Copy any YouTube video URL from your browser's address bar.",
    },
    {
      title: "Generate",
      body: "We fetch the available English captions and video metadata.",
    },
    {
      title: "Use it",
      body: "Search, copy to clipboard, or download the transcript as .txt.",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {steps.map((step, i) => (
        <div
          key={step.title}
          className="flex flex-col gap-2 rounded-xl border bg-card p-5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50 text-sm font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-400">
            {i + 1}
          </span>
          <h3 className="font-semibold">{step.title}</h3>
          <p className="text-sm text-muted-foreground">{step.body}</p>
        </div>
      ))}
    </div>
  );
}

/** Loading skeleton shown while the API request is in flight. */
function LoadingState() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <Skeleton className="aspect-video w-full sm:w-64" />
        <div className="flex flex-1 flex-col gap-3 p-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      </div>
      <div className="rounded-xl border bg-card p-5">
        <Skeleton className="mb-4 h-6 w-40" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 flex-1" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Error banner with retry guidance. */
function ErrorAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">Couldn&apos;t generate the transcript</p>
        <p className="text-sm">{message}</p>
        <p className="text-sm text-red-700 dark:text-red-300">
          Tip: make sure the video has captions enabled and try again.
        </p>
      </div>
    </div>
  );
}

export default TranscriptGenerator;
