// Famous Last Words at 1 Percent — one-line entry generator.
// Validates the entry, writes it to /output/entry.txt, forces the file
// world-readable, then reads it back and checks content and mode.
import {
  chmodSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";

const ENTRY =
  "Tell the charger I loved him, delete my browser history, and remember me as I was: fully charged, deeply ignored, and silently judging your 3 a.m. scrolling.";
const OUT_PATH = "/output/entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 199;

function fail(message: string): never {
  console.error(`entry gate failed: ${message}`);
  process.exit(1);
}

const charCount = [...ENTRY].length;

if (ENTRY.trim().length === 0) {
  fail("entry must not be blank");
}
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  fail("entry must be exactly one line");
}
if (charCount < MIN_CHARS || charCount > MAX_CHARS) {
  fail(`entry is ${charCount} characters, must be ${MIN_CHARS}-${MAX_CHARS}`);
}
const roundTripped = new TextDecoder("utf-8", { fatal: true }).decode(
  new TextEncoder().encode(ENTRY),
);
if (roundTripped !== ENTRY) {
  fail("entry does not survive a UTF-8 encode/decode round-trip");
}

mkdirSync("/output", { recursive: true });
writeFileSync(OUT_PATH, ENTRY, "utf8");
chmodSync(OUT_PATH, 0o644);

const writtenBack = readFileSync(OUT_PATH, "utf8");
if (writtenBack !== ENTRY) {
  fail("read-back content does not match the entry");
}
const modeBits = statSync(OUT_PATH).mode & 0o777;
if (modeBits !== 0o644) {
  fail(`output mode is ${modeBits.toString(8)}, must be 644`);
}
const expectedBytes = new TextEncoder().encode(ENTRY).length;
const actualBytes = statSync(OUT_PATH).size;
if (actualBytes !== expectedBytes) {
  fail(
    `output is ${actualBytes} bytes, expected ${expectedBytes} bytes for the UTF-8 entry`,
  );
}

console.log(`wrote ${OUT_PATH} (${charCount} chars, mode 644)`);
