// One sentry cycle: holdings -> screen each holding -> match news ->
// diff against last state -> alerts + brief. Saves runs/brief-<ts>.json,
// runs/brief-latest.json and runs/state.json.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { config } from "./config.js";
import { CoinGecko } from "./coingecko.js";
import { scoreHolding, BAND_ORDER } from "./risk.js";
import { composeBrief } from "./brief.js";
import { postAlerts } from "./notify.js";

const client = new CoinGecko({ apiKey: config.coingeckoApiKey, useMock: config.mock });

function loadState() {
  const p = join(config.runsDir, "state.json");
  if (!existsSync(p)) return null;
  try { return JSON.parse(readFileSync(p, "utf8")); } catch { return null; }
}

export async function runCycle() {
  const startedAt = new Date().toISOString();
  const mode = config.mock ? "mock" : "live";
  const calls = []; // every tool call, for the X-ray log in the dashboard

  const call = async (name, fn) => {
    const r = await fn();
    calls.push({ name, at: new Date().toISOString() });
    return r;
  };

  const balances = await call("get_wallet_holdings", () => client.walletBalances(config.wallet));
  const pnl = await call("get_wallet_pnl", () => client.walletPnl(config.wallet)).catch(() => null);
  const global = await call("get_global", () => client.global()).catch(() => null);
  const news = await call("get_news", () => client.news()).catch(() => ({ data: [] }));
  const insights = await call("get_insights", () => client.insights()).catch(() => ({ data: [] }));

  const raw = (balances.data ?? []).filter((t) => (t.value_usd ?? 0) >= 1 && t.coingecko_coin_id);
  const totalValue = raw.reduce((s, t) => s + (t.value_usd || 0), 0);
  const weightedChange = totalValue
    ? raw.reduce((s, t) => s + (t.value_usd || 0) * (t.price_change_percentage_24h ?? 0), 0) / totalValue
    : null;

  // Screen every holding: token info + top holders + top traders.
  const holdings = [];
  for (const t of raw) {
    const [infoRes, holdersRes, tradersRes] = await Promise.all([
      call("get_token_info", () => client.tokenInfo(t.address)).catch(() => ({ data: { attributes: {} } })),
      call("get_top_holders", () => client.topHolders(t.address)).catch(() => ({ data: {} })),
      call("get_top_traders", () => client.topTraders(t.address)).catch(() => ({ data: {} })),
    ]);
    const info = infoRes.data?.attributes ?? infoRes.data ?? {};
    const top10Share = holdersRes.data?.top_10_share ??
      (Array.isArray(holdersRes.data) ? holdersRes.data.slice(0, 10).reduce((s, h) => s + (h.share ?? 0), 0) : null);
    const risk = scoreHolding({
      info,
      top10Share,
      traderFlow: tradersRes.data,
      change24h: t.price_change_percentage_24h,
      priced: t.value_usd != null,
    });
    holdings.push({
      symbol: t.symbol, name: t.name, mint: t.address, coin_id: t.coingecko_coin_id,
      amount: t.amount, price_usd: t.price_usd, value_usd: t.value_usd,
      change_24h_pct: t.price_change_percentage_24h, risk,
    });
  }
  holdings.sort((a, b) => b.value_usd - a.value_usd);

  // News / insights matched to holdings via related_coin_ids.
  const heldIds = new Set(holdings.map((h) => h.coin_id));
  const newsHits = [];
  for (const item of [...(news.data ?? []), ...(insights.data ?? [])]) {
    const coins = (item.related_coin_ids ?? []).filter((id) => heldIds.has(id));
    if (!coins.length) continue;
    const moves = {};
    for (const coinId of coins) {
      const from = Math.floor(new Date(item.published_at).getTime() / 1000);
      const to = Math.floor(Date.now() / 1000);
      const range = await call("get_price_since", () => client.priceSince(coinId, from, to)).catch(() => null);
      if (range?.data?.move_pct_since != null) moves[coinId] = range.data.move_pct_since;
      else if (range?.prices?.length > 1) {
        const [first, last] = [range.prices[0][1], range.prices.at(-1)[1]];
        moves[coinId] = ((last - first) / first) * 100;
      }
    }
    newsHits.push({ id: item.id, title: item.title, published_at: item.published_at, coins, moves, url: item.url });
  }

  // Diff vs last state -> alerts.
  const prev = loadState();
  const alerts = [];
  const prevByMint = new Map((prev?.holdings ?? []).map((h) => [h.mint, h]));
  for (const h of holdings) {
    const p = prevByMint.get(h.mint);
    if (!p) {
      alerts.push({ severity: "INFO", kind: "new_token",
        text: `New token in wallet: ${h.symbol} (${h.name}) worth $${h.value_usd.toLocaleString()}.` });
    } else {
      const move = ((h.value_usd - p.value_usd) / p.value_usd) * 100;
      if (Math.abs(move) > 15) {
        alerts.push({ severity: move < 0 ? "HIGH" : "INFO", kind: "big_move",
          text: `${h.symbol} moved ${move.toFixed(1)}% since last cycle ($${p.value_usd.toLocaleString()} -> $${h.value_usd.toLocaleString()}).` });
      }
      if (BAND_ORDER[h.risk.band] > BAND_ORDER[p.risk.band]) {
        alerts.push({ severity: h.risk.band === "CRITICAL" ? "CRITICAL" : "HIGH", kind: "risk_up",
          text: `${h.symbol} risk worsened ${p.risk.band} -> ${h.risk.band} (${h.risk.score}/100): ${h.risk.reasons.join("; ")}.` });
      }
    }
    if (h.risk.band === "CRITICAL") {
      alerts.push({ severity: "CRITICAL", kind: "critical_holding",
        text: `${h.symbol} is CRITICAL risk (${h.risk.score}/100): ${h.risk.reasons.join("; ")}.` });
    }
  }
  for (const n of newsHits) {
    for (const c of n.coins) {
      const mv = n.moves[c];
      if (mv != null && Math.abs(mv) > 5) {
        alerts.push({ severity: "INFO", kind: "news_impact",
          text: `News moved ${c} ${mv.toFixed(1)}% since headline: "${n.title}".` });
      }
    }
  }

  const briefText = composeBrief({
    wallet: config.wallet, totalValue, change24h: weightedChange,
    holdings, newsHits, alerts, pnl: pnl?.data ?? null,
    global: global?.data ?? null, mode,
  });

  const result = {
    id: `brief-${Date.now()}`, startedAt, mode, wallet: config.wallet,
    totalValue, change24h: weightedChange, holdings, newsHits, alerts,
    briefText, calls, pnl: pnl?.data ?? null, global: global?.data ?? null,
  };

  mkdirSync(config.runsDir, { recursive: true });
  writeFileSync(join(config.runsDir, `brief-${Date.now()}.json`), JSON.stringify(result, null, 2));
  writeFileSync(join(config.runsDir, "brief-latest.json"), JSON.stringify(result, null, 2));
  writeFileSync(join(config.runsDir, "state.json"), JSON.stringify({
    at: startedAt,
    holdings: holdings.map((h) => ({ mint: h.mint, symbol: h.symbol, value_usd: h.value_usd, risk: h.risk })),
  }, null, 2));

  const notified = await postAlerts(config.webhookUrl, alerts, briefText).catch(() => ({ posted: false }));
  return { ...result, notified };
}
