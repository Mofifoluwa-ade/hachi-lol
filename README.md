# hachi.lol

Eight seats. Everyone else got dropped.

Pick your top eight bags, builders, projects or calls. Post the card.
Hachi (八) means eight.

## Plainly

- No wallet, no connect button, no token, no account.
- You type names. Hachi makes a ranking card.
- The share link holds your eight. Anyone who opens it can remix it.
- Download is a 1080×1350 PNG, made in your browser.

## Stack

React and TypeScript with Vite.

- `src/App.tsx`: story, builder, sharing
- `src/components/Card.tsx`: card preview
- `src/lib/eight.ts`: categories, suggestions, link encoding, PNG export

## Run

```sh
npm install
npm run dev
```

## Ship

Hosted on Netlify. `netlify.toml` builds with `npm run build` and
publishes `dist`. Push to `main` and Netlify deploys.
