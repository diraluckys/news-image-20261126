// main.ts — news-image-20261126 entry program (Node 22, stdlib only, no network).
// The newspaper image is entry.png in this repo; this program copies it to
// the output directory as entry.png, byte for byte.
// Determinism: the copy is a pure byte copy of a fixed asset, so every run
// writes identical output. Two guards protect the copy: the destination must
// match the source in both size and SHA-256 digest — if either differs, the
// run fails loudly instead of submitting a corrupt image.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const source = join(repoDir, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function sha256(filePath: string): string {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

if (!existsSync(source)) {
  throw new Error(`entry.png not found in ${repoDir}`);
}
mkdirSync(outDir, { recursive: true });
const destination = join(outDir, "entry.png");
copyFileSync(source, destination);

// Guard: the copied file must match the source in size and SHA-256 digest.
const sourceSize = statSync(source).size;
const destSize = statSync(destination).size;
if (destSize !== sourceSize) {
  throw new Error(
    `entry.png copy incomplete: wrote ${destSize} bytes, expected ${sourceSize}`,
  );
}
if (sha256(destination) !== sha256(source)) {
  throw new Error("entry.png copy failed integrity check: SHA-256 mismatch");
}
