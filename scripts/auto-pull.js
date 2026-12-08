// Runs automatically before `npm run dev` (via the "predev" script).
// Pulls the latest code from GitHub and reinstalls packages if dependencies changed.
// It never blocks startup: if anything fails (offline, local edits, etc.) it warns and continues.

import { execSync } from "node:child_process";

const run = (cmd) => execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

try {
  run("git fetch --quiet");
  const behind = Number(run("git rev-list --count HEAD..@{u}"));

  if (behind === 0) {
    console.log("[auto-pull] Already up to date with GitHub.");
    process.exit(0);
  }

  console.log(`[auto-pull] ${behind} new commit(s) on GitHub. Pulling...`);
  const before = run("git rev-parse HEAD");
  run("git pull --ff-only");

  const changed = run(`git diff --name-only ${before} HEAD`).split("\n");
  if (changed.includes("package.json") || changed.includes("package-lock.json")) {
    console.log("[auto-pull] Dependencies changed. Running npm install...");
    execSync("npm install", { stdio: "inherit" });
  }

  console.log("[auto-pull] Done. Starting dev server.");
} catch (err) {
  const msg = (err.stderr || err.message || "").toString().trim().split("\n")[0];
  console.warn(`[auto-pull] Skipped: ${msg}`);
  console.warn("[auto-pull] (Common causes: no internet, or uncommitted local changes that conflict.)");
}
