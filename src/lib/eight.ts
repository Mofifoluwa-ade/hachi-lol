export interface Call {
  id: string;
  question: string;
  context: string;
  sides: [string, string];
  receipt: string;
}

// The eight debates actually on the timeline between Christmas and New Year,
// checked on X on 25 Dec 2026. Prices are as displayed that day.
export const CALLS: Call[] = [
  {
    id: "btc-bottom",
    question: "BTC bottoms in Q1 2027?",
    context: "BTC is around $50k this Christmas. Bottom in Q1 is the call all over the timeline.",
    sides: ["YES", "NO"],
    receipt: "BTC bottom in Q1",
  },
  {
    id: "btc-ath",
    question: "BTC makes a new all-time high in 2027?",
    context: "From $50k, that is a long way back up. Still, people are calling it.",
    sides: ["YES", "NO"],
    receipt: "BTC new all-time high",
  },
  {
    id: "eth-hype",
    question: "Who returns more in 2027?",
    context: "ETH around $1,600. HYPE around $70. Pick your horse.",
    sides: ["ETH", "HYPE"],
    receipt: "Better 2027 return",
  },
  {
    id: "hype-300",
    question: "HYPE hits $300 in 2027?",
    context: "$300 is the number people keep posting. That is more than 4x from here.",
    sides: ["YES", "NO"],
    receipt: "HYPE hits $300",
  },
  {
    id: "prediction-king",
    question: "Who runs prediction markets in 2027?",
    context: "Kalshi took about 70% of volume last week. Polymarket is chasing.",
    sides: ["KALSHI", "POLYMARKET"],
    receipt: "Prediction market king",
  },
  {
    id: "zec",
    question: "ZEC ends 2027 higher than it starts?",
    context: "Privacy is the live narrative. ZEC is around $815 this Christmas.",
    sides: ["YES", "NO"],
    receipt: "ZEC ends 2027 higher",
  },
  {
    id: "alt-season",
    question: "Alt season in 2027?",
    context: "Half the timeline says never again. Pick a side.",
    sides: ["YES", "NO"],
    receipt: "Alt season",
  },
  {
    id: "agents",
    question: "AI agents out-trade humans on perps in 2027?",
    context: "Claude quant bots are the most bookmarked thing on the timeline.",
    sides: ["YES", "NO"],
    receipt: "Agents out-trade humans",
  },
];

export type Picks = (0 | 1)[];

export function encodePicks(picks: Picks, name: string, date: string): string {
  const params = new URLSearchParams({ c: picks.join(""), d: date });
  if (name.trim()) params.set("n", name.trim().slice(0, 32));
  return params.toString();
}

export function decodePicks(
  search: string,
): { picks: Picks; name: string; date: string } | null {
  const params = new URLSearchParams(search);
  const bits = params.get("c");
  if (!bits || bits.length !== CALLS.length || /[^01]/.test(bits)) return null;
  return {
    picks: bits.split("").map((b) => (b === "1" ? 1 : 0)) as Picks,
    name: (params.get("n") ?? "").slice(0, 32),
    date: params.get("d") ?? "",
  };
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function prettyDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function downloadReceipt(picks: Picks, name: string, date: string): void {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#12081f";
  ctx.fillRect(0, 0, W, H);

  // Receipt paper
  const x = 90;
  const y = 70;
  const w = W - 180;
  const h = H - 140;
  ctx.fillStyle = "#faf7f0";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.fill();

  ctx.fillStyle = "#17102a";
  ctx.textAlign = "center";
  ctx.font = "700 34px ui-monospace, monospace";
  ctx.fillText("H A C H I", W / 2, y + 84);
  ctx.font = "400 25px ui-monospace, monospace";
  ctx.fillStyle = "#6b6285";
  ctx.fillText("eight calls for 2027", W / 2, y + 128);

  ctx.strokeStyle = "#d8d2e6";
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(x + 56, y + 168);
  ctx.lineTo(x + w - 56, y + 168);
  ctx.stroke();
  ctx.setLineDash([]);

  const rowTop = y + 248;
  const rowH = 96;
  CALLS.forEach((call, i) => {
    const ry = rowTop + i * rowH;
    const side = call.sides[picks[i]];
    ctx.textAlign = "left";
    ctx.fillStyle = "#17102a";
    ctx.font = "600 33px ui-monospace, monospace";
    ctx.fillText(`${i + 1}. ${call.receipt}`, x + 56, ry);
    // Side chip
    ctx.font = "700 27px ui-monospace, monospace";
    const tw = ctx.measureText(side).width;
    const chipW = tw + 44;
    const chipX = x + w - 56 - chipW;
    ctx.fillStyle = picks[i] === 0 ? "#0d7a4f" : "#b4232a";
    ctx.beginPath();
    ctx.roundRect(chipX, ry - 38, chipW, 52, 26);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(side, chipX + chipW / 2, ry - 2);
  });

  const footY = rowTop + CALLS.length * rowH + 34;
  ctx.strokeStyle = "#d8d2e6";
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(x + 56, footY - 58);
  ctx.lineTo(x + w - 56, footY - 58);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "center";
  ctx.fillStyle = "#17102a";
  ctx.font = "700 32px ui-monospace, monospace";
  ctx.fillText(name.trim() ? name.trim() : "locked in", W / 2, footY + 6);
  ctx.font = "400 25px ui-monospace, monospace";
  ctx.fillStyle = "#6b6285";
  ctx.fillText(`${prettyDate(date)} · score me in Dec 2027`, W / 2, footY + 52);
  ctx.fillText("hachi-lol.netlify.app", W / 2, footY + 96);

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = "hachi-eight-calls-2027.png";
  a.click();
}
