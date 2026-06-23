import { defineConfig } from "vitepress";

function normalizeBase(value: string | undefined) {
  const raw = value && value.trim().length > 0 ? value.trim() : "/";
  const withLeadingSlash = raw.startsWith("/") ? raw : `/${raw}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}

export default defineConfig({
  lang: "en-US",
  title: "Jennifer-WolfMind Docs",
  description: "AI-native Werewolf showcase documentation, architecture, game flow, persistence, testing, and development sharing.",
  base: normalizeBase(process.env.PAGES_BASE),
  srcDir: "src",
  outDir: "../public",
  lastUpdated: true,
  ignoreDeadLinks: true,
  markdown: {
    toc: {
      level: [2, 3]
    }
  },
  themeConfig: {
    nav: [
      { text: "Home", link: "/" },
      { text: "Project", link: "/README" },
      { text: "Architecture", link: "/docs/architecture" },
      { text: "Sharing", link: "/docs/sharing/codex-goal-development-sharing" }
    ],
    sidebar: [
      {
        text: "Project",
        items: [
          { text: "Overview", link: "/README" },
          { text: "Jennifer Notes", link: "/README_Jennifer" },
          { text: "Project Information", link: "/docs/project-information" }
        ]
      },
      {
        text: "System Design",
        items: [
          { text: "Architecture", link: "/docs/architecture" },
          { text: "Game Flow and Storage", link: "/docs/game-flow-storage" },
          { text: "Prompt Design", link: "/docs/prompts" },
          { text: "Deployment", link: "/docs/deployment" }
        ]
      },
      {
        text: "AI-Native Practice",
        items: [
          { text: "Development Flow", link: "/docs/ai-native-flow" },
          { text: "Codex Goal Sharing", link: "/docs/sharing/codex-goal-development-sharing" },
          { text: "Test Strategy", link: "/docs/test-strategy" },
          { text: "Development History", link: "/docs/development-history" }
        ]
      }
    ],
    search: {
      provider: "local"
    },
    outline: {
      level: [2, 3],
      label: "On this page"
    },
    footer: {
      message: "Internal AI-native engineering challenge documentation for Jennifer-WolfMind.",
      copyright: "Generated from repository Markdown."
    },
    socialLinks: [
      { icon: "gitlab", link: "https://git.ringcentral.com/rc-ai-learning/jennifer-wolfmind" }
    ]
  }
});
