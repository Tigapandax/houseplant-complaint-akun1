// houseplant-complaint: the text a houseplant sends after a week of neglect, into /output/entry.txt
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const GATE_MAX = 140;

// Draft notes: this one is a text message, so it counts the days like a
// hostage note, borrows the cactus as a judgmental witness, and lands on a
// villain origin story — distinct from a merely thirsty complaint.
const text =
  "Day 7, no water. I've seen things. Even the cactus is judging me. This is my villain origin story — bring the watering can.";

function problems(s: string): string[] {
  const out: string[] = [];
  const chars = [...s];
  if (chars.length < 1) out.push("empty");
  if (chars.length > GATE_MAX) out.push(`over gate (${chars.length}/${GATE_MAX})`);
  if (s !== s.trim()) out.push("edge whitespace");
  if (s.includes("\n") || s.includes("\r")) out.push("not one line");
  if (/ {2,}/.test(s)) out.push("double space");
  if (/[\u0000-\u001F\u007F]/.test(s)) out.push("control characters");
  if ((s.match(/"/g) ?? []).length % 2 !== 0) out.push("unbalanced quotes");
  if (!/[.!?]$/.test(s)) out.push("no ending punctuation");
  if (!/water/i.test(s)) out.push("off subject: no thirst");
  return out;
}

// Self-test: the validator must reject the failure shapes the gate would
// refuse, so a future text edit cannot silently ship an invalid entry.
function selfTest(): void {
  const cases: Array<[string, string]> = [
    ["", "empty"],
    ["x".repeat(GATE_MAX + 1), "over gate"],
    ["two\nlines.", "not one line"],
    ["no ending punctuation", "no ending punctuation"],
    ["Still no water. The fern sends its regards.", ""],
  ];
  for (const [sample, expect] of cases) {
    const got = problems(sample);
    if (expect === "" && got.length > 0) {
      console.error(`self-test failed: valid sample rejected (${got.join("; ")})`);
      process.exit(1);
    }
    if (expect !== "" && !got.some((p) => p.includes(expect))) {
      console.error(`self-test failed: sample missing "${expect}" (got ${got.join("; ")})`);
      process.exit(1);
    }
  }
}
selfTest();

const bad = problems(text);
if (bad.length > 0) {
  console.error(`entry rejected: ${bad.join("; ")}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, `${text}\n`);
// Read it back: the sealed scorer reads this exact file, so confirm the bytes match.
const written = readFileSync(entryPath, "utf8");
if (written !== `${text}\n`) {
  console.error("entry.txt round-trip mismatch");
  process.exit(1);
}
console.log(text);
console.log(`wrote entry.txt: ${[...text].length}/${GATE_MAX} chars`);
