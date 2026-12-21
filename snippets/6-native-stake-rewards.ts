// Are native staking rewards withdrawable without unstaking? Look at a real stake account after a reward.
// Run from the lab root: node --import tsx snippets/6-native-stake-rewards.ts   (writes results/native-staking.json)
import fs from "node:fs";
import { PublicKey } from "@solana/web3.js";
const U = "https://api.mainnet-beta.solana.com";
const rpc = async (m: string, p: unknown[]) => (await (await fetch(U, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: m, params: p }) })).json()).result;
const POOL = new PublicKey("Jito4APyf642JPZPx3hGc6WWJ8zPKtRbRs4P815Awbb"), PROGRAM = new PublicKey("SPoo1Ku8WFXoNDMHPsrGSTSG1Y47rzgn41SLUNakuHy");
const pool = Buffer.from((await rpc("getAccountInfo", [POOL.toBase58(), { encoding: "base64" }])).value.data[0], "base64");
const list = Buffer.from((await rpc("getAccountInfo", [new PublicKey(pool.subarray(98, 130)).toBase58(), { encoding: "base64" }])).value.data[0], "base64");
const epoch = (await rpc("getEpochInfo", [])).epoch, out: any[] = [];
for (const i of [0, 1]) { // first two validators in JitoSOL's validator list; their stake accounts are PDAs of the pool
  const o = 9 + i * 73, vote = new PublicKey(list.subarray(o + 41, o + 73)), seed = list.readUInt32LE(o + 36);
  const seeds = [vote.toBuffer(), POOL.toBuffer(), ...(seed ? [Buffer.from(new Uint32Array([seed]).buffer)] : [])];
  const [stake] = PublicKey.findProgramAddressSync(seeds, PROGRAM);
  const a = (await rpc("getAccountInfo", [stake.toBase58(), { encoding: "jsonParsed" }])).value, info = a.data.parsed.info;
  const reward = (await rpc("getInflationReward", [[stake.toBase58()], { epoch: epoch - 1 }]))[0];
  const free = a.lamports - Number(info.meta.rentExemptReserve) - Number(info.stake.delegation.stake);
  out.push({ stake: stake.toBase58(), lastEpochRewardSol: reward.amount / 1e9, withdrawableWithoutUnstakingSol: free / 1e9, delegatedSol: Number(info.stake.delegation.stake) / 1e9 });
}
fs.writeFileSync("results/native-staking.json", JSON.stringify({ at: new Date().toISOString(), epoch, label: "live mainnet read", rule: "Withdraw from an active stake account is limited to lamports − delegated stake − rent reserve (stake program process_withdraw)", accounts: out }, null, 2) + "\n");
console.log(out);
