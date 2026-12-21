// Shared inputs, labels and helpers for the Semester Yield experiment.
import fs from "node:fs";
import path from "node:path";
import { Connection, Keypair } from "@solana/web3.js";

export const LAB = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
export const RAW = path.join(LAB, "data/raw");
export const RESULTS = path.join(LAB, "results");

/** The experiment's fixed assumptions. Every result file repeats them. */
export const INPUTS = {
  allowanceNgnPerWeek: 25_000,
  positionSol: 100,
  windowStart: "2025-12-21",
  windowEnd: "2026-12-20",
  semesterWeeks: 17,
  executionHaircutPct: 0.3, // Jito docs: selling JitoSOL on Jupiter typically costs < 0.3%
  maxMarketCostPct: 2, // Semester's existing rule
};

export const MINTS = {
  JITOSOL: "J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn",
  USDC: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
};
export const JITO_POOL = "Jito4APyf642JPZPx3hGc6WWJ8zPKtRbRs4P815Awbb";
export const KAMINO_MAIN_MARKET = "7u3HeHxYDLhnCoErrtycNokbQYbWGzLs6JSDqGAv5PfF";
export const KAMINO_USDC_RESERVE = "D6q6wuQSrifJKZYpR1M8R4YawnLDtDsMmWM1NbBmgJ59";
export const MAINNET_RPC = "https://api.mainnet-beta.solana.com";
export const devnet = new Connection(process.env.DEVNET_RPC || process.env.DEVNET_RPC_URL || "https://api.devnet.solana.com", "confirmed");

/** Every number in the results carries one of these. */
export const LABEL = {
  historical: "historical observation",
  hypothetical: "hypothetical position",
  live: "live mainnet read or quote (not executed)",
  devnet: "devnet transaction (test USDC)",
  sandbox: "Pulse test environment (simulated deposit)",
  model: "model output from the inputs above",
} as const;

export const readJson = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
export function writeJson(f: string, data: unknown) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(data, (_, v) => (typeof v === "bigint" ? v.toString() : v), 2) + "\n");
}
export function writeCsv(f: string, rows: Record<string, unknown>[]) {
  const cols = Object.keys(rows[0] ?? {});
  fs.writeFileSync(f, [cols.join(","), ...rows.map((r) => cols.map((c) => JSON.stringify(r[c] ?? "")).join(","))].join("\n") + "\n");
}

export function readCsv(f: string): Record<string, unknown>[] {
  const [head, ...lines] = fs.readFileSync(f, "utf8").trim().split("\n");
  const cols = head.split(",");
  return lines.map((l) => Object.fromEntries(l.split(",").map((v, i) => [cols[i], JSON.parse(v)])));
}

/** A frozen input: the response plus where and when it came from (never the API key). */
export const frozen = (source: string, response: unknown, request?: unknown) => ({ source, request, fetchedAt: new Date().toISOString(), response });

// COINGECKO_API_PLAN=demo sends a free Demo key to the Demo API; anything else uses the Pro API (the original run used Analyst).
const DEMO = (process.env.COINGECKO_API_PLAN ?? "").toLowerCase() === "demo";
export const COINGECKO_BASE = DEMO ? "https://api.coingecko.com/api/v3" : "https://pro-api.coingecko.com/api/v3";
const PLAN_HINT = "The free Demo plan covers only the past 365 days of coin prices and 6 months of pool OHLCV, so the 2025-12-21 → 2026-12-20 window needs a paid plan (Analyst or above); see the README.";

/** A fetch for the vendored CoinGecko client (which targets the Pro API): with a Demo key, rewrites host and header. */
export const coingeckoFetch: typeof fetch = DEMO
  ? (input, init) => {
      const headers = new Headers(init?.headers);
      const key = headers.get("x-cg-pro-api-key");
      headers.delete("x-cg-pro-api-key");
      if (key) headers.set("x-cg-demo-api-key", key);
      return fetch(String(input).replace("https://pro-api.coingecko.com", "https://api.coingecko.com"), { ...init, headers });
    }
  : fetch;

export async function coingecko(pathAndQuery: string) {
  const key = process.env.COINGECKO_API_KEY;
  if (!key) throw new Error("COINGECKO_API_KEY missing: put your own key in .env and run with --env-file=.env");
  const r = await fetch(`${COINGECKO_BASE}${pathAndQuery}`, { headers: { [DEMO ? "x-cg-demo-api-key" : "x-cg-pro-api-key"]: key } });
  if (!r.ok) throw new Error(`CoinGecko ${r.status} ${pathAndQuery.split("?")[0]}: ${(await r.text()).slice(0, 200)}${DEMO ? `\n${PLAN_HINT}` : ""}`);
  return r.json();
}

export async function rpc(url: string, method: string, params: unknown[] = []) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  const j = await r.json();
  if (j.error) throw new Error(`${method}: ${JSON.stringify(j.error)}`);
  return j.result;
}

/** SPL stake pool: total_lamports at byte 258, pool_token_supply at 266. */
export async function jitoPoolNow() {
  const res = await rpc(MAINNET_RPC, "getAccountInfo", [JITO_POOL, { encoding: "base64", commitment: "confirmed" }]);
  const b = Buffer.from(res.value.data[0], "base64");
  const totalLamports = b.readBigUInt64LE(258), supply = b.readBigUInt64LE(266);
  return { slot: res.context.slot, totalLamports, poolTokenSupply: supply, lastUpdateEpoch: Number(b.readBigUInt64LE(274)), rate: Number(totalLamports) / Number(supply) };
}

export function labKey(name: string): Keypair {
  const f = path.join(LAB, ".secrets", `${name}.json`);
  if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(Array.from(Keypair.generate().secretKey)));
  return Keypair.fromSecretKey(Uint8Array.from(readJson(f)));
}
export const explorer = (x: string, kind: "tx" | "address" = "tx") => `https://explorer.solana.com/${kind}/${x}?cluster=devnet`;
export const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
