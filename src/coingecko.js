// Thin CoinGecko client. Live mode hits pro-api.coingecko.com with the
// x-cg-pro-api-key header; mock mode returns the fixtures in mock.js so the
// agent runs with no key. Same methods, same shapes, either way.
import * as mock from "./mock.js";

const BASE = "https://pro-api.coingecko.com/api/v3";

export class CoinGecko {
  constructor({ apiKey, useMock }) {
    this.apiKey = apiKey;
    this.useMock = useMock;
  }

  async get(path, params = {}) {
    if (this.useMock) return this.#mock(path, params);
    const url = new URL(BASE + path);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const res = await fetch(url, { headers: { "x-cg-pro-api-key": this.apiKey } });
    if (!res.ok) throw new Error(`CoinGecko ${path} -> HTTP ${res.status}`);
    return res.json();
  }

  // --- tools the agent uses (one method = one endpoint) ---
  walletBalances(address) {
    return this.get(`/onchain/wallets/${address}/balances`, { networks: "solana" });
  }
  walletPnl(address) {
    return this.get(`/onchain/wallets/${address}/pnl`, { networks: "solana" });
  }
  tokenInfo(mint) {
    return this.get(`/onchain/networks/solana/tokens/${mint}/info`);
  }
  topHolders(mint) {
    return this.get(`/onchain/networks/solana/tokens/${mint}/top_holders`);
  }
  topTraders(mint) {
    return this.get(`/onchain/networks/solana/tokens/${mint}/top_traders`);
  }
  news() { return this.get("/news", { per_page: 25 }); }
  insights() { return this.get("/insights", { per_page: 25 }); }
  topGainersLosers() { return this.get("/coins/top_gainers_losers"); }
  global() { return this.get("/global"); }
  priceSince(coinId, fromUnix, toUnix) {
    return this.get(`/coins/${coinId}/market_chart/range`, { vs_currency: "usd", from: fromUnix, to: toUnix });
  }

  #mock(path) {
    if (path.includes("/balances")) return mock.mockBalances;
    if (path.includes("/pnl")) return mock.mockPnl;
    if (path.includes("/top_holders")) {
      const mint = path.split("/tokens/")[1].split("/")[0];
      return { data: { top_10_share: mock.mockTop10Share[mint] ?? null } };
    }
    if (path.includes("/top_traders")) {
      const mint = path.split("/tokens/")[1].split("/")[0];
      return { data: mock.mockTopTraderFlow[mint] ?? { net_usd: 0, traders: 0 } };
    }
    if (path.includes("/tokens/") && path.endsWith("/info")) {
      const mint = path.split("/tokens/")[1].split("/")[0];
      return { data: { attributes: mock.mockTokenInfo[mint] ?? {} } };
    }
    if (path === "/news") return mock.mockNews;
    if (path === "/insights") return mock.mockInsights;
    if (path === "/coins/top_gainers_losers") return mock.mockMovers;
    if (path === "/global") return mock.mockGlobal;
    if (path.includes("/market_chart/range")) {
      const coinId = path.split("/coins/")[1].split("/")[0];
      return { data: { move_pct_since: mock.mockMoveSinceHeadline[coinId] ?? 0 } };
    }
    return { data: [] };
  }
}
