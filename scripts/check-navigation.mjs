import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

const failures = [];

const appShell = read("src/components/app-shell.tsx");
if (!appShell.includes('href="/dashboard">Pipeline')) {
  failures.push('App shell: "Pipeline" nav must link to /dashboard');
}
if (!appShell.includes('href="/compare">Compare Deals')) {
  failures.push('App shell: "Compare Deals" nav must link to /compare');
}

const dashboardPage = read("src/app/dashboard/page.tsx");
if (dashboardPage.includes('redirect("/compare")')) {
  failures.push("/dashboard must render the pipeline, not redirect to /compare");
}
if (!dashboardPage.includes("DealBoard")) {
  failures.push("/dashboard must render DealBoard");
}

const dealRoom = read("src/features/deals/components/deal-room.tsx");
if (dealRoom.includes('href="/"') && dealRoom.includes("Back to pipeline")) {
  failures.push("Deal room back link must point to /dashboard");
}

if (failures.length > 0) {
  console.error("Navigation checks failed:\n");
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}

console.log("Navigation checks passed.");