// Realized USDC interest on Kamino's main-market USDC reserve, from Kamino's public reserve history.
// Collateral tokens appreciate: USDC per collateral token = 1 / exchangeRate.
const market = "7u3HeHxYDLhnCoErrtycNokbQYbWGzLs6JSDqGAv5PfF", reserve = "D6q6wuQSrifJKZYpR1M8R4YawnLDtDsMmWM1NbBmgJ59";
const url = `https://api.kamino.finance/kamino-market/${market}/reserves/${reserve}/metrics/history?env=mainnet-beta&start=2025-12-21T00:00:00Z&end=2026-12-21T00:00:00Z&frequency=day`;
const { history } = await (await fetch(url)).json();
const usdcPerToken = (h: any) => 1 / Number(h.metrics.exchangeRate);
const deposit = 12_578.2;
const last = history.filter((h: any) => h.timestamp <= "2026-12-20T00:00:00.000Z").at(-1);
const interest = deposit * (usdcPerToken(last) / usdcPerToken(history[0]) - 1);
console.log({ from: history[0].timestamp, to: last.timestamp, interestUsdc: +interest.toFixed(2) }); // ≈ 516.65
