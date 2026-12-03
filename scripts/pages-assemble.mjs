// Assemble the Cloudflare Pages output directory from the OpenNext build.
// Usage: node scripts/pages-assemble.mjs
//   Reads .open-next/ (produced by `npm run pages:build`) and writes .pages/:
//     - .open-next/assets/*        -> .pages/            (static files, incl. _next/)
//     - .open-next/worker.js       -> .pages/_worker.js  (Pages Functions worker)
//     - .open-next/cloudflare/,
//       .open-next/middleware/,
//       .open-next/server-functions/,
//       .open-next/.build/         -> .pages/<same>       (relative imports of _worker.js)
// Deploy with: npx wrangler pages deploy .pages --project-name lotterysambad24
// (or `npm run pages:deploy`). The Pages project name "lotterysambad24" gives
// the free URL https://lotterysambad24.pages.dev. NOTE: www.lotterysambad.pages.dev
// is NOT possible — Cloudflare only gives <project-name>.pages.dev for free.
import { cpSync, existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const openNext = join(root, ".open-next");
const out = join(root, ".pages");

if (!existsSync(join(openNext, "worker.js"))) {
  console.error("Missing .open-next/worker.js — run `npm run pages:build` first.");
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

cpSync(join(openNext, "assets"), out, { recursive: true });
for (const dir of ["cloudflare", "middleware", "server-functions", ".build"]) {
  const src = join(openNext, dir);
  if (existsSync(src)) cpSync(src, join(out, dir), { recursive: true });
}
cpSync(join(openNext, "worker.js"), join(out, "_worker.js"));

console.log(`Pages output assembled in ${out} — deploy with: npx wrangler pages deploy .pages --project-name lotterysambad24`);
