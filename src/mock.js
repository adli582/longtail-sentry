// Mock fixtures, shaped like live CoinGecko API responses, so the agent
// runs end-to-end with no key. Values are illustrative, not live prices.
// Swap in by setting COINGECKO_API_KEY (and MOCK=0) — same code path.
export const MOCK_WALLET = "AVPKzX2QZ8E23SWR728yhMTnnqr9UjAZdgemfaE3qHg5";

export const mockBalances = {
  address: MOCK_WALLET,
  data: [
    { name: "Solana", symbol: "SOL", token_type: "native", chain_id: "solana",
      address: "11111111111111111111111111111111", coingecko_coin_id: "solana",
      amount: 91080.1464, price_usd: 72.18, value_usd: 6574435.69,
      price_change_percentage_24h: 2.39 },
    { name: "Render Token", symbol: "RENDER", token_type: "spl", chain_id: "solana",
      address: "rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof", coingecko_coin_id: "render-token",
      amount: 7500461.256, price_usd: 1.3248, value_usd: 9936787.64,
      price_change_percentage_24h: -0.31 },
    { name: "Jupiter", symbol: "JUP", token_type: "spl", chain_id: "solana",
      address: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", coingecko_coin_id: "jupiter",
      amount: 4120000, price_usd: 0.2841, value_usd: 1170492.0,
      price_change_percentage_24h: 4.12 },
    { name: "Bonk", symbol: "BONK", token_type: "spl", chain_id: "solana",
      address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", coingecko_coin_id: "bonk",
      amount: 48000000000, price_usd: 0.0000121, value_usd: 580800.0,
      price_change_percentage_24h: -8.4 },
    // Deliberately risky memecoin: mint authority still on, holders concentrated.
    { name: "Moonshot Inu", symbol: "MOON", token_type: "spl", chain_id: "solana",
      address: "MoOnShOt1nu111111111111111111111111111111111", coingecko_coin_id: "moonshot-inu",
      amount: 900000000, price_usd: 0.00042, value_usd: 378000.0,
      price_change_percentage_24h: -23.7 },
    { name: "dogwifhat", symbol: "WIF", token_type: "spl", chain_id: "solana",
      address: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm", coingecko_coin_id: "dogwifcoin",
      amount: 1250000, price_usd: 0.61, value_usd: 762500.0,
      price_change_percentage_24h: 1.8 },
  ],
};

export const mockTokenInfo = {
  "rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof": {
    name: "Render Token", symbol: "RENDER", mint_authority: null, freeze_authority: null,
    holders: 184203, gt_score: 78.4 },
  "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN": {
    name: "Jupiter", symbol: "JUP", mint_authority: null, freeze_authority: null,
    holders: 912344, gt_score: 84.1 },
  "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263": {
    name: "Bonk", symbol: "BONK", mint_authority: null, freeze_authority: null,
    holders: 823011, gt_score: 71.2 },
  "MoOnShOt1nu111111111111111111111111111111111": {
    name: "Moonshot Inu", symbol: "MOON",
    mint_authority: "MoOnShOt1nu111111111111111111111111111111111",
    freeze_authority: "MoOnShOt1nu111111111111111111111111111111111",
    holders: 412, gt_score: 12.6 },
  "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm": {
    name: "dogwifhat", symbol: "WIF", mint_authority: null, freeze_authority: null,
    holders: 201884, gt_score: 66.9 },
};

// Top-10 holder share per mint (from /top_holders, summarised).
export const mockTop10Share = {
  "rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof": 0.31,
  "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN": 0.28,
  "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263": 0.34,
  "MoOnShOt1nu111111111111111111111111111111111": 0.87,
  "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm": 0.22,
};

// Net 24h flow of the top traders of each mint: positive = net buying.
export const mockTopTraderFlow = {
  "rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof": { net_usd: 412000, traders: 18 },
  "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN": { net_usd: 1280000, traders: 24 },
  "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263": { net_usd: -640000, traders: 31 },
  "MoOnShOt1nu111111111111111111111111111111111": { net_usd: -98000, traders: 9 },
  "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm": { net_usd: 54000, traders: 12 },
};

export const mockNews = { data: [
  { id: "n1", title: "Render Network ships decentralized GPU rendering upgrade",
    description: "Render's new release expands GPU capacity for AI workloads.",
    published_at: new Date(Date.now() - 5 * 3600e3).toISOString(),
    related_coin_ids: ["render-token"], url: "https://example.com/render-upgrade" },
  { id: "n2", title: "Solana DEX volume hits record as Jupiter routes surge",
    description: "Jupiter routed a record share of Solana DEX volume this week.",
    published_at: new Date(Date.now() - 9 * 3600e3).toISOString(),
    related_coin_ids: ["solana", "jupiter"], url: "https://example.com/sol-dex-record" },
  { id: "n3", title: "Meme coins slide as risk appetite cools",
    description: "Dog-themed tokens led the pullback across Solana memecoins.",
    published_at: new Date(Date.now() - 14 * 3600e3).toISOString(),
    related_coin_ids: ["bonk", "dogwifcoin"], url: "https://example.com/meme-slide" },
] };

export const mockInsights = { data: [
  { id: "i1", title: "SOL holds above key support as ETF flows stay positive",
    published_at: new Date(Date.now() - 3 * 3600e3).toISOString(),
    related_coin_ids: ["solana"] },
] };

// Price move of each holding since its headline was published (mock of
// /coins/{id}/market_chart/range, headline time -> now).
export const mockMoveSinceHeadline = {
  "render-token": 1.9, "solana": 1.2, "jupiter": 3.4,
  "bonk": -6.1, "dogwifcoin": -4.8,
};

export const mockMovers = {
  top_gainers: [{ id: "jupiter", symbol: "JUP", usd_24h_change: 4.12 }],
  top_losers: [{ id: "moonshot-inu", symbol: "MOON", usd_24h_change: -23.7 }],
};

export const mockGlobal = {
  data: { total_market_cap: { usd: 2.41e12 }, market_cap_change_percentage_24h_usd: -1.8,
    total_volume: { usd: 9.8e10 }, market_cap_percentage: { btc: 58.2, eth: 13.1, sol: 2.4 } },
};

export const mockPnl = {
  data: { total_realized_pnl_usd: 184203.55, total_unrealized_pnl_usd: 402911.2 },
};
