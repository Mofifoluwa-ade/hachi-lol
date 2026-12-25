import type { Call, Picks } from "./eight";
import { prettyDate } from "./eight";

export type Role = "building" | "trading" | "believing";
export const ROLES: { id: Role; label: string }[] = [
  { id: "building", label: "Building" },
  { id: "trading", label: "Trading" },
  { id: "believing", label: "Believing" },
];

export interface Topic {
  id: string;
  label: string;
  blurb: string;
  // One question per role: the angle changes with the person.
  roleCalls: Record<Role, Call>;
  // Two shared questions for everyone big on this topic.
  shared: [Call, Call];
}

function yn(id: string, question: string, context: string, receipt: string): Call {
  return { id, question, context, sides: ["YES", "NO"], receipt };
}

// Topics from the X timeline check on 25 Dec 2026. No ancient chains.
// Every question is scoreable by a public number or event in Dec 2027.
export const TOPICS: Topic[] = [
  {
    id: "privacy",
    label: "Privacy",
    blurb: "Shielded everything. ZEC is eating.",
    roleCalls: {
      building: yn("priv-build", "A shielded pool passes $1B TVL in 2027?", "Privacy builders are shipping. Does the money follow?", "Shielded pool passes $1B"),
      trading: yn("priv-trade", "ZEC ends 2027 higher than it starts?", "ZEC is around $815 this Christmas. Privacy is the live narrative.", "ZEC ends 2027 higher"),
      believing: yn("priv-believe", "A major wallet ships private sends by default in 2027?", "Not a toggle buried in settings. Default.", "Private sends by default"),
    },
    shared: [
      yn("priv-top10", "A privacy coin enters the top 10 by market cap in 2027?", "The shielded coins are climbing. Top 10 is the real test.", "Privacy coin in top 10"),
      yn("priv-1m", "Shielded transactions pass 1M in a month on any chain in 2027?", "Usage, not vibes. One million shielded sends in a month.", "1M shielded txs in a month"),
    ],
  },
  {
    id: "perps",
    label: "Perps",
    blurb: "Hyperliquid everywhere. Leverage is the product.",
    roleCalls: {
      building: yn("perp-build", "A new perps venue takes #1 volume for a week in 2027?", "Lighter, Robinhood Chain and friends are coming for the crown.", "New venue takes #1 perps week"),
      trading: yn("perp-trade", "HYPE hits $300 in 2027?", "HYPE is around $70. $300 is the number all over the timeline.", "HYPE hits $300"),
      believing: yn("perp-believe", "Perps volume passes spot volume for a full month in 2027?", "Crypto becomes a derivatives market with a spot side hustle.", "Perps pass spot for a month"),
    },
    shared: [
      yn("perp-hl", "Hyperliquid stays the #1 perps venue through 2027?", "The house to beat. Does anyone actually beat it?", "Hyperliquid stays #1"),
      yn("perp-stock", "A stock perp out-trades the BTC perp on any day in 2027?", "Nvidia perps versus Bitcoin perps. One day is all it takes.", "Stock perp beats BTC perp"),
    ],
  },
  {
    id: "prediction",
    label: "Prediction markets",
    blurb: "Kalshi vs Polymarket. Odds on everything.",
    roleCalls: {
      building: yn("pred-build", "A prediction market ships inside a major social app in 2027?", "Odds in the feed, next to the posts arguing about them.", "Prediction markets in a social app"),
      trading: {
        id: "pred-trade",
        question: "Who runs prediction markets in 2027?",
        context: "Kalshi took about 70% of volume last week. Polymarket is chasing.",
        sides: ["KALSHI", "POLYMARKET"],
        receipt: "Prediction market king",
      },
      believing: yn("pred-believe", "Prediction markets call a major election better than the polls in 2027?", "The market as truth machine. One big election decides it.", "Markets beat the polls"),
    },
    shared: [
      yn("pred-10b", "Prediction markets pass $10B volume in a week in 2027?", "Last week was $5.55B. Double it and this lands.", "$10B prediction week"),
      yn("pred-sports", "Sports betting volume beats politics on prediction markets in 2027?", "The casino or the ballot box. Pick what people really bet on.", "Sports beats politics volume"),
    ],
  },
  {
    id: "agents",
    label: "AI agents",
    blurb: "Claude quant bots. Agents with wallets.",
    roleCalls: {
      building: yn("agent-build", "Agents pay each other $1M+ a day onchain in 2027?", "Agent to agent, no human in the loop, real money.", "Agents pay agents $1M a day"),
      trading: yn("agent-trade", "AI agents out-trade humans on perps in 2027?", "Claude quant bots are the most bookmarked thing on the timeline.", "Agents out-trade humans"),
      believing: yn("agent-believe", "An AI agent runs a fund with $100M+ under management in 2027?", "Not a demo. Real capital, agent at the wheel.", "Agent runs a $100M fund"),
    },
    shared: [
      yn("agent-wallets", "Agent wallets pass 1M on any chain in 2027?", "Wallets held by software, not people. One million of them.", "1M agent wallets"),
      yn("agent-token", "An agent launches a token that hits $100M market cap in 2027?", "The bot does the launch, the timeline does the rest.", "Agent token hits $100M"),
    ],
  },
  {
    id: "stocks",
    label: "Tokenized stocks",
    blurb: "Wall Street, but it trades on Sunday.",
    roleCalls: {
      building: yn("stock-build", "A major broker offers tokenized stocks 24/7 in the US in 2027?", "Robinhood Chain is live. The big brokers are watching.", "Broker ships 24/7 tokenized stocks"),
      trading: yn("stock-trade", "Tokenized stock volume passes $1B in a day in 2027?", "Stock perps already print. Spot tokenized is the next leg.", "$1B tokenized stock day"),
      believing: yn("stock-believe", "A public company issues its shares onchain in 2027?", "Not wrapped. Issued. The cap table lives onchain.", "Company issues shares onchain"),
    },
    shared: [
      yn("stock-10b", "Stock perps pass $10B weekly volume in 2027?", "HIP-3 markets are growing fast. Ten billion a week is the bar.", "$10B stock perp week"),
      yn("stock-dividend", "A tokenized stock pays a real dividend onchain in 2027?", "Yield, settled onchain, to token holders.", "Dividend paid onchain"),
    ],
  },
  {
    id: "stablecoins",
    label: "Stablecoins",
    blurb: "Dollars that move at internet speed.",
    roleCalls: {
      building: yn("stable-build", "A major bank launches its own stablecoin in 2027?", "Issuers print fees. Banks want in.", "Bank launches a stablecoin"),
      trading: yn("stable-trade", "Stablecoin supply passes $500B in 2027?", "The most used product in crypto, by far. Half a trillion next.", "Stablecoin supply passes $500B"),
      believing: yn("stable-believe", "A stablecoin becomes legal tender somewhere new in 2027?", "Dollars onchain, accepted by law, in a new country.", "Stablecoin legal tender somewhere new"),
    },
    shared: [
      yn("stable-yield", "Yield-bearing stablecoins pass $50B in 2027?", "Dollars that pay you back. Fifty billion of them.", "Yield stablecoins pass $50B"),
      yn("stable-visa", "Stablecoin payments pass Visa's monthly volume in 2027?", "The flippening nobody posts about. It is getting close.", "Stablecoins pass Visa volume"),
    ],
  },
  {
    id: "memecoins",
    label: "Memecoins",
    blurb: "The trenches. Speed is the strategy.",
    roleCalls: {
      building: yn("meme-build", "A memecoin launchpad launches its own chain in 2027?", "pump.fun prints fees. A chain is the obvious next move.", "Launchpad launches a chain"),
      trading: yn("meme-trade", "A memecoin reaches $10B market cap in 2027?", "One runner to rule the trenches.", "Memecoin hits $10B"),
      believing: yn("meme-believe", "A memecoin gets an ETF filing in 2027?", "Wall Street files paperwork for a joke coin. It could happen.", "Memecoin ETF filing"),
    },
    shared: [
      yn("meme-coinbase", "pump.fun daily volume beats Coinbase spot on any day in 2027?", "The trenches versus the biggest US exchange. One day.", "pump.fun beats Coinbase spot"),
      yn("meme-revenue", "Memecoin launchpads make $1B revenue in 2027?", "Fees from the trenches, counted honestly.", "Launchpads make $1B"),
    ],
  },
  {
    id: "btc",
    label: "BTC",
    blurb: "The original. Bottom calls and treasuries.",
    roleCalls: {
      building: yn("btc-build", "A nation adds BTC to its reserves in 2027?", "Sovereign FOMO, one treasury at a time.", "Nation adds BTC to reserves"),
      trading: yn("btc-trade", "BTC bottoms in Q1 2027?", "BTC is around $50k this Christmas. Bottom in Q1 is the timeline call.", "BTC bottom in Q1"),
      believing: yn("btc-believe", "BTC dominance ends 2027 above 60%?", "Majors only, alts bleed. Or the rotation finally comes.", "BTC dominance above 60%"),
    },
    shared: [
      yn("btc-etf", "BTC ETF inflows pass $50B in 2027?", "The bid that never sleeps.", "$50B BTC ETF inflows"),
      yn("btc-100k", "BTC ends 2027 above $100k?", "From $50k at Christmas. Double it and hold.", "BTC ends 2027 above $100k"),
    ],
  },
];

export interface TopicPick {
  topic: Topic;
  role: Role;
}

export interface TaggedCall extends Call {
  tag: string;
}

const UNIVERSAL_BTC: TaggedCall = {
  ...yn("universal-ath", "BTC makes a new all-time high in 2027?", "The closer everyone gets. From $50k, that is a long way back up.", "BTC new all-time high"),
  tag: "Everyone",
};
const UNIVERSAL_ALT: TaggedCall = {
  ...yn("universal-alt", "Alt season in 2027?", "The closer everyone gets. Half the timeline says never again.", "Alt season"),
  tag: "Everyone",
};

// 3-2-2-1: main topic 3 calls, second 2, third 2, one universal closer.
export function callsForTopics(picks: TopicPick[]): TaggedCall[] {
  if (picks.length !== 3) return [];
  const take = (p: TopicPick, n: number): TaggedCall[] =>
    [p.topic.roleCalls[p.role], ...p.topic.shared]
      .slice(0, n)
      .map((c) => ({ ...c, tag: p.topic.label }));
  const universal = picks.some((p) => p.topic.id === "btc")
    ? UNIVERSAL_ALT
    : UNIVERSAL_BTC;
  return [...take(picks[0], 3), ...take(picks[1], 2), ...take(picks[2], 2), universal];
}

const TRIBE: Record<string, Record<Role, [string, string]>> = {
  privacy: {
    building: ["Shield Builder", "Ships shielded. Posts nothing about it."],
    trading: ["Privacy Realist", "No alt season, but the shielded coins eat."],
    believing: ["Privacy Realist", "Believes the default should be private."],
  },
  perps: {
    building: ["Venue Builder", "Building the casino. Respect the house."],
    trading: ["Perps Native", "Leverage is a personality trait now."],
    believing: ["Perps Native", "Thinks everything becomes a perp. Probably right."],
  },
  prediction: {
    building: ["Odds Builder", "Building the truth machine."],
    trading: ["The House", "You do not gamble. You price probability."],
    believing: ["Odds Believer", "Trusts markets over pundits."],
  },
  agents: {
    building: ["Agent Builder", "Lets software spend. Sleeps fine."],
    trading: ["Agent Degen", "Bots trade, you watch it print."],
    believing: ["Agent Believer", "The agents are coming and you are early."],
  },
  stocks: {
    building: ["Wall Street Onchain", "Rebuilding the exchange, onchain."],
    trading: ["Wall Street Onchain", "Trades Nvidia on Sunday."],
    believing: ["Wall Street Onchain", "Boring on purpose. Probably right."],
  },
  stablecoins: {
    building: ["Dollar Builder", "Building dollars that move."],
    trading: ["Dollar Maximalist", "The best trade was the dollar all along."],
    believing: ["Dollar Maximalist", "Trusts dollars, distrusts banks."],
  },
  memecoins: {
    building: ["Trench Builder", "Builds the launchpad. Farms the trenches."],
    trading: ["Full Degen", "If it moves, you have a position on it."],
    believing: ["Trench Native", "Culture is the asset. You said it first."],
  },
  btc: {
    building: ["Bitcoin Builder", "Still building on the original."],
    trading: ["BTC Maximalist", "Everything else is a distraction."],
    believing: ["BTC Maximalist", "Number go up, eventually, forever."],
  },
};

export function tribe(picks: TopicPick[]): { title: string; line: string } {
  const ids = picks.map((p) => p.topic.id);
  const roles = picks.map((p) => p.role);
  if (ids.includes("privacy") && ids.includes("agents"))
    return { title: "Privacy Realist", line: "Ships shielded, lets agents spend." };
  if (roles.every((r) => r === "trading") && ids.includes("memecoins"))
    return { title: "Full Degen", line: "If it moves, you have a position on it." };
  if (roles.every((r) => r === "building"))
    return { title: "The Builder", line: "Three topics, all building. Ship it." };
  const [title, line] = TRIBE[picks[0].topic.id][picks[0].role];
  return { title, line };
}

export type PrivacyMode = "off" | "partial" | "top" | "full";

export function encodeTopicPicks(
  picks: TopicPick[],
  answers: Picks,
  name: string,
  date: string,
): string {
  const params = new URLSearchParams({
    t: picks.map((p) => TOPICS.indexOf(p.topic)).join(""),
    r: picks.map((p) => p.role[0]).join(""),
    c: answers.join(""),
    d: date,
  });
  if (name.trim()) params.set("n", name.trim().slice(0, 32));
  return params.toString();
}

export function decodeTopicPicks(
  search: string,
): { picks: TopicPick[]; answers: Picks; name: string; date: string } | null {
  const params = new URLSearchParams(search);
  const t = params.get("t");
  const r = params.get("r");
  const c = params.get("c");
  if (!t || !r || !c || t.length !== 3 || r.length !== 3 || c.length !== 8)
    return null;
  if (/[^0-7]/.test(t) || /[^btv]/.test(r) || /[^01]/.test(c)) return null;
  const roleOf = (ch: string): Role =>
    ch === "b" ? "building" : ch === "t" ? "trading" : "believing";
  const picks = t.split("").map((ch, i) => ({
    topic: TOPICS[Number(ch)],
    role: roleOf(r[i]),
  }));
  if (new Set(picks.map((p) => p.topic.id)).size !== 3) return null;
  return {
    picks,
    answers: c.split("").map((b) => (b === "1" ? 1 : 0)) as Picks,
    name: (params.get("n") ?? "").slice(0, 32),
    date: params.get("d") ?? "",
  };
}

export function downloadTopicReceipt(
  picks: TopicPick[],
  answers: Picks,
  name: string,
  date: string,
  mode: PrivacyMode,
  proof?: string,
): void {
  const calls = callsForTopics(picks);
  const t = tribe(picks);
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#e9e1cd";
  ctx.fillRect(0, 0, W, H);
  const x = 90;
  const y = 70;
  const w = W - 180;
  const h = H - 140;
  ctx.fillStyle = "#fdfaf2";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.fill();

  ctx.textAlign = "center";
  ctx.fillStyle = "#1b1710";
  ctx.font = "700 44px ui-sans-serif, sans-serif";
  ctx.fillText("八", W / 2, y + 78);
  ctx.font = "700 34px ui-monospace, monospace";
  ctx.fillText("H A C H I", W / 2, y + 126);
  ctx.font = "400 25px ui-monospace, monospace";
  ctx.fillStyle = "#6e675a";
  ctx.fillText(mode === "off" ? "what I am big on" : "it is private", W / 2, y + 166);

  const bar = (bx: number, by: number, bw: number) => {
    ctx.fillStyle = "#1b1710";
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 34, 6);
    ctx.fill();
  };

  let cy = y + 226;
  ctx.textAlign = "left";
  picks.forEach((p) => {
    if (mode === "full" || mode === "top") {
      bar(x + 56, cy - 30, 420);
      bar(x + w - 56 - 180, cy - 30, 180);
    } else {
      ctx.fillStyle = "#1b1710";
      ctx.font = "600 32px ui-monospace, monospace";
      ctx.fillText(p.topic.label, x + 56, cy);
      ctx.textAlign = "right";
      ctx.fillStyle = "#6e675a";
      ctx.font = "400 28px ui-monospace, monospace";
      ctx.fillText(p.role, x + w - 56, cy);
      ctx.textAlign = "left";
    }
    cy += 58;
  });

  cy += 16;
  ctx.strokeStyle = "#d8cfba";
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(x + 56, cy);
  ctx.lineTo(x + w - 56, cy);
  ctx.stroke();
  ctx.setLineDash([]);
  cy += 62;

  calls.forEach((call, i) => {
    if (mode === "partial" || mode === "full") {
      bar(x + 56, cy - 30, 520);
      bar(x + w - 56 - 150, cy - 30, 150);
    } else {
      const side = call.sides[answers[i]];
      ctx.fillStyle = "#1b1710";
      ctx.font = "600 30px ui-monospace, monospace";
      ctx.fillText(`${i + 1}. ${call.receipt}`, x + 56, cy);
      ctx.font = "700 26px ui-monospace, monospace";
      const tw = ctx.measureText(side).width;
      const chipW = tw + 44;
      const chipX = x + w - 56 - chipW;
      ctx.fillStyle = answers[i] === 0 ? "#146b4a" : "#b4232a";
      ctx.beginPath();
      ctx.roundRect(chipX, cy - 38, chipW, 52, 26);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(side, chipX + chipW / 2, cy - 2);
      ctx.textAlign = "left";
    }
    cy += 72;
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

  const footY = y + h - 150;
  ctx.textAlign = "center";
  ctx.fillStyle = "#1b1710";
  ctx.font = "700 36px ui-monospace, monospace";
  ctx.fillText(t.title, W / 2, footY);
  ctx.font = "400 25px ui-monospace, monospace";
  ctx.fillStyle = "#6e675a";
  ctx.fillText(t.line, W / 2, footY + 42);
  ctx.fillStyle = "#1b1710";
  ctx.font = "700 30px ui-monospace, monospace";
  ctx.fillText(name.trim() ? name.trim() : "locked in", W / 2, footY + 92);
  ctx.font = "400 25px ui-monospace, monospace";
  ctx.fillStyle = "#6e675a";
  ctx.fillText(
    `${prettyDate(date)}${mode !== "off" && proof ? ` · proof ${proof}` : ""} · score me in Dec 2027`,
    W / 2,
    footY + 132,
  );

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = mode === "off" ? "hachi-big-on-2027.png" : "hachi-private.png";
  a.click();
}
