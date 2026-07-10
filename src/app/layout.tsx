import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "YouTube Transcript Generator — Extract Video Captions Instantly",
  description:
    "Free YouTube transcript generator. Paste any YouTube URL to extract English captions with timestamps. Search, copy, and download transcripts as text files. Built with Next.js and TypeScript.",
  keywords: [
    "YouTube transcript",
    "YouTube captions",
    "transcript generator",
    "video to text",
    "subtitles",
    "Next.js",
    "TypeScript",
  ],
  authors: [{ name: "YouTube Transcript Generator" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "YouTube Transcript Generator",
    description:
      "Extract, search, copy and download transcripts from any YouTube video.",
    siteName: "YouTube Transcript Generator",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "YouTube Transcript Generator",
    description:
      "Extract, search, copy and download transcripts from any YouTube video.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
