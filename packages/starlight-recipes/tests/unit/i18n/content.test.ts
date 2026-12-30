import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const mockGetCollection = vi.hoisted(() => vi.fn());
const mockGetEntry = vi.hoisted(() => vi.fn());

vi.mock("astro:content", () => ({
  getCollection: mockGetCollection,
  getEntry: mockGetEntry,
}));

vi.mock("virtual:starlight-recipes/config", () => ({
  default: {
    prefix: "recipes",
  },
}));

vi.mock("virtual:starlight-recipes/context", () => ({
  default: {
    defaultLocale: { lang: "en", locale: undefined },
    isMultilingual: true,
    locales: {
      root: { lang: "en" },
      de: { lang: "de" },
    },
    rootDir: "/project/",
    srcDir: "/project/src/",
  },
}));

vi.mock("virtual:starlight-recipes/videos", () => ({ default: {} }));

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("getRecipeEntries", () => {
  test("returns the localized entry when a translation exists", async () => {
    mockGetCollection.mockResolvedValue([
      mockEntry("recipes/soup"),
      mockEntry("de/recipes/soup"),
    ]);

    expect(await getRecipeEntryIds("de")).toEqual(["de/recipes/soup"]);
  });

  test("falls back to the default locale without probing for a missing entry", async () => {
    mockGetCollection.mockResolvedValue([mockEntry("recipes/soup")]);

    expect(await getRecipeEntryIds("de")).toEqual(["recipes/soup"]);
    expect(mockGetEntry).not.toHaveBeenCalled();
  });

  test("ignores draft translations only in production", async () => {
    mockGetCollection.mockResolvedValue([
      mockEntry("recipes/soup"),
      mockEntry("de/recipes/soup", { draft: true }),
    ]);

    expect(await getRecipeEntryIds("de")).toEqual(["de/recipes/soup"]);

    vi.resetModules();
    vi.stubEnv("MODE", "production");

    expect(await getRecipeEntryIds("de")).toEqual(["recipes/soup"]);
  });
});

async function getRecipeEntryIds(locale: string) {
  const { getRecipeEntries } = await import("../../../libs/content");
  const entries = await getRecipeEntries(locale);

  return entries.map((entry) => entry.id);
}

function mockEntry(id: string, data: { draft?: boolean } = {}) {
  return {
    data: { cover: {}, title: id, ...data },
    filePath: `src/content/docs/${id}.md`,
    id,
  };
}
