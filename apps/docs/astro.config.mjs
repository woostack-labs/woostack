import cloudflare from "@astrojs/cloudflare";
import { satteri } from "@astrojs/markdown-satteri";
import fumadocs from "@fumadocs/astro";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { getSiteOrigin } from "./lib/site-origin.mjs";

export default defineConfig({
  // Build-time only: metadata never follows request headers.
  site: getSiteOrigin().origin,
  output: "server",
  trailingSlash: "never",
  build: { format: "file" },
  // Every route sets `prerender`; the Worker only negotiates Markdown. No sessions or Images binding.
  session: false,
  adapter: cloudflare({ imageService: "passthrough", prerenderEnvironment: "node" }),
  // Keep authored quotes and dashes as written, like the Markdown output.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
  integrations: [
    fumadocs({
      components: "./components/mdx.tsx",
      includeProcessedMarkdown: { output: "string" },
    }),
  ],
  server: { port: 3000 },
  vite: { plugins: [tailwindcss()] },
});
