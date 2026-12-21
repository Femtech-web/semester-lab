# Semester Lab

**How many weeks of university can a token pay for, and can yield pay them instead of the principal?**

This is an open experiment behind [Semester](https://github.com/Femtech-web/semester). Semester lets family and friends prepay a student's weekly allowance with the Solana tokens they hold. CoinGecko's onchain data and Jupiter's executable quotes decide what each contribution can really fund, and an escrow program on Solana releases one week at a time.

After the Long Tail hackathon, CoinGecko co-founder and CEO Bobby Ong replied to the author's post about Semester ([post](https://x.com/bobbyong/status/2133710216688710051), 17 Dec 2026):

> "@DefiPreacherr I like such educational funded ideas. Other ideas to iterate upon is to have yield of any assets example from SOL staking or from yield on Kamino going to fund initiatives"

This repository tests that idea with:
- a year of historical mainnet data;
- live market checks;
- real transactions on Solana **devnet** with **test USDC**.

## What was found

Hypothetical positions, ₦25,000 student-weeks, data from 21 Dec 2025 to 20 Dec 2026:

| | 100 SOL staked as JitoSOL | $12,578 USDC lent on Kamino |
|---|---|---|
| Weeks funded by one year of yield, harvested monthly | 25.5 (25 complete) | 27.7 (27 complete) |
| … harvested once, at the end | 17.8 (17) | 28.5 (28) |
| Range in a single month | 0.9–3.3 weeks | 0.6–3.3 weeks |
| Principal kept in its own unit | 100 SOL → 100 SOL | $12,578 → $12,578 |
| Principal in dollars / naira | −52% / −55% | 0% / −5.7% |
| Semester weeks paid on time, saving ahead (Semester 1 / Semester 2) | 11/17 · 14/17 | 7/17 · 17/17 |

- **Yield is a supplement.** It covered about half of a weekly allowance, and it arrived unevenly. A week counts only if its money is in escrow before it starts. Only months of saving ahead, from the steadier USDC source, covered a whole semester.
- **For SOL yield, harvest timing matters.** Each SOL of yield bought 6.5 student-weeks in January 2026 but 3.9 in November.
- **Measure staking yield from the pool, not from prices.**
  - JitoSOL's redemption rate never fell.
  - CoinGecko's onchain price for the JitoSOL/SOL pool stayed within ±0.3% of that rate on every day.
  - A ratio of two aggregated coin prices didn't: it was below 1.10 SOL on 58 days. This is reported as an observation; the cause isn't known.
- **Native staking rewards are added to the stake.** A real validator stake account received 2.81 SOL in epoch 1119, but only 0.067 SOL could be withdrawn without unstaking.
- **The escrow rule held on devnet.**
  - A live CoinGecko + Jupiter check priced one year of JitoSOL yield at 17 weeks: 307.92 USDC guaranteed, against 307.41 needed.
  - Test USDC for exactly those weeks funded a real Semester Escrow plan, and week 1 was paid out.
  - Funding with less than a week's money, and funding a week twice, both failed on chain. Funded weeks stayed unchanged.
- **Cash-out to naira works in Pulse's test environment** (simulated deposit; no real transfer or bank payout).

The full, labelled narrative is in [`publication/PUBLICATION_HANDOFF.md`](publication/PUBLICATION_HANDOFF.md). Every number is in [`results/key-numbers.json`](results/key-numbers.json).

![Weeks of allowance each month's yield paid for](charts/1-monthly-funding-capacity.png)

## How to read every result

| Kind | Meaning |
|---|---|
| Historical mainnet observation | Daily data from Jito, Kamino and CoinGecko |
| Hypothetical position | Nobody deposited anything; positions are modelled on the historical data |
| Unexecuted live quote | Mainnet reads and Jupiter quotes on 21 Dec 2026; nothing was signed or sent on mainnet |
| Devnet transaction (test USDC) | Real transactions against the deployed Semester Escrow program on devnet |
| Pulse test environment | Sandbox orders; the deposit is simulated and no bank is paid |

**No mainnet yield was earned, harvested or settled.** See [`publication/ACCURACY_CHECKLIST.md`](publication/ACCURACY_CHECKLIST.md).

## Reproduce it

You need Node 22 or later.

```bash
git clone https://github.com/Femtech-web/semester-lab && cd semester-lab
npm ci
```

**1. Verify the devnet evidence: no keys needed.** This re-reads the three plans and every recorded transaction from public devnet RPC: 27 checks.

```bash
npm run verify:devnet
```

**2. Reproduce the historical results: needs your own paid CoinGecko API key** (see the plan table below). Jito and Kamino need no key.

```bash
cp .env.example .env              # add COINGECKO_API_KEY
npm run fetch                     # data/raw/ (git-ignored): Jito, Kamino, CoinGecko
npm run analyze                   # results/historical.json, daily.csv, harvest-*.csv
npm run compare                   # byte-for-byte check against the recorded run (data/expected.json)
npm run charts                    # regenerate the eight SVG charts
```

**Which CoinGecko plan you need** (per CoinGecko's [pricing](https://www.coingecko.com/en/api/pricing) and [Demo API docs](https://docs.coingecko.com/demo/reference/coins-id-market-chart-range.md)):

| Your key | What you can reproduce |
|---|---|
| None | Devnet verification (27 checks) and snippets 1, 2, 3, 6 |
| Free **Demo** key (set `COINGECKO_API_PLAN=demo`) | Live checks (`npm run live`) and snippets 4 and 5. **Not** the historical window: Demo coin history only reaches back 365 days and pool OHLCV 6 months, and the window starts 21 Dec 2025 |
| Paid plan, **Analyst or above** (used here) | Everything, including the full historical window and the pool-vs-redemption comparison |

Lower paid tiers have deeper coin history than Demo but, like Demo, only 6 months of pool OHLCV. That wasn't tested here.

**3. Run the code examples.** Snippets 1, 2, 3 and 6 need no keys; 4 and 5 need `.env`.

```bash
node --import tsx snippets/1-jitosol-redemption-rate.ts
node --import tsx snippets/3-kamino-interest.ts      # reproduces 516.65 USDC of Kamino interest
node --import tsx snippets/6-native-stake-rewards.ts
```

**Known difference on re-fetch:** Kamino's API revised its 2026-12-20 data point after the original fetch (2026-12-21 00:05 UTC, while that day was still provisional). The exchange rate changed from 0.82239172 to 0.82238954. A fresh fetch therefore makes the Kamino outputs differ slightly from the recorded run: one-year interest 516.68 instead of 516.65 USDC, and quarterly weeks 27.77 instead of 27.76. All other figures match, and the JitoSOL and CoinGecko outputs are byte-identical. The recorded figures, and the devnet plan funded from them, stay as recorded.

**4. Optional extras:**
- `npm run live` repeats the live checks; results change with the market.
- `src/04-devnet.ts` creates new devnet plans with your own `PAYER_KEYPAIR`, `TEST_MINT` and `MINT_AUTHORITY_KEYPAIR`.

**Recorded results get overwritten:** `npm run live`, `src/04-devnet.ts` and `npm run verify:devnet` rewrite files in `results/`. Restore them with `git checkout results/`.

More detail: [`publication/REPRODUCIBILITY.md`](publication/REPRODUCIBILITY.md).

## What's in here

```
src/           pipeline: 01 fetch · 02 analyze · 03 live checks · 04 devnet · 05 charts · 06 PNG export · 08 devnet verifier · 10 compare
snippets/      six short, runnable examples
vendor/        five files from the Semester repo (decision engine, escrow SDK, plan hashing), pinned to commit 18bde95
charts/        eight charts: SVG (light/dark), PNG light, PNG dark; aggregate datasets in charts/data/
results/       recorded findings: key numbers, live check (trimmed), devnet run and its verification, Pulse sandbox order, native staking
data/          expected.json: hashes of the outputs generated from the original inputs
evidence/      screenshots of the devnet plans and the Pulse sandbox cash-out in the deployed Semester app
publication/   the evidence package: handoff, data and evidence manifests, visual asset index, reproducibility guide, accuracy checklist
```

## Limitations

- **No real yield was earned, harvested or moved.** Positions are hypothetical.
- **No genuine testnet yield experiment.** Rewards arrive only at epoch boundaries, and there is no documented devnet JitoSOL pool or Kamino USDC market.
- **The devnet "harvest" transactions are stand-ins.** They mint test USDC equal to what the live check (or Kamino's historical rate) produced.
- **Kamino:** withdrawal liquidity, fees and the official risk documentation were not verified (main market `7u3HeHxY…`, USDC reserve `D6q6wuQS…`).
- **Pulse:** results come from its test environment, whose rate appears to be fixed.
- **No vault:** an automated harvester or principal-locked vault was not built; it would need an audit.
- **Not real-world:** naira figures are nominal, the semesters are illustrative, and there were no real users.

## Sources and attribution

- [Data provided by CoinGecko](https://www.coingecko.com/en/api): coin prices (`market_chart/range`), onchain pool OHLCV, live onchain token prices and USDC/NGN.
- Jito stake-pool statistics (`kobe.mainnet.jito.network`) and [Jito documentation](https://www.jito.network/docs/jitosol/).
- Kamino Finance reserve history (`api.kamino.finance`) and [klend](https://github.com/Kamino-Finance/klend).
- [Jupiter](https://jup.ag) quotes (`lite-api.jup.ag`).
- [Pulse](https://docs.pulseshiga.io) test environment.
- Solana mainnet and devnet RPC.
- Bobby Ong's [suggestion](https://x.com/bobbyong/status/2133710216688710051), which prompted the experiment. It is a suggestion, not an endorsement of Semester.

Third-party data isn't redistributed here: see [`DATA_POLICY.md`](DATA_POLICY.md).

## Licence

Code and documentation: [MIT](LICENSE). Third-party data is excluded.
