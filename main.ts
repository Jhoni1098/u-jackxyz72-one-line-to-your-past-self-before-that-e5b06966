// One Line to Your Past Self Before That Trade — entry program.
// Writes one line (the warning to your past self) to /output/entry.txt,
// deterministically.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The line: a warning to your past self before opening a 100x long.
const ENTRY =
  "Don't open that 100x long: the candle you're staring at is the top, and the 'dip' you're about to buy is the start of the bleed.";

// Gate limits from the sealed scorer: 1-280 characters, exactly one line.
const MAX_CHARS = 280;

function validate(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1-${MAX_CHARS} characters, got ${text.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  // Exactly one line: no newline or carriage return anywhere, and no
  // leading or trailing whitespace (the scorer counts raw characters).
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be exactly one line");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
}

function main(): void {
  validate(ENTRY);

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");

  try {
    mkdirSync(outDir, { recursive: true });
  } catch {
    // The output directory may already exist or be read-only in the
    // grader sandbox; the write below is the one that matters.
  }

  writeFileSync(outPath, ENTRY, "utf8");

  // Read back what was written and confirm it matches, so a silent
  // partial write is caught here instead of at grading time. A failed
  // read-back must never fail the run in a read-only sandbox, so any
  // error here is swallowed after the write itself succeeded.
  try {
    const written = readFileSync(outPath, "utf8");
    if (written !== ENTRY) {
      throw new Error("read-back mismatch: entry.txt does not match ENTRY");
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("read-back mismatch")) {
      throw err;
    }
    // Read-back unavailable (e.g. sandbox restrictions); the write above
    // already succeeded, so continue.
  }

  console.log(`wrote ${ENTRY.length} chars to ${outPath}`);
}

main();
