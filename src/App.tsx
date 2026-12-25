import { useMemo, useState } from "react";
import Card, { MomentsCard } from "./components/Card";
import {
  CALLS,
  decodePicks,
  downloadReceipt,
  encodePicks,
  today,
  verdict,
  type Picks,
} from "./lib/eight";
import { detectAddress, scanWallet, type ScanResult } from "./lib/wallet";

type Stage = "intro" | "scanning" | "moments" | "calls" | "receipt";

export default function App() {
  const shared = useMemo(() => decodePicks(window.location.search), []);
  const [stage, setStage] = useState<Stage>(shared ? "receipt" : "intro");
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Picks>(shared?.picks ?? []);
  const [name, setName] = useState(shared?.name ?? "");
  const [date, setDate] = useState(shared?.date || today());
  const [copied, setCopied] = useState(false);
  const [fromShared, setFromShared] = useState(Boolean(shared));
  const [address, setAddress] = useState("");
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [scanError, setScanError] = useState("");

  const done = picks.length === CALLS.length;
  const link = done
    ? `${window.location.origin}${window.location.pathname}?${encodePicks(picks, name, date)}`
    : window.location.href;

  async function runScan() {
    if (!detectAddress(address)) {
      setScanError("That does not look like an EVM (0x…) or Solana address.");
      return;
    }
    setScanError("");
    setStage("scanning");
    try {
      const result = await scanWallet(address);
      setScan(result);
      setStage("moments");
    } catch {
      setScanError("The scan hit a wall. Check the address and try again.");
      setStage("intro");
    }
  }

  function startCalls() {
    setPicks([]);
    setStep(0);
    setDate(today());
    setFromShared(false);
    setStage("calls");
  }

  function restart() {
    setScan(null);
    setAddress("");
    setPicks([]);
    setStep(0);
    setFromShared(false);
    setStage("intro");
  }

  function pick(side: 0 | 1) {
    const next = [...picks.slice(0, step), side] as Picks;
    setPicks(next);
    if (step + 1 >= CALLS.length) {
      setStage("receipt");
    } else {
      setStep(step + 1);
    }
  }

  function back() {
    if (step === 0) {
      setStage(scan ? "moments" : "intro");
      return;
    }
    setStep(step - 1);
    setPicks(picks.slice(0, step - 1) as Picks);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const shareText = encodeURIComponent(
    done
      ? scan
        ? `Hachi read my wallet: ${scan.title}. Then I locked my eight calls for 2027.\n\nScore me in December.\n\n${link}`
        : `My eight calls for 2027. Locked.\n\nHachi says I am ${verdict(picks).title}.\n\nScore me in December.\n\n${link}`
      : link,
  );

  return (
    <main className="page">
      <header className="top">
        <span className="logo">八 hachi</span>
        <span className="top-note">paste an address · nothing to connect</span>
      </header>

      {stage === "intro" && (
        <section className="intro">
          <h1>Your 2026 in eight moments.</h1>
          <p className="lede">
            Paste a wallet address. Hachi reads what you actually did:
            your best trade, your worst, your degen hour.
          </p>
          <p className="lede">
            Then you lock eight calls for 2027. One receipt for the year
            behind you, one for the year ahead.
          </p>
          <label className="name-field">
            EVM or Solana address
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && runScan()}
              placeholder="0x… or Solana address"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </label>
          {scanError && <p className="error">{scanError}</p>}
          <button className="cta" onClick={runScan}>
            Read my wallet
          </button>
          <button className="secondary" onClick={startCalls}>
            Skip the scan, just make my calls
          </button>
          <p className="fine">
            Read-only. Hachi never asks you to connect or sign.
          </p>
        </section>
      )}

      {stage === "scanning" && (
        <section className="intro">
          <h2>Reading your wallet…</h2>
          <p className="context">
            Hyperliquid fills, Ethereum history, six chains, live prices.
            A few seconds.
          </p>
          <div className="scan-bar" aria-hidden="true">
            <div className="scan-fill" />
          </div>
        </section>
      )}

      {stage === "moments" && scan && (
        <section className="done">
          <h2>{scan.title}.</h2>
          <p className="context">{scan.line}</p>
          <MomentsCard scan={scan} />
          <button className="cta" onClick={startCalls}>
            Now lock my eight calls for 2027
          </button>
          <button className="secondary" onClick={restart}>
            Scan a different wallet
          </button>
        </section>
      )}

      {stage === "calls" && (
        <section className="calls">
          <div className="progress" aria-label={`Call ${step + 1} of 8`}>
            <div
              className="progress-fill"
              style={{ width: `${((step + 1) / CALLS.length) * 100}%` }}
            />
          </div>
          <p className="step-count">Call {step + 1} of 8</p>
          <h2>{CALLS[step].question}</h2>
          <p className="context">{CALLS[step].context}</p>
          <div className="sides">
            <button className="side side-yes" onClick={() => pick(0)}>
              {CALLS[step].sides[0]}
            </button>
            <button className="side side-no" onClick={() => pick(1)}>
              {CALLS[step].sides[1]}
            </button>
          </div>
          <button className="ghost" onClick={back}>
            ← Back
          </button>
        </section>
      )}

      {stage === "receipt" && done && (
        <section className="done">
          <h2>{fromShared ? "Their eight calls." : "Locked in."}</h2>
          <p className="context">
            {fromShared
              ? "This receipt is dated. Make your own and compare in December."
              : scan
                ? `${scan.title} in 2026. Now December 2027 decides the rest.`
                : "Post the receipt. December decides who was right."}
          </p>
          <Card picks={picks} name={name} date={date} />
          {scan && !fromShared && <MomentsCard scan={scan} />}
          {!fromShared && (
            <label className="name-field">
              Put your name or handle on it (optional)
              <input
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 32))}
                placeholder="@yourhandle"
                autoComplete="off"
              />
            </label>
          )}
          <div className="actions">
            {!fromShared && (
              <>
                <a
                  className="cta"
                  href={`https://x.com/intent/post?text=${shareText}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Post it on X
                </a>
                <button
                  className="secondary"
                  onClick={() => downloadReceipt(picks, name, date)}
                >
                  Download receipt PNG
                </button>
                <button className="secondary" onClick={copyLink}>
                  {copied ? "Link copied" : "Copy my link"}
                </button>
              </>
            )}
            <button className="cta" onClick={restart}>
              {fromShared ? "Read my wallet" : "Start again"}
            </button>
          </div>
        </section>
      )}

      <footer className="foot">
        <p>Hachi (八) means eight. Eight moments, eight calls, no ninth opinion.</p>
      </footer>
    </main>
  );
}
