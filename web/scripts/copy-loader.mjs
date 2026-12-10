// Copies the loading animation from the repo's /loader folder (its single source) into
// public/loader, so the site serves it at /loader/... Runs before dev and build.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(web, "..", "loader");
const out = join(web, "public", "loader");

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const f of ["loader.js", "loader.css"]) cpSync(join(src, f), join(out, f));
cpSync(join(src, "assets"), join(out, "assets"), { recursive: true });
console.log("loader copied to public/loader");
