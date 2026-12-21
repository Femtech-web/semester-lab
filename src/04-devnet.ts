// Step 4: put the harvested yield into real Semester Escrow plans on devnet (test USDC), then try the failure cases.
// Uses Semester's escrow SDK and the deployed devnet program unchanged. Test USDC is minted to each donor wallet in the
// exact amount the live check (or the historical Kamino rate) says the harvest produced; only full weeks are funded.
// Run: node --env-file=.env --import tsx src/04-devnet.ts, with PAYER_KEYPAIR (a funded devnet keypair JSON file), TEST_MINT
// (a classic SPL mint you created, 6 decimals) and MINT_AUTHORITY_KEYPAIR set. Plans made with your own mint won't render in
// the deployed Semester app, which only serves Semester's test mint, but every transaction and account is verifiable on devnet.
import path from "node:path";
import fs from "node:fs";
import { Keypair, PublicKey, Transaction, type TransactionInstruction } from "@solana/web3.js";
import { createAssociatedTokenAccountIdempotentInstruction, createMintToInstruction, getAccount, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { createScheduleIx, decodeSchedule, findSchedulePda, fundIx, releaseIx, decodeAllotError } from "../vendor/semester/escrow-sdk/index.ts";
import { encodeMeta, planHash, type PlanMeta } from "../vendor/semester/web/plan.ts";
import { INPUTS, LABEL, RESULTS, devnet, explorer, labKey, readJson, writeJson } from "./lib.ts";

const APP = "https://semester-eta.vercel.app";
const WEEK = 604_800;
const live = readJson(path.join(RESULTS, "live.json"));
const hist = readJson(path.join(RESULTS, "historical.json"));
const fileKey = (f: string) => Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(f, "utf8"))));
const need = (k: string) => process.env[k] ?? (() => { throw new Error(`${k} is required; see .env.example`); })();
const usdc = new PublicKey(need("TEST_MINT"));
const relayer = fileKey(need("PAYER_KEYPAIR")), mintAuth = fileKey(need("MINT_AUTHORITY_KEYPAIR"));
const weekly = BigInt(live.live.weeklyUsdcMicro);
const rate: number = live.live.coingecko.usdcNgn;
const start = Math.floor(Date.now() / 1000 / 60) * 60 + 8 * 60; // week 1 starts in about 8 minutes, so a real payout can be shown
const log: any = { at: new Date().toISOString(), label: `${LABEL.devnet}; amounts come from ${LABEL.live} and ${LABEL.historical}`, program: "CrrpK5kqadSLkCbfasPjDAJfxFi4qvusedyLJd1hk63v", testUsdcMint: usdc.toBase58(), weeklyUsdc: Number(weekly) / 1e6, ngnPerUsdc: rate, weekSecs: WEEK, start, plans: {}, negative: [] };
const save = () => writeJson(path.join(RESULTS, "devnet.json"), log);

async function send(ixs: TransactionInstruction[], signers: Keypair[], expectFailure = false) {
  const tx = new Transaction().add(...ixs);
  const { blockhash, lastValidBlockHeight } = await devnet.getLatestBlockhash();
  tx.recentBlockhash = blockhash; tx.feePayer = relayer.publicKey;
  tx.sign(relayer, ...signers.filter((s) => !s.publicKey.equals(relayer.publicKey)));
  const sig = await devnet.sendRawTransaction(tx.serialize(), { skipPreflight: expectFailure, maxRetries: 5 });
  await devnet.confirmTransaction({ signature: sig, blockhash, lastValidBlockHeight }, "confirmed").catch(() => {});
  let t = null;
  for (let i = 0; i < 15 && !t; i++) { t = await devnet.getTransaction(sig, { commitment: "confirmed", maxSupportedTransactionVersion: 0 }); if (!t) await new Promise((r) => setTimeout(r, 1500)); }
  const err = t?.meta?.err ?? null;
  if (err && !expectFailure) throw new Error(`${sig} failed: ${JSON.stringify(err)}`);
  return { sig, explorer: explorer(sig), ok: !err, error: err ? (decodeAllotError(JSON.stringify(err))?.name ?? JSON.stringify(err)) : null };
}

async function snapshot(schedule: PublicKey) {
  const s = decodeSchedule((await devnet.getAccountInfo(schedule, "confirmed"))!.data, schedule);
  const vault = await getAccount(devnet, s.vault, "confirmed").then((a) => Number(a.amount) / 1e6).catch(() => 0);
  return { fundedMask: s.fundedMask.toString(2).padStart(s.periods, "0").split("").reverse().join(""), weeksFunded: s.fundedMask.toString(2).split("1").length - 1, releasedMask: s.releasedMask, totalFundedUsdc: Number(s.totalFunded) / 1e6, vaultUsdc: vault };
}
const balance = (owner: PublicKey) => getAccount(devnet, getAssociatedTokenAddressSync(usdc, owner), "confirmed").then((a) => Number(a.amount) / 1e6).catch(() => 0);

async function createPlan(key: string, name: string, story: string) {
  const student = labKey(`student-${name.toLowerCase()}`);
  const meta: PlanMeta = { v: 1, name, currency: "ngn", weeklyLocal: INPUTS.allowanceNgnPerWeek, rate, weeks: INPUTS.semesterWeeks, start, weekSecs: WEEK };
  const scheduleId = BigInt(Date.now());
  const schedule = findSchedulePda(student.publicKey, scheduleId);
  const r = await send([createScheduleIx({ payer: relayer.publicKey, recipient: student.publicKey, mint: usdc, scheduleId, amountPerPeriod: weekly, startTs: start, periodSecs: WEEK, periods: INPUTS.semesterWeeks, planHash: await planHash(meta) })], [student]);
  log.plans[key] = { story, name, student: student.publicKey.toBase58(), schedule: schedule.toBase58(), link: `${APP}/s/${schedule.toBase58()}?p=${encodeMeta(meta)}`, create: r, steps: [] };
  console.log(`${key}: plan ${schedule.toBase58()} ${r.explorer}`);
  return { student, schedule };
}

/** The donor's harvest arrives as test USDC (the amount the check guaranteed); then only full weeks go into escrow. */
async function harvestAndFund(key: string, donorName: string, schedule: PublicKey, harvestMicro: bigint, weeks: number[], note: string) {
  const donor = labKey(donorName);
  const ata = getAssociatedTokenAddressSync(usdc, donor.publicKey);
  const m = await send([createAssociatedTokenAccountIdempotentInstruction(relayer.publicKey, ata, donor.publicKey, usdc), createMintToInstruction(usdc, ata, mintAuth.publicKey, harvestMicro)], [mintAuth]);
  log.plans[key].steps.push({ step: "harvest arrives in the donor's wallet (test USDC)", usdc: Number(harvestMicro) / 1e6, note, ...m });
  // group consecutive weeks into one fund instruction each
  const runs: [number, number][] = [];
  for (const w of weeks) { const last = runs.at(-1); if (last && last[0] + last[1] === w) last[1]++; else runs.push([w, 1]); }
  for (const [first, count] of runs) {
    const f = await send([fundIx({ funder: donor.publicKey, schedule, mint: usdc, firstPeriod: first, count })], [donor]);
    log.plans[key].steps.push({ step: `fund week${count > 1 ? "s" : ""} ${first + 1}${count > 1 ? `–${first + count}` : ""}`, usdc: Number(weekly * BigInt(count)) / 1e6, ...f });
  }
  log.plans[key].donor = donor.publicKey.toBase58();
  log.plans[key].donorLeftoverUsdc = await balance(donor.publicKey);
  log.plans[key].after = await snapshot(schedule);
  save();
  console.log(`${key}: funded ${weeks.length} weeks; donor keeps ${log.plans[key].donorLeftoverUsdc} USDC uncommitted`);
}

// Plan A: one year of JitoSOL yield, harvested now through the live check.
const A = await createPlan("jitosolSingleHarvest", "Ada", "One year of realized JitoSOL yield on a hypothetical 100 SOL, priced now by Semester's CoinGecko + Jupiter check");
const aCheck = live.singleHarvest.check;
await harvestAndFund("jitosolSingleHarvest", "donor-jitosol", A.schedule, BigInt(Math.floor(aCheck.guaranteedUsdc * 1e6)), Array.from({ length: aCheck.weeks }, (_, i) => i), `guaranteed USDC for selling ${aCheck.inputAmountJitoSol} JitoSOL (route ${aCheck.route}, slot ${aCheck.quoteSlot}); not executed on mainnet`);

// Plan B: one year of Kamino USDC interest (historical rates), more than a semester needs.
const B = await createPlan("kaminoSingleHarvest", "Chidi", "One year of realized Kamino USDC interest on a hypothetical $12,578 deposit (historical exchange rates)");
const kInterest = BigInt(Math.floor(live.kaminoHarvest.interestUsdc * 1e6));
await harvestAndFund("kaminoSingleHarvest", "donor-kamino", B.schedule, kInterest, Array.from({ length: live.kaminoHarvest.check.weeks }, (_, i) => i), "interest computed from Kamino's historical collateral exchange rate; no mainnet withdrawal");

// Plan C: replay of the historical on-time pattern for semester 2, yield alone, no saving ahead (JitoSOL).
const pattern = hist.semesterAvailability.jitosol.payAsYouGo.find((s: any) => s.name === "Semester 2");
const onTime = pattern.weeks.map((w: any, i: number) => (w.onTime ? i : -1)).filter((i: number) => i >= 0);
const C = await createPlan("jitosolPayAsYouGoReplay", "Tobi", `Replay: which weeks of a 17-week semester starting ${pattern.start} yield alone would have funded on time (historical JitoSOL harvests every Monday, no saving ahead)`);
await harvestAndFund("jitosolPayAsYouGoReplay", "donor-replay", C.schedule, weekly * BigInt(onTime.length), onTime, `${onTime.length} of 17 weeks were funded before they started in the historical replay; amounts at today's weekly rate`);

// Negative scenarios, all against plan C (the one with open weeks). Funded weeks must not change.
const before = await snapshot(C.schedule);
const firstOpen = before.fundedMask.indexOf("0"), firstFunded = before.fundedMask.indexOf("1");
const neg = (scenario: string, decision: string, extra: object = {}) => log.negative.push({ scenario, decision, ...extra });
neg("Yield drops to zero", "No harvest, no transaction: the check refused a 0 JitoSOL slice", { check: live.negative.zeroYield.check.reasons });
const sub = labKey("donor-subweek");
const subMicro = BigInt(Math.floor(live.negative.subWeek.sliceUsd * 1e6));
const subAta = getAssociatedTokenAddressSync(usdc, sub.publicKey);
const subMint = await send([createAssociatedTokenAccountIdempotentInstruction(relayer.publicKey, subAta, sub.publicKey, usdc), createMintToInstruction(usdc, subAta, mintAuth.publicKey, subMicro)], [mintAuth]);
const subFund = await send([fundIx({ funder: sub.publicKey, schedule: C.schedule, mint: usdc, firstPeriod: firstOpen, count: 1 })], [sub], true);
neg("Available yield can't fund a complete week", `The check refused it; then a deliberate attempt to fund week ${firstOpen + 1} with only the week's yield failed on chain and moved nothing`, { yieldUsdc: Number(subMicro) / 1e6, weekCostUsdc: Number(weekly) / 1e6, mint: subMint, attempt: subFund });
neg("Market conditions prevent acceptable execution", `No transaction: Semester's rule refuses a sale losing more than ${INPUTS.maxMarketCostPct}%`, { curve: live.negative.execution.curve });
const dup = labKey("donor-replay");
const dupAta = getAssociatedTokenAddressSync(usdc, dup.publicKey);
const dupMint = await send([createMintToInstruction(usdc, dupAta, mintAuth.publicKey, weekly)], [mintAuth]);
const dupFund = await send([fundIx({ funder: dup.publicKey, schedule: C.schedule, mint: usdc, firstPeriod: firstFunded, count: 1 })], [dup], true);
neg("A harvest tries to fund a week that is already funded", `Refused on chain: week ${firstFunded + 1} already belongs to the student`, { mint: dupMint, attempt: dupFund });
neg("Principal value falls", "No transaction: funded weeks are held as USDC in escrow, so a fall in SOL changes future harvests, not funded weeks", { solPrincipal: hist.negative.solPrincipalDrawdown });
const after = await snapshot(C.schedule);
log.negativeInvariant = { plan: "jitosolPayAsYouGoReplay", before, after, unchanged: JSON.stringify(before) === JSON.stringify(after) };
log.plans.jitosolSingleHarvest.unaffected = await snapshot(A.schedule);
save();
console.log("negative scenarios: funded weeks unchanged =", log.negativeInvariant.unchanged, subFund.error, dupFund.error);

// Week 1 starts: the student is paid (permissionless release; the relayer only pays the fee).
while (Date.now() / 1000 < start + 5) await new Promise((r) => setTimeout(r, 5000));
for (const [key, p] of [["jitosolSingleHarvest", A], ["kaminoSingleHarvest", B]] as const) {
  const r = await send([releaseIx({ schedule: p.schedule, mint: usdc, recipient: p.student.publicKey })], []);
  log.plans[key].steps.push({ step: "week 1 starts: paid to the student", ...r });
  log.plans[key].studentUsdc = await balance(p.student.publicKey);
  log.plans[key].afterRelease = await snapshot(p.schedule);
  console.log(`${key}: week 1 paid ${r.explorer}; student holds ${log.plans[key].studentUsdc} USDC`);
}
save();
console.log("results/devnet.json written");
