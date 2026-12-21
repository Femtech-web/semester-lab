// Step 3: live checks. Reads the JitoSOL pool on mainnet, prices the realized yield with Semester's unchanged
// CoinGecko + Jupiter check, and runs the negative scenarios. Nothing is signed or sent.
// Run: node --env-file=.env --import tsx src/03-live.ts
import path from "node:path";
import { CoinGecko, checkContribution, jupiterQuoter, marketCost, weeklyUsdcFor, USDC_MINT, type Check } from "../vendor/semester/semester-engine/index.ts";
import { INPUTS, LABEL, MINTS, RESULTS, coingeckoFetch, jitoPoolNow, readCsv, readJson, writeJson } from "./lib.ts";

const cg = new CoinGecko(process.env.COINGECKO_API_KEY!, coingeckoFetch);
const quote = jupiterQuoter();
const hist = readJson(path.join(RESULTS, "historical.json"));
const at = new Date().toISOString();

const pool = await jitoPoolNow();
const { rate: ngnPerUsdc, updatedAt } = await cg.usdcIn("ngn");
const weekly = weeklyUsdcFor(INPUTS.allowanceNgnPerWeek, ngnPerUsdc);
const market = await cg.market(MINTS.JITOSOL);
const usd = (micro: bigint) => Number(micro) / 1e6;
const brief = (c: Check) => ({
  verdict: c.verdict, weeks: c.weeks, wantedWeeks: c.wantedWeeks, inputAmountJitoSol: Number(c.inputAmount) / 1e9, guaranteedUsdc: usd(c.guaranteedUsdc), expectedUsdc: usd(c.expectedUsdc),
  coingeckoValueUsd: +c.referenceUsd.toFixed(4), marketCostPct: +c.marketCostPct.toFixed(4), route: c.quote?.route ?? null, quoteSlot: (c.quote?.raw as any)?.contextSlot ?? null, reasons: c.reasons,
});

// A. One year of JitoSOL yield, harvested now. Slice = shares bought at the start − shares that still hold 100 SOL today.
const shares0 = INPUTS.positionSol / hist.inputs.startRedemptionRate;
const sliceJito = shares0 - INPUTS.positionSol / pool.rate;
const sliceBase = BigInt(Math.floor(sliceJito * 1e9));
const single = await checkContribution({ inputMint: MINTS.JITOSOL, wantedWeeks: INPUTS.semesterWeeks, weeklyUsdc: weekly, holding: sliceBase, market, quote });
const capacityAtCoinGecko = (sliceJito * (market.priceUsd ?? 0)) / usd(weekly);

// B. One year of Kamino USDC interest (historical exchange rates; already USDC, so no swap).
const kaminoUsdc = hist.inputs.usdcPositionUsd * (hist.inputs.endKaminoUsdcPerToken / hist.inputs.startKaminoUsdcPerToken - 1);
const kaminoMicro = BigInt(Math.floor(kaminoUsdc * 1e6));
const kamino = await checkContribution({ inputMint: USDC_MINT, wantedWeeks: INPUTS.semesterWeeks, weeklyUsdc: weekly, holding: kaminoMicro, market: null, quote });

// Negative 1: yield is zero (a second harvest in the same epoch realizes nothing).
const again = await jitoPoolNow();
const zeroSlice = BigInt(Math.max(0, Math.floor((INPUTS.positionSol / pool.rate - INPUTS.positionSol / again.rate) * 1e9)));
const zero = await checkContribution({ inputMint: MINTS.JITOSOL, wantedWeeks: 1, weeklyUsdc: weekly, holding: zeroSlice, market, quote });

// Negative 2: the last 7 days of yield on 100 SOL can't pay for a whole week.
const row7 = readCsv(path.join(RESULTS, "daily.csv")).find((r) => r.date === "2026-12-13")!;
const d7 = { date: row7.date as string, rate: Number(row7.jitoRedemptionRate) };
const subSlice = BigInt(Math.floor((INPUTS.positionSol / d7.rate - INPUTS.positionSol / pool.rate) * 1e9));
const sub = await checkContribution({ inputMint: MINTS.JITOSOL, wantedWeeks: 1, weeklyUsdc: weekly, holding: subSlice, market, quote });

// Negative 3: sales too big for the market. Semester's own marketCost() on live Jupiter quotes for growing JitoSOL sales.
const curve: { usd: number; jitoSol: number; outUsdc: number | null; marketCostPct: number | null; route: string | null }[] = [];
for (const size of [300, 3_000, 30_000, 300_000, 1_000_000, 3_000_000, 10_000_000]) {
  const amount = BigInt(Math.floor((size / market.priceUsd!) * 1e9));
  const q = await quote(MINTS.JITOSOL, amount);
  curve.push({ usd: size, jitoSol: Number(amount) / 1e9, outUsdc: q ? usd(q.outAmount) : null, marketCostPct: q ? +(marketCost(q.inAmount, q.outAmount, market.priceUsd!, 9) * 100).toFixed(3) : null, route: q?.route ?? null });
  await new Promise((r) => setTimeout(r, 1200));
}
const firstOver = curve.find((c) => c.marketCostPct !== null && c.marketCostPct > INPUTS.maxMarketCostPct);

// Market vs redemption now: what 1 JitoSOL sells for in SOL on Jupiter against the pool's own rate.
const SOL = "So11111111111111111111111111111111111111112";
const jq = await (await fetch(`https://lite-api.jup.ag/swap/v1/quote?inputMint=${MINTS.JITOSOL}&outputMint=${SOL}&amount=1000000000&slippageBps=50`)).json();
const marketNow = { jupiterSolFor1JitoSol: Number(jq.outAmount) / 1e9, redemptionRate: pool.rate, pct: +((Number(jq.outAmount) / 1e9 / pool.rate - 1) * 100).toFixed(3), route: jq.routePlan?.map((s: any) => s.swapInfo.label).join(" > ") };

const out = {
  at, label: `${LABEL.live}; positions are ${LABEL.hypothetical}`,
  live: { jitoPool: { slot: pool.slot, totalLamports: pool.totalLamports, poolTokenSupply: pool.poolTokenSupply, lastUpdateEpoch: pool.lastUpdateEpoch, rate: pool.rate }, coingecko: { usdcNgn: ngnPerUsdc, usdcNgnUpdatedAt: updatedAt, jitoSolOnchainUsd: market.priceUsd, jitoSolReserveUsd: market.reserveUsd, jitoSolVolume24hUsd: market.volume24hUsd, jitoSolLastTradeAt: market.lastTradeAt, topPool: market.topPool }, weeklyUsdcMicro: weekly, weeklyUsdc: usd(weekly) },
  singleHarvest: {
    formula: "slice = 100 / startRate − 100 / liveRate (JitoSOL); principal left = 100 SOL at the live redemption rate",
    startRate: hist.inputs.startRedemptionRate, startDate: hist.inputs.d0, liveRate: pool.rate, sharesAtStart: shares0, sliceJitoSol: sliceJito, sliceCoinGeckoUsd: sliceJito * (market.priceUsd ?? 0), capacityWeeksAtCoinGeckoValue: +capacityAtCoinGecko.toFixed(3),
    check: brief(single),
    reconciliation: { weeklyUsdc: usd(weekly), weeksTimesWeekly: usd(weekly * BigInt(single.weeks)), guaranteedUsdc: usd(single.guaranteedUsdc), nextWeekWouldNeed: usd(weekly * BigInt(single.weeks + 1)), jitoSolSold: Number(single.inputAmount) / 1e9, jitoSolLeftWithDonor: sliceJito - Number(single.inputAmount) / 1e9 },
  },
  kaminoHarvest: { formula: "interest = usd0 × (L_end / L_start − 1), L = USDC per collateral token (historical, to 2026-12-20)", usd0: hist.inputs.usdcPositionUsd, interestUsdc: kaminoUsdc, capacityWeeks: +(kaminoUsdc / usd(weekly)).toFixed(3), check: brief(kamino), leftoverUsdc: kaminoUsdc - usd(weekly * BigInt(kamino.weeks)) },
  negative: {
    zeroYield: { secondReadSlot: again.slot, sameRate: again.rate === pool.rate, sliceJitoSol: Number(zeroSlice) / 1e9, check: brief(zero), historicalUnchangedDays: hist.negative.zeroYieldDays },
    subWeek: { from: d7, to: { rate: pool.rate }, sliceJitoSol: Number(subSlice) / 1e9, sliceUsd: (Number(subSlice) / 1e9) * (market.priceUsd ?? 0), check: brief(sub) },
    execution: { rule: `Semester reduces or refuses a sale that loses more than ${INPUTS.maxMarketCostPct}% against CoinGecko's price`, curve, firstSizeOverLimitUsd: firstOver?.usd ?? null },
    principalFalls: hist.negative.solPrincipalDrawdown,
  },
  marketVsRedemptionNow: marketNow,
};
writeJson(path.join(RESULTS, "live.json"), out);
console.log(JSON.stringify({ weekly: out.live.weeklyUsdc, rate: pool.rate, slice: sliceJito, single: out.singleHarvest.check, recon: out.singleHarvest.reconciliation, kamino: { interest: kaminoUsdc, weeks: kamino.weeks, verdict: kamino.verdict, leftover: out.kaminoHarvest.leftoverUsdc }, zero: out.negative.zeroYield.check.reasons, sub: [out.negative.subWeek.sliceUsd, out.negative.subWeek.check.reasons], curve, marketNow }, null, 1));
