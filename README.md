# hachi.lol

Your 2026 in eight moments. Then eight calls for 2027.

Paste a wallet address. Hachi reads what you actually did and
prints a receipt: best trade, worst trade, most traded, perps
volume, win rate, fees, degen hour. Then you tap a side on the
eight debates on the timeline and lock a dated receipt for 2027.
December decides who was right. Hachi (八) means eight.

No wallet? Pick the three topics you are big on (privacy, perps,
prediction markets, AI agents, tokenized stocks, stablecoins,
memecoins, BTC) and your role in each: building, trading or
believing. Hachi names your tribe and builds your eight calls
around your topics. At the end it asks: keep it private? Post the
redacted receipt and let December score the real one.

## Plainly

- Read-only. Paste an address, nothing to connect, nothing to sign.
- EVM: Hyperliquid fills for real top trades, Ethereum history,
  balances and transaction counts across six chains, live prices.
- Solana: balance and recent activity.
- No Hyperliquid trades? The receipt uses your onchain story.
- The share link holds your eight calls and the date, not your wallet.
- Download is a 1080x1350 PNG receipt, made in your browser.

## Stack

React and TypeScript with Vite.

- `src/App.tsx`: scan, moments, eight taps, receipt, sharing
- `src/components/Card.tsx`: the moments receipt and calls receipt
- `src/lib/wallet.ts`: wallet scan and verdict
- `src/lib/eight.ts`: the calls, verdict, link encoding, PNG export
- `src/lib/topics.ts`: topics, roles, tribe titles, topic calls, redacted PNG

## Run

```sh
npm install
npm run dev
```

## Ship

Hosted on Vercel. `vercel.json` rewrites to the SPA; Vercel builds with `npm run build` and
publishes `dist`. Push to `main` and Netlify deploys.
