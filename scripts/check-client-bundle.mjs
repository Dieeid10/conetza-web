// Fails if a server secret ends up in the files the browser downloads (NFR-5).
// Run after `next build`, with the same environment variables the build used.
// Second barrier after `server-only`, which already stops the build on a wrong import.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const SECRETS = ["SUPABASE_SERVICE_ROLE_KEY", "IP_HASH_SECRET"];
const root = fileURLToPath(new URL("..", import.meta.url));
const directory = join(root, ".next", "static");

function fail(lines) {
  console.error(lines.join("\n"));
  process.exit(1);
}

// Without the values the check would pass without looking for anything.
const missing = SECRETS.filter((name) => !process.env[name]);
if (missing.length > 0) fail([`Missing environment variables: ${missing.join(", ")}`]);

let files;
try {
  files = readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
} catch {
  fail([`Cannot read ${relative(root, directory)}: run \`next build\` first.`]);
}
if (!files.some((file) => file.endsWith(".js"))) {
  fail([`No JavaScript in ${relative(root, directory)}: is the build complete?`]);
}

const leaks = files.flatMap((file) => {
  const content = readFileSync(file);
  return SECRETS.flatMap((name) => [
    ...(content.includes(name) ? [`${relative(root, file)}: name of ${name}`] : []),
    // Never print the value itself.
    ...(content.includes(process.env[name]) ? [`${relative(root, file)}: value of ${name}`] : []),
  ]);
});

if (leaks.length > 0) fail(["Server secrets found in the client bundle:", ...leaks]);
console.log(`Client bundle is clean (${files.length} files checked).`);
