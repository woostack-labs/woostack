import cloudflare from "@astrojs/cloudflare";
import { satteri } from "@astrojs/markdown-satteri";
import fumadocs from "@fumadocs/astro";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { getSiteOrigin } from "./lib/site-origin.mjs";

const moved = {
  "/docs/agent-teams": "/docs",
  "/docs/agent-teams/setup": "/docs/setup",
  "/docs/agent-teams/deliver-large-tasks": "/docs/factory/large-tasks",
  "/docs/agent-teams/steward": "/docs/roles/steward",
  "/docs/agent-teams/engineer": "/docs/roles/engineer",
  "/docs/agent-teams/reviewer": "/docs/roles/reviewer",
  "/docs/agent-teams/gatekeeper": "/docs/roles/gatekeeper",
  "/docs/agent-teams/sentinel": "/docs/roles/sentinel",
  "/docs/agent-teams/observer": "/docs/roles/observer",
  "/docs/autonomous-agents": "/docs",
  "/docs/guides/agent-teams": "/docs/setup",
  "/docs/agent-teams/two-agent-team": "/docs/setup",
  "/docs/agent-teams/chief-of-staff": "/docs/roles/steward",
  "/docs/agent-teams/cto": "/docs/roles/steward",
  "/docs/agent-teams/senior-engineer": "/docs/roles/engineer",
  "/docs/agent-teams/junior-engineer": "/docs/roles/engineer",
  "/docs/agent-teams/shared-wiki": "/docs/factory/cost#keep-instructions-small",
  "/docs/agent-teams/project-group-chats": "/docs/factory/how-work-moves",
  "/docs/hermes": "/docs",
  "/docs/concepts/building-rules": "/docs/skills#authority-boundaries",
};

export default defineConfig({
  // Build-time only: metadata never follows request headers.
  site: getSiteOrigin().origin,
  output: "server",
  trailingSlash: "never",
  build: { format: "file" },
  redirects: Object.fromEntries(
    Object.entries(moved).map(([from, destination]) => [from, { status: 308, destination }]),
  ),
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
