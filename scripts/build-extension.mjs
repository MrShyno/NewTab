import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const apiDir = path.join(root, "app", "api");
const apiHold = path.join(root, ".api-hold");
const outDir = path.join(root, "out");
const distDir = path.join(root, "dist-extension");

const TEXT_EXTENSIONS = new Set([".css", ".html", ".js", ".json", ".txt", ".map"]);

const CONTENT_REWRITES = [
  ["/_next/", "/next/"],
  ["/_not-found", "/not-found"],
  ["`__next${", "`next${"],
  ["__next.__PAGE__", "next.__PAGE__"],
  ["__next._tree", "next._tree"],
  ["__next._not-found", "next._not-found"],
  ["_ssgManifest", "ssgManifest"],
  ["_buildManifest", "buildManifest"],
  ["_clientMiddlewareManifest", "clientMiddlewareManifest"],
];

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

function walk(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    files.push(fullPath);
    if (entry.isDirectory()) walk(fullPath, files);
  }
  return files;
}

function chromeSafeName(name) {
  if (!name.startsWith("_")) return name;
  const stripped = name.replace(/^_+/, "");
  if (!stripped) {
    throw new Error(`Cannot rename reserved extension path "${name}"`);
  }
  return stripped;
}

function rewriteReservedContent(dir) {
  for (const filePath of walk(dir)) {
    if (!statSync(filePath).isFile()) continue;
    if (!TEXT_EXTENSIONS.has(path.extname(filePath))) continue;
    const original = readFileSync(filePath, "utf8");
    let next = original;
    for (const [from, to] of CONTENT_REWRITES) {
      next = next.split(from).join(to);
    }
    if (next !== original) writeFileSync(filePath, next);
  }
}

function renameReservedPaths(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const currentPath = path.join(dir, entry.name);
    if (entry.isDirectory()) renameReservedPaths(currentPath);

    const safeName = chromeSafeName(entry.name);
    if (safeName === entry.name) continue;

    const nextPath = path.join(dir, safeName);
    if (existsSync(nextPath)) {
      throw new Error(`Cannot rename ${currentPath} to ${nextPath}: target already exists`);
    }
    renameSync(currentPath, nextPath);
  }
}

function assertChromeSafeTree(dir) {
  for (const filePath of walk(dir)) {
    const relative = path.relative(dir, filePath);
    for (const segment of relative.split(path.sep)) {
      if (segment.startsWith("_")) {
        throw new Error(`Chrome reserved path remains in extension package: ${relative}`);
      }
    }
  }
}

function extractInlineScripts(dir) {
  for (const filePath of walk(dir)) {
    if (!filePath.endsWith(".html") || !statSync(filePath).isFile()) continue;

    const relativeDir = path.relative(dir, path.dirname(filePath)).split(path.sep).filter(Boolean);
    const pageKey = path.basename(filePath, ".html");
    const html = readFileSync(filePath, "utf8");
    let count = 0;

    const nextHtml = html.replace(
      /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
      (full, attrs, body) => {
        if (/\ssrc\s*=/.test(attrs) || !body.trim()) return full;
        count += 1;
        const fileName = `script-${count}.js`;
        const outDir = path.join(dir, "inline", ...relativeDir, pageKey);
        mkdirSync(outDir, { recursive: true });
        writeFileSync(path.join(outDir, fileName), body);
        const src = `/${["inline", ...relativeDir, pageKey, fileName].join("/")}`;
        return `<script${attrs} src="${src}"></script>`;
      },
    );

    if (nextHtml !== html) writeFileSync(filePath, nextHtml);
  }
}

function assertNoInlineScripts(dir) {
  for (const filePath of walk(dir)) {
    if (!filePath.endsWith(".html") || !statSync(filePath).isFile()) continue;
    const html = readFileSync(filePath, "utf8");
    const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    let match;
    while ((match = re.exec(html))) {
      if (!/\ssrc\s*=/.test(match[1]) && match[2].trim()) {
        throw new Error(`Inline script remains in ${path.relative(dir, filePath)}`);
      }
    }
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

  rewriteReservedContent(distDir);
  renameReservedPaths(distDir);
  extractInlineScripts(distDir);
  assertChromeSafeTree(distDir);
  assertNoInlineScripts(distDir);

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
