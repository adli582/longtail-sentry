// CLI entry: node src/run.js [--once] [--every <minutes>] [--serve]
// --once: single cycle, print brief, exit. --every N: repeat. --serve:
// also start the dashboard server.
import { runCycle } from "./agent.js";
import { config } from "./config.js";

const args = process.argv.slice(2);
const everyIdx = args.indexOf("--every");
const everyMin = everyIdx >= 0 ? Number(args[everyIdx + 1] || 60) : null;
const serve = args.includes("--serve");

async function once() {
  const r = await runCycle();
  console.log(r.briefText);
  console.log(`\n— ${r.alerts.length} alert(s), ${r.calls.length} CoinGecko calls, mode=${r.mode}, webhook=${r.notified?.posted ? "posted" : "skipped"} —`);
}

if (serve) {
  const { startServer } = await import("./server.js");
  startServer();
}
await once();
if (everyMin) {
  console.log(`Repeating every ${everyMin} min. Ctrl+C to stop.`);
  setInterval(once, everyMin * 60_000);
}
