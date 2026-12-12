# LongTail Sentry 🛰️

**24/7 sentinel agent for a Solana wallet** — it watches your holdings around the
clock, screens every token for risk, matches the news to what you actually hold,
and interrupts you only when something matters. Built for the **Long Tail
hackathon (Superteam + CoinGecko), AI Agents track** (build window 1–15 Dec 2026).

Unlike a Q&A brief bot, Sentry is event-driven and always on: it keeps state,
detects change, scores risk, and acts — posting alerts to your webhook and
writing an hourly cited brief + a live dashboard.

## What it does

- **Watches one Solana wallet** (`WALLET` in `.env`): balances, PnL, total value.
- **Screens every holding** with its own risk engine: mint/freeze authority,
  top-10 holder concentration, top-trader net flow, 24h price action.
  Bands: LOW / WATCH / HIGH / CRITICAL. The score is ours, not a CoinGecko field.
- **Matches news & insights to your holdings** via `related_coin_ids`, and
  measures each holding's move since the headline was posted.
- **Alerts** when: a new token lands in the wallet, a holding moves > 15% since
  the last cycle, a risk band worsens, a holding hits CRITICAL, or news moves a
  holding > 5%.
- **Brief + dashboard**: hourly cited brief (`runs/brief-latest.json`) and a
  dashboard at `http://localhost:5174`.

## Setup

```bash
cp .env.example .env   # add COINGECKO_API_KEY (or leave empty for mock mode)
node src/run.js --once          # one cycle, prints the brief
node src/run.js --every 60      # keep running, once an hour
node src/run.js --every 60 --serve   # + dashboard at http://localhost:5174
```

No dependencies, Node 22+. No install step.

**Mock mode:** with no `COINGECKO_API_KEY` the agent runs on realistic fixtures
(`src/mock.js`) shaped exactly like live responses — same code path, so you can
demo and develop before the key arrives. Set `COINGECKO_API_KEY` (free Analyst
plan for registered Long Tail builders) to go live.

**GitHub Actions:** add `COINGECKO_API_KEY`, `WALLET`, `WEBHOOK_URL` as repo
secrets — `.github/workflows/sentry.yml` runs it hourly.

## How CoinGecko API is used

CoinGecko data is the core of the product — every number in every alert and in
the brief comes from a CoinGecko call, and the brief cites its source endpoint:

| What | Endpoint |
|---|---|
| Every holding, priced, with coin ID and 24h change | `/onchain/wallets/{address}/balances` |
| Wallet realised / unrealised PnL | `/onchain/wallets/{address}/pnl` |
| Mint/freeze authority, holders, GT score | `/onchain/networks/solana/tokens/{address}/info` |
| Holder concentration | `/onchain/networks/solana/tokens/{address}/top_holders` |
| Top-trader flows | `/onchain/networks/solana/tokens/{address}/top_traders` |
| Headlines linked to holdings | `/news`, `/insights` (matched on `related_coin_ids`) |
| Move since a headline | `/coins/{id}/market_chart/range` |
| Whole market | `/global` |
| Biggest movers | `/coins/top_gainers_losers` |

Auth: `x-cg-pro-api-key` header, base `https://pro-api.coingecko.com/api/v3`.
Key lives in `.env` only — never committed (see `.gitignore`).

## How Solana is used

The watched wallet is a Solana address. Balances, PnL, token info, top holders
and top traders are all queried on the `solana` network. Native SOL is included
(address `11111111111111111111111111111111`). The agent screens SPL tokens for
on-chain risk signals (mint/freeze authority, holder concentration) that only
make sense on Solana.

## Screenshots

Captured 12 Dec 2026 in mock mode (labelled in both shots) — the free
Analyst API key is still in CoinGecko internal review (ticket #29332), so
fixtures shaped like real API responses drive the same code path.

![Dashboard — alerts, portfolio, holdings & risk, news (mock mode)](docs/dashboard-mock.png)

![Terminal — one `--once` cycle with the cited brief (mock mode)](docs/terminal-brief-mock.png)

## Attribution

Market data by [CoinGecko API](https://www.coingecko.com/en/api).
Risk scores and alert decisions are computed by LongTail Sentry and are not
CoinGecko fields.

## Status

Built 9 Dec 2026 for the Long Tail hackathon. Mock mode verified end-to-end
12 Dec 2026 (`MOCK=1 node src/run.js --once`: full brief, MOON flagged
CRITICAL 92/100, 4 news items matched, state diff fires only 2 new alerts).
Live mode pending the free Analyst API key (access form submitted; claim in
CoinGecko internal review, ticket #29332, forwarded 9 Dec). Going live is
one env var: set `COINGECKO_API_KEY`.
