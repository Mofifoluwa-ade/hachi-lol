export interface Moment {
  label: string;
  value: string;
  sub: string;
}

export interface ScanResult {
  kind: "evm" | "solana";
  address: string;
  short: string;
  moments: Moment[];
  title: string;
  line: string;
  note: string;
}

const EVM_RE = /^0x[0-9a-fA-F]{40}$/;
const SOL_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function detectAddress(input: string): "evm" | "solana" | null {
  const a = input.trim();
  if (EVM_RE.test(a)) return "evm";
  if (SOL_RE.test(a)) return "solana";
  return null;
}

function short(addr: string): string {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

function usd(n: number): string {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return `${sign}$${(abs / 1_000).toFixed(1)}k`;
  if (abs >= 100) return `${sign}$${Math.round(abs).toLocaleString("en-US")}`;
  if (abs >= 1) return `${sign}$${abs.toFixed(2)}`;
  return `${sign}$${abs.toFixed(3)}`;
}

function coinName(coin: string): string {
  const c = coin.replace("xyz:", "");
  return /^@\d+$/.test(c) ? "a HIP-3 market" : c;
}

function signedUsd(n: number): string {
  return n >= 0 ? `+${usd(n)}` : usd(n);
}

function ago(tsMs: number): string {
  const diff = Date.now() - tsMs;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

function degenHour(timesMs: number[]): { hour: number; share: number } | null {
  if (!timesMs.length) return null;
  const counts = new Array(24).fill(0);
  for (const t of timesMs) counts[new Date(t).getUTCHours()]++;
  const hour = counts.indexOf(Math.max(...counts));
  return { hour, share: counts[hour] / timesMs.length };
}

async function fetchJson(url: string, init?: RequestInit, timeoutMs = 12000): Promise<any> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { ...init, signal: ctrl.signal });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

interface Fill {
  coin: string;
  px: string;
  sz: string;
  time: number;
  dir: string;
  closedPnl: string;
  fee: string;
}

const CHAINS = [
  { name: "Ethereum", rpc: "https://ethereum-rpc.publicnode.com", symbol: "ETH", priceId: "ethereum" },
  { name: "Base", rpc: "https://mainnet.base.org", symbol: "ETH", priceId: "ethereum" },
  { name: "Arbitrum", rpc: "https://arb1.arbitrum.io/rpc", symbol: "ETH", priceId: "ethereum" },
  { name: "Optimism", rpc: "https://mainnet.optimism.io", symbol: "ETH", priceId: "ethereum" },
  { name: "Polygon", rpc: "https://polygon-rpc.com", symbol: "POL", priceId: "polygon-ecosystem-token" },
  { name: "BNB Chain", rpc: "https://bsc-dataseed.binance.org", symbol: "BNB", priceId: "binancecoin" },
];

async function rpc(url: string, method: string, params: unknown[]): Promise<string> {
  const j = await fetchJson(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return j.result as string;
}

async function prices(): Promise<Record<string, number>> {
  try {
    const j = await fetchJson(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum,solana,binancecoin,polygon-ecosystem-token&vs_currencies=usd",
    );
    return {
      ethereum: j.ethereum?.usd ?? 0,
      solana: j.solana?.usd ?? 0,
      binancecoin: j.binancecoin?.usd ?? 0,
      "polygon-ecosystem-token": j["polygon-ecosystem-token"]?.usd ?? 0,
    };
  } catch {
    return { ethereum: 0, solana: 0, binancecoin: 0, "polygon-ecosystem-token": 0 };
  }
}

async function scanEvm(address: string): Promise<ScanResult> {
  const [fillsRaw, txsRaw, priceMap, chainData] = await Promise.all([
    fetchJson("https://api.hyperliquid.xyz/info", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "userFills", user: address }),
    }).catch(() => []),
    fetchJson(
      `https://api.routescan.io/v2/network/mainnet/evm/1/etherscan/api?module=account&action=txlist&address=${address}&page=1&offset=1000&sort=desc`,
    ).catch(() => null),
    prices(),
    Promise.all(
      CHAINS.map(async (c) => {
        try {
          const [balHex, nonceHex] = await Promise.all([
            rpc(c.rpc, "eth_getBalance", [address, "latest"]),
            rpc(c.rpc, "eth_getTransactionCount", [address, "latest"]),
          ]);
          return {
            ...c,
            balance: Number(BigInt(balHex)) / 1e18,
            nonce: Number(BigInt(nonceHex)),
          };
        } catch {
          return { ...c, balance: 0, nonce: 0 };
        }
      }),
    ),
  ]);

  const fills: Fill[] = Array.isArray(fillsRaw) ? fillsRaw : [];
  const txs: any[] = Array.isArray(txsRaw?.result) ? txsRaw.result : [];
  const ethPrice = priceMap.ethereum;

  const moments: Moment[] = [];
  const closes = fills.filter((f) => Number(f.closedPnl) !== 0);
  const hlVolume = fills.reduce((s, f) => s + Number(f.px) * Number(f.sz), 0);
  const hlFees = fills.reduce((s, f) => s + Number(f.fee), 0);
  const wins = closes.filter((f) => Number(f.closedPnl) > 0).length;

  if (closes.length) {
    const best = closes.reduce((a, b) => (Number(b.closedPnl) > Number(a.closedPnl) ? b : a));
    const worst = closes.reduce((a, b) => (Number(b.closedPnl) < Number(a.closedPnl) ? b : a));
    moments.push({
      label: closes.length === 1 ? "Only closed trade" : "Best trade",
      value: signedUsd(Number(best.closedPnl)),
      sub: `${coinName(best.coin)} on Hyperliquid, ${ago(best.time)}`,
    });
    if (Number(worst.closedPnl) < 0 && worst !== best) {
      moments.push({
        label: "Worst trade",
        value: signedUsd(Number(worst.closedPnl)),
        sub: `${coinName(worst.coin)} on Hyperliquid, ${ago(worst.time)}`,
      });
    }
  }
  if (fills.length) {
    const byCoin = new Map<string, number>();
    for (const f of fills) byCoin.set(f.coin, (byCoin.get(f.coin) ?? 0) + 1);
    const topCoin = [...byCoin.entries()].sort((a, b) => b[1] - a[1])[0];
    moments.push({
      label: "Most traded",
      value: coinName(topCoin[0]),
      sub: `${topCoin[1]} fills on Hyperliquid`,
    });
    moments.push({
      label: "Perps volume",
      value: usd(hlVolume),
      sub: `across your last ${fills.length.toLocaleString()} fills`,
    });
    if (closes.length >= 5) {
      moments.push({
        label: "Win rate",
        value: `${Math.round((wins / closes.length) * 100)}%`,
        sub: `${wins} green closes out of ${closes.length}`,
      });
    }
    moments.push({
      label: "Fees paid to perps",
      value: usd(hlFees),
      sub: "the house thanks you",
    });
  }

  const totalNativeUsd = chainData.reduce(
    (s, c) => s + c.balance * (priceMap[c.priceId] ?? 0),
    0,
  );
  const activeChains = chainData.filter((c) => c.nonce > 0 || c.balance > 0.0001);
  const richest = [...chainData].sort(
    (a, b) => b.balance * (priceMap[b.priceId] ?? 0) - a.balance * (priceMap[a.priceId] ?? 0),
  )[0];
  const totalTxs = chainData.reduce((s, c) => s + c.nonce, 0);

  if (txs.length) {
    const biggest = txs.reduce((a, b) => (BigInt(b.value) > BigInt(a.value) ? b : a));
    const biggestEth = Number(BigInt(biggest.value)) / 1e18;
    if (biggestEth > 0) {
      moments.push({
        label: "Biggest ETH move",
        value: `${biggestEth.toFixed(biggestEth < 1 ? 3 : 2)} ETH`,
        sub: ethPrice
          ? `about ${usd(biggestEth * ethPrice)} at today's price, ${ago(Number(biggest.timeStamp) * 1000)}`
          : ago(Number(biggest.timeStamp) * 1000),
      });
    }
    const feesEth = txs
      .filter((t) => t.from?.toLowerCase() === address.toLowerCase())
      .reduce((s, t) => s + (Number(t.gasUsed) * Number(t.gasPrice)) / 1e18, 0);
    if (feesEth > 0) {
      moments.push({
        label: "Gas burned",
        value: `${feesEth.toFixed(3)} ETH`,
        sub: ethPrice
          ? `about ${usd(feesEth * ethPrice)} across your last ${txs.length.toLocaleString()} Ethereum txs`
          : `across your last ${txs.length.toLocaleString()} Ethereum txs`,
      });
    }
  }

  moments.push({
    label: "Chains touched",
    value: `${activeChains.length} of 6`,
    sub: activeChains.length
      ? activeChains.map((c) => c.name).join(", ")
      : "no activity found on the majors",
  });
  moments.push({
    label: "Transactions sent",
    value: totalTxs.toLocaleString(),
    sub: "across Ethereum, Base, Arbitrum, Optimism, Polygon, BNB",
  });
  if (richest && richest.balance > 0) {
    moments.push({
      label: "Richest chain",
      value: richest.name,
      sub: `${richest.balance.toFixed(4)} ${richest.symbol} sitting there now`,
    });
  }
  moments.push({
    label: "Native balance now",
    value: usd(totalNativeUsd),
    sub: "just the gas tokens, not your bags",
  });

  const times = [
    ...fills.map((f) => f.time),
    ...txs.map((t) => Number(t.timeStamp) * 1000),
  ].filter((t) => t > 0);
  const dh = degenHour(times);
  if (dh) {
    moments.push({
      label: "Degen hour",
      value: `${String(dh.hour).padStart(2, "0")}:00 UTC`,
      sub: `${Math.round(dh.share * 100)}% of your activity lands in this hour`,
    });
  }
  if (times.length) {
    moments.push({
      label: "Last active",
      value: ago(Math.max(...times)),
      sub: fills.length ? "on Hyperliquid or Ethereum" : "on Ethereum",
    });
  }

  let title = "The Quiet Wallet";
  let line = "Not much noise. Either early, or very disciplined.";
  const winRate = closes.length ? wins / closes.length : 0;
  if (fills.length >= 100 && winRate >= 0.55) {
    title = "Perps Native";
    line = "You live on Hyperliquid and the house is not winning.";
  } else if (fills.length >= 100 && winRate < 0.45) {
    title = "Liquidity Donor";
    line = "The market thanks you for your service.";
  } else if (fills.length >= 20) {
    title = "Part-Time Perp";
    line = "You trade perps like a hobby. An expensive one.";
  } else if (activeChains.length >= 5) {
    title = "Chain Hopper";
    line = "Six chains deep and still looking for home.";
  } else if (totalTxs >= 500) {
    title = "Onchain Regular";
    line = "Hundreds of transactions. You actually use this stuff.";
  } else if (dh && dh.hour >= 0 && dh.hour <= 4 && times.length >= 20) {
    title = "Night Shift";
    line = "Your best decisions happen after midnight UTC.";
  }

  return {
    kind: "evm",
    address,
    short: short(address),
    moments: moments.slice(0, 8),
    title,
    line,
    note: fills.length
      ? "From your recent Hyperliquid fills and onchain activity."
      : "No Hyperliquid trades found, so this is your onchain story.",
  };
}

async function scanSolana(address: string): Promise<ScanResult> {
  const [sigsRaw, balRaw, priceMap] = await Promise.all([
    fetchJson("https://api.mainnet-beta.solana.com", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getSignaturesForAddress",
        params: [address, { limit: 1000 }],
      }),
    }).catch(() => null),
    fetchJson("https://api.mainnet-beta.solana.com", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getBalance", params: [address] }),
    }).catch(() => null),
    prices(),
  ]);

  const sigs: any[] = Array.isArray(sigsRaw?.result) ? sigsRaw.result : [];
  const sol = (balRaw?.result?.value ?? 0) / 1e9;
  const solPrice = priceMap.solana;
  const times = sigs.map((s) => (s.blockTime ?? 0) * 1000).filter((t) => t > 0);
  const failed = sigs.filter((s) => s.err).length;
  const dh = degenHour(times);

  const moments: Moment[] = [
    {
      label: "SOL balance now",
      value: `${sol.toFixed(sol < 1 ? 3 : 2)} SOL`,
      sub: solPrice ? `about ${usd(sol * solPrice)}` : "at today's price",
    },
    {
      label: "Transactions",
      value: sigs.length >= 1000 ? "1,000+" : sigs.length.toLocaleString(),
      sub: sigs.length >= 1000 ? "and that is just the recent window" : "in the recent window",
    },
  ];
  if (times.length) {
    moments.push({
      label: "Last active",
      value: ago(Math.max(...times)),
      sub: "on Solana",
    });
    const spanDays = Math.max((Math.max(...times) - Math.min(...times)) / 86400000, 1);
    moments.push({
      label: "Pace",
      value: `${(sigs.length / spanDays).toFixed(1)} txs a day`,
      sub: `across the last ${Math.round(spanDays)} days of activity`,
    });
    moments.push({
      label: "Failed txs",
      value: failed.toLocaleString(),
      sub: failed ? "the chain said no. You kept going." : "clean record. Rare.",
    });
  }
  if (dh) {
    moments.push({
      label: "Degen hour",
      value: `${String(dh.hour).padStart(2, "0")}:00 UTC`,
      sub: `${Math.round(dh.share * 100)}% of your activity lands in this hour`,
    });
  }

  let title = "Solana Regular";
  let line = "Fast chain, fast hands.";
  if (sigs.length >= 1000) {
    title = "Trench Native";
    line = "A thousand recent transactions. You live in the trenches.";
  } else if (failed > sigs.length * 0.2 && sigs.length >= 20) {
    title = "Slippage Survivor";
    line = "A fifth of your txs failed and you are still here.";
  } else if (dh && dh.hour <= 4 && sigs.length >= 20) {
    title = "Night Shift";
    line = "Your best decisions happen after midnight UTC.";
  }

  return {
    kind: "solana",
    address,
    short: short(address),
    moments: moments.slice(0, 8),
    title,
    line,
    note: "From your recent Solana activity.",
  };
}

export async function scanWallet(address: string): Promise<ScanResult> {
  const kind = detectAddress(address);
  if (!kind) throw new Error("That does not look like an EVM or Solana address.");
  return kind === "evm" ? scanEvm(address.trim()) : scanSolana(address.trim());
}
