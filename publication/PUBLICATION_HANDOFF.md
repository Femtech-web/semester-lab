# Semester and Semester Yield: publication handoff

> **In the public repository:** files marked as local are generated on your machine and git-ignored, because they hold third-party data (see `../DATA_POLICY.md`).
> - **Local:** `data/results/historical.json`, `data/results/daily.csv`, `data/results/harvest-*.csv`, and the datasets for charts 1, 2, 4a and 4b. Produce them with `npm run fetch && npm run analyze && npm run charts`; they appear under `results/` and `charts/data/` at the repository root.
> - **Linked, not copied:** the original Semester evidence (`data/original/…`) is at [Femtech-web/semester @ 18bde95](https://github.com/Femtech-web/semester/tree/18bde95/docs/results).
> - **Snippets:** they live in `snippets/` at the repository root.


For the editors (the author and GPT) and the builder-stories website session.

This is the authoritative technical record for the article *"How Many Weeks of University Can a Token Pay For?"*. Every figure here comes from files in this folder, and the generated figures are in `data-manifest.json → findings`.

**Read alongside:**
- `ACCURACY_CHECKLIST.md`: what each kind of result may and may not be called.
- `EVIDENCE_MANIFEST.md`: every transaction and receipt.
- `VISUAL_ASSETS.md`: captions and alt text.

Prepared 21 Dec 2026. Final, reconciled figures; preview figures from earlier drafts are superseded and listed at the end.

---

## 1. Where this started

**Semester** was built for the CoinGecko × Superteam Long Tail hackathon (Consumer Apps), from 1 Dec 2026.
- **What it does:** a student creates one plan and shares one link. Family and friends prepay different weeks of a weekly allowance with Solana tokens they already hold.
- **CoinGecko's role:** CoinGecko's onchain data and Jupiter's executable quotes decide how many full weeks a token can safely fund. Semester accepts the contribution, reduces it to fewer weeks, or refuses it.
- **The escrow:** a custom program, Semester Escrow, holds each prepaid week and releases it to the student when the week starts.

On 16 Dec 2026 the author (@DefiPreacherr) asked CoinGecko's co-founder and CEO for his view of Semester ([post](https://x.com/DefiPreacherr/status/2133247869117247705)). **Bobby Ong** (@bobbyong) replied on 17 Dec 2026, 23:45 UTC ([post](https://x.com/bobbyong/status/2133710216688710051)):

> "@DefiPreacherr I like such educational funded ideas. Other ideas to iterate upon is to have yield of any assets example from SOL staking or from yield on Kamino going to fund initiatives"

The text was read through the api.fxtwitter.com mirror on 21 Dec 2026, because x.com requires a login. Re-check it against the live post before publishing.

That suggestion became the question this experiment answers: **can yield, rather than the principal, pay for a student's weeks?**

## 2. What the original Semester proved

These are hackathon results from 15 Dec 2026: Solana devnet with test USDC, and live mainnet market data. Copies are in `data/original/`, hashed against commit `18bde95`.

**A token's price isn't what it can pay for.** For each token, the check took CoinGecko's onchain value and asked Jupiter what selling enough for two ₦25,000 weeks (about $36.5) would return.

| Token | CoinGecko coin page? | Value lost to the market | Verdict |
|---|---|---|---|
| ANT | No (priced from onchain pools) | 0.18% | Accepted |
| BONK / SOL / JUP / RBLX / ANTHRP | Yes | 0.25% / 0.26% / 0.62% / 0.66% / 1.42% | Accepted |
| PEARL | No (≈ $16k reserves) | 2.4% for 5 weeks | **Reduced to 2 weeks** (1.94%); 36.263418 test USDC settled ([tx](https://explorer.solana.com/tx/2fufySSBr9a62bwqQFyQPvpVntXFeaRwZD2X7nCxx39N8WidoQWbxhhdwr5QXaG2q3i1EFc5gqBrn6kBEB8TN7Xb?cluster=devnet)) |
| COIN (8-bit-coin) | Yes, $67k reported reserves | 8.08% for one week | **Refused** |
| Three tiny tokens (≈ $1.2–1.6k reserves) | No | No route could sell one week | Refused |

**Why Semester has its own escrow:** a Streamflow stream works functionally, but costs 0.2206 SOL (≈ $12.24) per stream on the mainnet fee table, and that fee isn't refunded. That is 123% overhead on a $10 week, against ≈ $0.02 with Semester Escrow (`data/original/streamflow-jupiter-gates.md`).

**Cash-out to naira:** Semester integrates Pulse's off-ramp in Pulse's **test environment**.

## 3. The Semester Yield experiment

**Design rule:** a week is funded only when its full USDC is in the escrow. Projected yield is never counted.

**Hypothetical positions** (nobody deposited anything):
- **A.** 100 SOL deposited into JitoSOL on 21 Dec 2025.
- **B.** $12,578.20 of USDC (100 × that day's SOL price) lent on Kamino's main-market USDC reserve on the same day.

**Window:** 21 Dec 2025 to 20 Dec 2026 (365 daily observations).
**Allowance:** ₦25,000 a week, converted at each day's CoinGecko USDC/NGN rate, with Semester's own `weeklyUsdcFor` rounding.

**Data sources** (frozen in the lab's `data/raw/`, with source URL and fetch time):
- Jito's stake-pool statistics: the JitoSOL redemption rate;
- Kamino's reserve history: the USDC collateral exchange rate;
- CoinGecko: SOL/USD, USDC/USD, USDC/NGN, the JitoSOL coin price, and onchain OHLCV for the Orca JitoSOL/SOL pool.

### Finding 1: Yield is real, but it is a supplement

Student-weeks funded by one year of realized yield (historical data, hypothetical positions):

| Harvested | A: 100 SOL as JitoSOL | B: USDC on Kamino |
|---|---|---|
| Every week | 25.79 weeks (25 complete) | 27.57 (27) |
| Every month | **25.49 (25)** | **27.66 (27)** |
| Every quarter | 24.26 (24) | 27.76 (27) |
| Once, at the end | **17.77 (17)** | 28.46 (28) |

- **Monthly yield ranged widely:** 0.91–3.27 weeks (A) and 0.57–3.29 weeks (B); the first and last months are partial.
- **About half an allowance:** a full month is ≈ 4.35 weeks, so yield covered roughly half.
- **The underlying growth:** the JitoSOL redemption rate grew 5.37% in SOL terms (1.250548 → 1.317688). Kamino's USDC collateral token grew 4.11% (1.167990 → 1.215966 USDC).

### Finding 2: For SOL yield, when you harvest matters

The same position funded 25.49 weeks harvested monthly, but 17.77 harvested once at the end, because December's SOL price was low. Each SOL of yield bought 6.5 student-weeks in January 2026 and 3.9 in November 2026. Kamino's yield is already in dollars, so it barely changes with timing.

### Finding 3: "Keeping the principal" depends on the unit

| | Asset units | US dollars | Naira (nominal) |
|---|---|---|---|
| A | 100 SOL → 100 SOL | $12,578 → $6,026 (−52.1%); peak-to-trough −63% (15 Jan → 17 Dec 2026) | index 100 → 45 |
| B | unchanged | unchanged | −5.65% (₦1,460 → ₦1,377 per USDC) |

Measured in student-weeks, A's principal fell from 734 weeks to 332. Naira figures are nominal: no inflation adjustment.

### Finding 4: Annual capacity is not a semester paid on time

**Rule:** harvest every Monday, and fund the earliest week of an illustrative 17-week semester that hasn't started yet. A week counts only if its USDC was in escrow before it began.

| | Semester 1 (from 12 Jan 2026) | Semester 2 (from 17 Aug 2026) |
|---|---|---|
| A, yield alone from the semester's start | 9/17 | 7/17 |
| A, yield saved from 21 Dec 2025 | 11/17 | 14/17 |
| B, yield alone from the semester's start | 6/17 | 10/17 |
| B, yield saved from 21 Dec 2025 | 7/17 | **17/17** |

Only months of saving ahead, from the steadier USDC source, covered a whole semester.

### Finding 5: Measure staking yield from the pool, not from prices

- **The redemption rate never fell.** JitoSOL's rate (pool lamports ÷ token supply) never fell over the year, and stayed flat on 127 of 364 days: it moves only at epoch boundaries.
- **The onchain market tracked it closely.** CoinGecko's onchain OHLCV for the deepest JitoSOL/SOL pool (Orca, `Hp53XEtt…`) stayed within **−0.24% to +0.29%** of the redemption rate on all 365 days (median −0.08%).
- **A ratio of the general coin prices did not.** Dividing CoinGecko's aggregated coin prices, `jito-staked-sol` (USD) by `solana` (USD), gave a ratio below 1.10 SOL on **58 days** between 2 Jan and 26 Jun 2026. On 26 Jun the ratio was 0.9998 against a redemption rate of 1.2868, 22.3% lower.
  - We report this as an observation, with the data to reproduce it (`data/charts/4a-market-vs-redemption-rate.csv`).
  - We don't know its cause.
- **The practical lesson for builders:**
  - measure a liquid staking token's yield from the pool's own state;
  - value its market with the pool's onchain price;
  - price a real sale with an executable quote.

### Finding 6: Native staking rewards can't be spent on their own

- **The observation:** in epoch 1119, a mainnet JitoSOL validator stake account received a 2.81 SOL reward, yet only 0.067 SOL was withdrawable without unstaking.
  - The rewards were added to the delegated stake.
  - The stake program allows withdrawing only lamports above the delegated stake plus rent.
- **What spending rewards takes:** split them off, deactivate, wait for an epoch boundary (about 2 days), then withdraw.
- **Liquid staking is simpler:** JitoSOL lets you sell just the appreciation slice.

## 4. Live check and devnet escrow

### The 17-week harvest, reconciled

Live check: mainnet reads and Jupiter quotes, not executed. 21 Dec 2026, 00:07 UTC, slot 483,995,279.

1. **The yield:** 100 / 1.250548 − 100 / 1.317876 (the live onchain rate) = **4.0853 JitoSOL** (unrounded 4.085289).
2. **The weekly cost:** ₦25,000 ÷ ₦1,382.53 per USDC, rounded up = **18.082791 USDC** a week.
3. **Semester's unchanged check:** run on the slice (`holding` caps the sale at the slice), it returned **accept, 17 weeks**. Market cost 0.03%, selling 3.9600 JitoSOL via Meteora > BisonFi, guaranteed **307.915730 USDC**.
4. **Why exactly 17:** 17 weeks cost 307.407447 USDC, which is covered. An 18th would need 325.490238 USDC, which isn't.
5. **Left with the donor:** 0.1253 JitoSOL.

### Real devnet transactions (test USDC)

Program `CrrpK5kqadSLkCbfasPjDAJfxFi4qvusedyLJd1hk63v`, unchanged. In each plan, a "harvest" transaction mints test USDC to a lab donor wallet. That stands in for the mainnet sale or withdrawal, which wasn't executed. Only complete weeks are funded.

- **Ada:** one year of JitoSOL yield. 307.915730 test USDC funded 17 of 17 weeks, and week 1 paid Ada 18.082791 test USDC.
- **Chidi:** one year of Kamino interest. 516.649310 test USDC funded 17 of 17 weeks; **209.241863 test USDC stayed with the donor, uncommitted**. Week 1 was paid.
- **Tobi:** a replay of semester 2 with yield alone and no saving ahead. Only the 7 historically on-time weeks are funded (3, 5, 7, 8, 10, 12, 15), and week 1 shows as missed.

**Failure cases:**
- **Zero yield:** a second read in the same epoch gave a 0 JitoSOL slice. The check refused it ("worth about $0.00"), so nothing was sent.
- **Less than a week of yield:** seven days of yield ($6.89) was refused by the check. A deliberate attempt to fund a week with it anyway **failed on chain** (token program: insufficient funds).
- **Market limits:** a $1M JitoSOL sale costs 0.55%. Jupiter found no route at $3M, and at $10M 94.8% would be lost. Semester's 2% rule would reduce or refuse such sales.
- **A week funded twice:** refused on chain with **AlreadyFunded**.
- **Principal falls:** funded weeks sit in escrow as USDC and are unaffected.

**Invariant:** Tobi's funded weeks and vault were identical before and after every failure case. A key-free read-back of all plans and transactions passes **27/27** checks (`data/results/devnet-verification.json`).

Week 1 of each plan started at 2026-12-21 00:16 UTC, and the weeks are a real seven days long. Later weeks will be paid as they start, through Semester's keeper or the permissionless release, so released-week counts on chain will keep rising after this record. Funded weeks won't change.

### Cash-out to naira (Pulse test environment)

- **What ran:** Ada's week-1 payout went through the deployed app to Pulse's sandbox. Order `01a295f6-d06c-7cca-af3c-86cc60ba12a8` completed in about 47 seconds: 18.07 USDC to ₦24,632.12, paid to Pulse's sandbox account ending 1111.
- **Rates shown:** Pulse's ₦1,363.15 per USDC, next to CoinGecko's ₦1,382.53 (−1.40%).
- **What it isn't:** a sandbox result. The deposit is simulated, no token left Ada's wallet, and no bank was paid. Pulse's sandbox quoted exactly ₦1,363.15 on both 15 and 21 Dec, so it looks like a fixed test rate.

## 5. Technical decisions worth explaining in the article

1. **Fund only complete weeks; carry the rest with the donor.** It keeps the escrow's guarantee simple: a funded week is fully paid for. Leftover yield stays uncommitted, and the donor keeps it.
2. **Reuse Semester's contribution check unchanged.** A yield slice is just another token amount. The check's `holding` cap ensures only the slice is sold, never the principal.
3. **Value yield with three sources, each for one job:**
   - the pool's own rate for how much yield exists;
   - CoinGecko for what it is worth in dollars and naira;
   - Jupiter for what selling it actually returns.
4. **Prefer stablecoin yield for predictable expenses.** In this window, USDC lending gave steadier student-weeks and kept the dollar principal. That came with its own protocol and withdrawal risk.
5. **No yield vault was built.** Automating harvests safely needs a non-custodial or audited principal-locked design. It also needs guards for liquid staking tokens trading below redemption, and for lending withdrawal limits. That is future work.

## 6. Kamino: exact reserve and unverified assumptions

- **Reserve:** Kamino Lend main market `7u3HeHxYDLhnCoErrtycNokbQYbWGzLs6JSDqGAv5PfF`, USDC reserve `D6q6wuQSrifJKZYpR1M8R4YawnLDtDsMmWM1NbBmgJ59` (program `KLend2g3cP87fffoy8q1mQqGKjrxjC8boSyAYavgmjD`).
- **Data:** `https://api.kamino.finance/kamino-market/{market}/reserves/{reserve}/metrics/history`, daily, fields `exchangeRate` and `supplyInterestAPY`. Supply APY ranged from 1.16% (8 Mar 2026) to 23.0% (30 Oct 2026). Deposits in the reserve fell from $394.3M to $75.0M over the window.
- **Unverified assumptions:**
  - *Interest withdrawable as USDC when wanted.* Withdrawals depend on available liquidity; the reserve's borrow curve runs to 100% utilization, at which point withdrawals can be blocked.
  - *No deposit or withdrawal fees.* Not checked.
  - *The API's `exchangeRate` means collateral tokens per USDC.* It is consistent with interest accruing, but not confirmed from documentation.
  - *Official risk disclosures* (smart contract, oracle, bad debt) weren't reviewed: Kamino's documentation site returned HTTP 403 to our reader.
  - *Nothing was deposited or withdrawn on Kamino, on any network.*

## 7. Superseded figures (do not use)

| Earlier draft | Final | Reason |
|---|---|---|
| 26.2 weeks (JitoSOL, monthly) | 25.49 | The draft didn't reduce shares after each sale; the final adds the 0.3% execution haircut and uses frozen range data |
| 28.2 weeks (Kamino, monthly) | 27.66 | Interest is now computed on the principal left after each withdrawal |
| Principal "$5,934" | $6,026 | The 00:00 UTC daily price replaces an intraday price |
| "Ratio fell on 160 of 365 days" | 159 of 364, for aggregated coin prices only | The onchain pool price behaves differently (Finding 5) |
| $308.42 for 17 weeks | $307.915730 | An unrecorded preview vs the recorded live check |
