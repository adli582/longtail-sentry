// Config: everything comes from the environment. No secrets here, ever.
import { readFileSync, existsSync } from "node:fs";

// Minimal .env loader (no dependencies). Real env vars win over .env.
for (const p of [".env"]) {
  if (existsSync(p)) {
    for (const line of readFileSync(p, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
      if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

export const config = {
  coingeckoApiKey: process.env.COINGECKO_API_KEY || "",
  // Mock mode when there is no key, or when forced. Mock data is shaped
  // exactly like live CoinGecko responses so the agent path is identical.
  mock: process.env.MOCK === "1" || !process.env.COINGECKO_API_KEY,
  // Demo wallet from the builder kit's recorded runs. Override with WALLET.
  wallet: process.env.WALLET || "AVPKzX2QZ8E23SWR728yhMTnnqr9UjAZdgemfaE3qHg5",
  webhookUrl: process.env.WEBHOOK_URL || "",
  aiApiKey: process.env.AI_API_KEY || "",
  aiProvider: process.env.AI_PROVIDER || "",
  port: Number(process.env.PORT || 5174),
  pollMinutes: Number(process.env.POLL_MINUTES || 60),
  runsDir: new URL("../runs/", import.meta.url).pathname,
};
