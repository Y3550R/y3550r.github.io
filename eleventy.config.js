export default function (eleventyConfig) {
  // Copy static assets straight to the output folder
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/images");

  // Rebuild when assets change during `npm start`
  eleventyConfig.addWatchTarget("src/css/");
  eleventyConfig.addWatchTarget("src/js/");

  // Hide files with `draft: true` in production builds only
  eleventyConfig.addPreprocessor("drafts", "*", (data, content) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") {
      return false;
    }
  });

  // Folder-based collections: writeup front matter also uses `tags` for its
  // own topic labels, which would override the directory-level `tags` value.
  eleventyConfig.addCollection("allProjects", (collectionApi) =>
    collectionApi.getFilteredByGlob("./src/projects/*.md")
  );
  eleventyConfig.addCollection("allWriteups", (collectionApi) =>
    collectionApi.getFilteredByGlob("./src/writeups/*.md")
  );

  // {{ items | newestFirst }} -> descending by date, undated entries last
  eleventyConfig.addFilter("newestFirst", (items = []) =>
    [...items].sort((a, b) => {
      const dateA = a.data?.date ? new Date(a.data.date).getTime() : 0;
      const dateB = b.data?.date ? new Date(b.data.date).getTime() : 0;
      return dateB - dateA;
    })
  );

  // {{ items | featured }} -> only items with `featured: true`
  eleventyConfig.addFilter("featured", (items = []) =>
    items.filter((item) => item.data?.featured === true)
  );

  // {{ items | head(3) }} -> first N entries
  eleventyConfig.addFilter("head", (items = [], count = 3) =>
    items.slice(0, count)
  );

  // Optional list fields: ignore Eleventy's directory-level string tags
  eleventyConfig.addFilter("asList", (value) =>
    Array.isArray(value) ? value : []
  );

  // {{ date | readableDate }} -> "1 Dec 2026"
  eleventyConfig.addFilter("readableDate", (value) =>
    new Date(value).toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    })
  );

  // {{ date | isoDate }} -> "2026-12-01" (for <time datetime="">)
  eleventyConfig.addFilter("isoDate", (value) =>
    new Date(value).toISOString().slice(0, 10)
  );

  return {
    dir: {
      input: "src",
      includes: "_includes",
      output: "_site",
    },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
    // "/" for a <username>.github.io repo; set PATH_PREFIX=/repo-name/ for a project site
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}
