export const CATEGORIES = ["Bags", "Projects", "Builders", "Calls"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface EightState {
  name: string;
  handle: string;
  category: Category;
  items: string[];
}

export const emptyEight = (): EightState => ({
  name: "",
  handle: "",
  category: "Bags",
  items: Array(8).fill(""),
});

/** One-line explanation of what you are ranking, shown under the picker. */
export const CATEGORY_HELP: Record<Category, string> = {
  Bags: "Coins or tokens you hold or rate. Type the name or ticker, like Bitcoin or SOL.",
  Projects: "Protocols, apps or chains you rate. Type the project name.",
  Builders: "People whose work you rate. Type a name or an @handle.",
  Calls: "Predictions you are standing on. Type the call, like “BTC breaks out”.",
};

/** Tap-to-add starting points so nobody stares at eight empty boxes. */
export const SUGGESTIONS: Record<Category, string[]> = {
  Bags: ["Bitcoin", "Ethereum", "Solana", "Hyperliquid", "NEAR", "Arbitrum", "Chainlink", "USDC", "Base", "Sui"],
  Projects: ["Uniswap", "Aave", "Morpho", "Lido", "Jupiter", "EigenLayer", "Polymarket", "Farcaster"],
  Builders: ["Ships every week", "Answers in public", "Fixes it same day", "Writes the docs", "Reviews my PR", "Still here in the bear"],
  Calls: ["BTC breaks out", "ETH flips the ratio", "SOL season again", "Rates get cut", "Memes cool off", "The airdrop actually pays"],
};

export const EXAMPLES: Record<Category, string[]> = {
  Bags: ["Bitcoin", "Ethereum", "Solana", "Hyperliquid", "NEAR", "Arbitrum", "Chainlink", "USDC"],
  Projects: ["The one that ships", "The one with users", "The quiet one", "The fork that won", "The testnet legend", "The grant magnet", "The comeback", "The one I use daily"],
  Builders: ["Ships every week", "Answers in public", "Fixes it same day", "Writes the docs", "Reviews my PR", "Never rugs the roadmap", "Builds in the open", "Still here in the bear"],
  Calls: ["BTC breaks out", "ETH flips the ratio", "SOL season again", "The airdrop actually pays", "Rates get cut", "The L2 consolidates", "Memes cool off", "I was early, obviously"],
};

export function seatPlaceholder(category: Category, index: number): string {
  const first: Record<Category, string> = {
    Bags: "Seat 1: your number one bag",
    Projects: "Seat 1: your number one project",
    Builders: "Seat 1: your number one builder",
    Calls: "Seat 1: your boldest call",
  };
  if (index === 0) return first[category];
  if (index === 7) return "Seat 8: the last chair";
  return `Seat ${index + 1}`;
}

/** The whole eight lives in the link. Same format as v1, old links still open. */
export function encodeState(state: EightState): string {
  const json = JSON.stringify({
    n: state.name,
    h: state.handle,
    c: state.category,
    i: state.items,
  });
  return btoa(String.fromCharCode(...new TextEncoder().encode(json)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

export function decodeState(encoded: string): EightState {
  const base64 = encoded.replaceAll("-", "+").replaceAll("_", "/");
  const bytes = Uint8Array.from(atob(base64), (ch) => ch.charCodeAt(0));
  const data = JSON.parse(new TextDecoder().decode(bytes)) as {
    n?: unknown;
    h?: unknown;
    c?: unknown;
    i?: unknown;
  };
  return {
    name: String(data.n ?? "").slice(0, 32),
    handle: String(data.h ?? "").slice(0, 24),
    category: CATEGORIES.includes(data.c as Category) ? (data.c as Category) : "Bags",
    items: Array.from({ length: 8 }, (_, i) =>
      String((Array.isArray(data.i) ? data.i : [])[i] ?? "").slice(0, 40),
    ),
  };
}

export function shareUrl(state: EightState): string {
  return `${location.origin}${location.pathname}?s=${encodeState(state)}`;
}

export function cleanHandle(handle: string): string {
  const trimmed = handle.trim().replace(/^@+/, "");
  return trimmed ? `@${trimmed}` : "@handle";
}

export function validate(state: EightState): string {
  const filled = state.items.map((item) => item.trim()).filter(Boolean);
  if (filled.length < 8) {
    const left = 8 - filled.length;
    return `${left} seat${left === 1 ? "" : "s"} still empty. Fill all eight to share.`;
  }
  const seen = new Set(filled.map((item) => item.toLowerCase()));
  if (seen.size < 8) return "One name is in twice. Somebody has to get dropped.";
  return "";
}

/** Renders the share card as a 1080×1350 PNG, entirely in the browser. */
export function downloadCard(state: EightState): void {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  const fitFont = (text: string, weight: string, size: number, maxWidth: number) => {
    let s = size;
    ctx.font = `${weight} ${s}px system-ui, sans-serif`;
    while (ctx.measureText(text).width > maxWidth && s > 20) {
      s -= 2;
      ctx.font = `${weight} ${s}px system-ui, sans-serif`;
    }
  };

  ctx.fillStyle = "#fffaf2";
  ctx.fillRect(0, 0, W, H);
  const gradient = ctx.createLinearGradient(0, 0, W, 430);
  gradient.addColorStop(0, "#5b21b6");
  gradient.addColorStop(0.6, "#9333ea");
  gradient.addColorStop(1, "#c026d3");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, 430);

  ctx.fillStyle = "rgba(255,255,255,.16)";
  ctx.font = "800 300px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("八", W - 30, 290);
  ctx.textAlign = "left";

  ctx.beginPath();
  ctx.arc(150, 140, 78, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.fillStyle = "#6d28d9";
  ctx.textAlign = "center";
  ctx.font = "800 76px system-ui, sans-serif";
  ctx.fillText((state.name.trim()[0] ?? "八").toUpperCase(), 150, 168);
  ctx.textAlign = "left";

  ctx.fillStyle = "#ffffff";
  fitFont(state.name.trim() || "Your name", "850", 72, W - 140);
  ctx.fillText(state.name.trim() || "Your name", 70, 310);
  ctx.font = "650 40px system-ui, sans-serif";
  ctx.globalAlpha = 0.88;
  ctx.fillText(cleanHandle(state.handle), 70, 368);
  ctx.globalAlpha = 1;

  const category = `TOP 8 ${state.category}`.toUpperCase();
  ctx.font = "850 30px system-ui, sans-serif";
  const categoryWidth = ctx.measureText(category).width + 52;
  roundRect(W - 70 - categoryWidth, 322, categoryWidth, 58, 29);
  ctx.fillStyle = "rgba(255,255,255,.18)";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(category, W - 70 - categoryWidth + 26, 362);

  let y = 520;
  state.items.forEach((item, i) => {
    roundRect(70, y - 46, 64, 64, 18);
    ctx.fillStyle = i === 0 ? "#6d28d9" : "#f1e7ff";
    ctx.fill();
    ctx.fillStyle = i === 0 ? "#ffffff" : "#6d28d9";
    ctx.font = "850 34px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(i + 1), 102, y);
    ctx.textAlign = "left";
    ctx.fillStyle = "#241243";
    fitFont(item.trim(), "750", 46, W - 240);
    ctx.fillText(item.trim(), 168, y);
    if (i < 7) {
      ctx.strokeStyle = "#eadff5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(70, y + 34);
      ctx.lineTo(W - 70, y + 34);
      ctx.stroke();
    }
    y += 92;
  });

  ctx.fillStyle = "#7c6aa0";
  ctx.font = "750 34px system-ui, sans-serif";
  ctx.fillText("Who got dropped?", 70, H - 56);
  ctx.fillStyle = "#6d28d9";
  ctx.textAlign = "right";
  ctx.fillText("hachi.lol", W - 70, H - 56);

  const link = document.createElement("a");
  link.download = "hachi-top-eight.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
