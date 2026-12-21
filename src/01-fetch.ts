// Step 1: freeze every historical input with its source and fetch time. Later steps read only these files.
// Run: node --env-file=.env --import tsx src/01-fetch.ts
import path from "node:path";
import { INPUTS, KAMINO_MAIN_MARKET, KAMINO_USDC_RESERVE, RAW, coingecko, frozen, writeJson } from "./lib.ts";

const from = Date.parse(`${INPUTS.windowStart}T00:00:00Z`) / 1000 - 86_400;
const to = Date.parse(`${INPUTS.windowEnd}T00:00:00Z`) / 1000 + 2 * 86_400;

// Jito's public stake-pool stats: daily pool lamports (tvl) and JitoSOL supply, so the redemption rate.
const jitoReq = { bucket_type: "Daily", range_filter: { start: new Date(from * 1000).toISOString(), end: new Date(to * 1000).toISOString() }, sort_by: { field: "BlockTime", order: "Asc" } };
const jito = await (await fetch("https://kobe.mainnet.jito.network/api/v1/stake_pool_stats", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(jitoReq) })).json();
writeJson(path.join(RAW, "jito-stake-pool-stats.json"), frozen("POST https://kobe.mainnet.jito.network/api/v1/stake_pool_stats", jito, jitoReq));

// Kamino's public API: daily history of the main market's USDC reserve (collateral exchange rate, supply APY).
const kUrl = `https://api.kamino.finance/kamino-market/${KAMINO_MAIN_MARKET}/reserves/${KAMINO_USDC_RESERVE}/metrics/history?env=mainnet-beta&start=${new Date(from * 1000).toISOString()}&end=${new Date(to * 1000).toISOString()}&frequency=day`;
writeJson(path.join(RAW, "kamino-usdc-reserve-history.json"), frozen(`GET ${kUrl}`, await (await fetch(kUrl)).json()));

// CoinGecko: daily SOL and JitoSOL in USD, and USDC in naira, over the same window.
for (const [file, id, vs] of [["coingecko-solana-usd.json", "solana", "usd"], ["coingecko-jitosol-usd.json", "jito-staked-sol", "usd"], ["coingecko-usdc-usd.json", "usd-coin", "usd"], ["coingecko-usdc-ngn.json", "usd-coin", "ngn"]] as const) {
  const q = `/coins/${id}/market_chart/range?vs_currency=${vs}&from=${from}&to=${to}&interval=daily`;
  writeJson(path.join(RAW, file), frozen(`GET https://pro-api.coingecko.com/api/v3${q}`, await coingecko(q)));
}
// CoinGecko onchain OHLCV for the deepest JitoSOL/SOL pool (Orca), priced in SOL: the market's own JitoSOL/SOL rate.
const ORCA_JITOSOL_SOL = "Hp53XEtt4S8SvPCXarsLSdGfZBuUr5mMmZmX2DRNXQKp";
const ohlcv: number[][] = [];
for (let before = to; before > from; ) {
  const q = `/onchain/networks/solana/pools/${ORCA_JITOSOL_SOL}/ohlcv/day?currency=token&token=base&limit=1000&before_timestamp=${before}`;
  const page: number[][] = (await coingecko(q)).data.attributes.ohlcv_list;
  if (!page.length) break;
  ohlcv.push(...page);
  before = Math.min(...page.map((c) => c[0]));
}
writeJson(path.join(RAW, "coingecko-onchain-ohlcv-jitosol-sol.json"), frozen(`GET https://pro-api.coingecko.com/api/v3/onchain/networks/solana/pools/${ORCA_JITOSOL_SOL}/ohlcv/day?currency=token&token=base (paged by before_timestamp)`, { pool: ORCA_JITOSOL_SOL, quote: "SOL", ohlcv_list: ohlcv.sort((a, b) => a[0] - b[0]) }));
console.log("frozen inputs written to data/raw/");
