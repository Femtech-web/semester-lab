# Reproducibility guide

For anyone who wants to check or rerun the findings without the author's credentials. Run every command from the repository root after `npm ci` (Node 22 or later).

## What each step needs

| Step | Command | Needs | Reproduces |
|---|---|---|---|
| Devnet verification | `npm run verify:devnet` | **nothing** (public devnet RPC) | All three plans (funded weeks, weekly amount, vault = funded − paid), every recorded transaction, both refused transactions: 27 checks |
| Snippets 1, 2, 3, 6 | `node --import tsx snippets/<n>-*.ts` | nothing (public mainnet RPC, Kamino API) | The JitoSOL redemption rate, the yield-slice formula, 516.65 USDC of Kamino interest, native-staking reward vs withdrawable |
| Historical inputs | `npm run fetch` | **your own** `COINGECKO_API_KEY` in `.env` (Jito and Kamino need no key) | `data/raw/` (git-ignored) |
| Historical analysis | `npm run analyze` | the fetched inputs | Every historical and hypothetical figure (`results/historical.json`, `daily.csv`, `harvest-*.csv`) |
| Compare with the recorded run | `npm run compare` | the generated outputs | Byte-for-byte check against `data/expected.json`, plus the annual week totals |
| Charts | `npm run charts`, then `bash src/06-png.sh` for PNGs | the generated outputs; [agent-browser](https://github.com/vercel-labs/agent-browser) for PNGs | The eight charts and their datasets |
| Live checks | `npm run live` | your own CoinGecko key | New live figures (they change with the market); overwrites `results/live.json` |
| New devnet plans | `node --env-file=.env --import tsx src/04-devnet.ts` | your own funded devnet `PAYER_KEYPAIR`, a classic SPL `TEST_MINT` (6 decimals) and its `MINT_AUTHORITY_KEYPAIR`, plus a CoinGecko key | New plans on the same public Semester Escrow program; overwrites `results/devnet.json` |

Restore the recorded results afterwards with `git checkout results/`.

**Which CoinGecko plan you need** (per CoinGecko's [pricing](https://www.coingecko.com/en/api/pricing) and [Demo API docs](https://docs.coingecko.com/demo/reference/coins-id-market-chart-range.md)):

| Your key | What you can reproduce |
|---|---|
| None | Devnet verification (27 checks) and snippets 1, 2, 3, 6 |
| Free **Demo** key (set `COINGECKO_API_PLAN=demo`) | Live checks (`npm run live`) and snippets 4 and 5. **Not** the historical window: Demo coin history only reaches back 365 days and pool OHLCV 6 months, and the window starts 21 Dec 2025 |
| Paid plan, **Analyst or above** (used here) | Everything, including the full historical window and the pool-vs-redemption comparison |

Lower paid tiers have deeper coin history than Demo but, like Demo, only 6 months of pool OHLCV. That wasn't tested here.

**Devnet:** Semester Escrow accepts any classic SPL Token mint. The deployed Semester app only displays plans in Semester's own test USDC, so plans made with your mint are verifiable on the explorer (or with `decodeSchedule`, as `src/08-verify-devnet.ts` does) but won't render in the app.

**Pulse:** the recorded sandbox order can only be fetched again by the Pulse account that made it. To reproduce the flow, use your own Pulse **test** key with the Semester repo's [`scripts/evidence/cashout-sandbox.ts`](https://github.com/Femtech-web/semester/blob/18bde95/scripts/evidence/cashout-sandbox.ts) against a local Semester app, and only Pulse's published sandbox account numbers.

## The inputs `npm run fetch` retrieves

| File (in `data/raw/`) | Source |
|---|---|
| `jito-stake-pool-stats.json` | `POST https://kobe.mainnet.jito.network/api/v1/stake_pool_stats` (Daily buckets, 2025-12-20 → 2026-12-22) |
| `kamino-usdc-reserve-history.json` | `GET https://api.kamino.finance/kamino-market/7u3HeHxYDLhnCoErrtycNokbQYbWGzLs6JSDqGAv5PfF/reserves/D6q6wuQSrifJKZYpR1M8R4YawnLDtDsMmWM1NbBmgJ59/metrics/history?env=mainnet-beta&…&frequency=day` |
| `coingecko-{solana-usd,jitosol-usd,usdc-usd,usdc-ngn}.json` | CoinGecko `/coins/{solana,jito-staked-sol,usd-coin}/market_chart/range?vs_currency={usd,ngn}&interval=daily` |
| `coingecko-onchain-ohlcv-jitosol-sol.json` | CoinGecko `/onchain/networks/solana/pools/Hp53XEtt4S8SvPCXarsLSdGfZBuUr5mMmZmX2DRNXQKp/ohlcv/day?currency=token&token=base`, paged with `before_timestamp` |

Each file records its source URL, request and fetch time, never your key. The window is fixed in `src/lib.ts` (`INPUTS`), so a later fetch covers the same days. If a provider has revised a historical value since, `npm run compare` reports which outputs differ and the annual week totals show by how much.

## Known difference on re-fetch

Kamino's API revised its 2026-12-20 data point after the original fetch (2026-12-21 00:05 UTC, while that day was still provisional). The exchange rate changed from 0.82239172 to 0.82238954. A fresh fetch therefore makes the Kamino outputs differ slightly from the recorded run: one-year interest 516.68 instead of 516.65 USDC, and quarterly weeks 27.77 instead of 27.76. All other figures match, and the JitoSOL and CoinGecko outputs are byte-identical. The recorded figures, and the devnet plan funded from them, stay as recorded. `npm run compare` shows this as `DIFFERENT` for `daily.csv`, `historical.json` and the Kamino harvest files, and `IDENTICAL` for the JitoSOL ones.

## Reproducing the CoinGecko price observation

1. `/coins/jito-staked-sol/market_chart/range?vs_currency=usd&from=1766188800&to=1797897600&interval=daily` and the same for `solana`.
2. Divide day by day (JitoSOL USD ÷ SOL USD) and compare with the Jito redemption rate `tvl / 1e9 / supply` (each snapshot, about 23:xx UTC, filed under the next date).
3. The recorded run found the ratio under 1.10 SOL on 58 days between 2026-01-02 and 2026-06-26, and 22.30% under redemption on 2026-06-26.
4. For contrast, the Orca pool's daily close (`/onchain/networks/solana/pools/Hp53XEtt…/ohlcv/day?currency=token`) stays within ±0.3%.

After `npm run analyze`, the precomputed columns are `coinRatioVsRedemptionPct` and `dexVsRedemptionPct` in `results/daily.csv`. No cause is assumed.

## Reproducing the 17-week reconciliation by hand

1. Slice = 100 / 1.250548 − 100 / 1.317876 = 4.0853 JitoSOL (unrounded 4.085289) (live rate: `results/live.json → live.jitoPool.rate`).
2. Weekly = ceil(25,000 / 1,382.53 × 10⁶) / 10⁶ = 18.082791 USDC.
3. 17 × 18.082791 = 307.407447 ≤ 307.915730 (Jupiter's guaranteed minimum, `results/live.json → singleHarvest.check`) < 18 × 18.082791 = 325.490238.

## Check for secrets

Prints nothing when clean:

```bash
git grep -nE "CG-[A-Za-z0-9]{10,}|sk_(test|live)_[A-Za-z0-9]+|BEGIN (RSA |EC )?PRIVATE KEY|\[([0-9]{1,3}, ?){63}[0-9]{1,3}\]" $(git rev-list --all)
```
