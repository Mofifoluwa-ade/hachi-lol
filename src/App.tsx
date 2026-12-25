import { useMemo, useState } from "react";
import Card, { CombinedReceipt, MomentsCard, TopicReceipt } from "./components/Card";
import {
  CALLS,
  decodePicks,
  downloadCombinedReceipt,
  downloadReceipt,
  encodePicks,
  makeSalt,
  prettyDate,
  proofHash,
  today,
  verdict,
  type Call,
  type Picks,
} from "./lib/eight";
import { detectAddress, scanWallet, type ScanResult } from "./lib/wallet";
import {
  ROLES,
  TOPICS,
  callsForTopics,
  decodeTopicPicks,
  downloadTopicReceipt,
  encodeTopicPicks,
  tribe,
  type PrivacyMode,
  type Role,
  type Topic,
  type TopicPick,
} from "./lib/topics";

type Stage =
  | "intro"
  | "scanning"
  | "moments"
  | "topics"
  | "roles"
  | "calls"
  | "receipt";

export default function App() {
  const sharedTopics = useMemo(
    () => decodeTopicPicks(window.location.search),
    [],
  );
  const shared = useMemo(
    () => (sharedTopics ? null : decodePicks(window.location.search)),
    [sharedTopics],
  );
  const publicProof = useMemo(() => {
    const q = new URLSearchParams(window.location.search);
    const hash = q.get("p");
    if (!hash || !/^[0-9A-F]{16}$/.test(hash)) return null;
    return {
      hash,
      title: (q.get("v") || "Locked in").slice(0, 48),
      date: q.get("d") || "",
      name: (q.get("n") || "").slice(0, 32),
    };
  }, []);
  const [stage, setStage] = useState<Stage>(
    shared || sharedTopics || publicProof ? "receipt" : "intro",
  );
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Picks>(
    sharedTopics?.answers ?? shared?.picks ?? [],
  );
  const [name, setName] = useState(sharedTopics?.name ?? shared?.name ?? "");
  const [date, setDate] = useState(sharedTopics?.date || shared?.date || today());
  const [copied, setCopied] = useState(false);
  const [fromShared, setFromShared] = useState(Boolean(shared || sharedTopics || publicProof));
  const [salt] = useState(() => new URLSearchParams(window.location.search).get("s") || makeSalt());
  const [address, setAddress] = useState("");
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [scanError, setScanError] = useState("");
  const [chosen, setChosen] = useState<Topic[]>(
    sharedTopics?.picks.map((p) => p.topic) ?? [],
  );
  const [topicPicks, setTopicPicks] = useState<TopicPick[]>(
    sharedTopics?.picks ?? [],
  );
  const [privacy, setPrivacy] = useState<PrivacyMode>("off");

  const topicCalls = topicPicks.length === 3 ? callsForTopics(topicPicks) : null;
  const activeCalls: (Call & { tag?: string })[] = topicCalls ?? CALLS;
  const done = picks.length === 8;
  const link = done
    ? `${window.location.origin}${window.location.pathname}?${
        topicPicks.length === 3
          ? encodeTopicPicks(topicPicks, picks, name, date)
          : encodePicks(picks, name, date)
      }`
    : window.location.href;
  const proofSeed =
    (topicPicks.length === 3
      ? topicPicks.map((t) => t.topic.id + t.role).join("|") + "|"
      : "") +
    picks.join("") +
    "|" +
    date +
    "|" +
    salt;
  const proof = proofHash(proofSeed);
  const title =
    topicPicks.length === 3 ? tribe(topicPicks).title : done ? verdict(picks).title : "";
  const publicLink = `${window.location.origin}${window.location.pathname}?p=${proof}&v=${encodeURIComponent(title)}&d=${date}${name.trim() ? `&n=${encodeURIComponent(name.trim())}` : ""}`;
  const revealLink = `${link}&s=${salt}`;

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
    setTopicPicks([]);
    setPicks([]);
    setStep(0);
    setDate(today());
    setPrivacy("off");
    setFromShared(false);
    setStage("calls");
  }

  function startTopics() {
    setChosen([]);
    setTopicPicks([]);
    setPicks([]);
    setStep(0);
    setPrivacy("off");
    setFromShared(false);
    setStage("topics");
  }

  function toggleTopic(topic: Topic) {
    setChosen((prev) =>
      prev.some((t) => t.id === topic.id)
        ? prev.filter((t) => t.id !== topic.id)
        : prev.length < 3
          ? [...prev, topic]
          : prev,
    );
  }

  function confirmTopics() {
    setTopicPicks(chosen.map((topic) => ({ topic, role: "believing" })));
    setStage("roles");
  }

  function setRole(topicId: string, role: Role) {
    setTopicPicks((prev) =>
      prev.map((p) => (p.topic.id === topicId ? { ...p, role } : p)),
    );
  }

  function confirmRoles() {
    setPicks([]);
    setStep(0);
    setDate(today());
    setStage("calls");
  }

  function restart() {
    setScan(null);
    setAddress("");
    setPicks([]);
    setStep(0);
    setChosen([]);
    setTopicPicks([]);
    setPrivacy("off");
    setFromShared(false);
    setStage("intro");
  }

  function pick(side: 0 | 1) {
    const next = [...picks.slice(0, step), side] as Picks;
    setPicks(next);
    if (step + 1 >= 8) {
      setStage("receipt");
    } else {
      setStep(step + 1);
    }
  }

  function back() {
    if (step === 0) {
      setStage(topicPicks.length === 3 ? "roles" : scan ? "moments" : "intro");
      return;
    }
    setStep(step - 1);
    setPicks(picks.slice(0, step - 1) as Picks);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(privacy !== "off" ? revealLink : link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const shareText = encodeURIComponent(
    !done
      ? link
      : privacy !== "off"
        ? `Locked my eight calls for 2027.\n\nNo, you cannot see them. It is private.\n\nScore me in December.\n\n${publicLink}`
        : topicPicks.length === 3
          ? `Hachi says I am ${tribe(topicPicks).title}.\n\nBig on ${topicPicks
              .map((p) => p.topic.label)
              .join(", ")}. Eight calls locked for 2027.\n\nScore me in December.\n\n${link}`
          : scan
            ? `Hachi read my wallet: ${scan.title}. Then I locked my eight calls for 2027.\n\nScore me in December.\n\n${link}`
            : `My eight calls for 2027. Locked.\n\nHachi says I am ${verdict(picks).title}.\n\nScore me in December.\n\n${link}`,
  );

  return (
    <main className="page">
      <header className="top">
        <span className="logo">八 hachi</span>
        <span className="top-note">hachi means eight</span>
      </header>

      {stage === "intro" && (
        <>
          <section className="hero">
            <div className="hero-copy">
              <h1>
                Eight moments.
                <br />
                Eight calls.
              </h1>
              <p className="lede">
                Hachi reads your 2026 from your wallet, names what you
                were, then makes you call 2027. Both end up on a receipt.
                December scores you.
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
              <button className="secondary" onClick={startTopics}>
                No wallet? Pick what you are big on
              </button>
              <button className="ghost" onClick={startCalls}>
                Skip both, just make my calls
              </button>
              <p className="fine">
                Read-only. Nothing to connect, nothing to sign.
              </p>
            </div>
            <div className="hero-receipt" aria-hidden="true">
              <div className="receipt sample">
                <p className="receipt-logo">八</p>
                <p className="receipt-brand">H A C H I</p>
                <p className="receipt-sub">it is private</p>
                <div className="receipt-rule" />
                <ol className="receipt-rows">
                  <li>
                    <span className="receipt-label">1. Privacy</span>
                    <span className="moment-value">building</span>
                  </li>
                  <li>
                    <span className="receipt-label">2. AI agents</span>
                    <span className="moment-value">building</span>
                  </li>
                  <li>
                    <span className="receipt-label">3. Stablecoins</span>
                    <span className="moment-value">believing</span>
                  </li>
                </ol>
                <div className="receipt-rule" />
                <ol className="receipt-rows">
                  {[72, 58, 66, 52, 70, 60, 64, 56].map((w, i) => (
                    <li key={i}>
                      <span className="redacted" style={{ width: `${w}%` }} />
                      <span className="redacted" style={{ width: "18%" }} />
                    </li>
                  ))}
                </ol>
                <p className="private-stamp">PRIVATE</p>
                <div className="receipt-rule" />
                <p className="receipt-verdict">Privacy Realist</p>
                <p className="receipt-line">
                  Ships shielded, lets agents spend.
                </p>
                <p className="receipt-foot">score me in Dec 2027</p>
              </div>
            </div>
          </section>

          <section className="landing">
            <h2>How it works</h2>
            <ol className="steps">
              <li>
                <span className="step-num">1</span>
                <div>
                  <h3>Get read</h3>
                  <p>
                    Paste an address and Hachi prints your 2026 in eight
                    moments: best trade, worst trade, degen hour. No
                    wallet? Pick the three topics you are big on instead.
                  </p>
                </div>
              </li>
              <li>
                <span className="step-num">2</span>
                <div>
                  <h3>Get named</h3>
                  <p>
                    Liquidity Donor. Privacy Realist. Full Degen. The
                    receipt says what you were, in one line.
                  </p>
                </div>
              </li>
              <li>
                <span className="step-num">3</span>
                <div>
                  <h3>Lock eight calls</h3>
                  <p>
                    Tap a side on eight 2027 questions built around you.
                    The receipt is dated. Post it, or keep it private and
                    post the redacted one.
                  </p>
                </div>
              </li>
            </ol>

            <h2>Big on what?</h2>
            <p className="context">
              Privacy, perps, prediction markets, AI agents, tokenized
              stocks, stablecoins, memecoins, BTC. Pick three, say whether
              you are building, trading or believing, and your questions
              change with you.
            </p>
            <button className="secondary" onClick={startTopics}>
              Pick my three topics
            </button>

            <h2>Keep it private</h2>
            <p className="context">
              At the end Hachi asks if the receipt should stay private.
              Say yes and you post black bars and a stamp. The proof code
              on the receipt still scores you in December. Nobody sees
              the calls.
            </p>
          </section>
        </>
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
          <button className="secondary" onClick={startTopics}>
            Or pick what you are big on instead
          </button>
          <button className="ghost" onClick={restart}>
            Scan a different wallet
          </button>
        </section>
      )}

      {stage === "topics" && (
        <section className="topics">
          <p className="step-count">No wallet needed</p>
          <h2>What are you big on?</h2>
          <p className="context">
            Pick three, in order. Your first pick is your main thing.
            Hachi names your tribe and builds your eight calls around them.
          </p>
          <div className="topic-grid">
            {TOPICS.map((topic) => {
              const idx = chosen.findIndex((t) => t.id === topic.id);
              return (
                <button
                  key={topic.id}
                  className={idx >= 0 ? "topic topic-on" : "topic"}
                  onClick={() => toggleTopic(topic)}
                  aria-pressed={idx >= 0}
                >
                  <span className="topic-head">
                    <span className="topic-label">{topic.label}</span>
                    {idx >= 0 && <span className="topic-num">{idx + 1}</span>}
                  </span>
                  <span className="topic-blurb">{topic.blurb}</span>
                </button>
              );
            })}
          </div>
          <button
            className="cta"
            onClick={confirmTopics}
            disabled={chosen.length !== 3}
            style={chosen.length !== 3 ? { opacity: 0.45 } : undefined}
          >
            {chosen.length === 3
              ? "These three"
              : `Pick ${3 - chosen.length} more`}
          </button>
          <button className="ghost" onClick={restart}>
            ← Back
          </button>
        </section>
      )}

      {stage === "roles" && (
        <section className="topics">
          <p className="step-count">One more tap each</p>
          <h2>How are you in it?</h2>
          <p className="context">
            Building, trading or believing. Your role changes your questions.
          </p>
          {topicPicks.map((p) => (
            <div key={p.topic.id} className="role-row">
              <p className="role-topic">{p.topic.label}</p>
              <div className="role-options">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    className={p.role === r.id ? "role role-on" : "role"}
                    onClick={() => setRole(p.topic.id, r.id)}
                    aria-pressed={p.role === r.id}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button className="cta" onClick={confirmRoles}>
            Name my tribe, make my calls
          </button>
          <button className="ghost" onClick={() => setStage("topics")}>
            ← Change topics
          </button>
        </section>
      )}

      {stage === "calls" && (
        <section className="calls">
          <div className="progress" aria-label={`Call ${step + 1} of 8`}>
            <div
              className="progress-fill"
              style={{ width: `${((step + 1) / 8) * 100}%` }}
            />
          </div>
          <p className="step-count">
            Call {step + 1} of 8
            {activeCalls[step].tag ? ` · ${activeCalls[step].tag}` : ""}
          </p>
          <h2>{activeCalls[step].question}</h2>
          <p className="context">{activeCalls[step].context}</p>
          <div className="sides">
            <button className="side side-yes" onClick={() => pick(0)}>
              {activeCalls[step].sides[0]}
            </button>
            <button className="side side-no" onClick={() => pick(1)}>
              {activeCalls[step].sides[1]}
            </button>
          </div>
          <button className="ghost" onClick={back}>
            ← Back
          </button>
        </section>
      )}

      {stage === "receipt" && publicProof && !done && (
        <section className="done">
          <h2>It is private.</h2>
          <p className="context">
            Someone locked their eight calls and kept them hidden. The proof
            hash below commits to the picks without revealing them. December
            decides.
          </p>
          <div className="receipt receipt-wrap" aria-label="Private receipt">
            <p className="receipt-logo" aria-hidden="true">八</p>
            <p className="receipt-brand">H A C H I</p>
            <p className="receipt-sub">it is private</p>
            <div className="receipt-rule" />
            <div className="stamp-zone">
              <ol className="receipt-rows">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <li key={i}>
                    <span className="redacted" style={{ width: `${70 - (i % 3) * 10}%` }} />
                    <span className="redacted" style={{ width: "18%" }} />
                  </li>
                ))}
              </ol>
              <p className="private-stamp">PRIVATE</p>
            </div>
            <div className="receipt-rule" />
            <p className="receipt-verdict">{publicProof.title}</p>
            <p className="receipt-name">{publicProof.name || "locked in"}</p>
            <p className="receipt-foot">
              {publicProof.date ? prettyDate(publicProof.date) + " · " : ""}proof {publicProof.hash}
            </p>
            <p className="receipt-foot">score me in Dec 2027 · hachi-lol.netlify.app</p>
          </div>
          <div className="actions">
            <button className="cta" onClick={restart}>
              Make my own
            </button>
          </div>
        </section>
      )}

      {stage === "receipt" && done && (
        <section className="done">
          <h2>
            {fromShared
              ? "Their receipt."
              : topicPicks.length === 3
                ? `${tribe(topicPicks).title}.`
                : "Locked in."}
          </h2>
          <p className="context">
            {fromShared
              ? "This receipt is dated. Make your own and compare in December."
              : privacy !== "off"
                ? "Proof without disclosure. December still scores you."
                : topicPicks.length === 3
                  ? tribe(topicPicks).line
                  : scan
                    ? `${scan.title} in 2026. Now December 2027 decides the rest.`
                    : "Post the receipt. December decides who was right."}
          </p>
          {topicPicks.length === 3 ? (
            <TopicReceipt
              picks={topicPicks}
              answers={picks}
              name={name}
              date={date}
              mode={fromShared ? "off" : privacy}
              proof={proof}
            />
          ) : scan && !fromShared ? (
            <CombinedReceipt
              scan={scan}
              picks={picks}
              name={name}
              date={date}
              mode={privacy}
              proof={proof}
            />
          ) : (
            <Card picks={picks} name={name} date={date} mode={fromShared ? "off" : privacy} proof={proof} />
          )}
          {!fromShared && (
            <>
              <div className="privacy-ask">
                <p className="privacy-q">What stays private?</p>
                <div className="role-options">
                  {(scan || topicPicks.length === 3) && (
                    <button
                      className={privacy === "top" || privacy === "full" ? "role role-on" : "role"}
                      aria-pressed={privacy === "top" || privacy === "full"}
                      onClick={() =>
                        setPrivacy(
                          privacy === "full" ? "partial" : privacy === "top" ? "off" : privacy === "partial" ? "full" : "top",
                        )
                      }
                    >
                      {scan ? "Hide my moments" : "Hide my topics"}
                    </button>
                  )}
                  <button
                    className={privacy === "partial" || privacy === "full" ? "role role-on" : "role"}
                    aria-pressed={privacy === "partial" || privacy === "full"}
                    onClick={() =>
                      setPrivacy(
                        privacy === "full" ? "top" : privacy === "partial" ? "off" : privacy === "top" ? "full" : "partial",
                      )
                    }
                  >
                    Hide my calls
                  </button>
                </div>
                <p className="fine">
                  {privacy === "off"
                    ? "Nothing hidden. Tap either one to black it out."
                    : privacy === "partial"
                      ? "Calls blacked out. The rest stays visible."
                      : privacy === "top"
                        ? scan
                          ? "Moments blacked out. Your calls stay visible."
                          : "Topics blacked out. Your calls stay visible."
                        : "Everything blacked out. The post carries only the proof hash. Keep your reveal link for December."}
                </p>
              </div>
              <label className="name-field">
                Put your name or handle on it (optional)
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 32))}
                  placeholder="@yourhandle"
                  autoComplete="off"
                />
              </label>
            </>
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
                  onClick={() =>
                    topicPicks.length === 3
                      ? downloadTopicReceipt(topicPicks, picks, name, date, privacy, proof)
                      : scan
                        ? downloadCombinedReceipt(scan.moments, scan.title, picks, name, date, privacy, proof)
                        : downloadReceipt(picks, name, date, privacy, proof)
                  }
                >
                  Download receipt PNG
                </button>
                <button className="secondary" onClick={copyLink}>
                  {copied ? "Link copied" : privacy !== "off" ? "Copy my private reveal link" : "Copy my link"}
                </button>
              </>
            )}
            <button className="cta" onClick={restart}>
              {fromShared ? "Make my own" : "Start again"}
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
