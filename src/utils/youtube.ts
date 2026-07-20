/**
 * YouTube URL parsing & video metadata helpers.
 *
 * These helpers run on the server (inside the API route) but the pure
 * URL-parsing helpers are also safe to import from client components
 * because they have no server-only dependencies.
 */

import type { VideoInfo } from "@/types";

/**
 * Regex patterns covering the most common YouTube URL shapes.
 * Each capturing group grabs the 11-character video id.
 */
const YOUTUBE_URL_PATTERNS: RegExp[] = [
  // Standard watch URL: youtube.com/watch?v=ID
  /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
  // Short URL: youtu.be/ID
  /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  // Embed URL: youtube.com/embed/ID
  /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  // Shorts URL: youtube.com/shorts/ID
  /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  // Legacy embed: youtube.com/v/ID
  /(?:youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
  // Live URL: youtube.com/live/ID
  /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
];

/**
 * Extract an 11-character YouTube video id from a URL or raw id string.
 * Returns `null` when no valid id can be found.
 */
export function extractVideoId(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();

  // Try each URL pattern first.
  for (const pattern of YOUTUBE_URL_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match && match[1]) return match[1];
  }

  // Allow pasting a bare 11-character video id.
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  return null;
}

/** Quick boolean check for whether a string looks like a YouTube link. */
export function isValidYouTubeUrl(input: string): boolean {
  return extractVideoId(input) !== null;
}

/** Standard quality thumbnail URL. */
export function getThumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

/** Max-resolution thumbnail URL (may 404 for some videos). */
export function getMaxResThumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

/**
 * Format a number of seconds as a human-friendly timestamp.
 * - Under an hour -> `m:ss`
 * - An hour or more -> `h:mm:ss`
 */
export function formatTimestamp(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Fetch lightweight video metadata using YouTube's public oEmbed endpoint.
 * No API key required. Falls back to a thumbnail-only record on failure so
 * the UI can still render something useful.
 */
export async function fetchVideoInfo(videoId: string): Promise<VideoInfo> {
  const url = `https://www.youtube.com/watch?v=${videoId}`;
  const fallback: VideoInfo = {
    videoId,
    title: `YouTube Video (${videoId})`,
    author: "Unknown channel",
    thumbnail: getThumbnailUrl(videoId),
    url,
  };

  // Defense-in-depth: validate videoId strictly to prevent any SSRF or injection attempts
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    return fallback;
  }

  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      url
    )}&format=json`;
    const res = await fetch(oembedUrl, {
      headers: { Accept: "application/json" },
      // Allow caching by video id — metadata rarely changes.
      next: { revalidate: 3600 },
    });

    if (!res.ok) return fallback;

    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };

    return {
      videoId,
      title: data.title?.trim() || fallback.title,
      author: data.author_name?.trim() || fallback.author,
      thumbnail: data.thumbnail_url || getThumbnailUrl(videoId),
      url,
    };
  } catch {
    return fallback;
  }
}
