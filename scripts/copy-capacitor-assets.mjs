import { access, cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const candidates = [".output/public", "dist/client", "dist", "build"];
let source = null;

for (const candidate of candidates) {
  const directory = path.join(root, candidate);
  try {
    await access(path.join(directory, "index.html"));
    source = directory;
    break;
  } catch {
    // Continue until the actual framework output is found.
  }
}

if (!source) {
  throw new Error(`Could not find a static app bundle containing index.html. Checked: ${candidates.join(", ")}`);
}

const destination = path.join(root, "www");
await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
await cp(source, destination, { recursive: true });
console.log(`Copied ${path.relative(root, source)} into www/ for the standalone Android app.`);
