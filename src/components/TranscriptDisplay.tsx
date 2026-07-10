"use client";

import { useMemo, useState } from "react";
import {
  Clock,
  Copy,
  Download,
  FileText,
  ListOrdered,
  Search,
  Check,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { formatTimestamp } from "@/utils/youtube";
import type { TranscriptSegment } from "@/types";

interface TranscriptDisplayProps {
  /** Caption segments to render. */
  transcript: TranscriptSegment[];
  /** Video id, used to make timestamp links jump to that moment on YouTube. */
  videoId?: string;
}

type ViewMode = "timestamps" | "plain";

/**
 * Builds a clean, continuous plain-text transcript from raw segments.
 * Segments are joined with spaces; multiple spaces are collapsed.
 */
function buildPlainText(segments: TranscriptSegment[]): string {
  return segments
    .map((s) => s.text.trim())
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Builds a timestamped transcript:
 *   [0:05] First caption line
 *   [0:09] Second caption line
 */
function buildTimestampedText(segments: TranscriptSegment[]): string {
  return segments
    .map(
      (s) => `[${formatTimestamp(s.start)}] ${s.text.trim()}`
    )
    .filter((line) => line.length > 0)
    .join("\n");
}

/** Highlights search matches inside a string. */
function highlight(text: string, query: string) {
  if (!query) return text;
  const safe = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${safe})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark
        key={i}
        className="rounded bg-yellow-200 px-0.5 text-foreground dark:bg-yellow-500/40"
      >
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

/**
 * Renders the transcript with stats, search, view-mode toggle, copy and
 * download actions, and a scrollable list of timestamped segments.
 */
export function TranscriptDisplay({
  transcript,
  videoId,
}: TranscriptDisplayProps) {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<ViewMode>("timestamps");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  // Derived stats — memoised so they only recompute when the transcript changes.
  const stats = useMemo(() => {
    const wordCount = transcript.reduce(
      (sum, s) => sum + s.text.trim().split(/\s+/).filter(Boolean).length,
      0
    );
    const lastEnd = transcript.length
      ? transcript[transcript.length - 1]
      : null;
    const duration = lastEnd ? lastEnd.start + (lastEnd.duration || 0) : 0;
    return {
      segments: transcript.length,
      words: wordCount,
      duration,
    };
  }, [transcript]);

  // Filtered segments based on the current search query.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return transcript;
    return transcript.filter((s) => s.text.toLowerCase().includes(q));
  }, [transcript, query]);

  const plainText = useMemo(
    () => buildPlainText(transcript),
    [transcript]
  );
  const timestampedText = useMemo(
    () => buildTimestampedText(transcript),
    [transcript]
  );

  async function handleCopy() {
    const payload = viewMode === "plain" ? plainText : timestampedText;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      toast({
        title: "Copied to clipboard",
        description:
          viewMode === "plain"
            ? "Plain transcript copied."
            : "Transcript with timestamps copied.",
      });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast({
        title: "Couldn't copy",
        description: "Clipboard access was denied by your browser.",
        variant: "destructive",
      });
    }
  }

  function handleDownload() {
    const payload = timestampedText;
    const blob = new Blob([payload], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcript-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      title: "Download started",
      description: "Your transcript .txt file is downloading.",
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatChip
          icon={<ListOrdered className="h-4 w-4" />}
          label="Segments"
          value={stats.segments.toLocaleString()}
        />
        <StatChip
          icon={<FileText className="h-4 w-4" />}
          label="Words"
          value={stats.words.toLocaleString()}
        />
        <StatChip
          icon={<Clock className="h-4 w-4" />}
          label="Duration"
          value={formatTimestamp(stats.duration)}
        />
      </div>

      {/* Toolbar: search + view toggle + actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transcript…"
            aria-label="Search within the transcript"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View-mode toggle */}
          <div
            className="inline-flex rounded-md border bg-muted/40 p-0.5"
            role="group"
            aria-label="Transcript view mode"
          >
            <ToggleButton
              active={viewMode === "timestamps"}
              onClick={() => setViewMode("timestamps")}
            >
              Timestamps
            </ToggleButton>
            <ToggleButton
              active={viewMode === "plain"}
              onClick={() => setViewMode("plain")}
            >
              Plain text
            </ToggleButton>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="h-9"
            aria-label="Copy transcript to clipboard"
          >
            {copied ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={handleDownload}
            className="h-9"
            aria-label="Download transcript as a text file"
          >
            <Download className="h-4 w-4" />
            Download .txt
          </Button>
        </div>
      </div>

      {/* Transcript body */}
      <div className="rounded-xl border bg-card">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-muted-foreground">
            <Search className="h-8 w-8 opacity-50" />
            <p>No segments match &ldquo;{query}&rdquo;.</p>
          </div>
        ) : viewMode === "plain" ? (
          <ScrollArea className="h-[28rem] sm:h-[32rem]">
            <div className="space-y-3 p-5 leading-relaxed">
              {filtered.map((seg, i) => (
                <span key={i} className="text-sm sm:text-base">
                  {highlight(seg.text.trim(), query)}{" "}
                </span>
              ))}
            </div>
          </ScrollArea>
        ) : (
          <ScrollArea className="h-[28rem] sm:h-[32rem]">
            <ol className="divide-y">
              {filtered.map((seg, i) => (
                <li
                  key={i}
                  className="flex gap-3 p-4 transition-colors hover:bg-muted/40 sm:gap-4 sm:p-5"
                >
                  {videoId ? (
                    <a
                      href={`https://www.youtube.com/watch?v=${videoId}&t=${
                        Math.floor(seg.start) || 0
                      }s`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 select-none font-mono text-xs font-medium text-red-600 tabular-nums hover:underline dark:text-red-400 sm:text-sm"
                      title={`Jump to ${formatTimestamp(seg.start)} on YouTube`}
                    >
                      {formatTimestamp(seg.start)}
                    </a>
                  ) : (
                    <span className="shrink-0 select-none font-mono text-xs font-medium text-red-600 tabular-nums dark:text-red-400 sm:text-sm">
                      {formatTimestamp(seg.start)}
                    </span>
                  )}
                  <p className="text-sm leading-relaxed sm:text-base">
                    {highlight(seg.text.trim(), query)}
                  </p>
                </li>
              ))}
            </ol>
          </ScrollArea>
        )}
      </div>

      {query && filtered.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Showing {filtered.length} of {transcript.length} segments
        </p>
      )}
    </div>
  );
}

/** Small stat chip used in the stats row. */
function StatChip({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border bg-card px-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="truncate text-sm font-semibold tabular-nums">{value}</p>
      </div>
    </div>
  );
}

/** Inner toggle button for the view-mode switch. */
function ToggleButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-[5px] px-3 py-1.5 text-xs font-medium transition-colors",
        active
          ? "bg-background text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

export default TranscriptDisplay;
