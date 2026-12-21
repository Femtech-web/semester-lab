# Data policy

This repository contains **no raw third-party API data** and no price time series derived from it. Scripts retrieve the data on your machine instead.

| Source | What we use | Redistributed here? | Why |
|---|---|---|---|
| CoinGecko API | SOL/USD, USDC/USD, USDC/NGN and JitoSOL daily prices; onchain OHLCV for the Orca JitoSOL/SOL pool; live prices | **No.** Fetch with your own key (`src/01-fetch.ts`) | CoinGecko's [API Terms](https://www.coingecko.com/en/api_terms) (version of 5 Sept 2025) don't permit redistributing or storing Data except as allowed (clauses 4.1.6, 6.1, 6.2). Redistribution needs an Enterprise data licence |
| Jito stake-pool stats (`kobe.mainnet.jito.network`) | Daily JitoSOL pool value and supply | **No.** Public endpoint, fetched by `src/01-fetch.ts`, no key needed | Jito's terms couldn't be reviewed (the page returned 403), so we don't redistribute |
| Kamino API (`api.kamino.finance`) | Daily history of the main-market USDC reserve | **No.** Public endpoint, fetched by `src/01-fetch.ts`, no key needed | Kamino's terms couldn't be reviewed (403), so we don't redistribute |
| Jupiter quotes, Solana RPC, Pulse sandbox | Single live readings recorded as findings | Only the individual figures our findings rely on | They are results of this experiment, not datasets |

**What is published:**
- **Our own analysis outputs:**
  - summary findings (`results/key-numbers.json`);
  - aggregate tables with no price series (`charts/data/3-*.csv`, `5-*.csv`, `6-*.csv`, `7-*.csv`);
  - the eight charts, each naming its sources.
- **Our own devnet transactions and verification results.**
- **SHA-256 hashes** of the outputs generated from the original inputs (`data/expected.json`), so a re-fetch can be checked without the inputs being shared.

**Generated locally and git-ignored:** `data/raw/`, `results/historical.json`, `results/daily.csv`, `results/harvest-*.csv`, and the chart datasets 1, 2, 4a and 4b. These contain third-party data or series derived from it; keep them local.

**CoinGecko attribution:** [Data provided by CoinGecko](https://www.coingecko.com/en/api).

**Disclaimer:** this is a good-faith reading of the published terms, not legal advice. If any provider wants something removed, it will be.
