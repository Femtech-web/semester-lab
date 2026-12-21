// Step 10: check a reproduction against the recorded results without needing the original inputs.
// After src/01-fetch.ts (your own CoinGecko key) and src/02-analyze.ts: node --import tsx src/10-compare.ts
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { LAB, readJson } from "./lib.ts";

const expected = readJson(path.join(LAB, "data/expected.json"));
let same = 0, total = 0;
for (const [file, hash] of Object.entries<string>(expected.sha256)) {
  total++;
  const p = path.join(LAB, file);
  if (!fs.existsSync(p)) { console.log("MISSING ", file, "(run src/01-fetch.ts and src/02-analyze.ts first)"); continue; }
  const got = crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
  if (got === hash) same++;
  console.log(got === hash ? "IDENTICAL" : "DIFFERENT", file);
}
if (fs.existsSync(path.join(LAB, "results/historical.json"))) {
  const h = readJson(path.join(LAB, "results/historical.json"));
  const now = Object.fromEntries(Object.entries<any>(h.strategies).map(([s, v]) => [s, { jitosolCapacity: v.jitosol.totals.capacityWeeks, jitosolCompleteWeeks: v.jitosol.totals.weeksFunded, kaminoCapacity: v.kamino.totals.capacityWeeks, kaminoCompleteWeeks: v.kamino.totals.weeksFunded }]));
  const want = expected.keyFigures.weeksFundedInAYear;
  console.log("\nweeks funded in a year (reproduced vs recorded):");
  for (const s of Object.keys(want)) console.log(` ${s.padEnd(9)}`, JSON.stringify(now[s]), JSON.stringify(now[s]) === JSON.stringify(want[s]) ? "match" : `recorded ${JSON.stringify(want[s])}`);
}
console.log(`\n${same}/${total} generated files byte-identical to the recorded run`);
