import type { GetStaticPathsResult } from "astro";
import { getCollection } from "astro:content";
import config from "virtual:starlight-recipes/config";
import context from "virtual:starlight-recipes/context";
import videos from "virtual:starlight-recipes/videos";

import type { Locale } from "./i18n";
import { DefaultLocale, getLocales } from "./locales";
import { getPathWithLocale, getRecipeUrl, getRelativeRecipeUrl } from "./page";
import { stripLeadingSlash, stripTrailingSlash } from "./path";
import { getRating } from "./rating";
import type {
  StarlightEntry,
  StarlightRecipeEntry,
  StarlightRecipeEntryPaginated,
  StarlightRecipesStaticProps,
} from "./types";

const recipeEntriesPerLocale = new Map<Locale, StarlightRecipeEntry[]>();

export async function getRecipesStaticPaths() {
  const paths: GetStaticPathsResult = [];

  for (const locale of getLocales()) {
    const entries = await getRecipeEntries(locale);
    const pages = getPaginatedRecipeEntries(entries);

    for (const [index, pageEntries] of pages.entries()) {
      paths.push(getRecipesStaticPath(pages, pageEntries, index, locale));
    }
  }

  return paths satisfies GetStaticPathsResult;
}

export async function getSidebarRecipeEntries(locale: Locale) {
  const entries = await getRecipeEntries(locale);

  const featured: StarlightRecipeEntry[] = [];
  const popular: StarlightRecipeEntry[] = [];
  const popularCandidates: StarlightRecipeEntry[] = [];

  for (const entry of entries) {
    if (entry.data.featured) {
      featured.push(entry);
    } else {
      popularCandidates.push(entry);
    }
  }

  const entriesWithRatings = popularCandidates
    .flatMap((entry) => {
      const rating = getRating(entry.data.rating);
      return rating ? [{ entry, rating: rating.value }] : [];
    })
    .toSorted((a, b) => b.rating - a.rating);

  for (const { entry } of entriesWithRatings) {
    popular.push(entry);
  }

  return { featured, popular: popular.slice(0, config.popularRecipeCount) };
}

export async function getRecipeEntry(
  slug: string,
  locale: Locale
): Promise<StarlightRecipeEntryPaginated> {
  const entries = await getRecipeEntries(locale);

  const entryIndex = entries.findIndex((entry) => {
    if (entry.id === stripLeadingSlash(stripTrailingSlash(slug))) return true;
    if (locale)
      return (
        entry.id ===
        stripLeadingSlash(
          stripTrailingSlash(getPathWithLocale(slug, undefined))
        )
      );
    return false;
  });
  const entry = entries[entryIndex];

  if (!entry) {
    throw new Error(`Recipe with slug '${slug}' not found.`);
  }

  validateRecipeEntry(entry);

  const prevEntry = entries[entryIndex - 1];
  const prevLink = prevEntry
    ? {
        href: getRecipeUrl(prevEntry.id, locale),
        label: prevEntry.data.title,
      }
    : undefined;

  const nextEntry = entries[entryIndex + 1];
  const nextLink = nextEntry
    ? {
        href: getRecipeUrl(nextEntry.id, locale),
        label: nextEntry.data.title,
      }
    : undefined;

  return {
    entry,
    nextLink,
    prevLink,
  };
}

export async function getRecipeEntries(
  locale: Locale
): Promise<StarlightRecipeEntry[]> {
  if (recipeEntriesPerLocale.has(locale)) {
    return recipeEntriesPerLocale.get(locale) as StarlightRecipeEntry[];
  }

  const docEntries = await getCollection("docs");
  const docEntriesById = new Map(docEntries.map((entry) => [entry.id, entry]));
  const recipeEntries: StarlightEntry[] = [];

  const contentRelativePath = `${context.srcDir.replace(context.rootDir, "")}content/docs/`;

  for (const entry of docEntries) {
    if (import.meta.env.MODE === "production" && entry.data.draft === true)
      continue;

    const fileRelativePath = entry.filePath?.replace(contentRelativePath, "");

    const isDefaultLocaleEntry =
      fileRelativePath?.startsWith(
        `${getPathWithLocale(config.prefix, DefaultLocale)}/`
      ) &&
      fileRelativePath !==
        `${getPathWithLocale(config.prefix, DefaultLocale)}/index.mdx`;

    if (isDefaultLocaleEntry) {
      if (locale === DefaultLocale) {
        recipeEntries.push(entry);
        continue;
      }

      const localizedEntry = docEntriesById.get(
        getPathWithLocale(entry.id, locale)
      );
      const isLocalizedEntryAvailable =
        localizedEntry &&
        !(
          import.meta.env.MODE === "production" &&
          localizedEntry.data.draft === true
        );

      recipeEntries.push(isLocalizedEntryAvailable ? localizedEntry : entry);
    }
  }

  validateRecipeEntries(recipeEntries);

  const resolvedEntries = recipeEntries.map(resolveRecipeVideo);

  resolvedEntries.sort((a, b) => {
    return (
      (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0) ||
      a.data.title.localeCompare(b.data.title, locale)
    );
  });

  recipeEntriesPerLocale.set(locale, resolvedEntries);

  return resolvedEntries;
}

function resolveRecipeVideo(entry: StarlightRecipeEntry): StarlightRecipeEntry {
  const url: unknown = entry.data.video;
  if (typeof url !== "string") return entry;

  const data = { ...entry.data };
  const video = videos[url];

  if (video) {
    data.video = video;
  } else {
    delete data.video;
  }

  return { ...entry, data };
}

function getRecipesStaticPath(
  pages: StarlightRecipeEntry[][],
  entries: StarlightRecipeEntry[],
  index: number,
  locale: Locale
) {
  const prevPage = index === 0 ? undefined : pages.at(index - 1);
  const prevLink = prevPage
    ? { href: getRelativeRecipeUrl(index === 1 ? "/" : `/${index}`, locale) }
    : undefined;

  const nextPage = pages.at(index + 1);
  const nextLink = nextPage
    ? { href: getRelativeRecipeUrl(`/${index + 2}`, locale) }
    : undefined;

  return {
    params: {
      page: index === 0 ? undefined : `${index + 1}`,
      prefix: getPathWithLocale(config.prefix, locale),
    },
    props: {
      entries,
      locale,
      nextLink,
      prevLink,
    } satisfies StarlightRecipesStaticProps,
  };
}

function getPaginatedRecipeEntries(
  entries: StarlightRecipeEntry[]
): StarlightRecipeEntry[][] {
  const pages: StarlightRecipeEntry[][] = [];

  for (const entry of entries) {
    const lastPage = pages.at(-1);

    if (!lastPage || lastPage.length === config.recipeCount) {
      pages.push([entry]);
    } else {
      lastPage.push(entry);
    }
  }

  if (pages.length === 0) {
    pages.push([]);
  }

  return pages;
}

function validateRecipeEntries(
  entries: StarlightEntry[]
): asserts entries is StarlightRecipeEntry[] {
  for (const entry of entries) {
    validateRecipeEntry(entry);
  }
}

function validateRecipeEntry(
  entry: StarlightEntry
): asserts entry is StarlightRecipeEntry {
  if (entry.data.cover === undefined) {
    throw new Error(`Missing cover for recipe entry '${entry.id}'.`);
  }
}
