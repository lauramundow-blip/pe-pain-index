exports.handler = async function (event, context) {
  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

  if (!ANTHROPIC_API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "ANTHROPIC_API_KEY not set in environment variables" }),
    };
  }

  if (event.httpMethod !== "GET") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const now = new Date().toDateString();

  const prompt = `You are the PE Pain Index engine for shortprivateequity.com. Use your web_search tool to search for the LATEST news and data on private equity distress signals — do multiple searches covering PE-backed bankruptcies, fundraising difficulties, frozen exits/IPOs, valuation markdowns, leveraged loan defaults, and zombie funds.

Today is ${now}. After searching, score each signal 0–100 (100 = maximum distress) based on what you find in current news. Also write a short sardonic 8–12 word quip per signal (dark humor, like an obituary writer for capitalism). Collect the URLs of the most relevant sources you found.

Respond ONLY with valid JSON, no preamble, no markdown backticks:
{
  "bankruptcy":  { "score": 75, "quip": "The chaptering is particularly vigorous this quarter." },
  "fundraising": { "score": 82, "quip": "LPs suddenly remembered they had other plans." },
  "exits":       { "score": 88, "quip": "The door is locked. From the outside." },
  "valuations":  { "score": 70, "quip": "Marks last updated during the Obama administration." },
  "leverage":    { "score": 65, "quip": "PIK toggles: postponing reality, one coupon at a time." },
  "zombies":     { "score": 60, "quip": "Still walking. Still charging management fees." },
  "sources": [
    { "title": "Article headline here", "url": "https://example.com/article" },
    { "title": "Another source headline", "url": "https://example.com/article2" }
  ]
}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
        tools: [{ type: "web_search_20250305", name: "web_search" }],
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: `Anthropic API error: ${err}` }),
      };
    }

    const data = await response.json();
    const textBlock = data.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    const clean = textBlock.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=3600",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify(parsed),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
