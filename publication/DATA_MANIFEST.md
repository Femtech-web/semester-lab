# Data manifest

> **In the public repository:** files marked as local are generated on your machine and git-ignored, because they hold third-party data (see `../DATA_POLICY.md`).
> - **Local:** `data/results/historical.json`, `data/results/daily.csv`, `data/results/harvest-*.csv`, and the datasets for charts 1, 2, 4a and 4b. Produce them with `npm run fetch && npm run analyze && npm run charts`; they appear under `results/` and `charts/data/` at the repository root.
> - **Linked, not copied:** the original Semester evidence (`data/original/…`) is at [Femtech-web/semester @ 18bde95](https://github.com/Femtech-web/semester/tree/18bde95/docs/results).
> - **Snippets:** they live in `snippets/` at the repository root.


This is the readable companion to `data-manifest.json`. That file holds every value, generated from the lab's result files, so prefer it when quoting numbers. All paths are relative to `publication/`.

## Timestamps

| What | When (UTC) |
|---|---|
| Historical window | 2025-12-21 to 2026-12-20, 365 daily observations |
| Historical inputs frozen | 2026-12-21 00:05:27 – 00:05:31 (each file's `fetchedAt` is in `data-manifest.json → frozenInputs`) |
| Live mainnet check | 2026-12-21 00:07:03, Jito pool read at slot 483,995,279 |
| Devnet run | 2026-12-21 00:08:32; week 1 of each plan started 2026-12-21 00:16:00 |
| Pulse sandbox order | 2026-12-21 00:18:32 – 00:19:17 |
| Native staking read | 2026-12-21 00:26:06 (rewards from epoch 1119) |
| Devnet read-back verification | in `data/results/devnet-verification.json → at` |
| Original Semester checks | 2026-12-15 (`data/original/*.json → at`) |
| Bobby Ong's reply | 2026-12-17 23:45:32 |

## Chart datasets (the table view of each chart)

| Chart | Dataset | Columns |
|---|---|---|
| 1 Monthly funding capacity | `data/charts/1-monthly-funding-capacity.csv` | monthEnd, jitosolYieldSol, jitosolUsdcNet, jitosolWeeks, kaminoUsdc, kaminoWeeks, weeklyUsdc |
| 2 Principal value | `data/charts/2-principal-value.csv` | date, sol/usdc position in SOL, USD, NGN, and in student-weeks |
| 3 Harvest frequency | `data/charts/3-harvest-frequency.csv` | harvest, jitosolWeeks, jitosolUsdc, kaminoWeeks, kaminoUsdc |
| 4a / 4b Market vs redemption | `data/charts/4a-market-vs-redemption-rate.csv` (4b uses the same data) | date, redemptionRate, orcaClose, dexVsRedemptionPct, coinPriceRatio, coinRatioVsRedemptionPct |
| 5 Semester contribution checks | `data/charts/5-semester-contribution-checks.csv` | token, note, marketCostPct, verdict |
| 6 Semester availability | `data/charts/6-semester-availability.csv` | asset, policy, semester, onTimeWeeks, fundedWeeks |
| 7 Execution limit | `data/charts/7-execution-limit.csv` | usd, jitoSol, outUsdc, marketCostPct, route |

Full daily table: `data/results/daily.csv`. Every harvest, per strategy and position: `data/results/harvest-{weekly,monthly,quarterly,single}-{jitosol,kamino}.csv`.

## Key findings

All figures are in `data-manifest.json → findings`, which is identical to `data/results/key-numbers.json`.

| Finding | Value | Kind | Source |
|---|---|---|---|
| JitoSOL redemption rate | 1.250548 → 1.317688 (+5.37% in SOL); never fell; flat on 127 of 364 days | historical | `data/results/historical.json` |
| Kamino USDC collateral token | 1.167990 → 1.215966 USDC (+4.11%); supply APY 1.16–23.0% | historical | same |
| Weeks funded in a year, monthly harvest | JitoSOL 25.49 (25 complete); Kamino 27.66 (27) | hypothetical position | `data/results/harvest-monthly-*.csv` |
| Weeks funded in a year, single harvest | JitoSOL 17.77 (17); Kamino 28.46 (28) | hypothetical position | `data/results/harvest-single-*.csv` |
| Monthly range | JitoSOL 0.91–3.27 weeks; Kamino 0.57–3.29 weeks | hypothetical position | chart 1 dataset |
| Principal, SOL position | 100 SOL kept; $12,578 → $6,026 (−52.1%); naira index 100 → 45; 734 → 332 student-weeks | hypothetical position | chart 2 dataset |
| Principal, USDC position | dollars kept; naira −5.65% | hypothetical position | chart 2 dataset |
| On-time semester coverage | from 6/17 to 17/17 depending on source and saving (see the handoff, Finding 4) | hypothetical position | chart 6 dataset |
| Onchain pool vs redemption | −0.24% to +0.29% on all 365 days; median −0.08% | historical | chart 4 dataset |
| Aggregated coin-price ratio | below 1.10 SOL on 58 days (2 Jan – 26 Jun 2026), lowest 22.3% under redemption (26 Jun) | historical | chart 4 dataset |
| Live single harvest | slice 4.0851 JitoSOL → accept 17 weeks; 307.915730 USDC guaranteed; weekly 18.082791 | unexecuted live quote | `data/results/live.json` |
| Kamino year of interest | 516.65 USDC → 17 weeks funded, 209.24 left with the donor | historical, hypothetical position | `data/results/live.json` |
| Execution curve | $300K 0.16%, $1M 0.55%, $3M no route, $10M 94.8% | unexecuted live quote | chart 7 dataset |
| Native staking | 2.81 SOL reward; 0.067 SOL withdrawable without unstaking | live mainnet read | `data/results/native-staking.json` |
| Devnet | Ada 17/17, Chidi 17/17, Tobi 7/17; 2 refused transactions; funded weeks unchanged; read-back 27/27 | devnet (test USDC) | `data/results/devnet.json`, `devnet-verification.json` |
| Pulse order | 18.07 USDC → ₦24,632.12, completed | Pulse sandbox | `data/results/cashout.json` |

## Calculation methods

The exact formulas are in `data-manifest.json → formulas`. In brief:
- **Redemption rate:** pool lamports ÷ JitoSOL supply, from Jito's daily statistics. This equals the stake pool account's `total_lamports / pool_token_supply` (bytes 258 and 266).
- **Realized JitoSOL yield** between two harvests: 100 × (rate now ÷ rate then − 1) SOL. Selling 100/rate-then − 100/rate-now JitoSOL leaves exactly 100 SOL of value.
- **Historical USDC value of that yield:** yield in SOL × CoinGecko SOL/USD ÷ USDC/USD × (1 − 0.3%).
- **Kamino interest:** deposit × (USDC-per-token now ÷ USDC-per-token then − 1), where USDC per token = 1 / `exchangeRate`.
- **Weekly cost:** ceil(25,000 ÷ CoinGecko USDC/NGN × 10⁶) micro-USDC (Semester's `weeklyUsdcFor`).
- **Capacity weeks** = harvest USDC ÷ weekly cost. **Complete weeks** fund floor(buffer ÷ weekly) and carry the rest.
- **On-time semester weeks:** harvest every Monday, then fund the earliest unstarted week. A week counts only if funded on or before its start.
- **Date alignment:** Jito snapshots land at about 23:00–23:59 UTC and are filed under the next date. The Orca daily candle (opening at 00:00 UTC) is filed under the next date, by its close. CoinGecko and Kamino points are 00:00 UTC.

## Assumptions

Listed in `data-manifest.json → assumptions`:
- hypothetical positions;
- deposit fees ignored;
- a 0.3% execution haircut on historical JitoSOL sales (Jito's documented typical Jupiter cost);
- Kamino withdrawals assumed available (not verified);
- weekly cost by Semester's rounding;
- nominal naira;
- illustrative semesters.

## Code snippets

| File | Shows | Needs |
|---|---|---|
| `snippets/1-jitosol-redemption-rate.ts` | Reading the stake pool rate from account bytes | nothing (public RPC) |
| `snippets/2-realized-yield-slice.ts` | The yield-slice formula | nothing |
| `snippets/3-kamino-interest.ts` | Interest from Kamino's reserve history (reproduces 516.65) | nothing (public API) |
| `snippets/4-market-vs-redemption.ts` | CoinGecko onchain OHLCV for the JitoSOL/SOL pool | a CoinGecko API key |
| `snippets/5-fund-only-full-weeks.ts` | Semester's check on a yield slice, funding only full weeks | a CoinGecko API key; the Semester repo alongside |
| `snippets/6-native-stake-rewards.ts` | Rewards vs withdrawable lamports on a real stake account | nothing (public RPC) |

The snippets are in `snippets/` at the repository root; run them from there.

## Source links

**CoinGecko endpoints** (full list in `data-manifest.json → coingeckoEndpoints`):
- `/coins/{id}/market_chart/range`;
- `/onchain/networks/solana/pools/{pool}/ohlcv/day`;
- `/simple/price`;
- `/onchain/simple/networks/solana/token_price/{mint}`;
- `/onchain/networks/solana/tokens/{mint}` and `/pools`.

**Other sources:**
- Jito `POST https://kobe.mainnet.jito.network/api/v1/stake_pool_stats`;
- Kamino `GET https://api.kamino.finance/kamino-market/{market}/reserves/{reserve}/metrics/history`;
- Jupiter `GET https://lite-api.jup.ag/swap/v1/quote`;
- Solana mainnet and devnet RPC.

**Docs read:**
- Jito: [technical FAQ](https://www.jito.network/docs/jitosol/faqs/technical-faqs/), [unstaking overview](https://www.jito.network/docs/jitosol/get-started/unstaking-jitosol-flow/unstaking-overview/);
- [SPL stake pool](https://www.solana-program.com/docs/stake-pool);
- [stake program `process_withdraw`](https://github.com/solana-program/stake/blob/main/program/src/processor.rs);
- [Kamino klend](https://github.com/Kamino-Finance/klend).
