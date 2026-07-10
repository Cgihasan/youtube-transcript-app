"use client";

import Image from "next/image";
import { ExternalLink, PlayCircle } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { VideoInfo as VideoInfoType } from "@/types";

interface VideoInfoProps {
  /** Metadata for the video the transcript belongs to. */
  video: VideoInfoType;
}

/**
 * Renders the video thumbnail, title and channel name as a compact info card.
 * Clicking the thumbnail opens the video on YouTube in a new tab.
 */
export function VideoInfo({ video }: VideoInfoProps) {
  return (
    <Card className="overflow-hidden border-red-100 shadow-sm">
      <CardContent className="p-0">
        <div className="flex flex-col gap-4 sm:flex-row">
          {/* Thumbnail */}
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block aspect-video w-full shrink-0 overflow-hidden bg-muted sm:w-64"
            aria-label={`Open "${video.title}" on YouTube in a new tab`}
          >
            <Image
              src={video.thumbnail}
              alt={`Thumbnail for ${video.title}`}
              fill
              sizes="(max-width: 640px) 100vw, 256px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              unoptimized
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <PlayCircle className="h-12 w-12 text-white drop-shadow-lg" />
            </div>
          </a>

          {/* Title / author */}
          <div className="flex flex-1 flex-col justify-center gap-2 p-4 sm:p-5">
            <Badge
              variant="secondary"
              className="w-fit bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
            >
              Video found
            </Badge>
            <h2 className="line-clamp-3 text-lg font-semibold leading-snug">
              {video.title}
            </h2>
            <p className="text-sm text-muted-foreground">by {video.author}</p>
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700 hover:underline dark:text-red-400 dark:hover:text-red-300"
            >
              Watch on YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default VideoInfo;
