// Webhook poster for alerts. Works with any JSON webhook: Discord, Slack,
// or a Telegram bot API endpoint. No-op when WEBHOOK_URL is empty.
export async function postAlerts(webhookUrl, alerts, briefText) {
  if (!webhookUrl || !alerts.length) return { posted: false };
  const body = JSON.stringify({
    text: `LongTail Sentry — ${alerts.length} alert(s)\n` +
      alerts.map((a) => `[${a.severity}] ${a.text}`).join("\n") +
      `\n\n${briefText.split("\n").slice(0, 6).join("\n")}`,
  });
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
  return { posted: res.ok, status: res.status };
}
