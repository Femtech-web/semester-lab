// What is 1 JitoSOL worth in SOL, according to the protocol? Read the SPL stake pool account directly.
// Run from the lab root: node --import tsx snippets/1-jitosol-redemption-rate.ts
const res = await (await fetch("https://api.mainnet-beta.solana.com", { method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getAccountInfo", params: ["Jito4APyf642JPZPx3hGc6WWJ8zPKtRbRs4P815Awbb", { encoding: "base64" }] }) })).json();
const pool = Buffer.from(res.result.value.data[0], "base64");
const totalLamports = pool.readBigUInt64LE(258);   // SPL stake pool layout: total_lamports
const poolTokenSupply = pool.readBigUInt64LE(266); // pool_token_supply
console.log({ slot: res.result.context.slot, solPerJitoSol: Number(totalLamports) / Number(poolTokenSupply) });
