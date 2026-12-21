// The harvester: price the realized slice with Semester's unchanged check, then fund only complete weeks.
// Excerpt of src/03-live.ts + src/04-devnet.ts. `holding` caps the sale at the slice, so principal is never sold.
import { CoinGecko, checkContribution, jupiterQuoter, weeklyUsdcFor } from "../vendor/semester/semester-engine/index.ts";
const JITOSOL = "J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn";
const cg = new CoinGecko(process.env.COINGECKO_API_KEY!);
const weekly = weeklyUsdcFor(25_000, (await cg.usdcIn("ngn")).rate);           // ₦25,000 in micro-USDC, rounded up
const slice = BigInt(Math.floor(4.0851 * 1e9));                                    // realized JitoSOL slice
const check = await checkContribution({ inputMint: JITOSOL, wantedWeeks: 17, weeklyUsdc: weekly, holding: slice, market: await cg.market(JITOSOL), quote: jupiterQuoter() });
console.log(check.verdict, check.weeks, "weeks; guaranteed", Number(check.guaranteedUsdc) / 1e6, "USDC; needs", Number(weekly) * check.weeks / 1e6);
// Then: fundIx({ funder, schedule, mint, firstPeriod: 0, count: check.weeks }) — a week counts as funded only once its USDC is in escrow.
