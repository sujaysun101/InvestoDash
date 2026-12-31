import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

const failures = [];

const appShellNav = read("src/components/app-shell-nav.tsx");
if (!appShellNav.includes('href: "/dashboard"') || !appShellNav.includes('label: "Pipeline"')) {
  failures.push('App shell nav: "Pipeline" must link to /dashboard');
}
if (
  !appShellNav.includes('href: "/compare"') ||
  !appShellNav.includes('label: "Compare Deals"')
) {
  failures.push('App shell nav: "Compare Deals" must link to /compare');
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

const demoLogin = read("src/app/api/demo-login/route.ts");
if (!demoLogin.includes('redirectTo: "/dashboard"')) {
  failures.push("Demo login must redirect to /dashboard");
}

const postLoginPage = read("src/app/auth/post-login/page.tsx");
if (postLoginPage.includes('redirect("/compare")')) {
  failures.push("Post-login page must not redirect to /compare");
}

const postLoginResolver = read("src/features/auth/components/post-login-resolver.tsx");
if (postLoginResolver.includes('"/compare"')) {
  failures.push("Post-login resolver must not send users to /compare");
}

if (failures.length > 0) {
  console.error("Navigation checks failed:\n");
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}

console.log("Navigation checks passed.");