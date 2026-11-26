// Funniest Autocorrect Fail - dependency-free entrypoint (Node built-ins only).
// Usage: node main.ts [--self-test]
//
// The entry is one line: a school-dance reminder whose single autocorrect slip
// (prom -> porn) collides with "formal attire required". It reads as a real
// corrupted message, not a narrated joke: no "I texted" framing, no explanation.
// The slip: one word only ("porn" for "prom", one letter apart), landing early
// so the rest of the sentence ("formal attire required") re-frames it.

import { mkdirSync, writeFileSync, readFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

export const ENTRY =
  "Reminder: the porn is this Friday at 7pm, formal attire required.";

export const MAX_CHARS = 199;

type Rule = { name: string; ok: (s: string) => boolean };

export const RULES: Rule[] = [
  { name: "not-blank", ok: (s) => s.trim().length > 0 },
  { name: "max-199-chars", ok: (s) => s.length <= MAX_CHARS },
  { name: "single-line", ok: (s) => !/[\r\n]/.test(s) },
];

export function validate(entry: string): void {
  for (const rule of RULES) {
    if (!rule.ok(entry)) throw new Error(`entry rejected by rule: ${rule.name}`);
  }
}

export function writeEntry(dir: string, entry: string): string {
  validate(entry);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "entry.txt");
  writeFileSync(file, entry); // no trailing newline
  const back = readFileSync(file);
  if (!back.equals(Buffer.from(entry, "utf8"))) {
    throw new Error("round-trip mismatch: bytes read back differ from entry");
  }
  return file;
}

function selfTest(): void {
  const bad: Array<[string, string]> = [
    ["", "not-blank"],
    ["   \t ", "not-blank"],
    ["x".repeat(MAX_CHARS + 1), "max-199-chars"],
    ["line one\nline two", "single-line"],
    ["line one\r\nline two", "single-line"],
  ];
  for (const [input, rule] of bad) {
    let msg = "";
    try {
      validate(input);
    } catch (e) {
      msg = (e as Error).message;
    }
    if (!msg.includes(rule)) throw new Error(`self-test: expected rule ${rule}, got "${msg}"`);
    console.log(`ok  rejected by ${rule}`);
  }
  validate("x".repeat(MAX_CHARS));
  console.log("ok  199-char entry accepted");

  const tmp = mkdtempSync(join(tmpdir(), "autocorrect-"));
  try {
    const file = writeEntry(join(tmp, "output"), ENTRY);
    if (!readFileSync(file).equals(Buffer.from(ENTRY, "utf8"))) throw new Error("self-test: round-trip differs");
    console.log("ok  real entry round-trips byte-identical");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  console.log("self-test passed");
}

function main(): void {
  if (process.argv.includes("--self-test")) return selfTest();
  const file = writeEntry("output", ENTRY);
  console.log(`wrote ${file} (${ENTRY.length} chars)`);
}

main();
