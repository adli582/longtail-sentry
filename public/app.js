async function main() {
  const res = await fetch("/api/brief");
  if (!res.ok) { document.getElementById("brief").textContent = "No brief yet — run: node src/run.js --once"; return; }
  const b = await res.json();
  const usd = (n) => "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  const pct = (n) => `${n >= 0 ? "+" : ""}${Number(n).toFixed(1)}%`;

  document.getElementById("meta").textContent =
    `Wallet ${b.wallet.slice(0, 4)}…${b.wallet.slice(-4)} · ${b.mode} mode · ${new Date(b.startedAt).toLocaleString()} · ${b.calls.length} CoinGecko calls`;

  document.getElementById("portfolio").innerHTML =
    `<div class="card"><strong style="font-size:1.3rem">${usd(b.totalValue)}</strong> ` +
    `<span>${b.change24h != null ? pct(b.change24h) + " in 24h" : ""}</span></div>`;

  document.getElementById("alerts").innerHTML = b.alerts.length
    ? "<h2>Alerts</h2>" + b.alerts.map((a) =>
        `<div class="card alert-${a.severity}"><strong>[${a.severity}]</strong> ${a.text}</div>`).join("")
    : `<div class="card">No alerts this cycle.</div>`;

  document.getElementById("holdings").innerHTML =
    `<table><tr><th>Token</th><th>Value</th><th>24h</th><th>Risk</th><th>Why</th></tr>` +
    b.holdings.map((h) =>
      `<tr><td><strong>${h.symbol}</strong><br><span class="muted">${h.name}</span></td>` +
      `<td>${usd(h.value_usd)}</td><td>${pct(h.change_24h_pct)}</td>` +
      `<td><span class="badge ${h.risk.band}">${h.risk.band} ${h.risk.score}</span></td>` +
      `<td class="muted">${h.risk.reasons.join("; ") || "no red flags"}</td></tr>`).join("") + "</table>";

  document.getElementById("news").innerHTML = b.newsHits.length
    ? b.newsHits.map((n) =>
        `<div class="card"><strong>${n.title}</strong><br><span class="muted">Touches ${n.coins.join(", ")} — ` +
        n.coins.map((c) => `${c} ${pct(n.moves[c] ?? 0)} since headline`).join("; ") +
        `</span>${n.url ? `<br><a href="${n.url}" target="_blank" rel="noreferrer">source</a>` : ""}</div>`).join("")
    : `<div class="card">No news today touches your holdings.</div>`;

  document.getElementById("brief").textContent = b.briefText;
}
main();
