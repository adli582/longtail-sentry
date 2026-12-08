// Risk engine — OUR score, computed from CoinGecko data. It is not a
// CoinGecko field, and the UI labels it as such.
// Signals: mint/freeze authority, top-10 holder concentration, top-trader
// net flow, 24h price action, unpriced token.
export function scoreHolding({ info = {}, top10Share, traderFlow, change24h, priced }) {
  const reasons = [];
  let score = 0;

  if (info.mint_authority) { score += 30; reasons.push("mint authority still enabled"); }
  if (info.freeze_authority) { score += 20; reasons.push("freeze authority still enabled"); }

  if (typeof top10Share === "number") {
    if (top10Share > 0.5) {
      const pts = Math.round(25 * top10Share);
      score += pts;
      reasons.push(`top-10 holders own ${(top10Share * 100).toFixed(0)}% of supply`);
    }
  }
  if (traderFlow && traderFlow.net_usd < 0) {
    score += 10;
    reasons.push(`top traders net sold $${Math.abs(traderFlow.net_usd).toLocaleString()} in 24h`);
  }
  if (typeof change24h === "number" && change24h <= -20) {
    score += 10;
    reasons.push(`down ${Math.abs(change24h).toFixed(1)}% in 24h`);
  }
  if (!priced) { score += 15; reasons.push("unpriced — no CoinGecko coin id / USD value"); }

  const band = score >= 75 ? "CRITICAL" : score >= 50 ? "HIGH" : score >= 25 ? "WATCH" : "LOW";
  return { score, band, reasons };
}

export const BAND_ORDER = { LOW: 0, WATCH: 1, HIGH: 2, CRITICAL: 3 };
