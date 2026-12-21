// Is the market paying the protocol rate? CoinGecko onchain OHLCV for the Orca JitoSOL/SOL pool, priced in SOL.
// Run: node --env-file=.env --import tsx snippets/4-market-vs-redemption.ts
const pool = "Hp53XEtt4S8SvPCXarsLSdGfZBuUr5mMmZmX2DRNXQKp";
const r = await fetch(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/pools/${pool}/ohlcv/day?currency=token&token=base&limit=7`, { headers: { "x-cg-pro-api-key": process.env.COINGECKO_API_KEY! } });
const candles: number[][] = (await r.json()).data.attributes.ohlcv_list;
for (const [t, , , , close] of candles) console.log(new Date(t * 1000).toISOString().slice(0, 10), "close", close.toFixed(6), "SOL per JitoSOL");
// Compare with snippets/1: the protocol rate. Don't derive yield from two aggregated USD prices (jito-staked-sol ÷ solana).
