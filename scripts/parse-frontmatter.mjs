// Re-export the canonical frontmatter parser for Node validate scripts.
// The parser lives in scripts/ now that the Vue runtime is gone; Astro
// content collections parse frontmatter themselves at build time.
export { parseFrontmatter, stripFrontmatter } from './frontmatter.mjs'
