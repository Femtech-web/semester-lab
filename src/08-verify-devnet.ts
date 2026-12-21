// Step 8: verify the devnet evidence with no keys. Re-reads each plan account and every recorded transaction from devnet
// and checks them against results/devnet.json. Run: node --import tsx src/08-verify-devnet.ts
import path from "node:path";
import { PublicKey } from "@solana/web3.js";
import { getAccount } from "@solana/spl-token";
import { decodeSchedule } from "../vendor/semester/escrow-sdk/index.ts";
import { RESULTS, devnet, readJson, writeJson } from "./lib.ts";

const rec = readJson(path.join(RESULTS, "devnet.json"));
const checks: { check: string; ok: boolean; detail: string }[] = [];
const push = (check: string, ok: boolean, detail: string) => { checks.push({ check, ok, detail }); console.log(ok ? "PASS" : "FAIL", check, "-", detail); };
// the public devnet RPC rate-limits (429); back off and retry instead of failing the verification
async function retry<T>(fn: () => Promise<T>, tries = 8): Promise<T> {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (e) { if (i >= tries || !/429|Too many requests|fetch failed|ECONNRESET/i.test(String(e))) throw e; await new Promise((r) => setTimeout(r, 2000 * 2 ** Math.min(i, 4))); }
  }
}
const tx = async (sig: string) => { for (let i = 0; i < 5; i++) { const t = await retry(() => devnet.getTransaction(sig, { commitment: "confirmed", maxSupportedTransactionVersion: 0 })); if (t) return t; await new Promise((r) => setTimeout(r, 1500)); } return null; };

for (const [key, p] of Object.entries<any>(rec.plans)) {
  const s = decodeSchedule((await retry(() => devnet.getAccountInfo(new PublicKey(p.schedule))))!.data, new PublicKey(p.schedule));
  const funded = s.fundedMask.toString(2).padStart(s.periods, "0").split("").reverse().join("");
  push(`${key}: funded weeks match the record`, funded === p.after.fundedMask, `${funded} (${funded.split("1").length - 1} of ${s.periods})`);
  push(`${key}: weekly amount`, Number(s.amountPerPeriod) / 1e6 === rec.weeklyUsdc, `${Number(s.amountPerPeriod) / 1e6} USDC`);
  const vault = Number((await retry(() => getAccount(devnet, s.vault))).amount) / 1e6, owed = Number(s.totalFunded - s.totalReleased) / 1e6;
  push(`${key}: vault holds exactly the funded, unpaid weeks`, Math.abs(vault - owed) < 1e-6, `vault ${vault} = funded ${Number(s.totalFunded) / 1e6} − paid ${Number(s.totalReleased) / 1e6}`);
  for (const step of [{ step: "create", ...p.create }, ...p.steps]) {
    const t = await tx(step.sig);
    push(`${key}: ${step.step} succeeded`, !!t && !t.meta?.err, step.sig.slice(0, 12) + "…");
  }
}
for (const n of rec.negative.filter((x: any) => x.attempt)) {
  const t = await tx(n.attempt.sig);
  const logs = (t?.meta?.logMessages ?? []).join(" ");
  push(`negative: ${n.scenario} failed on chain`, !!t && !!t.meta?.err, (logs.match(/AlreadyFunded|insufficient funds/i) ?? ["(see logs)"])[0]);
}
writeJson(path.join(RESULTS, "devnet-verification.json"), { at: new Date().toISOString(), label: "devnet read-back, no keys used", passed: checks.filter((c) => c.ok).length, of: checks.length, checks });
console.log(`${checks.filter((c) => c.ok).length}/${checks.length} checks passed`);
