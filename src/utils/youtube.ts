/**
 * YouTube URL parsing & video metadata helpers.
 *
 * These helpers run on the server (inside the API route) but the pure
 * URL-parsing helpers are also safe to import from client components
 * because they have no server-only dependencies.
 */

import type { VideoInfo } from "@/types";

/**
 * Extract an 11-character YouTube video id from a URL or raw id string.
 * Returns `null` when no valid id can be found.
 * Utilizes safe, native URL parsing to mitigate any ReDoS (Regular Expression Denial of Service) vulnerability.
 */
export function extractVideoId(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();

  // Guard against excessively long input to prevent DoS/memory pressure
  if (trimmed.length > 2048) {
    return null;
  }

  try {
    let urlString = trimmed;
    if (urlString.startsWith("//")) {
      urlString = "https:" + urlString;
    } else if (!/^https?:\/\//i.test(urlString)) {
      if (
        urlString.toLowerCase().includes("youtube.com") ||
        urlString.toLowerCase().includes("youtu.be")
      ) {
        urlString = "https://" + urlString;
      }
    }

    if (/^https?:\/\//i.test(urlString)) {
      const parsed = new URL(urlString);
      const hostname = parsed.hostname.replace(/^www\./i, "").toLowerCase();

      if (hostname === "youtube.com" || hostname === "m.youtube.com") {
        // Standard watch URL: /watch?v=ID
        if (parsed.pathname === "/watch") {
          const v = parsed.searchParams.get("v");
          if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) {
            return v;
          }
        }

        // Path-based URLs: /embed/ID, /shorts/ID, /v/ID, /live/ID
        const pathParts = parsed.pathname.split("/").filter(Boolean);
        if (pathParts.length >= 2) {
          const [prefix, id] = pathParts;
          if (["embed", "shorts", "v", "live"].includes(prefix)) {
            const cleanedId = id.split(/[?#&]/)[0];
            if (/^[a-zA-Z0-9_-]{11}$/.test(cleanedId)) {
              return cleanedId;
            }
          }
        }
      } else if (hostname === "youtu.be") {
        // Short URL: youtu.be/ID
        const id = parsed.pathname.replace(/^\//, "").split(/[?#&]/)[0];
        if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
          return id;
        }
      }
    }
  } catch {
    // Fallback if URL parsing throws an error
  }

  // Allow pasting a bare 11-character video id.
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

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
