# Visual asset index

> **In the public repository:** files marked as local are generated on your machine and git-ignored, because they hold third-party data (see `../DATA_POLICY.md`).
> - **Local:** `data/results/historical.json`, `data/results/daily.csv`, `data/results/harvest-*.csv`, and the datasets for charts 1, 2, 4a and 4b. Produce them with `npm run fetch && npm run analyze && npm run charts`; they appear under `results/` and `charts/data/` at the repository root.
> - **Linked, not copied:** the original Semester evidence (`data/original/…`) is at [Femtech-web/semester @ 18bde95](https://github.com/Femtech-web/semester/tree/18bde95/docs/results).
> - **Snippets:** they live in `snippets/` at the repository root.


All paths are relative to `publication/`.

**Chart variants:**
- **SVG:** one file that adapts to light and dark through `prefers-color-scheme`.
- **PNG, light:** `<name>.png`.
- **PNG, dark:** `<name>.dark.png`.
- **Size:** PNGs are 2× (1920 px wide); the native chart size is 960 × 540, and chart 6 is 960 × 426.

Every chart has a CSV table view in `data/charts/`.

**Chart conventions:**
- Colours are validated for colour-vision deficiency.
- Blue is the JitoSOL / SOL series and orange is the Kamino / USDC series, consistently.

**Screenshots:** light only, as the app renders. Captions must keep their kind labels; see `ACCURACY_CHECKLIST.md`.

## Charts

### 1. Monthly funding capacity
- **Files:** `assets/charts/1-monthly-funding-capacity.svg` · `.png` · `.dark.png` · data `data/charts/1-monthly-funding-capacity.csv`
- **Caption:** *How many weeks of a ₦25,000 allowance one month of realized yield would have paid for, from hypothetical positions in JitoSOL (100 SOL) and Kamino USDC ($12,578), Dec 2025 – Dec 2026.*
- **Alt text:** Grouped column chart by month, December 2025 to December 2026. JitoSOL bars range from 0.9 to 3.3 weeks and Kamino bars from 0.6 to 3.3 weeks. A reference line at 4.35 weeks marks a full month's allowance, and no month reaches it.
- **Claim supported:** yield from about $12.6k covered roughly half of a weekly allowance, and month-to-month amounts varied about 3.5×.

### 2. Principal value over time
- **Files:** `assets/charts/2-principal-value.svg` · `.png` · `.dark.png` · data `data/charts/2-principal-value.csv`
- **Caption:** *"Keeping the principal" depends on the unit: value of the principal left after harvesting only yield, indexed to 100 on 21 Dec 2025 (hypothetical positions; naira is nominal).*
- **Alt text:** Two line panels on one 0–130 scale.
  - Left, 100 SOL in JitoSOL: flat at 100 in SOL, falling to 48 in US dollars and 45 in naira.
  - Right, USDC on Kamino: flat at 100 in dollars, ending at 94 in naira.
- **Claim supported:** yield harvesting preserves principal only in the asset's own unit. The SOL position lost 52% in dollars, and the USDC position lost 5.65% in naira.

### 3. Harvest frequency
- **Files:** `assets/charts/3-harvest-frequency.svg` · `.png` · `.dark.png` · data `data/charts/3-harvest-frequency.csv`
- **Caption:** *Student-weeks funded by one year of realized yield, by how often it was turned into USDC (hypothetical positions, historical prices).*
- **Alt text:** Grouped columns for weekly, monthly, quarterly and single harvests. JitoSOL gives 25.8, 25.5, 24.3 and 17.8 weeks; Kamino 27.6, 27.7, 27.8 and 28.5 weeks.
- **Claim supported:** for SOL-denominated yield, harvest timing changes the outcome (25.5 weeks monthly vs 17.8 once at December's low price). For USDC yield it barely does.

### 4a. Protocol redemption rate vs market price
- **Files:** `assets/charts/4a-market-vs-redemption-rate.svg` · `.png` · `.dark.png` · data `data/charts/4a-market-vs-redemption-rate.csv`
- **Caption:** *SOL per JitoSOL: the stake pool's redemption rate and the Orca JitoSOL/SOL pool's daily close (CoinGecko onchain OHLCV), Dec 2025 – Dec 2026 (historical observations).*
- **Alt text:** Two nearly overlapping rising lines from about 1.250 to 1.318 SOL. The redemption line is smooth; the market line wiggles slightly below and above it.
- **Claim supported:** the redemption rate rose 5.37% and never fell. The onchain pool price stayed within −0.24% to +0.29% of it on all 365 days.

### 4b. Gap from the redemption rate
- **Files:** `assets/charts/4b-gap-from-redemption.svg` · `.png` · `.dark.png` · data as 4a (columns `dexVsRedemptionPct`, `coinRatioVsRedemptionPct`)
- **Caption:** *Percentage difference from JitoSOL's redemption rate: CoinGecko's onchain pool price vs a ratio of two aggregated coin prices (`jito-staked-sol` ÷ `solana`), Dec 2025 – Dec 2026 (historical observations).*
- **Alt text:** The onchain pool line stays at about 0%. The coin-price ratio line drops repeatedly between January and June 2026, often 5–18% below, and to 22% below at the end of June, then tracks near 0% afterwards.
- **Claim supported:** staking yield should be measured from the pool's own state, not from a ratio of aggregated prices. This is an observation with reproducible data; no cause is assumed.

### 5. Semester's original contribution checks
- **Files:** `assets/charts/5-semester-contribution-checks.svg` · `.png` · `.dark.png` · data `data/charts/5-semester-contribution-checks.csv`
- **Caption:** *A token's price isn't what it can pay for: share of CoinGecko's value lost when Jupiter sells enough for two ₦25,000 weeks, Semester's live checks on 15 Dec 2026 (live mainnet quotes, not executed).*
- **Alt text:** Horizontal bars of market cost with a vertical line at Semester's 2% limit.
  - ANT 0.18%, BONK 0.25%, SOL 0.26%, JUP 0.62%, RBLX 0.66% and ANTHRP 1.42% are accepted.
  - PEARL is 2.40% for five weeks and was reduced to two.
  - COIN is 8.08% and refused.
  - Three tiny tokens are refused because no route could sell one week.
- **Claim supported:** CoinGecko's onchain data plus executable quotes decide accept, reduce or refuse, including for long-tail tokens with no coin page.

### 6. Semester availability
- **Files:** `assets/charts/6-semester-availability.svg` · `.png` · `.dark.png` · data `data/charts/6-semester-availability.csv`
- **Caption:** *A year's capacity is not a semester on time: weeks of an illustrative 17-week semester whose ₦25,000 was in escrow before they began, with yield harvested weekly (hypothetical positions, historical data).*
- **Alt text:** Four rows of 17 cells for each of two semesters, with filled cells for weeks funded on time.
  - JitoSOL, yield alone: 9 and 7 of 17.
  - JitoSOL, saved ahead: 11 and 14.
  - Kamino, yield alone: 6 and 10.
  - Kamino, saved ahead: 7 and 17.
- **Claim supported:** only saving ahead from the steadier USDC source covered a whole semester; yield alone left gaps.

### 7. Execution limit
- **Files:** `assets/charts/7-execution-limit.svg` · `.png` · `.dark.png` · data `data/charts/7-execution-limit.csv`
- **Caption:** *How large a JitoSOL sale the market absorbs: market cost against CoinGecko's onchain price for live Jupiter quotes, 21 Dec 2026 (live quotes, not executed).*
- **Alt text:** A line on a log scale of sale size. Market cost is 0.03% at $300, $3K and $30K; 0.16% at $300K; 0.55% at $1M. At $3M no route was found, and at $10M 95% would be lost. A horizontal line marks Semester's 2% limit.
- **Claim supported:** yield sales the size of a student allowance cost almost nothing to execute. Only sales in the millions would hit Semester's 2% rule.

## Screenshots (deployed app, Solana devnet, test USDC)

### Ada, student view
- **File:** `assets/screens/devnet-ada-student-view.png`
- **Caption:** *Ada's devnet semester: 17 of 17 weeks prepaid from one year of hypothetical JitoSOL yield, week 1 already paid (test USDC).*
- **Alt text:** Semester plan page titled "Ada's semester", ₦25,000 a week held as 18.08 USDC. It shows 17 of 17 weeks prepaid, a calendar with week 1 paid and weeks 2–17 prepaid, and "Paid to you 18.08 USDC".
- **Claim supported:** a yield harvest entered the real escrow, and the escrow paid the student on schedule (devnet).

### Chidi, Kamino plan
- **File:** `assets/screens/devnet-chidi-kamino-plan.png`
- **Caption:** *Chidi's devnet semester funded by one year of hypothetical Kamino interest: 17 of 17 weeks; the remaining 209 test USDC stays with the donor.*
- **Alt text:** Semester plan page "Chidi's semester", showing 17 of 17 weeks prepaid.
- **Claim supported:** yield beyond the semester's need stays uncommitted with the donor. Only complete weeks enter escrow.

### Tobi, yield alone
- **File:** `assets/screens/devnet-tobi-replay-plan.png`
- **Caption:** *Tobi's devnet semester replays what yield alone would have funded on time: 7 of 17 weeks, scattered, with week 1 missed.*
- **Alt text:** Semester plan page "Tobi's semester", showing 7 of 17 weeks prepaid. In the calendar, weeks 3, 5, 7, 8, 10, 12 and 15 are prepaid, week 1 is marked missed, and the rest are open.
- **Claim supported:** annual capacity doesn't translate into on-time weeks without saving ahead.

### Pulse sandbox quote
- **File:** `assets/screens/devnet-ada-cashout-quote.png`
- **Caption:** *Cash-out to naira in Pulse's test environment: a sandbox quote shown next to CoinGecko's rate (sandbox; no real transfer).*
- **Alt text:** A "Cash out to naira" panel labelled "Pulse test environment", showing "You send 18.07 USDC and the bank receives ₦24,632.12", Pulse rate ₦1,363.15 against CoinGecko ₦1,382.62 (−1.41%), and the sandbox test account ending 1111.
- **Claim supported:** the student sees the off-ramp rate against CoinGecko's before approving (sandbox).
- **Note:** this screenshot is of a second, unsigned quote. CoinGecko's rate had moved to ₦1,382.62, whereas the signed order was compared at ₦1,382.53 (−1.40%).

### Pulse sandbox receipt
- **File:** `assets/screens/devnet-ada-cashout-receipt.png`
- **Caption:** *Pulse sandbox receipt for Ada's week-1 allowance: status completed. The deposit is simulated and no bank was paid.*
- **Alt text:** A "Pulse receipt" panel with status completed, 18.07 USDC on Solana, bank receives ₦24,632.12, rate ₦1,363.15, sandbox account ending 1111, order ID, reference, and "Simulated by Pulse".
- **Claim supported:** the cash-out flow works end to end in Pulse's test environment.

### Original Semester screens (15 Dec 2026)

| File | Caption | Alt text | Claim |
|---|---|---|---|
| `assets/original/screen-check.png` | *Semester's live contribution check: 2 weeks in ANT, a token with no CoinGecko coin page (live quote, not executed).* | Sponsor dialog with ANT selected, showing "Covers 2 full weeks · Accepted", CoinGecko value against selling return, and the market cost | CoinGecko onchain data prices long-tail tokens for real decisions |
| `assets/original/screen-cashout-quote.png`, `screen-cashout-receipt.png` | *Pulse sandbox quote and receipt from the hackathon build (15 Dec 2026).* | Phone-width cash-out quote and a completed sandbox receipt | Cash-out existed in the original build (sandbox) |
| `assets/original/screen-proof.png` | *Semester's live proof page re-checks each claim against devnet.* | A page titled "Don't trust us. Check." with verified claims | The original evidence is independently checkable |
| `assets/original/screen-plan.png` | *A Semester plan page (hackathon build).* | Plan page with a weekly calendar | The product being extended |
| `assets/original/how-it-works.png`, `system-design.png` | *How Semester works; system design (hand-drawn).* | Sketch diagrams of the flow and the architecture | Architecture context |
