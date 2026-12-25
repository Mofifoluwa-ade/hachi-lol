# hachi.lol

Eight calls for 2027. Eight taps, one dated receipt.

Everyone posts 2027 predictions between Christmas and New Year.
Hachi makes you pick a side on the eight debates on the timeline,
then gives you a receipt to post. December decides who was right.
Hachi (八) means eight.

## Plainly

- No wallet, no connect button, no token, no account.
- Tap a side on eight calls. That is the whole flow.
- The share link holds your picks and the date you made them.
  Anyone who opens it sees your receipt and can make their own.
- Download is a 1080x1350 PNG receipt, made in your browser.

## The eight calls

Checked against X on 25 Dec 2026: BTC bottom in Q1, BTC new
all-time high, ETH vs HYPE, HYPE $300, Kalshi vs Polymarket,
ZEC, alt season, and AI agents out-trading humans on perps.

## Stack

React and TypeScript with Vite.

- `src/App.tsx`: intro, eight taps, receipt, sharing
- `src/components/Card.tsx`: the receipt
- `src/lib/eight.ts`: the calls, link encoding, PNG export

## Run

```sh
npm install
npm run dev
```

## Ship

Hosted on Netlify. `netlify.toml` builds with `npm run build` and
publishes `dist`. Push to `main` and Netlify deploys.
