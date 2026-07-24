import { NextRequest, NextResponse } from "next/server";
import { YoutubeTranscript } from "youtube-transcript";

import { extractVideoId, fetchVideoInfo } from "@/utils/youtube";
import type { ApiError, TranscriptResponse, TranscriptSegment } from "@/types";

/**
 * Raw segment shape returned by `youtube-transcript` v1.x.
 * Note: the package uses `offset` (not `start`) and the unit depends on the
 * caption format — srv3 returns integer milliseconds, the classic fallback
 * returns float seconds.
 */
interface RawTranscriptSegment {
  text: string;
  duration: number;
  offset: number;
  lang?: string;
}

/**
 * Normalize raw youtube-transcript segments into a consistent
 * `{ text, start, duration }` shape with all times in SECONDS.
 *
 * Unit detection: srv3 captions (the common case) produce integer millisecond
 * durations (e.g. 3990) via parseInt, while the classic fallback produces
 * float-second durations (e.g. 3.99) via parseFloat. Sampling the first few
 * durations lets us reliably tell the two apart.
 */
function normalizeSegments(raw: RawTranscriptSegment[]): TranscriptSegment[] {
  if (raw.length === 0) return [];

  const sample = raw.slice(0, Math.min(5, raw.length));
  const looksLikeMilliseconds = sample.every(
    (s) => Number.isInteger(s.duration) && s.duration >= 100
  );
  const divisor = looksLikeMilliseconds ? 1000 : 1;

  return raw.map((s) => ({
    text: s.text,
    start: s.offset / divisor,
    duration: s.duration / divisor,
  }));
}

/**
 * POST /api/transcript
 * Body: { "url": "<youtube url or id>" }
 *
 * Fetches the English (or first available) transcript for a YouTube video
 * along with lightweight video metadata. Returns a TranscriptResponse.
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<TranscriptResponse | ApiError>> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json<ApiError>(
      { error: "Invalid JSON body.", code: "BAD_REQUEST" },
      { status: 400 }
    );
  }

  const url = (body as { url?: unknown })?.url;

  if (typeof url !== "string" || url.trim().length === 0) {
    return NextResponse.json<ApiError>(
      {
        error: "A YouTube URL is required.",
        code: "BAD_REQUEST",
      },
      { status: 400 }
    );
  }

  // Prevent DoS/ReDoS by rejecting excessively long URL strings
  if (url.length > 2000) {
    return NextResponse.json<ApiError>(
      {
        error: "The YouTube URL is too long. It must be under 2000 characters.",
        code: "BAD_REQUEST",
      },
      { status: 400 }
    );
  }

  const videoId = extractVideoId(url);

  if (!videoId) {
    return NextResponse.json<ApiError>(
      {
        error:
          "That doesn't look like a YouTube URL. Try a link from youtube.com/watch, youtu.be, or a Shorts URL.",
        code: "INVALID_URL",
      },
      { status: 400 }
    );
  }

  try {
    // Create a defensive fetch wrapper with a timeout of 10 seconds to avoid hanging requests
    const timedFetch = (input: RequestInfo | URL, init?: RequestInit) => {
      return fetch(input, {
        ...init,
        signal: init?.signal ?? AbortSignal.timeout(10000),
      });
    };

    // Fetch transcript and metadata in parallel for speed.
    const [rawTranscript, video] = await Promise.all([
      YoutubeTranscript.fetchTranscript(videoId, {
        lang: "en",
        fetch: timedFetch,
      }),
      fetchVideoInfo(videoId),
    ]);

    if (!rawTranscript || rawTranscript.length === 0) {
      return NextResponse.json<ApiError>(
        {
          error:
            "No English transcript was found for this video. The video may not have captions enabled, or captions may only be available in another language.",
          code: "NO_TRANSCRIPT",
        },
        { status: 404 }
      );
    }

    const transcript = normalizeSegments(
      rawTranscript as RawTranscriptSegment[]
    );

    return NextResponse.json<TranscriptResponse>({ video, transcript });
  } catch (error) {
    console.error("[transcript] fetch failed:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch the transcript. Please try again.";

    // youtube-transcript throws a generic Error when transcripts are disabled.
    const code: ApiError["code"] = message.toLowerCase().includes("transcript")
      ? "NO_TRANSCRIPT"
      : "FETCH_FAILED";

    let safeErrorMessage = "An unexpected error occurred while fetching the transcript.";

    if (code === "NO_TRANSCRIPT") {
      safeErrorMessage = "No transcript is available for this video. The creator may have disabled captions.";
    } else if (
      error instanceof Error &&
      (error.constructor.name.startsWith("YoutubeTranscript") ||
       message.toLowerCase().includes("transcript") ||
       message.toLowerCase().includes("video") ||
       message.toLowerCase().includes("caption"))
    ) {
      // Return safe, domain-specific messages, avoiding exposing arbitrary system/network details
      safeErrorMessage = `Failed to fetch the transcript: ${message}`;
    }

    return NextResponse.json<ApiError>(
      {
        error: safeErrorMessage,
        code,
      },
      { status: 500 }
    );
  }
}
