import { useMemo, useState } from "react";
import Card from "./components/Card";
import {
  CALLS,
  decodePicks,
  downloadReceipt,
  encodePicks,
  today,
  verdict,
  type Picks,
} from "./lib/eight";

type Stage = "intro" | "calls" | "receipt";

export default function App() {
  const shared = useMemo(() => decodePicks(window.location.search), []);
  const [stage, setStage] = useState<Stage>(shared ? "receipt" : "intro");
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Picks>(shared?.picks ?? []);
  const [name, setName] = useState(shared?.name ?? "");
  const [date, setDate] = useState(shared?.date || today());
  const [copied, setCopied] = useState(false);
  const [fromShared, setFromShared] = useState(Boolean(shared));

  const done = picks.length === CALLS.length;
  const link = done
    ? `${window.location.origin}${window.location.pathname}?${encodePicks(picks, name, date)}`
    : window.location.href;

  function start() {
    setPicks([]);
    setStep(0);
    setDate(today());
    setFromShared(false);
    setStage("calls");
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
      setStage("intro");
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
      ? `My eight calls for 2027. Locked.\n\nHachi says I am ${verdict(picks).title}.\n\nScore me in December.\n\n${link}`
      : link,
  );

  return (
    <main className="page">
      <header className="top">
        <span className="logo">八 hachi</span>
        <span className="top-note">no wallet · no account</span>
      </header>

      {stage === "intro" && (
        <section className="intro">
          <h1>Eight calls for 2027.</h1>
          <p className="lede">
            Everyone is posting their 2027 predictions. Make yours count.
          </p>
          <p className="lede">
            Eight taps. You get a receipt with the date on it. Post it now,
            get scored in December.
          </p>
          <button className="cta" onClick={start}>
            Make my eight calls
          </button>
          <p className="fine">Takes 30 seconds. Nothing to connect.</p>
          <ul className="teasers">
            <li>BTC bottom in Q1?</li>
            <li>ETH or HYPE?</li>
            <li>Kalshi or Polymarket?</li>
            <li>Alt season, yes or no?</li>
          </ul>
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
          <p className="step-count">
            Call {step + 1} of 8
          </p>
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
              : "Post the receipt. December decides who was right."}
          </p>
          <Card picks={picks} name={name} date={date} />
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
            <button className="cta" onClick={start}>
              {fromShared ? "Make my eight calls" : "Redo my calls"}
            </button>
          </div>
        </section>
      )}

      <footer className="foot">
        <p>
          Hachi (八) means eight. Eight calls, one receipt, no ninth opinion.
        </p>
      </footer>
    </main>
  );
}
