# Accuracy checklist

> **In the public repository:** files marked as local are generated on your machine and git-ignored, because they hold third-party data (see `../DATA_POLICY.md`).
> - **Local:** `data/results/historical.json`, `data/results/daily.csv`, `data/results/harvest-*.csv`, and the datasets for charts 1, 2, 4a and 4b. Produce them with `npm run fetch && npm run analyze && npm run charts`; they appear under `results/` and `charts/data/` at the repository root.
> - **Linked, not copied:** the original Semester evidence (`data/original/…`) is at [Femtech-web/semester @ 18bde95](https://github.com/Femtech-web/semester/tree/18bde95/docs/results).
> - **Snippets:** they live in `snippets/` at the repository root.


Check every sentence of the article against this list. When unsure, use the label word itself.

## The six kinds of result

| Kind | What it is | Say | Never say |
|---|---|---|---|
| **Historical mainnet observation** | Daily data that happened on mainnet: Jito pool rate, Kamino exchange rate, CoinGecko prices and pool OHLCV (21 Dec 2025 – 20 Dec 2026) | "the JitoSOL redemption rate rose 5.37%", "CoinGecko's onchain pool price stayed within 0.3%" | that we observed it live, or that it predicts future yield |
| **Hypothetical position** | 100 SOL in JitoSOL and $12,578.20 USDC on Kamino, modelled on the historical data | "a hypothetical 100 SOL position *would have* funded 25.5 weeks" | "we earned", "we harvested", "our yield", "generated $X for a student" |
| **Unexecuted live quote / read** | Mainnet reads and Jupiter quotes on 21 Dec 2026 (the 17-week check, the execution curve, the native staking read) | "a live quote guaranteed 307.92 USDC; nothing was sold" | "we sold", "settled on mainnet" |
| **Real devnet transaction (test USDC)** | Plans, test-USDC mints, funding, week-1 payouts and the two refused transactions on Solana devnet | "on devnet, with test USDC", "the program refused it with AlreadyFunded" | "real money", "USDC" without "test", "mainnet" |
| **Pulse sandbox activity** | Quotes and orders in Pulse's test environment, receipts in the app | "in Pulse's test environment, a sandbox order completed; the deposit is simulated" | "paid out to a bank", "₦24,632 reached the student", "Pulse's rate was ₦1,363.15" (as if it were a market rate) |
| **Proposed future functionality** | An automated yield harvester, a principal-locked vault, a live Pulse integration with a real USDC transfer, mainnet deployment | "could", "would need", "next step" | "Semester supports yield funding" or "students can cash out to their bank" (present tense, as if live) |

## Specific checks

- [ ] **No modelled yield is described as money earned or harvested by us or by anyone.** "Harvest" in the devnet section means test USDC minted to stand in for a sale or withdrawal that wasn't executed.
- [ ] **The 17 weeks are tied to the right numbers.** 4.0851 JitoSOL slice; 18.082791 USDC a week (₦25,000 at ₦1,382.53); 307.915730 USDC guaranteed; 17 weeks need 307.407447. Not $308.42, which is superseded.
- [ ] **Annual totals use the final figures.** 25.49 / 27.66 weeks (monthly harvest); 17.77 / 28.46 (single harvest). Not 26.2 or 28.2.
- [ ] **"Principal preserved" always names its unit.** The SOL position kept 100 SOL but lost 52.1% in dollars and 55% in naira. The USDC position kept its dollars but lost 5.65% in naira. Naira figures are nominal.
- [ ] **Semester coverage is "on time".** A week counts only if funded before it started. The semesters are illustrative, not a university calendar.
- [ ] **The CoinGecko observation is factual and constructive.** "Dividing the aggregated `jito-staked-sol` and `solana` prices gave a ratio below 1.10 SOL on 58 days (2 Jan – 26 Jun 2026), while CoinGecko's onchain pool data tracked the redemption rate within 0.3%." Link the data (`data/charts/4a-market-vs-redemption-rate.csv`) and don't state a cause.
- [ ] **Kamino names the reserve and its caveats.** Main market `7u3HeHxY…`, USDC reserve `D6q6wuQS…`. Withdrawal liquidity was assumed, not verified; fees weren't checked; the official risk documentation wasn't reviewed (403).
- [ ] **Pulse is called a sandbox every time.** Simulated deposit, sandbox account ending 1111, no token transfer, no bank payout. The ₦1,363.15 rate looks fixed in the sandbox.
- [ ] **The Bobby Ong quote is verbatim, linked and dated.** 17 Dec 2026, [x.com/bobbyong/status/2133710216688710051](https://x.com/bobbyong/status/2133710216688710051). He suggested the idea; he didn't endorse Semester, and the article must not say he did.
- [ ] **Native staking is described correctly.** Rewards are added to the delegated stake (2.81 SOL reward vs 0.067 SOL withdrawable, epoch 1119). Spending them requires split + deactivate + an epoch.
- [ ] **Escrow guarantees.** Funded weeks are committed to the student and paid only to the student. The devnet program has an upgrade authority and is not audited; don't call funds "guaranteed forever".
- [ ] **Devnet payouts after this record.** Released-week counts rise as weeks start; funded weeks don't change.
- [ ] **No personal information.** Ada, Chidi and Tobi are fictional demo names with devnet test wallets. The sandbox account is Pulse's published test number.

## Secrets check (done 21 Dec 2026)

`publication/` was scanned for:
- private keys and keypair byte arrays;
- CoinGecko and Pulse API keys (`CG-`, `sk_test_`), and API-key headers;
- the values of every variable in Semester's `.env` and every file in `.secrets/`;
- bank account numbers other than Pulse's published sandbox numbers.

Result: none found (see the scan command in `REPRODUCIBILITY.md` → "Check for secrets"). Wallet addresses present are public devnet test keys. The only bank account numbers are Pulse's published sandbox test numbers, 1111111111 and 2222222222, and there are no email addresses.
