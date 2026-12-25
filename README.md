# hachi.lol

Your top eight. Everyone else got dropped.

Pick your eight bags, builders, projects or calls. Get a card, post it, and
let people argue about who should not be there. Hachi (八) means eight.
That is the whole thesis.

Live: https://mofifoluwa-ade.github.io/hachi-lol/

## How it works

- One static page. No account, no wallet, no token, no backend.
- Your eight is encoded into the share link itself, so anyone who opens
  it sees your card and can remix it into their own.
- Download renders a 1080×1350 PNG card in the browser.
- Drafts autosave to local storage on your device only.

## Run it

Open `index.html`, or serve the folder with any static server:

```sh
python3 -m http.server 8000
```

## Custom domain

Point `hachi.lol` DNS at GitHub Pages and set it as the custom domain in
the repository's Pages settings. Until then the site lives at the
github.io address above.
