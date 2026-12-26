import { Ytdl } from "@distube/ytdl-core";
import matter from "gray-matter";
import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

import {
  type StarlightRecipesVideoProcessed,
  videoMetadataSchema,
} from "../schema";
import type { Locale } from "./i18n";
import { secondsToIsoDuration } from "./time";

const ytdl = new Ytdl();

export async function fetchYouTubeVideoMetadata(
  url: string
): Promise<StarlightRecipesVideoProcessed | undefined> {
  try {
    const info = await ytdl.getInfo(url);
    const details = info?.videoDetails;

    if (!details?.id) {
      throw new Error(`Missing video details for URL: ${url}`);
    }

    const thumbnailUrl = details.thumbnails
      .toSorted((a, b) => (b.width ?? 0) - (a.width ?? 0))
      .slice(0, 3)
      .map(({ url }) => url);

    if (thumbnailUrl.length === 0) {
      throw new Error(`No thumbnails for YouTube URL: ${url}`);
    }

    const processed: StarlightRecipesVideoProcessed = {
      url,
      name: details.title || "Untitled video",
      thumbnailUrl,
      uploadDate: details.publishDate ?? new Date().toISOString(),
      description: details.description,
      duration: details.lengthSeconds
        ? secondsToIsoDuration(details.lengthSeconds)
        : undefined,
      embedUrl: `https://www.youtube.com/embed/${details.id}`,
      userInteractionCount: details.viewCount || undefined,
    };

    videoMetadataSchema.parse(processed);

    return processed;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(
      `Failed to fetch YouTube metadata for ${url}. Details: ${message}`
    );
    return undefined;
  }
}

export function rewriteVideoFieldInFrontmatter(
  raw: string,
  video: StarlightRecipesVideoProcessed
): string {
  const parsed = matter(raw);
  const data = parsed.data ?? {};

  if (!Object.prototype.hasOwnProperty.call(data, "video")) {
    return raw;
  }

  const frontmatterRegex = /^---\s*\r?\n([\s\S]*?)\r?\n(---|\.\.\.)\s*\r?\n?/;
  const fmMatch = raw.match(frontmatterRegex);
  if (!fmMatch) {
    return raw;
  }

  const fmBody = fmMatch[1] ?? "";
  const closingDelimiter = fmMatch[2] ?? "---";

  const videoLineRegex = /^(?<indent>\s*)video\s*:.*(?:\r?\n\k<indent>  .+)*/m;
  const match = fmBody.match(videoLineRegex);
  if (!match || !match.groups) {
    return raw;
  }

  const indent = match.groups.indent ?? "";

  const lines: string[] = [
    `${indent}video:`,
    `${indent}  url: ${JSON.stringify(video.url)}`,
    `${indent}  name: ${JSON.stringify(video.name)}`,
    `${indent}  thumbnailUrl:`,
    ...video.thumbnailUrl.map(
      (thumb) => `${indent}    - ${JSON.stringify(thumb)}`
    ),
    `${indent}  uploadDate: ${JSON.stringify(video.uploadDate)}`,
  ];

  if (video.description) {
    lines.push(`${indent}  description: ${JSON.stringify(video.description)}`);
  }
  if (video.duration) {
    lines.push(`${indent}  duration: ${JSON.stringify(video.duration)}`);
  }
  if (video.embedUrl) {
    lines.push(`${indent}  embedUrl: ${JSON.stringify(video.embedUrl)}`);
  }
  if (typeof video.userInteractionCount === "number") {
    lines.push(
      `${indent}  userInteractionCount: ${video.userInteractionCount}`
    );
  }

  const newFmBody = fmBody.replace(videoLineRegex, lines.join("\n"));
  const newMatter = `---\n${newFmBody}\n${closingDelimiter}\n`;

  const updated = raw.replace(frontmatterRegex, newMatter);
  return updated;
}

export async function normalizeVideoInFile(filePath: string): Promise<void> {
  const buffer = await readFile(filePath);
  const raw = buffer.toString("utf-8");
  const parsed = matter(raw);

  const current = parsed.data.video as
    | string
    | StarlightRecipesVideoProcessed
    | undefined;

  if (!current) {
    return;
  }

  if (typeof current === "object" && current !== null) {
    try {
      videoMetadataSchema.parse(current);
      return;
    } catch {}
  }

  const url = typeof current === "string" ? current : current.url;
  if (!url) return;

  const processed = await fetchYouTubeVideoMetadata(url);
  if (!processed) {
    return;
  }

  const updated = rewriteVideoFieldInFrontmatter(raw, processed);
  if (updated === raw) {
    return;
  }

  await writeFile(filePath, updated, "utf-8");
}

export async function preprocessRecipeVideos(options: {
  srcDir: string;
  prefix: string;
  locales: Locale[];
}): Promise<void> {
  const baseDocsDir = join(options.srcDir, "content", "docs");

  for (const locale of options.locales) {
    const docsDir = locale
      ? join(baseDocsDir, locale, options.prefix)
      : join(baseDocsDir, options.prefix);

    let stats;
    try {
      stats = await stat(docsDir);
    } catch {
      continue;
    }

    if (!stats.isDirectory()) {
      continue;
    }

    const files = await collectMarkdownFiles(docsDir);

    const CONCURRENCY = 5;
    for (let i = 0; i < files.length; i += CONCURRENCY) {
      const batch = files.slice(i, i + CONCURRENCY);
      await Promise.all(batch.map(normalizeVideoInFile));
    }
  }
}

async function collectMarkdownFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const result: string[] = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      result.push(...(await collectMarkdownFiles(fullPath)));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith(".md") || entry.name.endsWith(".mdx"))
    ) {
      result.push(fullPath);
    }
  }

  return result;
}
