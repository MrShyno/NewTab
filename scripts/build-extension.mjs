import { cpSync, existsSync, mkdirSync, rmSync, renameSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const apiDir = path.join(root, "app", "api");
const apiHold = path.join(root, ".api-hold");
const outDir = path.join(root, "out");
const distDir = path.join(root, "dist-extension");

function run(command, args, env = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: true,
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed`);
  }
}

try {
  if (existsSync(apiDir)) {
    if (existsSync(apiHold)) rmSync(apiHold, { recursive: true, force: true });
    renameSync(apiDir, apiHold);
  }

  run("npx", ["next", "build"], { BUILD_TARGET: "extension" });

  if (!existsSync(outDir)) {
    throw new Error("Static export folder out/ was not created");
  }

  rmSync(distDir, { recursive: true, force: true });
  mkdirSync(distDir, { recursive: true });
  cpSync(outDir, distDir, { recursive: true });
  cpSync(path.join(root, "extension", "manifest.json"), path.join(distDir, "manifest.json"));

  const indexHtml = path.join(distDir, "index.html");
  if (!existsSync(indexHtml)) {
    throw new Error("Expected dist-extension/index.html for chrome_url_overrides.newtab");
  }

  console.log("Extension package ready at dist-extension/");
} finally {
  if (existsSync(apiHold)) {
    if (existsSync(apiDir)) rmSync(apiDir, { recursive: true, force: true });
    renameSync(apiHold, apiDir);
  }
}
