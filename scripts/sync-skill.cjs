#!/usr/bin/env node

// Consumes the canonical "create a new Jay project" skill authored in the create-jay package
// (its logical home — create-jay is what creates a new Jay project) and places it under this
// site's published-skills folder (`src/skills/jay/SKILL.md`). The @jay-framework/agent-skills
// plugin (`jay-stack run agent-skills/publish-skills`) then packages it + digests it into
// /.well-known/agent-skills/. The website authors nothing here — it only consumes + publishes
// (DL#216). The skill is a focused bootstrapping playbook, deliberately NOT the create-jay
// scaffold template and NOT a duplicate of the in-project CLAUDE.md / agent-kit.
//
// Source of truth is the jay repo on GitHub — this clones the skill from there (sparsely,
// like sync:design-log), caching the commit hash and skipping re-clone when up to date. Pass
// --force to re-sync regardless. For local development against a working copy, pass an explicit
// path to the SKILL.md as the first argument to read it directly (no clone).

const fs = require("fs");
const path = require("path");
const os = require("os");
const { execSync } = require("child_process");

const SCRIPT_DIR = __dirname;
const ROOT_DIR = path.resolve(path.join(SCRIPT_DIR, ".."));

// ── Source (jay repo) ──
const REPO_URL = "https://github.com/jay-framework/jay.git";
const BRANCH = "main";
// Folder (within the repo) to sparse-checkout, and the SKILL.md inside it.
const SKILL_DIR_IN_REPO = "packages/jay-stack/create-jay/skills/jay";
const SKILL_FILE = "SKILL.md";

const DEST_SKILL = path.join(ROOT_DIR, "src", "skills", "jay", SKILL_FILE);
const SYNC_HASH_FILE = path.join(ROOT_DIR, "src", "skills", "jay", ".sync-hash");

const args = process.argv.slice(2);
const forceSync = args.includes("--force");
// First non-flag argument, if any, is an explicit local SKILL.md to read directly.
const localOverride = args.find((a) => !a.startsWith("-"));

const colors = {
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  reset: "\x1b[0m",
};

// ── Helpers ──

function getRemoteHash(repoUrl, branch) {
  const output = execSync(`git ls-remote ${repoUrl} refs/heads/${branch}`, {
    encoding: "utf-8",
    timeout: 15000,
  });
  const hash = output.split(/\s/)[0];
  if (!hash) {
    throw new Error(`Could not resolve HEAD for ${repoUrl}`);
  }
  return hash;
}

function getStoredHash(hashFile) {
  try {
    return fs.readFileSync(hashFile, "utf-8").trim();
  } catch {
    return null;
  }
}

// Guard the SKILL.md contract the publisher/validator enforce (agent-skills-discovery v0.2.0):
// the frontmatter must carry name + description.
function validateSkill(content, source) {
  if (
    !/^---[\s\S]*?\bname:\s*\S/m.test(content) ||
    !/\bdescription:\s*\S/.test(content)
  ) {
    console.log(
      `${colors.red}Error: source skill (${source}) is missing required name/description frontmatter${colors.reset}`,
    );
    process.exit(1);
  }
}

function writeSkill(content, source) {
  fs.mkdirSync(path.dirname(DEST_SKILL), { recursive: true });
  fs.writeFileSync(DEST_SKILL, content);
  console.log(
    `${colors.cyan}[jay]${colors.reset} ${path.relative(ROOT_DIR, DEST_SKILL)} ${colors.green}←${colors.reset} ${source}`,
  );
}

// ── Local override (dev against a working copy) ──

function syncLocal(sourcePath) {
  const resolved = path.resolve(sourcePath);
  console.log(`${colors.cyan}[jay]${colors.reset} local: ${resolved}`);
  if (!fs.existsSync(resolved)) {
    console.log(`${colors.red}Error: skill not found at ${resolved}${colors.reset}`);
    process.exit(1);
  }
  const content = fs.readFileSync(resolved, "utf-8");
  validateSkill(content, resolved);
  writeSkill(content, resolved);
}

// ── Git sync (default) ──

function syncRepo() {
  console.log(`${colors.cyan}[jay]${colors.reset} ${REPO_URL}`);

  const remoteHash = getRemoteHash(REPO_URL, BRANCH);
  const storedHash = getStoredHash(SYNC_HASH_FILE);

  if (!forceSync && remoteHash === storedHash && fs.existsSync(DEST_SKILL)) {
    console.log(
      `  ${colors.green}Already up to date${colors.reset} (${remoteHash.slice(0, 8)})`,
    );
    return;
  }

  console.log(
    `  Remote: ${remoteHash.slice(0, 8)}${storedHash ? `, local: ${storedHash.slice(0, 8)}` : " (no local hash)"}`,
  );
  console.log("  Cloning...");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "jay-skill-"));

  try {
    execSync(
      `git clone --depth 1 --filter=blob:none --sparse "${REPO_URL}" "${tmpDir}"`,
      { stdio: "pipe", timeout: 60000 },
    );
    execSync(`git sparse-checkout set ${SKILL_DIR_IN_REPO}`, {
      cwd: tmpDir,
      stdio: "pipe",
      timeout: 15000,
    });

    const sourceFile = path.join(tmpDir, SKILL_DIR_IN_REPO, SKILL_FILE);
    if (!fs.existsSync(sourceFile)) {
      console.log(
        `${colors.red}Error: ${SKILL_DIR_IN_REPO}/${SKILL_FILE} not found in repo${colors.reset}`,
      );
      process.exit(1);
    }

    const content = fs.readFileSync(sourceFile, "utf-8");
    validateSkill(content, `${REPO_URL}:${SKILL_DIR_IN_REPO}/${SKILL_FILE}`);
    writeSkill(content, `${REPO_URL} (${remoteHash.slice(0, 8)})`);

    fs.mkdirSync(path.dirname(SYNC_HASH_FILE), { recursive: true });
    fs.writeFileSync(SYNC_HASH_FILE, remoteHash + "\n");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// ── Main ──

function main() {
  console.log(`${colors.yellow}Skill Sync${colors.reset}\n`);

  if (localOverride) {
    syncLocal(localOverride);
  } else {
    syncRepo();
  }

  console.log(`\n${colors.green}Done.${colors.reset}`);
}

if (require.main === module) {
  main();
}
