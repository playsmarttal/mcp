# PlaySmart MCP

MCP-style tools that read warehouse stock, catalog, and orders over HTTP. Does not import warehouse domain code.

This service depends on [`@playsmart/contract`](https://github.com/playsmarttal/contract) (`github:playsmarttal/contract`). It talks to other PlaySmart processes over HTTP.

## Local setup

```bash
cp .env.example .env
npm install
npm start
```

Health check: `GET /health` on port 3013.

## Checks

```bash
npm test
```
