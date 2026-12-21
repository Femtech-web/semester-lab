// Step 5: publication charts from results/ only. Writes charts/*.svg (self-contained, light + dark), charts/data/*.csv
// (the table view of every chart) and charts/index.html. PNGs are captured from index.html by 06-png.sh.
// Run: node --import tsx src/05-charts.ts
import fs from "node:fs";
import path from "node:path";
import { LAB, RESULTS, readCsv, readJson, writeCsv } from "./lib.ts";

const OUT = path.join(LAB, "charts");
fs.mkdirSync(path.join(OUT, "data"), { recursive: true });
const hist = readJson(path.join(RESULTS, "historical.json"));
const live = readJson(path.join(RESULTS, "live.json"));
const daily = readCsv(path.join(RESULTS, "daily.csv")) as any[];
const ORIG = Object.fromEntries(await Promise.all(["contribution-checks.json", "reduce-settle.json"].map(async (f) => [f, await (await fetch(`https://raw.githubusercontent.com/Femtech-web/semester/18bde95/docs/results/${f}`)).json()])));
const orig = (f: string) => ORIG[f];

const W = 960, H = 540, F = "Inter, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const STYLE = `<style>
  svg{--surface:#fcfcfb;--ink:#0b0b0b;--ink2:#52514e;--ink3:#8a8984;--grid:#e9e8e4;--s1:#2a78d6;--s2:#eb6834;--s3:#1baf7a;--good:#0ca30c;--warn:#fab219;--crit:#d03b3b;--empty:#efeee9}
  @media (prefers-color-scheme: dark){svg{--surface:#1a1a19;--ink:#f0efec;--ink2:#c3c2b7;--ink3:#8f8e86;--grid:#2c2c2a;--s1:#3987e5;--s2:#d95926;--s3:#199e70;--empty:#2a2a28}}
  text{font-family:${F};fill:var(--ink2);font-size:13px}
  .t{font-size:20px;font-weight:600;fill:var(--ink)} .st{font-size:14px;fill:var(--ink2)} .src{font-size:11.5px;fill:var(--ink3)}
  .ax{font-size:12px;fill:var(--ink3);font-variant-numeric:tabular-nums} .lbl{font-size:12.5px;fill:var(--ink)} .v{font-size:12px;fill:var(--ink2);font-variant-numeric:tabular-nums}
  .g{stroke:var(--grid);stroke-width:1} .base{stroke:var(--ink3);stroke-width:1}
  .v,.lbl{paint-order:stroke;stroke:var(--surface);stroke-width:4px;stroke-linejoin:round}
</style>`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const svg = (title: string, sub: string, source: string, body: string, h = H) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="${esc(title)}">${STYLE}<rect width="${W}" height="${h}" fill="var(--surface)"/>` +
  `<text x="32" y="40" class="t">${esc(title)}</text><text x="32" y="64" class="st">${esc(sub)}</text>${body}<text x="32" y="${h - 18}" class="src">${esc(source)}</text></svg>`;
const lin = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
const ticks = (lo: number, hi: number, n = 5) => { const step = niceStep((hi - lo) / n); const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10)); return out; };
function niceStep(x: number) { const p = 10 ** Math.floor(Math.log10(x)); const m = x / p; return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p; }
const col = (x: number, y: number, w: number, h: number, fill: string, tip: string) => // 4px rounded data end, square at the baseline
  h <= 0 ? "" : `<path d="M${x},${y + h}V${y + Math.min(4, h)}Q${x},${y} ${x + Math.min(4, w / 2)},${y}H${x + w - Math.min(4, w / 2)}Q${x + w},${y} ${x + w},${y + Math.min(4, h)}V${y + h}Z" fill="${fill}"><title>${esc(tip)}</title></path>`;
const bar = (x: number, y: number, w: number, h: number, fill: string, tip: string) =>
  w <= 0 ? "" : `<path d="M${x},${y}H${x + w - Math.min(4, w)}Q${x + w},${y} ${x + w},${y + Math.min(4, h / 2)}V${y + h - Math.min(4, h / 2)}Q${x + w},${y + h} ${x + w - Math.min(4, w)},${y + h}H${x}Z" fill="${fill}"><title>${esc(tip)}</title></path>`;
const legend = (x: number, y: number, items: [string, string][]) => items.map(([c, l], i) => { const xi = x + items.slice(0, i).reduce((a, [, t]) => a + t.length * 7.2 + 34, 0); return `<rect x="${xi}" y="${y - 9}" width="12" height="12" rx="3" fill="${c}"/><text x="${xi + 18}" y="${y + 1}" class="lbl">${esc(l)}</text>`; }).join("");
const write = (name: string, s: string, rows: Record<string, unknown>[]) => { fs.writeFileSync(path.join(OUT, `${name}.svg`), s); writeCsv(path.join(OUT, "data", `${name}.csv`), rows); };
const MON = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleString("en-GB", { month: "short", timeZone: "UTC" }) + (d.endsWith("-12-31") || d.startsWith("2026-01") ? ` ’${d.slice(2, 4)}` : "");

// 1. Monthly funding capacity
{
  const J = hist.strategies.monthly.jitosol.harvests, K = hist.strategies.monthly.kamino.harvests;
  const L = 76, R = W - 32, T = 110, B = H - 70;
  const max = 4.5, y = lin(0, max, B, T), band = (R - L) / J.length, bw = Math.min(24, band / 3);
  const full = 30.44 / 7; // weeks in an average month
  let body = ticks(0, max, 4).map((v) => `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" class="g"/><text x="${L - 10}" y="${y(v) + 4}" text-anchor="end" class="ax">${v}</text>`).join("");
  body += `<line x1="${L}" x2="${R}" y1="${y(full)}" y2="${y(full)}" stroke="var(--ink3)" stroke-width="1"/><text x="${R}" y="${y(full) - 8}" text-anchor="end" class="v">A full month of allowance ≈ 4.35 weeks</text>`;
  J.forEach((h: any, i: number) => {
    const cx = L + band * i + band / 2, k = K[i];
    body += col(cx - bw - 1, y(h.capacityWeeks), bw, B - y(h.capacityWeeks), "var(--s1)", `${h.date}: JitoSOL yield ${h.yieldAsset.toFixed(3)} SOL → $${h.usdcNet.toFixed(2)} → ${h.capacityWeeks.toFixed(2)} weeks`);
    body += col(cx + 1, y(k.capacityWeeks), bw, B - y(k.capacityWeeks), "var(--s2)", `${k.date}: Kamino interest $${k.usdcNet.toFixed(2)} → ${k.capacityWeeks.toFixed(2)} weeks`);
    body += `<text x="${cx}" y="${B + 20}" text-anchor="middle" class="ax">${MON(h.date)}${i === 0 || i === J.length - 1 ? "*" : ""}</text>`;
  });
  body += `<line x1="${L}" x2="${R}" y1="${B}" y2="${B}" class="base"/>` + legend(L, 92, [["var(--s1)", "100 SOL staked as JitoSOL"], ["var(--s2)", `$${Math.round(hist.inputs.usdcPositionUsd).toLocaleString()} USDC lent on Kamino`]]);
  write("1-monthly-funding-capacity", svg("How many weeks of allowance did each month’s yield pay for?", "Realized yield only, harvested at each month-end, ₦25,000 weeks at that day’s CoinGecko USDC/NGN rate. *Partial months (21–31 Dec, 1–20 Dec).", "Hypothetical positions. Data: Jito stake pool stats, Kamino reserve history, CoinGecko (SOL/USD, USDC/NGN). JitoSOL sales valued at redemption rate minus 0.3%.", body),
    J.map((h: any, i: number) => ({ monthEnd: h.date, jitosolYieldSol: h.yieldAsset, jitosolUsdcNet: h.usdcNet, jitosolWeeks: h.capacityWeeks, kaminoUsdc: K[i].usdcNet, kaminoWeeks: K[i].capacityWeeks, weeklyUsdc: h.weeklyUsdc })));
}

// 2. Principal over time, indexed to 100 at the start, small multiples on one shared scale
{
  const panels = [
    { name: "100 SOL in JitoSOL, yield harvested", series: [["var(--s3)", "in SOL", (r: any) => 100], ["var(--s1)", "in US dollars", (r: any) => (r.solPositionUsd / daily[0].solPositionUsd) * 100], ["var(--s2)", "in naira", (r: any) => (r.solPositionNgn / daily[0].solPositionNgn) * 100]] },
    { name: `$${Math.round(hist.inputs.usdcPositionUsd).toLocaleString()} USDC on Kamino, interest harvested`, series: [["var(--s1)", "in US dollars", (r: any) => 100], ["var(--s2)", "in naira", (r: any) => (r.usdcPositionNgn / daily[0].usdcPositionNgn) * 100]] },
  ] as const;
  const T = 140, B = H - 80, pw = (W - 72 - 40 - 56) / 2, y = lin(0, 130, B, T);
  let body = "";
  panels.forEach((p, pi) => {
    const L = 72 + pi * (pw + 56), R = L + pw, x = lin(0, daily.length - 1, L, R);
    body += `<text x="${L}" y="${T - 16}" class="lbl" font-weight="600">${esc(p.name)}</text>`;
    body += ticks(0, 130, 4).map((v) => `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" class="g"/>` + (pi === 0 ? `<text x="${L - 10}" y="${y(v) + 4}" text-anchor="end" class="ax">${v}</text>` : "")).join("");
    for (const [c, label, f] of p.series) {
      const pts = daily.map((r, i) => `${x(i).toFixed(1)},${y(f(r)).toFixed(1)}`).join(" ");
      const end = f(daily.at(-1));
      body += `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><title>${esc(`${label}: ${end.toFixed(0)} at the end`)}</title></polyline><circle cx="${R}" cy="${y(end)}" r="4" fill="${c}" stroke="var(--surface)" stroke-width="2"/>`;
    }
    body += `<text x="${R}" y="${y(125)}" text-anchor="end" class="v">Now: ${p.series.map(([, label, f]) => `${f(daily.at(-1)).toFixed(0)} ${label}`).join(" · ")}</text>`;
    ["Dec ’25", "Jun ’26", "Dec ’26"].forEach((t, i) => body += `<text x="${L + (pw * i) / 2}" y="${B + 20}" text-anchor="${["start", "middle", "end"][i]}" class="ax">${t}</text>`);
    body += `<line x1="${L}" x2="${R}" y1="${B}" y2="${B}" class="base"/>`;
  });
  body += legend(72, 94, [["var(--s3)", "Asset units"], ["var(--s1)", "US dollars"], ["var(--s2)", "Naira (nominal)"]]);
  write("2-principal-value", svg("Keeping the principal: in which unit?", "Value of the principal left after harvesting, indexed to 100 on 21 Dec 2025.", "Hypothetical positions. Data: CoinGecko SOL/USD, USDC/USD, USDC/NGN daily. Naira is nominal (no inflation adjustment).", body),
    daily.map((r) => ({ date: r.date, solPositionSol: 100, solPositionUsd: r.solPositionUsd, solPositionNgn: r.solPositionNgn, usdcPositionUsd: r.usdcPositionUsd, usdcPositionNgn: r.usdcPositionNgn, solPositionStudentWeeks: r.solPositionStudentWeeks, usdcPositionStudentWeeks: r.usdcPositionStudentWeeks })));
}

// 3. Harvest frequency
{
  const names = ["weekly", "monthly", "quarterly", "single"] as const;
  const L = 76, R = W - 32, T = 110, B = H - 76, y = lin(0, 30, B, T), band = (R - L) / names.length, bw = 24;
  let body = ticks(0, 30, 3).map((v) => `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" class="g"/><text x="${L - 10}" y="${y(v) + 4}" text-anchor="end" class="ax">${v}</text>`).join("");
  const rows: any[] = [];
  names.forEach((n, i) => {
    const cx = L + band * i + band / 2, j = hist.strategies[n].jitosol.totals, k = hist.strategies[n].kamino.totals;
    body += col(cx - bw - 1, y(j.capacityWeeks), bw, B - y(j.capacityWeeks), "var(--s1)", `${n}: JitoSOL ${j.capacityWeeks} weeks ($${j.usdcNet})`) + `<text x="${cx - bw / 2 - 1}" y="${y(j.capacityWeeks) - 8}" text-anchor="middle" class="v">${j.capacityWeeks.toFixed(1)}</text>`;
    body += col(cx + 1, y(k.capacityWeeks), bw, B - y(k.capacityWeeks), "var(--s2)", `${n}: Kamino ${k.capacityWeeks} weeks ($${k.usdcNet})`) + `<text x="${cx + bw / 2 + 1}" y="${y(k.capacityWeeks) - 8}" text-anchor="middle" class="v">${k.capacityWeeks.toFixed(1)}</text>`;
    body += `<text x="${cx}" y="${B + 22}" text-anchor="middle" class="lbl">${["Every week", "Every month", "Every quarter", "Once, at the end"][i]}</text>`;
    rows.push({ harvest: n, jitosolWeeks: j.capacityWeeks, jitosolUsdc: j.usdcNet, kaminoWeeks: k.capacityWeeks, kaminoUsdc: k.usdcNet });
  });
  body += `<line x1="${L}" x2="${R}" y1="${B}" y2="${B}" class="base"/>` + legend(L, 92, [["var(--s1)", "100 SOL staked as JitoSOL"], ["var(--s2)", `$${Math.round(hist.inputs.usdcPositionUsd).toLocaleString()} USDC lent on Kamino`]]);
  write("3-harvest-frequency", svg("When you harvest matters for SOL yield", "Student-weeks funded by one year of realized yield (21 Dec 2025 – 20 Dec 2026), by how often it was turned into USDC.", "Hypothetical positions. SOL yield sold at each harvest’s price; harvesting once at the end met December’s low SOL price. Kamino interest compounds until withdrawn.", body), rows);
}

// 4. Market vs redemption: rates, then the gap
{
  const L = 76, R = W - 32, T = 110, B = H - 70, x = lin(0, daily.length - 1, L, R);
  const lo = 1.24, hi = 1.33, y = lin(lo, hi, B, T);
  let body = ticks(lo, hi, 4).map((v) => `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" class="g"/><text x="${L - 10}" y="${y(v) + 4}" text-anchor="end" class="ax">${v.toFixed(2)}</text>`).join("");
  const line = (f: (r: any) => number | null, c: string, label: string) => `<polyline points="${daily.filter((r) => f(r) !== null).map((r) => `${x(daily.indexOf(r)).toFixed(1)},${y(f(r)!).toFixed(1)}`).join(" ")}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"><title>${esc(label)}</title></polyline>`;
  body += line((r) => r.dexMarketRate, "var(--s2)", "Orca JitoSOL/SOL daily close (CoinGecko onchain OHLCV)") + line((r) => r.jitoRedemptionRate, "var(--s1)", "Jito stake pool redemption rate");
  ["Dec ’25", "Jun ’26", "Dec ’26"].forEach((t, i) => body += `<text x="${L + ((R - L) * i) / 2}" y="${B + 20}" text-anchor="${["start", "middle", "end"][i]}" class="ax">${t}</text>`);
  body += `<line x1="${L}" x2="${R}" y1="${B}" y2="${B}" class="base"/>` + legend(L, 92, [["var(--s1)", "Protocol redemption rate (pool lamports ÷ supply)"], ["var(--s2)", "Market: Orca pool close (CoinGecko onchain)"]]);
  const m = hist.negative.marketVsRedemption.dexPool;
  write("4a-market-vs-redemption-rate", svg("SOL per JitoSOL: the protocol’s rate and the market’s", `The pool rate never fell; the DEX price stayed within ${m.minPct.toFixed(2)}% to +${m.maxPct.toFixed(2)}% of it on all ${m.days} days.`, "Data: Jito stake pool stats (daily), CoinGecko onchain OHLCV for Orca pool Hp53XEtt… (daily close, in SOL).", body),
    daily.map((r) => ({ date: r.date, redemptionRate: r.jitoRedemptionRate, orcaClose: r.dexMarketRate, dexVsRedemptionPct: r.dexVsRedemptionPct, coinPriceRatio: r.coinPriceRatio, coinRatioVsRedemptionPct: r.coinRatioVsRedemptionPct })));

  const lo2 = -24, hi2 = 2, y2 = lin(lo2, hi2, B, T);
  let b2 = ticks(lo2, hi2, 5).map((v) => `<line x1="${L}" x2="${R}" y1="${y2(v)}" y2="${y2(v)}" class="${v === 0 ? "base" : "g"}"/><text x="${L - 10}" y="${y2(v) + 4}" text-anchor="end" class="ax">${v}%</text>`).join("");
  const l2 = (f: (r: any) => number | null, c: string, label: string) => `<polyline points="${daily.filter((r) => f(r) !== null).map((r) => `${x(daily.indexOf(r)).toFixed(1)},${y2(f(r)!).toFixed(1)}`).join(" ")}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"><title>${esc(label)}</title></polyline>`;
  b2 += l2((r) => r.coinRatioVsRedemptionPct, "var(--s3)", "CoinGecko coin prices: jito-staked-sol ÷ solana") + l2((r) => r.dexVsRedemptionPct, "var(--s2)", "Orca pool close (CoinGecko onchain)");
  ["Dec ’25", "Jun ’26", "Dec ’26"].forEach((t, i) => b2 += `<text x="${L + ((R - L) * i) / 2}" y="${B + 20}" text-anchor="${["start", "middle", "end"][i]}" class="ax">${t}</text>`);
  const c = hist.negative.marketVsRedemption.coinPriceRatio;
  b2 += legend(L, 92, [["var(--s2)", "Onchain pool price (CoinGecko onchain OHLCV)"], ["var(--s3)", "Ratio of two aggregated coin prices"]]);
  write("4b-gap-from-redemption", svg("Measure staking yield from the pool, not from prices", `Difference from the redemption rate. The aggregated coin-price ratio was below 1.10 SOL on ${c.daysBelowRatio1_10} days (${c.firstSuchDay} to ${c.lastSuchDay}).`, "Data: Jito stake pool stats; CoinGecko onchain OHLCV (Orca JitoSOL/SOL); CoinGecko /coins market_chart for jito-staked-sol and solana.", b2), []);
}

// 5. Original Semester contribution checks (15 Dec 2026), market cost vs the 2% rule
{
  const rows = orig("contribution-checks.json").rows.filter((r: any) => r.token !== "USDC");
  const pearl = orig("reduce-settle.json");
  const items = [
    ...rows.filter((r: any) => r.verdict === "accept").map((r: any) => ({ token: r.token, note: r.coinGeckoCoinId ? "" : "no CoinGecko coin page", cost: r.marketCostPct, verdict: "Accepted", c: "var(--good)" })),
    { token: "PEARL", note: "no coin page · 5 weeks asked", cost: 2.4, verdict: `Reduced to ${pearl.weeks} weeks (${pearl.marketCostPct.toFixed(2)}%)`, c: "var(--warn)" },
    ...rows.filter((r: any) => r.verdict === "refuse" && r.marketCostPct > 0).map((r: any) => ({ token: r.token, note: "listed coin, $67k reserves", cost: r.marketCostPct, verdict: "Refused", c: "var(--crit)" })),
    ...rows.filter((r: any) => r.verdict === "refuse" && !(r.marketCostPct > 0)).map((r: any) => ({ token: r.token, note: `≈ $${Math.round(r.reserveUsd).toLocaleString()} reserves`, cost: null, verdict: "Refused: no route", c: "var(--crit)" })),
  ].sort((a, b) => (a.cost ?? 99) - (b.cost ?? 99));
  const L = 250, R = W - 230, T = 96, rh = 34, x = lin(0, 9, L, R), h = T + items.length * rh + 70;
  let body = ticks(0, 9, 9).map((v) => `<line x1="${x(v)}" x2="${x(v)}" y1="${T - 6}" y2="${T + items.length * rh}" class="g"/><text x="${x(v)}" y="${T + items.length * rh + 18}" text-anchor="middle" class="ax">${v}%</text>`).join("");
  body += `<line x1="${x(2)}" x2="${x(2)}" y1="${T - 14}" y2="${T + items.length * rh}" stroke="var(--ink)" stroke-width="1.5"/><text x="${x(2) + 6}" y="${T - 4}" class="v">Semester’s 2% limit</text>`;
  items.forEach((it, i) => {
    const yy = T + i * rh + 8;
    body += `<text x="${L - 12}" y="${yy + 9}" text-anchor="end" class="lbl" font-weight="600">${esc(it.token)}</text><text x="${L - 12}" y="${yy + 23}" text-anchor="end" class="src">${esc(it.note)}</text>`;
    body += it.cost !== null ? bar(L, yy, Math.max(2, x(it.cost) - L), 14, "var(--s1)", `${it.token}: ${it.cost.toFixed(2)}% market cost`) + `<text x="${x(it.cost) + 8}" y="${yy + 11}" class="v">${it.cost.toFixed(2)}%</text>` : `<text x="${L + 4}" y="${yy + 11}" class="v">no route can sell one week</text>`;
    body += `<circle cx="${R + 24}" cy="${yy + 7}" r="5" fill="${it.c}"/><text x="${R + 36}" y="${yy + 11}" class="lbl">${esc(it.verdict)}</text>`;
  });
  write("5-semester-contribution-checks", svg("A token’s price isn’t what it can pay for", "Semester’s live checks on 15 Dec 2026: share of CoinGecko’s value lost when Jupiter sells enough for two ₦25,000 weeks (COIN: one week).", "Data: Semester hackathon evidence (contribution-checks.json, reduce-settle.json); CoinGecko onchain prices, live Jupiter quotes (not executed).", body, h),
    items.map((it) => ({ token: it.token, note: it.note, marketCostPct: it.cost, verdict: it.verdict })));
}

// 6. Semester availability: which weeks of a 17-week semester had USDC in escrow before they started
{
  const rowsDef = [["JitoSOL", "payAsYouGo", "Yield alone, from the semester’s start"], ["JitoSOL", "saveAhead", "Yield saved from 21 Dec 2025"], ["Kamino", "payAsYouGo", "Yield alone, from the semester’s start"], ["Kamino", "saveAhead", "Yield saved from 21 Dec 2025"]] as const;
  const L = 250, T = 120, cw = 14, gap = 2, rh = 54, semGap = 60, h = T + rowsDef.length * rh + 90;
  let body = ["Semester 1 (from 12 Jan 2026)", "Semester 2 (from 17 Aug 2026)"].map((s, si) => `<text x="${L + si * (17 * (cw + gap) + semGap)}" y="${T - 16}" class="lbl" font-weight="600">${s}</text>`).join("");
  const table: any[] = [];
  rowsDef.forEach(([asset, policy, label], ri) => {
    const yy = T + ri * rh, data = hist.semesterAvailability[asset.toLowerCase()][policy];
    body += `<text x="${L - 14}" y="${yy + 12}" text-anchor="end" class="lbl" font-weight="600">${asset === "JitoSOL" ? "100 SOL as JitoSOL" : "USDC on Kamino"}</text><text x="${L - 14}" y="${yy + 28}" text-anchor="end" class="src">${esc(label)}</text>`;
    data.forEach((s: any, si: number) => {
      const x0 = L + si * (17 * (cw + gap) + semGap);
      s.weeks.forEach((w: any, wi: number) => body += `<rect x="${x0 + wi * (cw + gap)}" y="${yy}" width="${cw}" height="28" rx="3" fill="${w.onTime ? (asset === "JitoSOL" ? "var(--s1)" : "var(--s2)") : "var(--empty)"}"><title>${esc(`${s.name} week ${wi + 1} (${w.weekStart}): ${w.onTime ? `funded ${w.fundedOn}` : "no USDC before it started"}`)}</title></rect>`);
      body += `<text x="${x0 + 17 * (cw + gap) + 4}" y="${yy + 19}" class="v">${s.onTimeWeeks}/17</text>`;
      table.push({ asset, policy, semester: s.name, onTimeWeeks: s.onTimeWeeks, fundedWeeks: s.weeks.map((w: any, i: number) => (w.onTime ? i + 1 : null)).filter(Boolean).join(" ") });
    });
  });
  body += `<rect x="${L}" y="${h - 62}" width="12" height="12" rx="3" fill="var(--s1)"/><rect x="${L + 14}" y="${h - 62}" width="12" height="12" rx="3" fill="var(--s2)"/><text x="${L + 32}" y="${h - 52}" class="lbl">USDC in escrow before the week began</text><rect x="${L + 300}" y="${h - 62}" width="12" height="12" rx="3" fill="var(--empty)" stroke="var(--ink3)" stroke-width="0.5"/><text x="${L + 318}" y="${h - 52}" class="lbl">not funded in time</text>`;
  write("6-semester-availability", svg("A year’s capacity is not a semester on time", "Weekly harvests; a week counts only if its full ₦25,000 of USDC reached escrow before it started. Illustrative 17-week semesters.", "Hypothetical positions; historical Jito, Kamino and CoinGecko data. Leftover yield carries forward; weeks that start unfunded stay unfunded.", body, h), table);
}

// 7. Execution: how big a JitoSOL sale the market absorbs within the 2% rule (live quotes)
{
  const pts = live.negative.execution.curve;
  const L = 76, R = W - 32, T = 110, B = H - 76, lx = lin(Math.log10(200), Math.log10(15e6), L, R), y = lin(0, 6, B, T);
  let body = ticks(0, 6, 6).map((v) => `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" class="g"/><text x="${L - 10}" y="${y(v) + 4}" text-anchor="end" class="ax">${v}%</text>`).join("");
  body += `<line x1="${L}" x2="${R}" y1="${y(2)}" y2="${y(2)}" stroke="var(--ink)" stroke-width="1.5"/><text x="${L + 6}" y="${y(2) - 8}" class="v">Semester’s 2% limit</text>`;
  const ok = pts.filter((p: any) => p.marketCostPct !== null && p.marketCostPct <= 6);
  body += `<polyline points="${ok.map((p: any) => `${lx(Math.log10(p.usd))},${y(p.marketCostPct)}`).join(" ")}" fill="none" stroke="var(--s1)" stroke-width="2"/>`;
  for (const p of pts) {
    const X = lx(Math.log10(p.usd));
    if (p.marketCostPct === null) body += `<path d="M${X - 5},${y(5) - 5}L${X + 5},${y(5) + 5}M${X + 5},${y(5) - 5}L${X - 5},${y(5) + 5}" stroke="var(--s1)" stroke-width="2"/><text x="${X}" y="${y(5) - 12}" text-anchor="middle" class="v">no route found</text>`;
    else if (p.marketCostPct > 6) body += `<text x="${X}" y="${y(5.6)}" text-anchor="middle" class="v">${p.marketCostPct.toFixed(0)}% lost</text><path d="M${X - 5},${y(5.95)}L${X + 5},${y(5.95)}L${X},${y(6.25)}Z" fill="var(--s1)"/>`;
    else body += `<circle cx="${X}" cy="${y(p.marketCostPct)}" r="4" fill="var(--s1)" stroke="var(--surface)" stroke-width="2"><title>$${p.usd.toLocaleString()} of JitoSOL: ${p.marketCostPct}% (${p.route})</title></circle><text x="${X}" y="${y(p.marketCostPct) - 10}" text-anchor="middle" class="v">${p.marketCostPct.toFixed(2)}%</text>`;
    body += `<text x="${X}" y="${B + 20}" text-anchor="middle" class="ax">$${p.usd >= 1e6 ? p.usd / 1e6 + "M" : p.usd >= 1e3 ? p.usd / 1e3 + "K" : p.usd}</text>`;
  }
  body += `<line x1="${L}" x2="${R}" y1="${B}" y2="${B}" class="base"/>`;
  write("7-execution-limit", svg("How large a yield sale can the market absorb?", `Selling JitoSOL for USDC, live Jupiter quotes against CoinGecko’s onchain price, ${live.at.slice(0, 16).replace("T", " ")} UTC.`, "Live mainnet quotes, not executed. Semester’s check reduces or refuses any sale that loses more than 2%.", body), pts);
}

// index page
const files = fs.readdirSync(OUT).filter((f) => f.endsWith(".svg")).sort();
fs.writeFileSync(path.join(OUT, "index.html"), `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Semester Yield charts</title>
<style>:root{color-scheme:light dark}body{margin:0;padding:24px;background:#f9f9f7;font-family:${F}}@media (prefers-color-scheme:dark){body{background:#0d0d0d}}figure{margin:0 0 28px}figure svg{display:block;max-width:100%;height:auto;border-radius:12px}figcaption{font-size:13px;color:#52514e;margin-top:6px}figcaption a{color:inherit}</style></head><body>
${files.map((f) => `<figure id="${f.replace(".svg", "")}">${fs.readFileSync(path.join(OUT, f), "utf8")}<figcaption>Table view: <a href="data/${f.replace(".svg", ".csv")}">data/${f.replace(".svg", ".csv")}</a></figcaption></figure>`).join("\n")}
</body></html>`);
console.log("charts:", files.join(", "));
