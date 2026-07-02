import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import process from "node:process";

const repoRoot = process.cwd();
const sourceDir = path.join(repoRoot, "skills", "cenno");
const repoLocalTarget = path.join(repoRoot, ".codex", "skills", "cenno");
const globalTarget = path.join(os.homedir(), ".codex", "skills", "cenno");

function usage() {
  console.error(
    "Usage: node scripts/sync-codex-skill.mjs [--repo-local|--global|--target <path>]",
  );
}

function resolveTarget(argv) {
  if (argv.includes("--global")) return globalTarget;
  const targetIndex = argv.indexOf("--target");
  if (targetIndex !== -1) {
    const raw = argv[targetIndex + 1];
    if (!raw) {
      usage();
      process.exit(1);
    }
    return path.resolve(repoRoot, raw);
  }
  return repoLocalTarget;
}

async function main() {
  const targetDir = resolveTarget(process.argv.slice(2));
  const sourceStat = await fs.stat(sourceDir).catch(() => null);
  if (!sourceStat?.isDirectory()) {
    throw new Error(`Missing source skill directory: ${sourceDir}`);
  }

  await fs.rm(targetDir, { recursive: true, force: true });
  await fs.mkdir(path.dirname(targetDir), { recursive: true });
  await fs.cp(sourceDir, targetDir, { recursive: true });

  console.log(`Synced Codex skill: ${sourceDir} -> ${targetDir}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
