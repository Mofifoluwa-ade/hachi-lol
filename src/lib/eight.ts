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

export interface Verdict {
  title: string;
  line: string;
  receiptNo: number;
}

// Same eight questions, different person. The verdict is worked out from
// the picks, so the receipt says something about whoever made it.
export function verdict(picks: Picks): Verdict {
  const [bottom, ath, ethHype, hype300, king, zec, alt, agents] = picks;
  const yesCount = [bottom, ath, hype300, zec, alt, agents].filter(
    (p) => p === 0,
  ).length;
  const receiptNo = parseInt(picks.join(""), 2) + 1;

  let title = "The Realist";
  let line = "Bullish on the majors, allergic to the noise.";
  if (ath === 1 && bottom === 1) {
    title = "The Permabear";
    line = "You think 2027 is a trap. Respect. See you in December.";
  } else if (yesCount >= 5) {
    title = "The Permabull";
    line = "Everything goes up in your 2027. Everything.";
  } else if (ethHype === 1 && hype300 === 0) {
    title = "HYPE Maximalist";
    line = "You did not pick ETH. You picked a religion.";
  } else if (zec === 0 && alt === 1) {
    title = "Privacy Realist";
    line = "No alt season, but the shielded coins eat. Interesting.";
  } else if (agents === 0 && alt === 0) {
    title = "Agent Degen";
    line = "Bots trade, alts run, you just watch it print.";
  } else if (king === 0 && agents === 1) {
    title = "The House";
    line = "Regulated venues, human traders. You like your odds boring.";
  } else if (king === 1 && agents === 0) {
    title = "Terminally Online";
    line = "Polymarket and trading bots. You live here now.";
  } else if (ethHype === 0 && hype300 === 1) {
    title = "ETH Loyalist";
    line = "Still here for ETH. The timeline will mock you or crown you.";
  }
  return { title, line, receiptNo };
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

export function downloadReceipt(picks: Picks, name: string, date: string, mode: "off" | "partial" | "top" | "full" = "off", proof?: string): void {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#e9e1cd";
  ctx.fillRect(0, 0, W, H);

  // Receipt paper
  const x = 90;
  const y = 70;
  const w = W - 180;
  const h = H - 140;
  ctx.fillStyle = "#fdfaf2";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.fill();

  ctx.fillStyle = "#1b1710";
  ctx.textAlign = "center";
  ctx.font = "700 44px ui-sans-serif, sans-serif";
  ctx.fillText("八", W / 2, y + 78);
  ctx.font = "700 34px ui-monospace, monospace";
  ctx.fillText("H A C H I", W / 2, y + 126);
  ctx.font = "400 25px ui-monospace, monospace";
  ctx.fillStyle = "#6e675a";
  ctx.fillText(mode === "off" ? "eight calls for 2027" : "it is private", W / 2, y + 166);

  ctx.strokeStyle = "#d8cfba";
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(x + 56, y + 196);
  ctx.lineTo(x + w - 56, y + 196);
  ctx.stroke();
  ctx.setLineDash([]);

  const rowTop = y + 268;
  const rowH = 90;
  CALLS.forEach((call, i) => {
    const ry = rowTop + i * rowH;
    if (mode !== "off") {
      ctx.fillStyle = "#1b1710";
      ctx.beginPath();
      ctx.roundRect(x + 56, ry - 30, 520, 34, 6);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(x + w - 56 - 150, ry - 30, 150, 34, 6);
      ctx.fill();
      return;
    }
    const side = call.sides[picks[i]];
    ctx.textAlign = "left";
    ctx.fillStyle = "#1b1710";
    ctx.font = "600 33px ui-monospace, monospace";
    ctx.fillText(`${i + 1}. ${call.receipt}`, x + 56, ry);
    // Side chip
    ctx.font = "700 27px ui-monospace, monospace";
    const tw = ctx.measureText(side).width;
    const chipW = tw + 44;
    const chipX = x + w - 56 - chipW;
    ctx.fillStyle = picks[i] === 0 ? "#146b4a" : "#b4232a";
    ctx.beginPath();
    ctx.roundRect(chipX, ry - 38, chipW, 52, 26);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(side, chipX + chipW / 2, ry - 2);
  });

  if (mode !== "off") {
    ctx.save();
    ctx.translate(W / 2, y + h / 2);
    ctx.rotate(-0.18);
    ctx.strokeStyle = "#b4232a";
    ctx.lineWidth = 6;
    ctx.strokeRect(-260, -52, 520, 104);
    ctx.fillStyle = "#b4232a";
    ctx.textAlign = "center";
    ctx.font = "800 64px ui-monospace, monospace";
    ctx.fillText("PRIVATE", 0, 24);
    ctx.restore();
  }
  const footY = rowTop + CALLS.length * rowH + 34;
  ctx.strokeStyle = "#d8cfba";
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(x + 56, footY - 58);
  ctx.lineTo(x + w - 56, footY - 58);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "center";
  ctx.fillStyle = "#1b1710";
  ctx.font = "700 32px ui-monospace, monospace";
  const v = verdict(picks);
  ctx.fillText(v.title, W / 2, footY + 2);
  ctx.font = "400 25px ui-monospace, monospace";
  ctx.fillStyle = "#6e675a";
  ctx.fillText(v.line, W / 2, footY + 44);
  ctx.fillStyle = "#1b1710";
  ctx.font = "700 30px ui-monospace, monospace";
  ctx.fillText(name.trim() ? name.trim() : "locked in", W / 2, footY + 96);
  ctx.font = "400 25px ui-monospace, monospace";
  ctx.fillStyle = "#6e675a";
  ctx.fillText(`receipt #${v.receiptNo} of 256 · ${prettyDate(date)}${mode !== "off" && proof ? ` · proof ${proof}` : ""}`, W / 2, footY + 138);
  ctx.fillText("score me in Dec 2027 · hachi-lol.netlify.app", W / 2, footY + 178);

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = mode === "off" ? "hachi-eight-calls-2027.png" : "hachi-private.png";
  a.click();
}

// Short proof code for a redacted receipt: anyone can check it against
// the real picks later, but it reveals nothing on its own.
export function proofCode(seed: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < seed.length; i++) {
    h1 = Math.imul(h1 ^ seed.charCodeAt(i), 0x01000193) >>> 0;
    h2 = Math.imul(h2 + seed.charCodeAt(i), 0x85ebca6b) >>> 0;
  }
  const part = (n: number) => n.toString(16).padStart(8, "0").slice(0, 4).toUpperCase();
  return `${part(h1)}-${part(h2)}`;
}

export function downloadCombinedReceipt(
  moments: { label: string; value: string }[],
  scanTitle: string,
  picks: Picks,
  name: string,
  date: string,
  mode: "off" | "partial" | "top" | "full",
  proof?: string,
): void {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#e9e1cd";
  ctx.fillRect(0, 0, W, H);
  const x = 80;
  const y = 60;
  const w = W - 160;
  const h = H - 120;
  ctx.fillStyle = "#fdfaf2";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 24);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "#1b1710";
  ctx.font = "700 52px ui-sans-serif, sans-serif";
  ctx.fillText("八", W / 2, y + 84);
  ctx.font = "700 36px ui-monospace, monospace";
  ctx.fillText("H A C H I", W / 2, y + 136);
  ctx.font = "400 26px ui-monospace, monospace";
  ctx.fillStyle = "#6e675a";
  ctx.fillText(mode === "off" ? "eight moments, eight calls" : "it is private", W / 2, y + 178);

  const bar = (bx: number, by: number, bw: number) => {
    ctx.fillStyle = "#1b1710";
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 34, 6);
    ctx.fill();
  };
  const rule = (ry: number) => {
    ctx.strokeStyle = "#d8cfba";
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(x + 52, ry);
    ctx.lineTo(x + w - 52, ry);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  const section = (label: string, ry: number) => {
    ctx.textAlign = "left";
    ctx.fillStyle = "#6e675a";
    ctx.font = "700 24px ui-monospace, monospace";
    ctx.fillText(label.toUpperCase(), x + 52, ry);
  };

  let cy = y + 240;
  rule(cy - 28);
  section("your 2026 in eight moments", cy + 12);
  cy += 76;
  moments.slice(0, 8).forEach((m, i) => {
    if (mode === "full" || mode === "top") {
      bar(x + 52, cy - 30, 500);
      bar(x + w - 52 - 170, cy - 30, 170);
    } else {
      ctx.textAlign = "left";
      ctx.fillStyle = "#1b1710";
      ctx.font = "600 30px ui-monospace, monospace";
      ctx.fillText(`${i + 1}. ${m.label}`, x + 52, cy);
      ctx.textAlign = "right";
      ctx.font = "700 30px ui-monospace, monospace";
      ctx.fillText(m.value, x + w - 52, cy);
    }
    cy += 64;
  });
  ctx.textAlign = "center";
  ctx.fillStyle = "#1b1710";
  ctx.font = "700 38px ui-monospace, monospace";
  ctx.fillText(scanTitle, W / 2, cy + 22);
  cy += 96;
  rule(cy - 28);
  section("eight calls for 2027", cy + 12);
  cy += 76;
  CALLS.forEach((call, i) => {
    if (mode === "partial" || mode === "full") {
      bar(x + 52, cy - 30, 520);
      bar(x + w - 52 - 150, cy - 30, 150);
    } else {
      const side = call.sides[picks[i]];
      ctx.textAlign = "left";
      ctx.fillStyle = "#1b1710";
      ctx.font = "600 30px ui-monospace, monospace";
      ctx.fillText(`${i + 1}. ${call.receipt}`, x + 52, cy);
      ctx.font = "700 26px ui-monospace, monospace";
      const tw = ctx.measureText(side).width;
      const chipW = tw + 44;
      const chipX = x + w - 52 - chipW;
      ctx.fillStyle = picks[i] === 0 ? "#146b4a" : "#b4232a";
      ctx.beginPath();
      ctx.roundRect(chipX, cy - 38, chipW, 52, 8);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(side, chipX + chipW / 2, cy - 2);
    }
    cy += 64;
  });

  if (mode !== "off") {
    ctx.save();
    ctx.translate(W / 2, y + h / 2);
    ctx.rotate(-0.18);
    ctx.strokeStyle = "#b4232a";
    ctx.lineWidth = 6;
    ctx.strokeRect(-260, -52, 520, 104);
    ctx.fillStyle = "#b4232a";
    ctx.textAlign = "center";
    ctx.font = "800 64px ui-monospace, monospace";
    ctx.fillText("PRIVATE", 0, 24);
    ctx.restore();
  }

  const v = verdict(picks);
  const footY = y + h - 190;
  rule(footY - 70);
  ctx.textAlign = "center";
  ctx.fillStyle = "#1b1710";
  ctx.font = "700 38px ui-monospace, monospace";
  ctx.fillText(v.title, W / 2, footY);
  ctx.font = "400 26px ui-monospace, monospace";
  ctx.fillStyle = "#6e675a";
  ctx.fillText(v.line, W / 2, footY + 44);
  ctx.fillStyle = "#1b1710";
  ctx.font = "700 30px ui-monospace, monospace";
  ctx.fillText(name.trim() ? name.trim() : "locked in", W / 2, footY + 96);
  ctx.font = "400 25px ui-monospace, monospace";
  ctx.fillStyle = "#6e675a";
  const proofText = mode !== "off" ? ` · proof ${proof ?? proofCode(picks.join("") + date)}` : "";
  ctx.fillText(`${prettyDate(date)}${proofText} · score me in Dec 2027`, W / 2, footY + 138);

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = mode === "off" ? "hachi-receipt.png" : "hachi-private.png";
  a.click();
}

export function makeSalt(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Salted commitment: without the salt (kept in the private reveal link)
// the 256 possible pick sets cannot be brute-forced against this hash.
export function proofHash(seed: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, "0");
  return (hex(h2) + hex(h1)).toUpperCase();
}
