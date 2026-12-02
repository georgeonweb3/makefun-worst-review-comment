// The Worst Review Comment, One Line — make.fun program/v1 entry (Node 22).
// Tournament winner C (5-0); extra-mile variant won H2H on brutality/truth ("didn't fix") and ships.
// Finisher pass: gate hardened (control chars, padding, UTF-8 byte length) without changing the shipped line.
// The brief is a CODE REVIEW comment left on a pull request; the guard below keeps the line about the change.
// Writes the line to $MAKEFUN_OUTPUT_DIR/entry.txt (fallback /output).

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const REVIEW_LINE =
  "You didn't fix the bug, you renamed it, gave it a helper, and now it has friends.";

const CHAR_LIMIT = 140;
const WORD_LIMIT = 20;

function assertGate(candidate: string): void {
  const trimmed = candidate.trim();
  if (trimmed.length === 0) throw new Error("gate: entry is empty");
  if (candidate !== trimmed) throw new Error("gate: entry has padding whitespace");
  if (/[\n\r]/.test(candidate)) throw new Error("gate: entry must be a single line");
  if (/[\u0000-\u001f\u007f]/.test(candidate)) throw new Error("gate: entry has control characters");
  if (candidate.length > CHAR_LIMIT) {
    throw new Error(`gate: ${candidate.length} chars exceeds ${CHAR_LIMIT}`);
  }
  const byteLength = Buffer.byteLength(candidate, "utf8");
  if (byteLength > CHAR_LIMIT) {
    throw new Error(`gate: ${byteLength} UTF-8 bytes exceeds ${CHAR_LIMIT}`);
  }
  const wordCount = trimmed.split(/\s+/).length;
  if (wordCount > WORD_LIMIT) {
    throw new Error(`gate: ${wordCount} words exceeds ${WORD_LIMIT}`);
  }
  // Brief guard: a review comment on a pull request, addressed to the change's author about the change.
  if (!/\bbug\b/i.test(trimmed)) {
    throw new Error("brief: entry must be about the change under review");
  }
  if (!/^you\b/i.test(trimmed)) {
    throw new Error("brief: entry must address the change's author");
  }
}

function emitEntry(): void {
  assertGate(REVIEW_LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  const staging = join(outDir, ".entry.txt.tmp");
  writeFileSync(staging, REVIEW_LINE, "utf8");
  renameSync(staging, target);
  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== REVIEW_LINE) throw new Error("verify: entry.txt content mismatch");
  assertGate(onDisk);
}

emitEntry();
