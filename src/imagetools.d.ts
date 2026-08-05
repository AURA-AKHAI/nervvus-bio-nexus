/**
 * Type declarations for vite-imagetools query imports used in this project.
 * The package does not ship a `client` types entry, so we declare the exact
 * query shapes we consume.
 */

/** Responsive srcset string: import srcset from "./img.jpg?w=768;1280&format=avif&as=srcset" */
declare module "*&as=srcset" {
  const srcset: string;
  export default srcset;
}

/** Single transformed image URL: import img from "./img.jpg?w=1280&format=jpeg" */
declare module "*&format=jpeg" {
  const src: string;
  export default src;
}

declare module "*&format=webp" {
  const src: string;
  export default src;
}

/** Tiny inline placeholder (data URI): import lqip from "./img.jpg?w=24&format=webp" */
declare module "*?w=24&format=webp" {
  const src: string;
  export default src;
}
