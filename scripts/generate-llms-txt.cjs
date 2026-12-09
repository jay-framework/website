#!/usr/bin/env node

// Writes public/llms.txt — a curated index for AI agents (https://llmstxt.org).
// Having an authored public/llms.txt makes the build skip its generated one, which
// lists every page instance (all ~360 design-log entries) and grows past what Wix's
// txt-file API accepts. Docs are listed in full; design logs only by their indexes.
// Run after sync:docs so new agent-kit docs are picked up.

const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const ROOT_DIR = path.resolve(path.join(__dirname, ".."));
const DOCS_DIR = path.join(ROOT_DIR, "content", "docs");
const OUTPUT = path.join(ROOT_DIR, "public", "llms.txt");

// Link the markdown twins (DL#257) instead of the HTML pages. Off until the
// wix-deploy entry serves `.md` URLs — today they 404 on the deployed site.
const LINK_MARKDOWN = false;

// `summary` describes the role in the "Documentation for agents" section.
const ROLE_SECTIONS = [
  {
    role: "designer",
    label: "Designer docs",
    entry: "instructions",
    entryTitle: "Designer instructions",
    summary:
      "Build the UI as jay-html pages bound to plugin contracts: bindings, components, styling, routing, accessibility and validation.",
  },
  {
    role: "developer",
    label: "Developer docs",
    entry: "instructions",
    entryTitle: "Developer instructions",
    summary:
      "Set up the project, configure plugins, write page components and page contracts, and build shared headless components.",
  },
  {
    role: "plugin",
    label: "Plugin developer docs",
    entry: "instructions",
    entryTitle: "Plugin developer instructions",
    summary:
      "Create reusable plugins: contracts, headless components, server actions, services and plugin-provided routes.",
  },
  {
    role: "devops",
    label: "DevOps docs",
    entry: "instructions",
    entryTitle: "DevOps instructions",
    summary:
      "Build, deploy and serve in production (self-hosted, CDN or Wix BaaS), and invalidate pages when data changes.",
  },
  {
    role: "contracts",
    label: "Contracts",
    entry: "guide",
    entryTitle: "Contracts guide",
    summary:
      "Author .jay-contract files: the data shape, interactions and rendering phases shared by every role.",
  },
];

const AGENT_KIT_INTRO = [
  "The Agent Kit is Jay's documentation, written for AI agents and readable by humans. Instead of explaining concepts,",
  "it gives specification-style instructions for one role at a time, so each agent gets only what its task needs.",
  "In a Jay Stack project, generate it into `agent-kit/` with the project's own plugin contracts and references:",
  "",
  "```bash",
  "jay-stack setup",
  "jay-stack agent-kit",
  "```",
  "",
  "`setup` initializes the project's plugins and services; `agent-kit` then writes the role guides plus contracts that",
  "reflect the project's configured plugins. Read `agent-kit/plugins-index.yaml` and your role's `INSTRUCTIONS.md` first.",
  "The published versions of the role guides are:",
];

const START_LINKS = [
  {
    path: "/get-started",
    title: "Get started",
    description:
      "Scaffold a Jay Stack project with one command, then build it with AI agents.",
  },
  {
    path: "/aiditor-intro",
    title: "AIditor",
    description:
      "The visual editor: live preview, point-and-shoot annotations, Add Menu and agent integration.",
  },
  {
    path: "/ecosystem",
    title: "Ecosystem",
    description: "Templates, plugins and tools for Jay Stack projects.",
  },
];

const OPTIONAL_LINKS = [
  {
    path: "/design-log/jay/index",
    title: "Framework design log index",
    description:
      "Every architecture decision of the Jay framework, by number and status.",
  },
  {
    path: "/design-log/website/index",
    title: "Website design log index",
    description: "Design decisions for this site.",
  },
  {
    path: "/design-log",
    title: "Design log methodology",
    description: "How design logs are written, and the Wix integration logs.",
  },
];

// Descriptions are plain text. HTML tags in them (`<details>`) get the txt-file
// upload blocked by Wix's firewall (HTTP 403), so keep only the tag name.
function stripTags(text) {
  return text.replace(/<\/?([a-zA-Z][\w-]*)[^>]*>/g, "$1");
}

function readSite() {
  const config = yaml.load(
    fs.readFileSync(path.join(ROOT_DIR, ".jay"), "utf8"),
  );
  return config.site;
}

function readDoc(file) {
  const text = fs.readFileSync(file, "utf8");
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  const meta = fm ? yaml.load(fm[1]) : {};
  const body = fm ? text.slice(fm[0].length) : text;
  // The H1 is the doc's own name; the frontmatter title is length-budgeted for SEO.
  const h1 = body.match(/^# (.+)$/m);
  return {
    title: (h1 ? h1[1] : meta.title || "").trim(),
    description: stripTags((meta.description || "").trim()),
  };
}

function docLinks(role, entry, entryTitle) {
  const dir = path.join(DOCS_DIR, role);
  const docs = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => ({
      path: `/docs/${role}/${f.slice(0, -3)}`,
      slug: f.slice(0, -3),
      ...readDoc(path.join(dir, f)),
    }));
  const first = docs
    .filter((d) => d.slug === entry)
    .map((d) => ({ ...d, title: entryTitle }));
  const rest = docs
    .filter((d) => d.slug !== entry)
    .sort((a, b) => a.title.localeCompare(b.title));
  return [...first, ...rest];
}

function linkLine(base, link) {
  const url = `${base}${link.path}${LINK_MARKDOWN ? ".md" : ""}`;
  return `- [${link.title}](${url})${link.description ? `: ${link.description}` : ""}`;
}

function main() {
  const site = readSite();
  const base = site.baseUrl.replace(/\/$/, "");
  const lines = [`# ${site.name}`, ""];
  if (site.description) lines.push(`> ${site.description}`, "");
  lines.push(
    "Jay is an AI-native full-stack web framework. Pages are declarative jay-html templates bound to typed contracts;",
    "logic lives in TypeScript components and plugins.",
    "",
  );

  const section = (title, links) => {
    lines.push(`## ${title}`, "", ...links.map((l) => linkLine(base, l)), "");
  };
  section("Getting started", START_LINKS);
  const roleLinks = ROLE_SECTIONS.map(
    ({ role, entry, entryTitle, summary }) => ({
      path: `/docs/${role}/${entry}`,
      title: entryTitle,
      description: summary,
    }),
  );
  lines.push(
    "## Documentation for agents",
    "",
    ...AGENT_KIT_INTRO,
    "",
    linkLine(base, {
      path: "/docs",
      title: "Agent Kit overview",
      description: "How the kit is organized and generated.",
    }),
    ...roleLinks.map((l) => linkLine(base, l)),
    "",
  );
  let count = START_LINKS.length + OPTIONAL_LINKS.length + roleLinks.length + 1;
  for (const { role, label, entry, entryTitle } of ROLE_SECTIONS) {
    const links = docLinks(role, entry, entryTitle);
    count += links.length;
    section(label, links);
  }
  section("Optional", OPTIONAL_LINKS);

  fs.writeFileSync(OUTPUT, lines.join("\n").replace(/\n+$/, "\n"));
  const kb = (fs.statSync(OUTPUT).size / 1024).toFixed(1);
  console.log(
    `llms.txt: ${count} links, ${kb} KB → ${path.relative(ROOT_DIR, OUTPUT)}`,
  );
}

main();
