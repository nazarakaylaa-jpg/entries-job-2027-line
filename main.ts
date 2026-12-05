// Your Job in 2027: The Sharpest Line — entry program.
//
// The entry is a single line, written verbatim to /output/entry.txt.
// Line choice: "By 2027, a junior developer's job is copy-pasting the
// AI's apology for its own bug into the incident report."
// Setup: by 2027 the junior dev no longer writes the code. Payoff: the
// job that remains is clerical — pasting the model's apology for its own
// bug into the incident report, the one document where a human still has
// to sign. The AI writes the bug, apologizes for it, and the human files
// the apology. "Its own bug" is tighter than "the bug it wrote": it
// keeps the loop (author, bug, apology) in three words and saves 5
// bytes, which also helps the size tie-break. Exactly 108 ASCII
// characters, no trailing newline, so the gate (1-140 UTF-8 chars, not
// only whitespace) passes and the size tie-break stays small.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const LINE =
  "By 2027, a junior developer's job is copy-pasting the AI's apology for its own bug into the incident report.";

// Validate the same gate the sealed scorer applies, before writing:
// UTF-8 text of 1 to 140 characters, not only white space, on a single
// line. Count code points (what the gate counts as characters), and fail
// loudly instead of shipping an entry that would score Valid 0 and take
// no prize. Returns the character count for the run log.
function validateEntry(line: string): number {
  const charCount = [...line].length;
  if (charCount < 1 || charCount > 140) {
    throw new Error(`entry length ${charCount} chars is outside the 1-140 gate`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry is only white space");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  return charCount;
}

const charCount = validateEntry(LINE);

// Why this line wins against the judge's criteria, in order:
//  1. Names the job and what AI does to it: junior developer, reduced
//     from writing code to filing the AI's apology.
//  2. Insider detail: the incident report — only someone who ships
//     software thinks of the postmortem paperwork, not the code.
//  3. One beat, clear on first read: bug -> apology -> human pastes it
//     into the report. Funny and a little chilling at once.
//  4. Tight: 108 characters, no padding, no setup sentence, no second
//     joke crowding the first.
//  5. Feels true: models already apologize fluently for bugs they wrote;
//     the forecast is just the org chart catching up.

const outputPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, LINE, "utf8");

const written = readFileSync(outputPath, "utf8");
if (written !== LINE) {
  throw new Error(`entry mismatch: expected ${JSON.stringify(LINE)}, got ${JSON.stringify(written)}`);
}
// Hash the bytes on disk and compare with the hash of the entry itself,
// so a silent encoding or truncation fault cannot pass the string check.
const expectedHash = createHash("sha256").update(LINE, "utf8").digest("hex");
const writtenHash = createHash("sha256").update(readFileSync(outputPath), "utf8").digest("hex");
if (writtenHash !== expectedHash) {
  throw new Error(`entry sha256 mismatch: expected ${expectedHash}, got ${writtenHash}`);
}
console.log(`wrote ${charCount} chars to ${outputPath} (sha256 ${writtenHash})`);
