import { Ytdl } from "@distube/ytdl-core";
import matter from "gray-matter";
import { readFileSync } from "node:fs";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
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

export function getVideoCacheUrl(cacheDir: URL): URL {
  return new URL("starlight-recipes/videos.json", cacheDir);
}

export function readVideoCache(cacheDir: URL): VideoCache {
  try {
    return JSON.parse(readFileSync(getVideoCacheUrl(cacheDir), "utf-8"));
  } catch {
    return {};
  }
}

export async function preprocessRecipeVideos(options: {
  cacheDir: URL;
  srcDir: string;
  prefix: string;
  locales: Locale[];
}): Promise<void> {
  const baseDocsDir = join(options.srcDir, "content", "docs");
  const cache = readVideoCache(options.cacheDir);
  const urls = new Set<string>();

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

    for (const file of await collectMarkdownFiles(docsDir)) {
      const videoUrl = await getVideoUrl(file);
      if (videoUrl && !Object.hasOwn(cache, videoUrl)) urls.add(videoUrl);
    }
  }

  if (urls.size === 0) return;

  const pendingUrls = [...urls];
  const CONCURRENCY = 5;
  for (let i = 0; i < pendingUrls.length; i += CONCURRENCY) {
    const batch = pendingUrls.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (url) => {
        const video = await fetchYouTubeVideoMetadata(url);
        if (video) cache[url] = video;
      })
    );
  }

  const cacheUrl = getVideoCacheUrl(options.cacheDir);
  await mkdir(new URL("./", cacheUrl), { recursive: true });
  await writeFile(cacheUrl, JSON.stringify(cache, null, 2), "utf-8");
}

async function getVideoUrl(filePath: string): Promise<string | undefined> {
  const { data } = matter(await readFile(filePath, "utf-8"));
  return typeof data.video === "string" ? data.video : undefined;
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

export type VideoCache = Record<string, StarlightRecipesVideoProcessed>;
