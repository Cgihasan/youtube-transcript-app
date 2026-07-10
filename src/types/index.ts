/**
 * Shared type definitions for the YouTube Transcript Generator app.
 */

/** A single caption segment returned by the youtube-transcript package. */
export interface TranscriptSegment {
  /** Caption text. */
  text: string;
  /** Start time of the segment, in seconds. */
  start: number;
  /** Duration of the segment, in seconds. */
  duration: number;
}

/** Metadata about a YouTube video. */
export interface VideoInfo {
  /** 11-character YouTube video id. */
  videoId: string;
  /** Video title. */
  title: string;
  /** Channel / author name. */
  author: string;
  /** Thumbnail URL. */
  thumbnail: string;
  /** Canonical watch URL. */
  url: string;
}

/** Successful response payload from the /api/transcript endpoint. */
export interface TranscriptResponse {
  video: VideoInfo;
  transcript: TranscriptSegment[];
}

/** Error payload returned by the API on failure. */
export interface ApiError {
  error: string;
  /** Optional machine-readable error code. */
  code?: "INVALID_URL" | "NO_TRANSCRIPT" | "FETCH_FAILED" | "BAD_REQUEST";
}
