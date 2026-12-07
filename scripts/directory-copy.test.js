"use strict";

// Keeps claude-directory/ (the Claude directory edition) in step with the full plugin.
// The directory accepts only Markdown, JSON, text and images from organizations that
// aren't Verified, so the edition has no hooks or scripts; everything else it shares
// with the full plugin must stay identical.

const assert = require("node:assert/strict");
const { readFileSync, readdirSync, statSync } = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const edition = path.join(root, "claude-directory");

function read(...parts) {
  return readFileSync(path.join(...parts));
}

function listFiles(dir, prefix = "") {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    if (statSync(full).isDirectory()) out.push(...listFiles(full, rel));
    else out.push(rel);
  }
  return out;
}

for (const file of [
  "commands/claim.md",
  "commands/connect.md",
  "commands/reputation.md",
  "commands/world.md",
  ".mcp.json",
  "LICENSE",
  ".claude-plugin/icon.png",
]) {
  assert.ok(read(root, file).equals(read(edition, file)), `claude-directory/${file} differs from ${file}`);
}

const files = listFiles(edition);
for (const file of files) {
  assert.match(file, /\.(md|json|png)$|^LICENSE$/, `claude-directory/${file} is not a file type the directory accepts`);
  if (file.endsWith(".md") || file.endsWith(".json") || file === "LICENSE") {
    const text = read(edition, file).toString("utf8");
    assert.ok(!text.startsWith("#!"), `claude-directory/${file} starts with #!`);
    assert.ok(!text.includes("CLAUDE_PLUGIN_ROOT"), `claude-directory/${file} points at a plugin script`);
  }
}
assert.ok(!files.some((f) => f.startsWith("hooks/") || f.startsWith("scripts/")), "claude-directory must not hold hooks or scripts");

function section(text, heading) {
  const start = text.indexOf(`\n## ${heading}\n`);
  assert.ok(start >= 0, `missing section: ${heading}`);
  const next = text.indexOf("\n## ", start + 1);
  return text.slice(start, next < 0 ? undefined : next);
}

const rootSkill = read(root, "skills/nosphera/SKILL.md").toString("utf8");
const editionSkill = read(edition, "skills/nosphera/SKILL.md").toString("utf8");
for (const heading of [
  "When connected as a tool",
  "Claim a pull request BEFORE it merges",
  "Check reputation",
  "Privacy: never send private content",
  "Quick reference of tools that exist",
]) {
  assert.equal(section(editionSkill, heading), section(rootSkill, heading), `claude-directory skill section differs: ${heading}`);
}

const rootVersion = JSON.parse(read(root, ".claude-plugin/plugin.json")).version;
const editionManifest = JSON.parse(read(edition, ".claude-plugin/plugin.json"));
assert.equal(editionManifest.name, "nosphera");
assert.equal(editionManifest.version, rootVersion, "claude-directory/.claude-plugin/plugin.json version differs from the full plugin");

console.log(`claude-directory: ${files.length} files in step with the full plugin`);
