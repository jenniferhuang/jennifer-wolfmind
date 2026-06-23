#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const docsSiteDir = path.join(rootDir, "docs-site");
const srcDir = path.join(docsSiteDir, "src");

const coreDocs = [
  ["README.md", "Project Overview", "/README"],
  ["README_Jennifer.md", "Jennifer Notes", "/README_Jennifer"]
];

const projectDocs = [
  ["docs/project-information.md", "Project Information", "/docs/project-information"],
  ["docs/architecture.md", "Architecture", "/docs/architecture"],
  ["docs/game-flow-storage.md", "Game Flow and Storage", "/docs/game-flow-storage"],
  ["docs/deployment.md", "Deployment", "/docs/deployment"],
  ["docs/prompts.md", "Prompt Design", "/docs/prompts"],
  ["docs/ai-native-flow.md", "AI-Native Flow", "/docs/ai-native-flow"],
  ["docs/test-strategy.md", "Test Strategy", "/docs/test-strategy"],
  ["docs/development-history.md", "Development History", "/docs/development-history"],
  ["docs/sharing/codex-goal-development-sharing.md", "Codex Goal Sharing", "/docs/sharing/codex-goal-development-sharing"]
];

async function exists(target) {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

async function copyFileIfExists(source, target) {
  if (!(await exists(source))) return false;
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.copyFile(source, target);
  return true;
}

function cardGrid(items) {
  return `<div class="doc-card-grid">
${items
  .map(
    (item) => `<a class="doc-card" href="${item.href}">
  <strong>${item.title}</strong>
  <span>${item.description}</span>
</a>`
  )
  .join("\n")}
</div>`;
}

async function copyMarkdown() {
  await fs.rm(srcDir, { recursive: true, force: true });
  await fs.mkdir(srcDir, { recursive: true });

  for (const [source] of [...coreDocs, ...projectDocs]) {
    await copyFileIfExists(path.join(rootDir, source), path.join(srcDir, source));
  }
}

async function writeDocsIndex() {
  const items = [...coreDocs, ...projectDocs]
    .map(([, title, link]) => `- [${title}](${link})`)
    .join("\n");
  await fs.mkdir(path.join(srcDir, "docs"), { recursive: true });
  await fs.writeFile(path.join(srcDir, "docs", "index.md"), `# Documentation Index\n\n${items}\n`);
}

async function writeHomePage() {
  const content = `---
layout: home

hero:
  name: Jennifer-WolfMind
  text: AI Werewolf with Host and Agents
  tagline: A playable AI-native engineering challenge project with multiplayer rooms, deterministic AI agents, persisted game cycles, CI/CD, and generated docs.
  actions:
    - theme: brand
      text: Open App
      link: http://wolfmind.int.rclabenv.com/
    - theme: alt
      text: Project README
      link: /README
    - theme: alt
      text: Codex Goal Sharing
      link: /docs/sharing/codex-goal-development-sharing
---

## Project Map

${cardGrid([
  {
    title: "Project Information",
    href: "/docs/project-information",
    description: "Public app URL, docs URL, repository, and challenge scope."
  },
  {
    title: "Architecture",
    href: "/docs/architecture",
    description: "Backend, frontend, rules engine, AI host, NPC agent, persistence, CI/CD, and deployment components."
  },
  {
    title: "Game Flow and Storage",
    href: "/docs/game-flow-storage",
    description: "Room lifecycle, phase transitions, persisted game cycles, hidden-role serialization, and storage limits."
  },
  {
    title: "AI-Native Development Sharing",
    href: "/docs/sharing/codex-goal-development-sharing",
    description: "Goal-driven SDLC workflow, agent roles, testable commits, validation gates, and lessons for adoption."
  },
  {
    title: "Test Strategy",
    href: "/docs/test-strategy",
    description: "Unit tests, type checks, build checks, Compose validation, Pages build, and deployment verification."
  },
  {
    title: "Deployment",
    href: "/docs/deployment",
    description: "Public runtime, protected CI variables, Docker images, and manual deploy job contract."
  }
])}
`;
  await fs.writeFile(path.join(srcDir, "index.md"), content);
}

await copyMarkdown();
await writeDocsIndex();
await writeHomePage();
