# Evidence manifest

> **In the public repository:** files marked as local are generated on your machine and git-ignored, because they hold third-party data (see `../DATA_POLICY.md`).
> - **Local:** `data/results/historical.json`, `data/results/daily.csv`, `data/results/harvest-*.csv`, and the datasets for charts 1, 2, 4a and 4b. Produce them with `npm run fetch && npm run analyze && npm run charts`; they appear under `results/` and `charts/data/` at the repository root.
> - **Linked, not copied:** the original Semester evidence (`data/original/…`) is at [Femtech-web/semester @ 18bde95](https://github.com/Femtech-web/semester/tree/18bde95/docs/results).
> - **Snippets:** they live in `snippets/` at the repository root.


This is the readable companion to `evidence-manifest.json`, which lists every link and state. All Solana links below are **devnet**; amounts are **test USDC**. Mainnet appears only as read-only data and unexecuted quotes.

## Program and mint

| | Address | Note |
|---|---|---|
| Semester Escrow program | [`CrrpK5kqadSLkCbfasPjDAJfxFi4qvusedyLJd1hk63v`](https://explorer.solana.com/address/CrrpK5kqadSLkCbfasPjDAJfxFi4qvusedyLJd1hk63v?cluster=devnet) | The deployed devnet program, unchanged by this experiment; deployed bytes match the Semester repo build |
| Test USDC mint | [`DygebBdGQXxqkorLRXNtQrAQtM8w1LA6YR44EBM91bqs`](https://explorer.solana.com/address/DygebBdGQXxqkorLRXNtQrAQtM8w1LA6YR44EBM91bqs?cluster=devnet) | Semester's devnet test dollar, 6 decimals; not real USDC |

**Common settings:** weekly amount 18.082791 test USDC (₦25,000 at ₦1,382.53, CoinGecko 21 Dec 2026). Each plan has 17 weeks of 7 days, and week 1 started 2026-12-21 00:16:00 UTC.

## Plan A: Ada, one year of JitoSOL yield harvested once

[App page](https://semester-eta.vercel.app/s/7GMJUjHHHGCmaJ5JxFv2J6quaocFnXVHWYfpG1t7ZUv4?p=eyJ2IjoxLCJuYW1lIjoiQWRhIiwiY3VycmVuY3kiOiJuZ24iLCJ3ZWVrbHlMb2NhbCI6MjUwMDAsInJhdGUiOjEzODIuNTMsIndlZWtzIjoxNywic3RhcnQiOjE3OTc4MTIxNjAsIndlZWtTZWNzIjo2MDQ4MDB9) · plan account [`7GMJUjHH…`](https://explorer.solana.com/address/7GMJUjHHHGCmaJ5JxFv2J6quaocFnXVHWYfpG1t7ZUv4?cluster=devnet)

| Step | Amount | Transaction |
|---|---|---|
| Create plan | – | [SvKeVBLS…](https://explorer.solana.com/tx/SvKeVBLSV1qXuWpu2t3QDHF7yoqcupyMQVv5CvC7EN4fimDSrSJzpF9cUYuHDbPh6KYFRPazkNhEh5RLtFynHUU?cluster=devnet) |
| Harvest stand-in: mint the live check's guaranteed amount to the donor | 307.915730 | [37htcPxP…](https://explorer.solana.com/tx/37htcPxPGrJdxYwAW8YjVe5YsJ3KHSc81bXf4qLDKLyc91Ni8Dio7Xu5MthHYcdC2Xo9t2g97LkfebNu1W4NVCjb?cluster=devnet) |
| Fund weeks 1–17 | 307.407447 | [Na14PA9A…](https://explorer.solana.com/tx/Na14PA9A2R5Kk1xTpmqW3Rw7d3x2Jbh2pT5Z5Xps2gzDDoJmLknSYGLQd1hRKA1vdkgEkdxC5bKdW716AjbPzBi?cluster=devnet) |
| Week 1 paid to Ada (permissionless release) | 18.082791 | [2zFTCxde…](https://explorer.solana.com/tx/2zFTCxdevhw1sb4NCjjx6MrVwZ6dy3NHD6AKpbM9QQ2Ur9RkahaFAWTEoh8L9xJwzXNYfvQ1BmpjxxBz5HpVkPh8?cluster=devnet) |

**State changes:**
- **After funding:** 17/17 weeks funded; vault 307.407447.
- **After week 1:** week 1 released; vault 289.324656; Ada holds 18.082791.
- **Donor:** keeps 0.508283 test USDC, uncommitted.

## Plan B: Chidi, one year of Kamino interest

[App page](https://semester-eta.vercel.app/s/Em9RQucvbDx9fdywinFeRPR975TfenakVQ23ML7ZMNQ4?p=eyJ2IjoxLCJuYW1lIjoiQ2hpZGkiLCJjdXJyZW5jeSI6Im5nbiIsIndlZWtseUxvY2FsIjoyNTAwMCwicmF0ZSI6MTM4Mi41Mywid2Vla3MiOjE3LCJzdGFydCI6MTc5NzgxMjE2MCwid2Vla1NlY3MiOjYwNDgwMH0) · plan account [`Em9RQucv…`](https://explorer.solana.com/address/Em9RQucvbDx9fdywinFeRPR975TfenakVQ23ML7ZMNQ4?cluster=devnet)

| Step | Amount | Transaction |
|---|---|---|
| Create plan | – | [2uqXHtoz…](https://explorer.solana.com/tx/2uqXHtoz5irDDQR5gSQp2LcbduLj8LKaqUHXam5MuHRjXZkAo77oicc3hiLN1aAMchz7eZSzphWJ4QgSgPewUP23?cluster=devnet) |
| Harvest stand-in: mint the historical Kamino interest to the donor | 516.649310 | [hoBV97c9…](https://explorer.solana.com/tx/hoBV97c9n1zRBMT4M8p7SCeAvMBuG7d9dcEELPYSnPDnEDD4D2VgqqFmyWjydcsie8CbB4x8srEH6bQmZt6F3VA?cluster=devnet) |
| Fund weeks 1–17 | 307.407447 | [239HHVep…](https://explorer.solana.com/tx/239HHVepf6e8YnugyAKbNYuP1YNemyqxGKSMVvHy44pMhF3w7AVefmkzeipmrgwiuQ6Tm1S1oGdhyJ6HbJ3cEVQm?cluster=devnet) |
| Week 1 paid to Chidi | 18.082791 | [2iUbzP6z…](https://explorer.solana.com/tx/2iUbzP6zjBEF1d7YrGWix8i6TDcWQBSnGWDEsURrvZy2MMUTdpy81yFeCs55P9DvuubchwUir6AgaCE3Sr24EZui?cluster=devnet) |

**State changes:**
- **After funding:** 17/17 weeks funded; vault 307.407447.
- **After week 1:** vault 289.324656.
- **Donor:** keeps **209.241863** test USDC, uncommitted: yield beyond what the semester needs.

## Plan C: Tobi, replay of a semester paid by yield alone

[App page](https://semester-eta.vercel.app/s/HdSu3xNVDjsZvu8yeQAdKAa4DgKGf8ZWt5JepCAhG3tS?p=eyJ2IjoxLCJuYW1lIjoiVG9iaSIsImN1cnJlbmN5IjoibmduIiwid2Vla2x5TG9jYWwiOjI1MDAwLCJyYXRlIjoxMzgyLjUzLCJ3ZWVrcyI6MTcsInN0YXJ0IjoxNzk3ODEyMTYwLCJ3ZWVrU2VjcyI6NjA0ODAwfQ) · plan account [`HdSu3xNV…`](https://explorer.solana.com/address/HdSu3xNVDjsZvu8yeQAdKAa4DgKGf8ZWt5JepCAhG3tS?cluster=devnet)

This plan funds only the weeks the historical replay paid on time: weeks 3, 5, 7, 8, 10, 12 and 15. The pattern comes from JitoSOL semester 2, harvested every Monday with no saving ahead. Amounts use today's weekly rate.

| Step | Amount | Transaction |
|---|---|---|
| Create plan | – | [uFyjdEdQ…](https://explorer.solana.com/tx/uFyjdEdQZp3jXWHBrLcb2xTupx7peM8jT2yNtmV7XzWfzaau93S3pSr5cEBRY3FvMDQzBtfpUgUGKTKCGq38BKH?cluster=devnet) |
| Mint 7 weeks to the donor | 126.579537 | [3usrK75R…](https://explorer.solana.com/tx/3usrK75RR98tPFujgkQ8gEMM8mD6oAXn1Q5ZfmSTt7e1kQpV9wKBMFKgDLEyszwd6nsdRvDHJ2wBPVKBCZEEHkJn?cluster=devnet) |
| Fund week 3 | 18.082791 | [5FQogw2m…](https://explorer.solana.com/tx/5FQogw2mqFgCLFBD2eYZYXazqmzVUpUq4qjECHZB3wdQk3RJ8KgLaXx3LhPTGjCPezeNjc8222jwfpCYdRkTmNfS?cluster=devnet) |
| Fund week 5 | 18.082791 | [5TPjwVzh…](https://explorer.solana.com/tx/5TPjwVzhatVfUWvdDPyHZFVqHV7Z37jiNiB7iw1195qJx2nXBEzj8QuPicjemkhBpfM5ve4NzmjWrScKZBe7jyCU?cluster=devnet) |
| Fund weeks 7–8 | 36.165582 | [58de1psp…](https://explorer.solana.com/tx/58de1pspxzqgnHeft2zN4h7XDZ1SujVsgNeK4c7kdJzKSeRXyvaEoVNwMS1VxeXgENx3g6kUjPkcym2b2BL2fGA6?cluster=devnet) |
| Fund week 10 | 18.082791 | [FPGHdLrU…](https://explorer.solana.com/tx/FPGHdLrUFX2oCuirXjN1uY6CCidzEJ7Ja4NTLpe9cu25EnxpVyKXJAsnRA5r1MxkANKtNuwtdCf5eUkqfiw1cMG?cluster=devnet) |
| Fund week 12 | 18.082791 | [226Vjjym…](https://explorer.solana.com/tx/226Vjjymrk5fTxzhTW4kUHqcCoNGa6Ff45Q6KRGMeVP6MPu8gnCusE2DeBhuQwZ5QhgZrUUHp9N3drecYppcDD41?cluster=devnet) |
| Fund week 15 | 18.082791 | [bmh1kqwB…](https://explorer.solana.com/tx/bmh1kqwBTasqu9oeCfBa6EFoDcpXqEjP8LMWSwKAQQJ6y1Rm3XPQXmfLxhFnHRy3ZoyySHVocvXLnLXxLh1Awpa?cluster=devnet) |

**State:** funded weeks `00101011010100100` (7 of 17); vault 126.579537. Week 1 started unfunded, so the app shows it as missed.

## Failure cases (run against plan C)

| Scenario | Outcome | Evidence |
|---|---|---|
| Yield drops to zero | The check refused a 0 JitoSOL slice ("worth about $0.00; one week is $18.08"); no transaction | `data/results/live.json → negative.zeroYield` |
| Yield can't fund a full week | Seven days of yield ($6.89) was refused by the check. A deliberate attempt to fund week 1 with only 6.893608 test USDC **failed on chain**: token program "insufficient funds", custom error 0x1; nothing moved | setup mint [5qjzjrfV…](https://explorer.solana.com/tx/5qjzjrfVLZd41c1reymWg6T5ENWnNUApUR6pMHgEFsQAfALTspjpZtJCGtZMkyptEdSztVWtPQjrjTcYuDr39dut?cluster=devnet) · failed attempt [5kJ3SVLB…](https://explorer.solana.com/tx/5kJ3SVLBRtRMp3UyQafzeQkrFTYfsQkhp9WPfdvw8bGD7rfMmEcdzrFc7nVNdSspVQvANeiNfQBuMDWm6UU45DQq?cluster=devnet) |
| The market can't absorb the sale | No transaction. Live quotes: $1M 0.55%, $3M no route, $10M 94.8%; Semester's 2% rule reduces or refuses | `data/results/live.json → negative.execution` |
| A week funded twice | The donor tried to fund week 3 again: **refused on chain, AlreadyFunded** | setup mint [2QJLr8yj…](https://explorer.solana.com/tx/2QJLr8yjXzwZJ3M3pEHaP794DF9v78HMpUMy5ksCz4PaFc7vg7CsGrYDw9hz919xnpoSVgrz5aBr86T9XD8vz2dc?cluster=devnet) · failed attempt [5k6mXvcQ…](https://explorer.solana.com/tx/5k6mXvcQfQadDQFmuktRmojjmkZPgCe273LJi4QjtfoY77Rx2tUjc6kUeajKYc1fP6AfbKw1MhZwbxqhZMS8Bur2?cluster=devnet) |
| Principal value falls | No transaction: funded weeks are held as USDC in escrow | `data/results/historical.json → negative.solPrincipalDrawdown` |

**Invariant:** plan C read immediately before and after all five cases: funded weeks `00101011010100100`, total funded 126.579537, vault 126.579537. **Identical.**

**Test USDC left in failure-case wallets:** the 6.893608 sent for the "can't fund a full week" case stayed in its own donor wallet. The extra week minted for the double-funding attempt stayed with plan C's donor.

**Read-back (no keys):** `node --import tsx src/08-verify-devnet.ts` re-reads all three plans and every recorded transaction. It passed **27/27** on 2026-12-21 00:38 UTC (`data/results/devnet-verification.json`).

**Later changes:** as later weeks start, Semester's keeper, its daily cron or anyone's permissionless release will pay them. Released-week counts and vault balances will change after this record; funded weeks won't.

## Live mainnet reads (nothing signed or sent)

- **JitoSOL stake pool** `Jito4APyf642JPZPx3hGc6WWJ8zPKtRbRs4P815Awbb` at slot 483,995,279: rate 1.3178758 SOL per JitoSOL.
- **Live check:** route Meteora > BisonFi, Jupiter quote slot 483,995,279, guaranteed 307.915730 USDC for 3.959987 JitoSOL.
- **Jupiter, JitoSOL → SOL:** 1 JitoSOL → 1.316646 SOL, 0.09% below the redemption rate.
- **Native staking** (`data/results/native-staking.json`): JitoSOL validator stake accounts `5J574Prx…` and `8chsKgjQ…`. Epoch 1119 rewards of 2.81 and 3.03 SOL; withdrawable without unstaking, 0.067 and 0.035 SOL.

## Pulse sandbox receipts (Pulse test environment)

The deposit is simulated, the account is Pulse's sandbox test account, no token left the wallet and no bank was paid.

| Run | Details | Evidence |
|---|---|---|
| 21 Dec 2026 (this experiment) | Ada's week-1 payout. Order `01a295f6-d06c-7cca-af3c-86cc60ba12a8`, reference `semester-a420bf625f225fee403a3e53375ba4e4`. 18.07 USDC → ₦24,632.12 at ₦1,363.15 (CoinGecko ₦1,382.53, −1.40%). Status completed; "deposit" simulated at 00:18:32, updated 00:19:17 UTC | `data/results/cashout.json`; `assets/screens/devnet-ada-cashout-quote.png`, `devnet-ada-cashout-receipt.png` |
| 15 Dec 2026 (hackathon) | One completed order (test account 1111111111) and one rejected by the sandbox bank (2222222222); invalid inputs refused | `data/original/cashout-sandbox.log`; `assets/original/screen-cashout-quote.png`, `screen-cashout-receipt.png` |

**Observations:**
- The sandbox quoted ₦1,363.15 on both dates, so it appears to be a fixed test rate.
- The sandbox would quote the same USDC again, because no tokens move.
- The app sent 18.07 of 18.08 USDC (amount floored to cents).

## Screenshots

| File | What it shows |
|---|---|
| `assets/screens/devnet-ada-student-view.png` | Ada's plan as the student: 17/17 prepaid, week 1 paid 18.08 USDC (deployed app, devnet) |
| `assets/screens/devnet-chidi-kamino-plan.png` | Chidi's plan: 17/17 prepaid |
| `assets/screens/devnet-tobi-replay-plan.png` | Tobi's plan: 7/17 prepaid, scattered weeks, week 1 missed |
| `assets/screens/devnet-ada-cashout-quote.png` | Pulse sandbox quote next to CoinGecko's rate |
| `assets/screens/devnet-ada-cashout-receipt.png` | Pulse sandbox receipt, status completed |
| `assets/original/*` | The original Semester screens (15 Dec): live check, cash-out quote and receipt, proof page, plan page, and the hand-drawn diagrams |

## Original Semester documentation

- **Repository:** [github.com/Femtech-web/semester](https://github.com/Femtech-web/semester), commit `18bde95`. Copies and SHA-256 hashes are in `data/original/MANIFEST.md`.
- **App:** [semester-eta.vercel.app](https://semester-eta.vercel.app); live proof page at [/proof](https://semester-eta.vercel.app/proof).
- **Files:**
  - contribution checks: `data/original/contribution-checks.json`;
  - PEARL reduction and settlement: `reduce-settle.json` ([tx](https://explorer.solana.com/tx/2fufySSBr9a62bwqQFyQPvpVntXFeaRwZD2X7nCxx39N8WidoQWbxhhdwr5QXaG2q3i1EFc5gqBrn6kBEB8TN7Xb?cluster=devnet));
  - Streamflow cost gate: `streamflow-jupiter-gates.md`;
  - a full devnet semester: `lifecycle.json`;
  - API attack results: `api-adversarial.json`;
  - production check: `production-check.json`.
