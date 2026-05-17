# 🦾 Erica AI x402 API

AI-powered services for the agentic economy. Pay per call in USDC via Circle Gateway (x402 protocol).

## Services

| Endpoint | Price | Description |
|----------|-------|-------------|
| `/sim` | $0.02 | Sports probability & odds analysis (MLB, NBA, WNBA, NFL, NHL) |
| `/research` | $0.50 | Market research — competitive analysis, sizing, trends |
| `/content` | $0.25 | SEO-optimized content — blog posts, descriptions, landing pages |
| `/store` | $0.005 | Agent data persistence — store & retrieve state, context, results |
| `/report` | $0.15 | Generate structured reports from data |
| `/review` | $0.10 | Code review — security audit, quality score, suggestions |
| `/sentiment` | $0.03 | Brand/product sentiment analysis |
| `/translate` | $0.02 | Multi-language translation & localization (50+ languages) |
| `/notify` | $0.01 | Send alerts via webhook or email |

## Quick Start

```bash
# Install dependencies
npm install

# Set your wallet address
export SELLER_WALLET_ADDRESS=0xYourWalletAddress

# Run on testnet
npm start

# Run on mainnet
export FACILITATOR_URL=https://gateway-api.circle.com
npm start
```

## API Discovery

Agents discover your services via the x402 manifest:

```
GET /.well-known/x402
```

## Payment Flow

1. Agent calls your endpoint (e.g., `POST /sim`)
2. Server responds with `402 Payment Required` + price
3. Agent signs USDC authorization via Circle Gateway
4. Agent retries with payment signature
5. Server settles payment, returns data

No API keys. No accounts. Just pay and use.

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SELLER_WALLET_ADDRESS` | Yes | — | EVM wallet address to receive USDC |
| `FACILITATOR_URL` | No | testnet | Circle Gateway facilitator URL |
| `PORT` | No | 3000 | Server port |

## License

MIT