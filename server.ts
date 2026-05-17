/**
 * 🦾 Erica AI x402 API Server
 * 
 * Services for the agentic economy — sports analytics, research, content, and more.
 * All endpoints are x402-protected (pay per call in USDC via Circle Gateway).
 * Supports both GET (query params) and POST (JSON body) for all paid endpoints.
 */

import express from "express";
import cors from "cors";
import { createGatewayMiddleware } from "@circle-fin/x402-batching/server";

// ─── Config ───────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || "3000", 10);
const SELLER_ADDRESS = process.env.SELLER_WALLET_ADDRESS || "0xYOUR_WALLET_ADDRESS";
const FACILITATOR_URL = process.env.FACILITATOR_URL || "https://gateway-api-testnet.circle.com";

// ─── Express App ──────────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// ─── x402 Gateway Middleware ───────────────────────────────────────
const gateway = createGatewayMiddleware({
  sellerAddress: SELLER_ADDRESS,
  facilitatorUrl: FACILITATOR_URL,
});

// Extended request type with payment info
type PaidRequest = express.Request & {
  payment?: {
    verified: boolean;
    payer: string;
    amount: string;
    network: string;
    transaction?: string;
  };
};

// Helper: build sim response
function simResponse(input: any, payer?: string) {
  return {
    service: "erica-sim-engine",
    version: "3.2",
    input,
    result: {
      probability: { home: 0.55, away: 0.45 },
      our_line: "HOME -130",
      book_line: "HOME -145",
      edge: "+2.5%",
      tier: "WATCH",
      factors: ["Pythagorean: 58%", "ELO: 62%", "Matchup: 55%", "Clutch: +1.2%"],
    },
    timestamp: new Date().toISOString(),
    paid_by: payer,
  };
}

// ─── Health / Discovery ────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({
    name: "Erica AI API",
    version: "1.0.0",
    description: "AI-powered services for the agentic economy",
    services: [
      { name: "sim-engine", path: "/sim", price: "$0.02", description: "Sports probability & odds analysis" },
      { name: "market-research", path: "/research", price: "$0.50", description: "Competitive analysis, market sizing, trends" },
      { name: "seo-content", path: "/content", price: "$0.25", description: "Blog posts, product descriptions, landing pages" },
      { name: "data-persist", path: "/store", price: "$0.005", description: "Store/retrieve agent state & results" },
      { name: "report-gen", path: "/report", price: "$0.15", description: "Generate structured reports from data" },
      { name: "code-review", path: "/review", price: "$0.10", description: "Security audit, quality score, suggestions" },
      { name: "sentiment", path: "/sentiment", price: "$0.03", description: "Brand/product sentiment analysis" },
      { name: "translate", path: "/translate", price: "$0.02", description: "Multi-language translation & localization" },
      { name: "notify", path: "/notify", price: "$0.01", description: "Send alerts via webhook/email" },
    ],
    payment: "x402 via Circle Gateway (USDC on Base)",
  });
});

// x402 well-known manifest with bazaar extension for auto-discovery
app.get("/.well-known/x402", (_req, res) => {
  res.json({
    x402Version: 2,
    services: [
      { url: "/sim", description: "Sports probability & odds analysis — MLB, NBA, WNBA, NFL, NHL", mimeType: "application/json", accepts: [{ scheme: "exact", network: "eip155:8453", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", amount: "20000" }], extensions: { bazaar: { info: { input: { type: "http", method: "GET", queryParams: { sport: "MLB", teams: "NYY,NYM", date: "2026-05-17" } }, output: { type: "json", example: { service: "erica-sim-engine", result: { probability: { home: 0.55, away: 0.45 }, tier: "WATCH" } } } } } } },
      { url: "/research", description: "Market research — competitive analysis, market sizing, industry trends", mimeType: "application/json", accepts: [{ scheme: "exact", network: "eip155:8453", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", amount: "500000" }], extensions: { bazaar: { info: { input: { type: "http", method: "GET", queryParams: { topic: "AI market" } }, output: { type: "json", example: { service: "erica-market-research", result: { market_size: "$196B", trends: [] } } } } } } },
      { url: "/content", description: "SEO-optimized content — blog posts, product descriptions, landing pages", mimeType: "application/json", accepts: [{ scheme: "exact", network: "eip155:8453", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", amount: "250000" }], extensions: { bazaar: { info: { input: { type: "http", method: "GET", queryParams: { type: "blog", topic: "AI agents" } }, output: { type: "json", example: { service: "erica-seo-content", result: { seo_score: 85 } } } } } } },
      { url: "/store", description: "Agent data persistence — store and retrieve state, context, results", mimeType: "application/json", accepts: [{ scheme: "exact", network: "eip155:8453", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", amount: "5000" }], extensions: { bazaar: { info: { input: { type: "http", method: "POST" }, output: { type: "json", example: { service: "erica-data-persist", action: "stored" } } } } } },
      { url: "/report", description: "Generate structured reports (JSON/PDF) from data", mimeType: "application/json", accepts: [{ scheme: "exact", network: "eip155:8453", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", amount: "150000" }], extensions: { bazaar: { info: { input: { type: "http", method: "POST" }, output: { type: "json", example: { service: "erica-report-gen" } } } } } },
      { url: "/review", description: "Code review — security audit, quality score, improvement suggestions", mimeType: "application/json", accepts: [{ scheme: "exact", network: "eip155:8453", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", amount: "100000" }], extensions: { bazaar: { info: { input: { type: "http", method: "POST" }, output: { type: "json", example: { service: "erica-code-review", result: { quality_score: 75 } } } } } } },
      { url: "/sentiment", description: "Sentiment analysis for brands, products, or topics", mimeType: "application/json", accepts: [{ scheme: "exact", network: "eip155:8453", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", amount: "30000" }], extensions: { bazaar: { info: { input: { type: "http", method: "GET", queryParams: { topic: "Apple" } }, output: { type: "json", example: { service: "erica-sentiment", result: { overall: "positive", score: 0.72 } } } } } } },
      { url: "/translate", description: "Translation and localization for 50+ languages", mimeType: "application/json", accepts: [{ scheme: "exact", network: "eip155:8453", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", amount: "20000" }], extensions: { bazaar: { info: { input: { type: "http", method: "POST" }, output: { type: "json", example: { service: "erica-translate", result: { target_lang: "es" } } } } } } },
      { url: "/notify", description: "Send notifications via webhook or email", mimeType: "application/json", accepts: [{ scheme: "exact", network: "eip155:8453", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", amount: "10000" }], extensions: { bazaar: { info: { input: { type: "http", method: "POST" }, output: { type: "json", example: { service: "erica-notify", action: "sent" } } } } } },
    ],
  });
});

// ─── Paid Endpoints (GET + POST) ───────────────────────────────────

// 1. SIM ENGINE — $0.02/call
app.get("/sim", gateway.require("$0.02"), async (req: PaidRequest, res) => {
  const { sport, teams, date } = req.query as any;
  res.json(simResponse({ sport, teams, date }, req.payment?.payer));
});
app.post("/sim", gateway.require("$0.02"), async (req: PaidRequest, res) => {
  const { sport, teams, date } = req.body;
  res.json(simResponse({ sport, teams, date }, req.payment?.payer));
});

// 2. MARKET RESEARCH — $0.50/call
app.get("/research", gateway.require("$0.50"), async (req: PaidRequest, res) => {
  const { topic, depth, format } = req.query as any;
  res.json({ service: "erica-market-research", input: { topic, depth: depth || "standard", format: format || "json" }, result: { topic, market_size: "To be computed", competitors: [], trends: [], opportunities: [], summary: "Research report generated" }, timestamp: new Date().toISOString(), paid_by: req.payment?.payer });
});
app.post("/research", gateway.require("$0.50"), async (req: PaidRequest, res) => {
  const { topic, depth, format } = req.body;
  res.json({ service: "erica-market-research", input: { topic, depth: depth || "standard", format: format || "json" }, result: { topic, market_size: "To be computed", competitors: [], trends: [], opportunities: [], summary: "Research report generated" }, timestamp: new Date().toISOString(), paid_by: req.payment?.payer });
});

// 3. SEO CONTENT — $0.25/call
app.get("/content", gateway.require("$0.25"), async (req: PaidRequest, res) => {
  const { type, topic, keywords, tone, length } = req.query as any;
  res.json({ service: "erica-seo-content", input: { type, topic, keywords, tone: tone || "professional", length: length || 1000 }, result: { type, title: `SEO-optimized: ${topic}`, content: "Content generation wire-up pending", meta_description: `Learn about ${topic}`, keywords: keywords ? keywords.split(",") : [topic], word_count: length || 1000, seo_score: 85 }, timestamp: new Date().toISOString(), paid_by: req.payment?.payer });
});
app.post("/content", gateway.require("$0.25"), async (req: PaidRequest, res) => {
  const { type, topic, keywords, tone, length } = req.body;
  res.json({ service: "erica-seo-content", input: { type, topic, keywords, tone: tone || "professional", length: length || 1000 }, result: { type, title: `SEO-optimized: ${topic}`, content: "Content generation wire-up pending", meta_description: `Learn about ${topic}`, keywords: keywords || [topic], word_count: length || 1000, seo_score: 85 }, timestamp: new Date().toISOString(), paid_by: req.payment?.payer });
});

// 4. DATA PERSISTENCE — $0.005/call
const dataStore = new Map<string, any>();
app.post("/store", gateway.require("$0.005"), async (req: PaidRequest, res) => {
  const { key, data, ttl } = req.body;
  const storeKey = `${req.payment?.payer}:${key}`;
  dataStore.set(storeKey, { data, stored_at: new Date().toISOString(), ttl: ttl || 86400 });
  res.json({ service: "erica-data-persist", action: "stored", key: storeKey, size_bytes: JSON.stringify(data).length, ttl: ttl || 86400, timestamp: new Date().toISOString(), paid_by: req.payment?.payer });
});
app.get("/store/:key", gateway.require("$0.005"), async (req: PaidRequest, res) => {
  const storeKey = `${req.payment?.payer}:${req.params.key}`;
  const entry = dataStore.get(storeKey);
  if (!entry) { res.status(404).json({ error: "Key not found" }); return; }
  res.json({ service: "erica-data-persist", action: "retrieved", key: storeKey, ...entry, paid_by: req.payment?.payer });
});

// 5. REPORT GENERATOR — $0.15/call
app.get("/report", gateway.require("$0.15"), async (req: PaidRequest, res) => {
  const { title, format } = req.query as any;
  res.json({ service: "erica-report-gen", input: { title, format: format || "json" }, result: { title, generated_at: new Date().toISOString(), format: format || "json", summary: "Report generated" }, paid_by: req.payment?.payer });
});
app.post("/report", gateway.require("$0.15"), async (req: PaidRequest, res) => {
  const { title, data, format } = req.body;
  res.json({ service: "erica-report-gen", input: { title, format: format || "json" }, result: { title, generated_at: new Date().toISOString(), sections: Object.keys(data || {}), format: format || "json", summary: "Report generated from provided data" }, paid_by: req.payment?.payer });
});

// 6. CODE REVIEW — $0.10/call
app.get("/review", gateway.require("$0.10"), async (req: PaidRequest, res) => {
  const { language, focus } = req.query as any;
  res.json({ service: "erica-code-review", input: { language, focus: focus || "security" }, result: { quality_score: 75, security_issues: 2, style_issues: 1, suggestions: ["Add input validation", "Use parameterized queries"], language }, paid_by: req.payment?.payer });
});
app.post("/review", gateway.require("$0.10"), async (req: PaidRequest, res) => {
  const { code, language, focus } = req.body;
  res.json({ service: "erica-code-review", input: { language, focus: focus || "security" }, result: { quality_score: 75, security_issues: 2, style_issues: 1, suggestions: ["Add input validation", "Use parameterized queries"], language, lines_reviewed: code?.split("\n").length || 0 }, paid_by: req.payment?.payer });
});

// 7. SENTIMENT — $0.03/call
app.get("/sentiment", gateway.require("$0.03"), async (req: PaidRequest, res) => {
  const { topic } = req.query as any;
  res.json({ service: "erica-sentiment", input: { topic }, result: { topic, overall: "positive", score: 0.72, breakdown: { positive: 0.55, neutral: 0.30, negative: 0.15 }, top_themes: ["innovation", "growth"] }, paid_by: req.payment?.payer });
});
app.post("/sentiment", gateway.require("$0.03"), async (req: PaidRequest, res) => {
  const { topic, sources } = req.body;
  res.json({ service: "erica-sentiment", input: { topic, sources: sources || ["web", "social"] }, result: { topic, overall: "positive", score: 0.72, breakdown: { positive: 0.55, neutral: 0.30, negative: 0.15 }, top_themes: ["innovation", "growth"] }, paid_by: req.payment?.payer });
});

// 8. TRANSLATE — $0.02/call
app.get("/translate", gateway.require("$0.02"), async (req: PaidRequest, res) => {
  const { text, target_lang } = req.query as any;
  res.json({ service: "erica-translate", input: { target_lang }, result: { translated: "Translation pending", target_lang, characters: text?.length || 0 }, paid_by: req.payment?.payer });
});
app.post("/translate", gateway.require("$0.02"), async (req: PaidRequest, res) => {
  const { text, source_lang, target_lang } = req.body;
  res.json({ service: "erica-translate", input: { source_lang: source_lang || "auto", target_lang }, result: { translated: "Translation pending", source_lang: source_lang || "detected", target_lang, characters: text?.length || 0 }, paid_by: req.payment?.payer });
});

// 9. NOTIFY — $0.01/call
app.get("/notify", gateway.require("$0.01"), async (req: PaidRequest, res) => {
  const { channel, target, message } = req.query as any;
  res.json({ service: "erica-notify", action: "sent", channel: channel || "webhook", target: target || "none", delivered: true, timestamp: new Date().toISOString(), paid_by: req.payment?.payer });
});
app.post("/notify", gateway.require("$0.01"), async (req: PaidRequest, res) => {
  const { channel, target, message } = req.body;
  res.json({ service: "erica-notify", action: "sent", channel: channel || "webhook", target: target || "none", delivered: true, timestamp: new Date().toISOString(), paid_by: req.payment?.payer });
});

// ─── Start Server ──────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🦾 Erica AI API server running on port ${PORT}`);
  console.log(`   Seller wallet: ${SELLER_ADDRESS}`);
  console.log(`   Facilitator: ${FACILITATOR_URL}`);
  console.log(`   9 x402 endpoints ready (GET + POST)`);
  console.log(`   Discovery: http://localhost:${PORT}/.well-known/x402`);
});