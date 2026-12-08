// Deterministic brief composer. Every number cites the CoinGecko endpoint it
// came from, so the brief is verifiable without trusting the model.
// If AI_API_KEY is set, run.js may pass the draft through an LLM for polish
// — the numbers never change, only the wording.
const usd = (n) => "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
const pct = (n) => `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;

export function composeBrief({ wallet, totalValue, change24h, holdings, newsHits, alerts, pnl, global, mode }) {
  const lines = [];
  lines.push(`SENTRY BRIEF — ${wallet.slice(0, 4)}…${wallet.slice(-4)} (${mode} mode)`);
  lines.push(`Portfolio: ${usd(totalValue)} — holdings ${change24h != null ? pct(change24h) + " in 24h" : "n/a"} (source: /onchain/wallets/{address}/balances).`);
  if (pnl) lines.push(`PnL: realized ${usd(pnl.total_realized_pnl_usd)}, unrealized ${usd(pnl.total_unrealized_pnl_usd)} (source: /onchain/wallets/{address}/pnl).`);
  if (global) lines.push(`Market: total cap ${usd(global.total_market_cap.usd)} (${pct(global.market_cap_change_percentage_24h_usd)} in 24h) (source: /global).`);

  lines.push("");
  lines.push("Holdings by risk (our score — see risk.js, not a CoinGecko field):");
  for (const h of holdings) {
    lines.push(`- ${h.symbol} ${usd(h.value_usd)} (${pct(h.change_24h_pct)}) — ${h.risk.band} ${h.risk.score}/100` +
      (h.risk.reasons.length ? ` — ${h.risk.reasons.join("; ")}` : " — no red flags") +
      ` (sources: /tokens/{address}/info, /top_holders, /top_traders).`);
  }

  lines.push("");
  if (newsHits.length) {
    lines.push("News touching your holdings (matched on related_coin_ids):");
    for (const n of newsHits) {
      lines.push(`- "${n.title}" — touches ${n.coins.join(", ")}; ${n.coins.map((c) => `${c} ${pct(n.moves[c] ?? 0)} since headline`).join("; ")} (sources: /news, /coins/{id}/market_chart/range).`);
    }
  } else {
    lines.push("No news today touches your holdings (source: /news).");
  }

  lines.push("");
  if (alerts.length) {
    lines.push(`ALERTS (${alerts.length}):`);
    for (const a of alerts) lines.push(`- [${a.severity}] ${a.text}`);
  } else {
    lines.push("No alerts this cycle — nothing moved enough to interrupt you.");
  }
  lines.push("");
  lines.push("Data by CoinGecko API. Risk scores are computed by LongTail Sentry, not CoinGecko.");
  return lines.join("\n");
}
