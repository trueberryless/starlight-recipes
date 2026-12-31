# starlight-recipes

## 0.4.4

### Patch Changes

- [#74](https://github.com/trueberryless/starlight-recipes/pull/74) [`4fbc3ec`](https://github.com/trueberryless/starlight-recipes/commit/4fbc3ec9d8a4989cb800209ff48d718cee49f803) Thanks [@trueberryless](https://github.com/trueberryless)! - Fixes the structured data of category pages listing every recipe instead of only the recipes in the category.

- [#74](https://github.com/trueberryless/starlight-recipes/pull/74) [`4fbc3ec`](https://github.com/trueberryless/starlight-recipes/commit/4fbc3ec9d8a4989cb800209ff48d718cee49f803) Thanks [@trueberryless](https://github.com/trueberryless)! - Fixes a security issue where recipe data containing `</script>`, for example a YouTube video description, could inject HTML into the page.

- [#74](https://github.com/trueberryless/starlight-recipes/pull/74) [`4fbc3ec`](https://github.com/trueberryless/starlight-recipes/commit/4fbc3ec9d8a4989cb800209ff48d718cee49f803) Thanks [@trueberryless](https://github.com/trueberryless)! - Removes test files from the published package.

- [#74](https://github.com/trueberryless/starlight-recipes/pull/74) [`4fbc3ec`](https://github.com/trueberryless/starlight-recipes/commit/4fbc3ec9d8a4989cb800209ff48d718cee49f803) Thanks [@trueberryless](https://github.com/trueberryless)! - Fixes cooking timers running slow in background tabs and on locked phones, and losing time when the page is reloaded.

- [#74](https://github.com/trueberryless/starlight-recipes/pull/74) [`4fbc3ec`](https://github.com/trueberryless/starlight-recipes/commit/4fbc3ec9d8a4989cb800209ff48d718cee49f803) Thanks [@trueberryless](https://github.com/trueberryless)! - Fixes `astro dev` and `astro build` rewriting recipe files with YouTube video details. These details are now cached in Astro's cache directory, and video URLs in your frontmatter stay as they are.

## 0.4.3

### Patch Changes

- [#67](https://github.com/trueberryless/starlight-recipes/pull/67) [`32880d5`](https://github.com/trueberryless/starlight-recipes/commit/32880d55d700c327168bfa2d40c89768b2982e22) Thanks [@trueberryless](https://github.com/trueberryless)! - Refactors the timer toggle of recipe instructions.

## 0.4.2

### Patch Changes

- [#64](https://github.com/trueberryless/starlight-recipes/pull/64) [`487cf74`](https://github.com/trueberryless/starlight-recipes/commit/487cf7498a1263d4765bdb0c2864c4d4a63b1224) Thanks [@trueberryless](https://github.com/trueberryless)! - Fixes unnecessary `Entry docs → <id> was not found.` warnings for recipes without a translation.

- [#64](https://github.com/trueberryless/starlight-recipes/pull/64) [`487cf74`](https://github.com/trueberryless/starlight-recipes/commit/487cf7498a1263d4765bdb0c2864c4d4a63b1224) Thanks [@trueberryless](https://github.com/trueberryless)! - Updates `@distube/ytdl-core` to v5 to remove the deprecation warning shown when installing the plugin.
  
  The supported Node.js versions are now `^22.22.2 || ^24.15.0 || >=26.0.0`, as required by `@distube/ytdl-core`.

## 0.4.1

### Patch Changes

- [#62](https://github.com/trueberryless/starlight-recipes/pull/62) [`ad947ce`](https://github.com/trueberryless/starlight-recipes/commit/ad947ce1b7a390ad47aacd9f9220ec8f2c933ecc) Thanks [@trueberryless-bot](https://github.com/trueberryless-bot)! - Updates the repository links after the move from the `trueberryless-org` GitHub organization to the `trueberryless` account.

## 0.4.0

### Minor Changes

- [#53](https://github.com/trueberryless-org/starlight-recipes/pull/53) [`ab76d6b`](https://github.com/trueberryless-org/starlight-recipes/commit/ab76d6b94cbe0c9b8fb628e9ec195418964e94fe) Thanks [@trueberryless](https://github.com/trueberryless)! - Adds support for Astro v7, drops support for Astro v6.
  
  ⚠️ **BREAKING CHANGE:** The minimum supported version of Starlight is now `0.42.0`.
  
  Please follow the [upgrade guide](https://github.com/withastro/starlight/releases/tag/%40astrojs%2Fstarlight%400.42.0) to update your project.

### Patch Changes

- [#53](https://github.com/trueberryless-org/starlight-recipes/pull/53) [`ab76d6b`](https://github.com/trueberryless-org/starlight-recipes/commit/ab76d6b94cbe0c9b8fb628e9ec195418964e94fe) Thanks [@trueberryless](https://github.com/trueberryless)! - Fixes a build error when a global author with a local `picture` uses a configuration key that is not a valid JavaScript identifier, e.g. `john-doe`, or has a name containing double quotes.

- [#53](https://github.com/trueberryless-org/starlight-recipes/pull/53) [`ab76d6b`](https://github.com/trueberryless-org/starlight-recipes/commit/ab76d6b94cbe0c9b8fb628e9ec195418964e94fe) Thanks [@trueberryless](https://github.com/trueberryless)! - Fixes empty `yield.additional` entries being rendered as `undefined undefined` in the ingredients list and in the recipe structured data.

- [#53](https://github.com/trueberryless-org/starlight-recipes/pull/53) [`ab76d6b`](https://github.com/trueberryless-org/starlight-recipes/commit/ab76d6b94cbe0c9b8fb628e9ec195418964e94fe) Thanks [@trueberryless](https://github.com/trueberryless)! - Removes the `tinyduration`, `@astrojs/markdown-remark`, `@astrojs/mdx`, `astro-remote`, `mdast-util-mdx-expression`, and `unist-util-visit` dependencies and refactors internal logic to small pure functions for improved maintainability.

- [#53](https://github.com/trueberryless-org/starlight-recipes/pull/53) [`ab76d6b`](https://github.com/trueberryless-org/starlight-recipes/commit/ab76d6b94cbe0c9b8fb628e9ec195418964e94fe) Thanks [@trueberryless](https://github.com/trueberryless)! - Fixes recipe detection, local author pictures, and YouTube video metadata preprocessing for projects located in a directory whose path contains spaces or other characters that need to be URL-encoded.

## 0.3.0

### Minor Changes

- [`65bdd51`](https://github.com/trueberryless-org/starlight-recipes/commit/65bdd51f281268eb146c61cce4e5a957797df1d9) Thanks [@trueberryless](https://github.com/trueberryless)! - Add static rating frontmatter, as a replacement for the interactive rating functionality.

  Read more about this new feature under the [`rating` frontmatter field](https://starlight-recipes.netlify.app/guides/frontmatter/#rating).

- [#28](https://github.com/trueberryless-org/starlight-recipes/pull/28) [`5c60cb6`](https://github.com/trueberryless-org/starlight-recipes/commit/5c60cb6af7b3dd0411e1e7828eaaab70d8b3befb) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Remove the interactive rating feature due to potential security risks from Countify.xyz

  **⚠️ Potential breaking change**: If you were using the rating feature, make sure to follow these steps for a clean migration:
  1. Remove any server adapter if you do not need it for other parts of your Astro website, as this plugin no longer has any interactive features.
  2. Remove all usages of `Astro.locals.starlightRecipes.recipes[i].averageRating` from [recipes data](https://starlight-recipes.netlify.app/guides/recipes-data/), since they are no longer available.
  3. Delete the `STARLIGHT_RECIPES_RATING_SECRET` environment variable from local development and your hosting provider. It is no longer used.

## 0.2.1

### Patch Changes

- [#22](https://github.com/trueberryless-org/starlight-recipes/pull/22) [`c8468f5`](https://github.com/trueberryless-org/starlight-recipes/commit/c8468f53cdd0b3dff3586c460580cf0d7d4e5175) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Fix missing `/tags/` prefix in footer tag pill links

## 0.2.0

### Minor Changes

- [#11](https://github.com/trueberryless-org/starlight-recipes/pull/11) [`b7a1ae3`](https://github.com/trueberryless-org/starlight-recipes/commit/b7a1ae338202198928c77a3dd989ceebb376a450) Thanks [@trueberryless](https://github.com/trueberryless)! - Adds support for Astro v6, drops support for Astro v5.

  ⚠️ **BREAKING CHANGE:** The minimum supported version of Starlight is now `0.38.0`.

  Please follow the [upgrade guide](https://github.com/withastro/starlight/releases/tag/%40astrojs%2Fstarlight%400.38.0) to update your project.

- [#14](https://github.com/trueberryless-org/starlight-recipes/pull/14) [`a0c155b`](https://github.com/trueberryless-org/starlight-recipes/commit/a0c155b709c564c18f25d4848506f83cfdaef648) Thanks [@trueberryless](https://github.com/trueberryless)! - Replace package dotenv with Node natives.

## 0.1.1

### Patch Changes

- [#15](https://github.com/trueberryless-org/starlight-recipes/pull/15) [`ba4144a`](https://github.com/trueberryless-org/starlight-recipes/commit/ba4144a066325fe81962e2013b03c3bc8193e8c7) Thanks [@trueberryless](https://github.com/trueberryless)! - **⚠️ Security fix**: Do not expose `STARLIGHT_RECIPES_RATING_SECRET` secret to the client.

  The previous release bundled the namespace secret into the build output and the `0.1.0` version is therefore locked from downloads.

## 0.1.0

### Minor Changes

- [#2](https://github.com/trueberryless-org/starlight-recipes/pull/2) [`24544b2`](https://github.com/trueberryless-org/starlight-recipes/commit/24544b25d227ed2e1a98db48ca27f81304b1c350) Thanks [@trueberryless](https://github.com/trueberryless)! - Initial public release.

  ### Features
  - **Recipe schema** with cover images, dates, categories, cuisines (with country emoji flags), tags, and multi-author support
  - **Time & yield tracking** for preparation, cooking, servings, and calories
  - **Flexible ingredients & instructions** with optional images, step names, and per-step timing
  - **YouTube video integration** with automatic metadata fetching (thumbnails, duration, view count)
  - **Auto-generated taxonomy pages** for categories, cuisines, tags, and authors
  - **Interactive cooking mode** with step timers and progress checkboxes
  - **Rating system** API endpoint (requires server adapter)
  - **i18n support** with built-in translations
  - **SEO-optimized structured data** for Google Recipe rich results
  - **Configurable sidebar** with featured and popular recipes
