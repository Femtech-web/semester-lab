// Step 2: everything historical, computed only from data/raw. Writes results/historical.json and CSVs.
// Run: node --import tsx src/02-analyze.ts
import path from "node:path";
import { weeklyUsdcFor } from "../vendor/semester/semester-engine/index.ts";
import { INPUTS, LABEL, RAW, RESULTS, day, readJson, writeCsv, writeJson } from "./lib.ts";

const raw = (f: string) => readJson(path.join(RAW, f));
const jito = raw("jito-stake-pool-stats.json").response;
const kamino = raw("kamino-usdc-reserve-history.json").response.history;
const cg = (f: string) => new Map<string, number>(raw(f).response.prices.map(([t, p]: [number, number]) => [day(t), p]));
// Orca JitoSOL/SOL pool, daily candles in SOL (timestamp = candle open, 00:00 UTC); close = market rate at the end of that day,
// so it is filed under the next date, like the Jito snapshot.
const dex = new Map<string, number>(raw("coingecko-onchain-ohlcv-jitosol-sol.json").response.ohlcv_list.map((c: number[]) => [day(c[0] * 1000 + 86_400_000), c[4]]));
const solUsd = cg("coingecko-solana-usd.json"), jitoUsd = cg("coingecko-jitosol-usd.json"), usdcUsd = cg("coingecko-usdc-usd.json"), usdcNgn = cg("coingecko-usdc-ngn.json");

// Jito's daily snapshot lands about 23:00–23:59 UTC; it is filed under the next date so it lines up with CoinGecko's and Kamino's 00:00 UTC points.
// The pool rate only changes at epoch boundaries (about every 2 days), so the offset of under an hour doesn't change any value.
const next = (d: string) => day(Date.parse(`${d}T00:00:00Z`) + 86_400_000);
const supply = new Map<string, number>(jito.supply.map((x: any) => [x.date.slice(0, 10), x.data]));
const jitoRate = new Map<string, number>(jito.tvl.filter((x: any) => supply.has(x.date.slice(0, 10))).map((x: any) => [next(x.date.slice(0, 10)), x.data / 1e9 / supply.get(x.date.slice(0, 10))!]));
const kL = new Map<string, number>(kamino.map((h: any) => [h.timestamp.slice(0, 10), 1 / Number(h.metrics.exchangeRate)])); // USDC per Kamino collateral token
const kApy = new Map<string, number>(kamino.map((h: any) => [h.timestamp.slice(0, 10), Number(h.metrics.supplyInterestAPY)]));

const dates: string[] = [];
for (let d = INPUTS.windowStart; d <= INPUTS.windowEnd; d = next(d)) {
  if (![jitoRate, kL, solUsd, jitoUsd, usdcUsd, usdcNgn].every((m) => m.has(d))) throw new Error(`missing data for ${d}`);
  dates.push(d);
}
const d0 = dates[0], dz = dates.at(-1)!;
const weekly = (d: string) => Number(weeklyUsdcFor(INPUTS.allowanceNgnPerWeek, usdcNgn.get(d)!)) / 1e6; // Semester's own conversion
const solInUsdc = (d: string) => solUsd.get(d)! / usdcUsd.get(d)!;
const r0 = jitoRate.get(d0)!, L0 = kL.get(d0)!;
const usd0 = INPUTS.positionSol * solUsd.get(d0)!; // equal starting dollars for the USDC position

// Daily table
const daily = dates.map((d) => {
  const r = jitoRate.get(d)!, ratio = jitoUsd.get(d)! / solUsd.get(d)!, dexRate = dex.get(d);
  return {
    date: d, jitoRedemptionRate: +r.toFixed(6), dexMarketRate: dexRate === undefined ? null : +dexRate.toFixed(6), dexVsRedemptionPct: dexRate === undefined ? null : +((dexRate / r - 1) * 100).toFixed(3),
    coinPriceRatio: +ratio.toFixed(6), coinRatioVsRedemptionPct: +((ratio / r - 1) * 100).toFixed(3),
    solUsd: +solUsd.get(d)!.toFixed(4), usdcNgn: +usdcNgn.get(d)!.toFixed(2), weeklyUsdc: weekly(d), kaminoUsdcPerToken: +kL.get(d)!.toFixed(8), kaminoSupplyApyPct: +(kApy.get(d)! * 100).toFixed(3),
    solPositionSol: INPUTS.positionSol, solPositionUsd: +(INPUTS.positionSol * solUsd.get(d)!).toFixed(2), solPositionNgn: Math.round(INPUTS.positionSol * solInUsdc(d) * usdcNgn.get(d)!),
    solPositionStudentWeeks: +((INPUTS.positionSol * solInUsdc(d)) / weekly(d)).toFixed(2),
    usdcPositionUsd: +usd0.toFixed(2), usdcPositionNgn: Math.round(usd0 * usdcNgn.get(d)!), usdcPositionStudentWeeks: +(usd0 / weekly(d)).toFixed(2),
  };
});

// Harvests. Only the gain is sold or withdrawn; the principal stays at 100 SOL (asset units) or usd0 USDC.
//   JitoSOL: yieldSol = 100 × (rate_h / rate_prev − 1); tokens sold = 100/rate_prev − 100/rate_h; USDC = yieldSol × SOL/USDC(h) × (1 − haircut)
//   Kamino:  yieldUsdc = usd0 × (L_h / L_prev − 1), where L = USDC per collateral token = 1 / exchangeRate
// A week is funded only when a full week's USDC exists; the rest carries to the next harvest.
type Harvest = { date: string; yieldAsset: number; tokensSold?: number; usdcGross: number; usdcNet: number; weeklyUsdc: number; capacityWeeks: number; weeksFunded: number; bufferAfter: number };
function harvest(kind: "jitosol" | "kamino", when: string[], startAt = d0) {
  let prev = startAt, buffer = 0;
  const out: Harvest[] = [];
  for (const h of when.filter((x) => x > startAt)) {
    let yieldAsset: number, gross: number, net: number, tokensSold: number | undefined;
    if (kind === "jitosol") {
      yieldAsset = INPUTS.positionSol * (jitoRate.get(h)! / jitoRate.get(prev)! - 1);
      tokensSold = INPUTS.positionSol / jitoRate.get(prev)! - INPUTS.positionSol / jitoRate.get(h)!;
      gross = yieldAsset * solInUsdc(h);
      net = gross * (1 - INPUTS.executionHaircutPct / 100);
    } else {
      yieldAsset = usd0 * (kL.get(h)! / kL.get(prev)! - 1);
      gross = net = yieldAsset;
    }
    buffer += net;
    const w = weekly(h), funded = Math.floor(buffer / w + 1e-9);
    buffer -= funded * w;
    out.push({ date: h, yieldAsset: +yieldAsset.toFixed(6), tokensSold: tokensSold && +tokensSold.toFixed(6), usdcGross: +gross.toFixed(4), usdcNet: +net.toFixed(4), weeklyUsdc: w, capacityWeeks: +(net / w).toFixed(3), weeksFunded: funded, bufferAfter: +buffer.toFixed(4) });
    prev = h;
  }
  const sum = (k: keyof Harvest) => out.reduce((a, x) => a + (x[k] as number), 0);
  return { harvests: out, totals: { usdcGross: +sum("usdcGross").toFixed(2), usdcNet: +sum("usdcNet").toFixed(2), capacityWeeks: +sum("capacityWeeks").toFixed(2), weeksFunded: sum("weeksFunded"), carriedUsdc: +buffer.toFixed(2), yieldAsset: +sum("yieldAsset").toFixed(6) } };
}
const monthEnds = [...new Set(dates.map((d) => d.slice(0, 7)))].map((m) => dates.filter((d) => d.startsWith(m)).at(-1)!);
const schedules = {
  weekly: dates.filter((_, i) => i > 0 && i % 7 === 0).concat(dates.length % 7 === 1 ? [] : [dz]).filter((v, i, a) => a.indexOf(v) === i),
  monthly: monthEnds,
  quarterly: monthEnds.filter((d) => ["03", "06", "09"].includes(d.slice(5, 7))).concat([dz]),
  single: [dz],
};
const strategies = Object.fromEntries(Object.entries(schedules).map(([k, when]) => [k, { jitosol: harvest("jitosol", when), kamino: harvest("kamino", when) }]));

// Semester availability: a 17-week semester's week counts as "on time" only if its USDC was in escrow before that week started.
// Harvest every Monday (00:00 UTC). Two illustrative semesters inside the data window (not a real university calendar).
const mondays = dates.filter((d) => new Date(`${d}T00:00:00Z`).getUTCDay() === 1);
const semesters = [{ name: "Semester 1", start: "2026-01-12" }, { name: "Semester 2", start: "2026-08-17" }].map((s) => ({ ...s, weeks: Array.from({ length: INPUTS.semesterWeeks }, (_, i) => day(Date.parse(`${s.start}T00:00:00Z`) + i * 7 * 86_400_000)) }));
function availability(kind: "jitosol" | "kamino", policy: "pay-as-you-go" | "save-ahead") {
  const result = semesters.map((s) => ({ name: s.name, start: s.start, weeks: s.weeks.map((w) => ({ weekStart: w, fundedOn: null as string | null, onTime: false })) }));
  const queue = result.flatMap((s, si) => s.weeks.map((w) => ({ si, w })));
  const run = (from: string, until: string, targets: typeof queue) => {
    let prev = from, buffer = 0;
    for (const h of mondays.filter((m) => m > from && m <= until)) {
      const y = kind === "jitosol"
        ? INPUTS.positionSol * (jitoRate.get(h)! / jitoRate.get(prev)! - 1) * solInUsdc(h) * (1 - INPUTS.executionHaircutPct / 100)
        : usd0 * (kL.get(h)! / kL.get(prev)! - 1);
      buffer += y; prev = h;
      for (const t of targets) {
        if (t.w.fundedOn || t.w.weekStart < h) continue; // a week that already started without USDC stays unfunded
        const cost = weekly(h);
        if (buffer + 1e-9 < cost) break;
        buffer -= cost; t.w.fundedOn = h; t.w.onTime = h <= t.w.weekStart;
      }
    }
  };
  if (policy === "save-ahead") run(d0, dz, queue);
  else for (const [si, s] of result.entries()) run(day(Date.parse(`${s.start}T00:00:00Z`) - 7 * 86_400_000), s.weeks.at(-1)!, queue.filter((q) => q.si === si));
  return result.map((s) => ({ ...s, onTimeWeeks: s.weeks.filter((w) => w.onTime).length }));
}
const semesterAvailability = {
  rule: "Harvest each Monday; fund the earliest unstarted semester week whenever a full week's USDC is available; a week is on time only if funded on or before its start. Pay-as-you-go opens the position one week before each semester; save-ahead opens it on the window start and keeps saving between semesters.",
  jitosol: { payAsYouGo: availability("jitosol", "pay-as-you-go"), saveAhead: availability("jitosol", "save-ahead") },
  kamino: { payAsYouGo: availability("kamino", "pay-as-you-go"), saveAhead: availability("kamino", "save-ahead") },
};

// Negative evidence inside the history
const changePpm = (i: number) => (jitoRate.get(dates[i])! / jitoRate.get(dates[i - 1])! - 1) * 1e6;
const zeroDays = dates.filter((_, i) => i > 0 && changePpm(i) < 1).length;
const peak = daily.reduce((a, x) => (x.solPositionUsd > a.solPositionUsd ? x : a)), trough = daily.filter((x) => x.date > peak.date).reduce((a, x) => (x.solPositionUsd < a.solPositionUsd ? x : a));
const weeklyJ = strategies.weekly.jitosol.harvests, weeklyK = strategies.weekly.kamino.harvests;
const monthlyJ = strategies.monthly.jitosol.harvests;
const ratioFalls = dates.filter((d, i) => i > 0 && daily[i].coinPriceRatio < daily[i - 1].coinPriceRatio).length;
const dexFalls = dates.filter((d, i) => i > 0 && daily[i].dexMarketRate !== null && daily[i - 1].dexMarketRate !== null && daily[i].dexMarketRate! < daily[i - 1].dexMarketRate!).length;
const dexPrem = daily.map((x) => x.dexVsRedemptionPct).filter((x): x is number => x !== null);
const redemptionFalls = dates.filter((d, i) => i > 0 && jitoRate.get(d)! < jitoRate.get(dates[i - 1])!).length;
const prem = daily.map((x) => x.coinRatioVsRedemptionPct);
const negative = {
  zeroYieldDays: { jitoRedemptionRateUnchangedDays: zeroDays, threshold: "< 1 part per million day over day", of: dates.length - 1, why: "the pool rate moves at epoch boundaries (about every 2 days), so a harvest inside one epoch realizes nothing" },
  kaminoSupplyApyRangePct: { min: Math.min(...daily.map((x) => x.kaminoSupplyApyPct)), max: Math.max(...daily.map((x) => x.kaminoSupplyApyPct)), daysBelow1Pct: daily.filter((x) => x.kaminoSupplyApyPct < 1).length },
  subWeekHarvests: { jitosolWeekly: weeklyJ.filter((h) => h.capacityWeeks < 1).length, kaminoWeekly: weeklyK.filter((h) => h.capacityWeeks < 1).length, of: weeklyJ.length },
  solPrincipalDrawdown: { peak: { date: peak.date, usd: peak.solPositionUsd }, trough: { date: trough.date, usd: trough.solPositionUsd }, drawdownPct: +((trough.solPositionUsd / peak.solPositionUsd - 1) * 100).toFixed(1) },
  sameYieldDifferentWeeks: { best: monthlyJ.reduce((a, h) => (h.capacityWeeks > a.capacityWeeks ? h : a)), worst: monthlyJ.reduce((a, h) => (h.capacityWeeks < a.capacityWeeks ? h : a)) },
  marketVsRedemption: {
    redemptionRateFellDays: redemptionFalls, of: dates.length - 1,
    dexPool: { source: "CoinGecko onchain OHLCV, Orca JitoSOL/SOL, daily close in SOL", days: dexPrem.length, fellDays: dexFalls, minPct: Math.min(...dexPrem), maxPct: Math.max(...dexPrem), medianPct: [...dexPrem].sort((a, b) => a - b)[Math.floor(dexPrem.length / 2)], daysBeyond0_5Pct: dexPrem.filter((p) => Math.abs(p) > 0.5).length },
    coinPriceRatio: { source: "CoinGecko /coins market_chart: jito-staked-sol ÷ solana", fellDays: ratioFalls, minPct: Math.min(...prem), maxPct: Math.max(...prem), daysBelowRatio1_10: daily.filter((x) => x.coinPriceRatio < 1.1).length, firstSuchDay: daily.find((x) => x.coinPriceRatio < 1.1)?.date, lastSuchDay: daily.filter((x) => x.coinPriceRatio < 1.1).at(-1)?.date },
  },
};

const out = {
  label: `${LABEL.historical} + ${LABEL.hypothetical}; nothing here was executed`,
  inputs: { ...INPUTS, d0, dz, startRedemptionRate: r0, endRedemptionRate: jitoRate.get(dz), startKaminoUsdcPerToken: L0, endKaminoUsdcPerToken: kL.get(dz), solUsdStart: solUsd.get(d0), solUsdEnd: solUsd.get(dz), usdcNgnStart: usdcNgn.get(d0), usdcNgnEnd: usdcNgn.get(dz), usdcPositionUsd: usd0, jitosolSharesAtStart: INPUTS.positionSol / r0 },
  sources: { jito: raw("jito-stake-pool-stats.json").source, kamino: raw("kamino-usdc-reserve-history.json").source, coingecko: ["solana", "jito-staked-sol", "usd-coin (usd)", "usd-coin (ngn)"].map((x) => `market_chart/range daily: ${x}`) },
  alignment: "Jito snapshots (about 23:xx UTC) are filed under the next date; CoinGecko and Kamino points are 00:00 UTC.",
  assumptions: [
    "Hypothetical positions only: 100 SOL deposited into JitoSOL, and the same starting dollars as USDC lent on Kamino's main market, both on the window start.",
    "JitoSOL deposit fees and Kamino deposit costs are ignored; historical JitoSOL sales are valued at the pool's redemption rate × CoinGecko SOL/USDC minus a 0.3% execution haircut (Jito's documented typical Jupiter cost).",
    "Kamino interest is withdrawn as USDC with no swap; withdrawal liquidity is assumed available (not guaranteed: utilization can block withdrawals).",
    "The weekly allowance is ₦25,000, converted at that day's CoinGecko USDC/NGN with Semester's weeklyUsdcFor (rounded up to the micro-USDC).",
    "Naira amounts are nominal: no inflation adjustment (CoinGecko provides exchange rates, not consumer prices).",
  ],
  strategies, semesterAvailability, negative,
};
writeJson(path.join(RESULTS, "historical.json"), out);
writeCsv(path.join(RESULTS, "daily.csv"), daily);
for (const [k, v] of Object.entries(strategies)) for (const kind of ["jitosol", "kamino"] as const) writeCsv(path.join(RESULTS, `harvest-${k}-${kind}.csv`), (v as any)[kind].harvests);

// summary
const t = (k: string) => `${k.padEnd(9)} JitoSOL ${String(strategies[k].jitosol.totals.capacityWeeks).padStart(6)} capacity / ${String(strategies[k].jitosol.totals.weeksFunded).padStart(2)} funded (carry $${strategies[k].jitosol.totals.carriedUsdc}) | Kamino ${String(strategies[k].kamino.totals.capacityWeeks).padStart(6)} / ${String(strategies[k].kamino.totals.weeksFunded).padStart(2)} funded (carry $${strategies[k].kamino.totals.carriedUsdc})`;
console.log(`window ${d0} → ${dz}; JitoSOL rate ${r0.toFixed(6)} → ${jitoRate.get(dz)!.toFixed(6)} (+${((jitoRate.get(dz)! / r0 - 1) * 100).toFixed(3)}% in SOL); Kamino ${L0.toFixed(6)} → ${kL.get(dz)!.toFixed(6)} (+${((kL.get(dz)! / L0 - 1) * 100).toFixed(3)}% in USDC); usd0 $${usd0.toFixed(2)}`);
for (const k of Object.keys(schedules)) console.log(t(k));
for (const kind of ["jitosol", "kamino"] as const) for (const p of ["payAsYouGo", "saveAhead"] as const) console.log(kind, p, (semesterAvailability as any)[kind][p].map((s: any) => `${s.name}: ${s.onTimeWeeks}/17 on time`).join(", "));
console.log(JSON.stringify(negative, null, 1));
