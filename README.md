# YouTube Transcript Generator

A clean, modern web app to extract English transcripts from any YouTube video.
Paste a URL, get the captions — searchable, copyable, and downloadable as a
`.txt` file.

Built with **Next.js 16**, **TypeScript**, **Tailwind CSS**, and the
[`youtube-transcript`](https://www.npmjs.com/package/youtube-transcript) package.

## Features

- **One-click transcript generation** from any YouTube URL
- **Supported URL formats**: `youtube.com/watch`, `youtu.be`, `/shorts/`,
  `/embed/`, `/live/`, and bare 11-character video IDs
- **Video info card** — thumbnail, title, and channel name (via YouTube oEmbed,
  no API key required)
- **Timestamped transcript** — every caption shows its start time
- **Clickable timestamps** — jump straight to that moment on YouTube
- **In-transcript search** with match highlighting
- **Two view modes** — Timestamps and Plain text
- **Copy to clipboard** (respects the active view mode)
- **Download as `.txt`** with timestamps
- **Live stats** — segment count, word count, and total duration
- **Loading skeletons** and clear, actionable error messages
- **Fully responsive** — looks great on mobile and desktop
- **Accessible** — semantic HTML, ARIA labels, keyboard-friendly controls

## Tech Stack

| Layer       | Choice                                  |
| ----------- | --------------------------------------- |
| Framework   | Next.js 16 (App Router)                 |
| Language    | TypeScript 5 (strict)                   |
| Styling     | Tailwind CSS 4 + shadcn/ui              |
| Transcript  | `youtube-transcript` npm package        |
| Video meta  | YouTube public oEmbed endpoint          |
| Icons       | lucide-react                            |
| State       | React hooks (client components)         |

## Getting Started

### Prerequisites

- Node.js 18.18+ (or [Bun](https://bun.sh) 1.0+)
- An internet connection (to reach YouTube)

### Install & Run

```bash
# install dependencies
npm install
# or with bun (recommended in this environment)
bun install

# start the dev server on http://localhost:3000
npm run dev
# or
bun run dev
```

Open <http://localhost:3000> in your browser, paste a YouTube URL, and click
**Generate**.

> No environment variables are required — the app uses only keyless public APIs.

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout + metadata
│   ├── page.tsx                # Home page (header, main, sticky footer)
│   ├── globals.css            # Tailwind theme + custom scrollbars
│   └── api/
│       └── transcript/
│           └── route.ts       # POST endpoint that fetches the transcript
├── components/
│   ├── TranscriptGenerator.tsx # URL input + state orchestration
│   ├── TranscriptDisplay.tsx   # Searchable, copyable transcript viewer
│   └── VideoInfo.tsx           # Thumbnail / title / channel card
├── utils/
│   └── youtube.ts             # URL parsing, timestamp formatting, oEmbed
└── types/
    └── index.ts               # Shared TypeScript types
```

## API

### `POST /api/transcript`

**Request body**

```json
{ "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
```

**Success response (200)**

```json
{
  "video": {
    "videoId": "dQw4w9WgXcQ",
    "title": "Rick Astley - Never Gonna Give You Up …",
    "author": "Rick Astley",
    "thumbnail": "https://…",
    "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  },
  "transcript": [
    { "text": "We're no strangers to love", "start": 18.16, "duration": 3.99 }
  ]
}
```

**Error responses**

| Status | `code`         | Meaning                                          |
| ------ | -------------- | ------------------------------------------------ |
| 400    | `BAD_REQUEST`  | Missing or invalid request body                  |
| 400    | `INVALID_URL`  | The URL is not a recognised YouTube link         |
| 404    | `NO_TRANSCRIPT`| No English captions available for this video     |
| 500    | `FETCH_FAILED` | Upstream error while fetching the transcript     |

## How It Works

1. The client validates the URL locally and `POST`s it to `/api/transcript`.
2. The server extracts the 11-character video ID and calls
   `YoutubeTranscript.fetchTranscript(videoId, { lang: "en" })`.
3. In parallel it hits YouTube's public **oEmbed** endpoint for the title,
   author, and thumbnail — no API key needed.
4. Both payloads are returned to the client, which renders the video info card
   and the interactive transcript viewer.

## Limitations

- Only **English** captions are requested by default. Videos without English
  captions will return a `NO_TRANSCRIPT` error.
- Auto-generated captions are supported; manually-authored captions are
  preferred when available.
- Very new videos may take a short while before captions are indexable.

## License

MIT — for personal and accessibility use. Please respect YouTube's Terms of
Service and individual creators' rights when using transcripts.
