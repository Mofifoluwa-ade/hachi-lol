import { CALLS, prettyDate, proofCode, verdict, type Picks } from "../lib/eight";
import type { ScanResult } from "../lib/wallet";
import {
  callsForTopics,
  tribe,
  type PrivacyMode,
  type TopicPick,
} from "../lib/topics";

export default function Card({
  picks,
  name,
  date,
  mode = "off",
  proof,
}: {
  picks: Picks;
  name: string;
  date: string;
  mode?: PrivacyMode;
  proof?: string;
}) {
  const v = verdict(picks);
  return (
    <div className="receipt receipt-wrap" aria-label="Your eight calls receipt">
      <p className="receipt-logo" aria-hidden="true">八</p>
      <p className="receipt-brand">H A C H I</p>
      <p className="receipt-sub">{mode === "off" ? "eight calls for 2027" : "it is private"}</p>
      <div className="receipt-rule" />
      <ol className="receipt-rows">
        {CALLS.map((call, i) =>
          mode !== "off" ? (
            <li key={call.id}>
              <span className="redacted" style={{ width: `${70 - (i % 3) * 10}%` }} />
              <span className="redacted" style={{ width: "18%" }} />
            </li>
          ) : (
            <li key={call.id}>
              <span className="receipt-label">
                {i + 1}. {call.receipt}
              </span>
              <span className={picks[i] === 0 ? "chip chip-yes" : "chip chip-no"}>
                {call.sides[picks[i]]}
              </span>
            </li>
          ),
        )}
      </ol>
      {mode !== "off" && <p className="private-stamp">PRIVATE</p>}
      <div className="receipt-rule" />
      <p className="receipt-verdict">{v.title}</p>
      <p className="receipt-line">{v.line}</p>
      <p className="receipt-name">{name.trim() ? name.trim() : "locked in"}</p>
      <p className="receipt-foot">
        receipt #{v.receiptNo} of 256 · {prettyDate(date)}
      </p>
      {mode !== "off" && (
        <p className="receipt-foot">proof {proof ?? proofCode(picks.join("") + date)}</p>
      )}
      <p className="receipt-foot">score me in Dec 2027 · hachi-lol.netlify.app</p>
    </div>
  );
}

export function MomentsCard({ scan }: { scan: ScanResult }) {
  return (
    <div className="receipt" aria-label="Your 2026 in eight moments">
      <p className="receipt-logo" aria-hidden="true">八</p>
      <p className="receipt-brand">H A C H I</p>
      <p className="receipt-sub">your 2026 in eight moments · {scan.short}</p>
      <div className="receipt-rule" />
      <ol className="receipt-rows">
        {scan.moments.map((m, i) => (
          <li key={m.label} className="moment-row">
            <span className="receipt-label">
              {i + 1}. {m.label}
              <span className="moment-sub">{m.sub}</span>
            </span>
            <span className="moment-value">{m.value}</span>
          </li>
        ))}
      </ol>
      <div className="receipt-rule" />
      <p className="receipt-verdict">{scan.title}</p>
      <p className="receipt-line">{scan.line}</p>
      <p className="receipt-foot">{scan.note}</p>
      <p className="receipt-foot">hachi-lol.netlify.app</p>
    </div>
  );
}

export function TopicReceipt({
  picks,
  answers,
  name,
  date,
  mode,
  proof,
}: {
  proof?: string;
  picks: TopicPick[];
  answers: Picks;
  name: string;
  date: string;
  mode: PrivacyMode;
}) {
  const t = tribe(picks);
  const calls = callsForTopics(picks);
  return (
    <div className="receipt receipt-wrap" aria-label="What you are big on, and your eight calls">
      <p className="receipt-logo" aria-hidden="true">八</p>
      <p className="receipt-brand">H A C H I</p>
      <p className="receipt-sub">
        {mode === "off" ? "what I am big on" : "it is private"}
      </p>
      <div className="receipt-rule" />
      <ol className="receipt-rows">
        {picks.map((p, i) =>
          mode === "full" || mode === "top" ? (
            <li key={p.topic.id}>
              <span className="redacted" style={{ width: `${62 - i * 9}%` }} />
              <span className="redacted" style={{ width: "22%" }} />
            </li>
          ) : (
            <li key={p.topic.id}>
              <span className="receipt-label">
                {i + 1}. {p.topic.label}
              </span>
              <span className="moment-value">{p.role}</span>
            </li>
          ),
        )}
      </ol>
      <div className="receipt-rule" />
      <ol className="receipt-rows">
        {calls.map((call, i) =>
          mode === "partial" || mode === "full" ? (
            <li key={call.id}>
              <span className="redacted" style={{ width: `${70 - (i % 3) * 10}%` }} />
              <span className="redacted" style={{ width: "18%" }} />
            </li>
          ) : (
            <li key={call.id}>
              <span className="receipt-label">
                {i + 1}. {call.receipt}
                <span className="moment-sub">{call.tag}</span>
              </span>
              <span className={answers[i] === 0 ? "chip chip-yes" : "chip chip-no"}>
                {call.sides[answers[i]]}
              </span>
            </li>
          ),
        )}
      </ol>
      {mode !== "off" && <p className="private-stamp">PRIVATE</p>}
      <div className="receipt-rule" />
      <p className="receipt-verdict">{t.title}</p>
      <p className="receipt-line">{t.line}</p>
      <p className="receipt-name">{name.trim() ? name.trim() : "locked in"}</p>
      <p className="receipt-foot">
        {prettyDate(date)} · score me in Dec 2027
      </p>
      {mode !== "off" && (
        <p className="receipt-foot">
          proof {proof ?? proofCode(picks.map((p) => p.topic.id + p.role).join("|") + answers.join("") + date)}
        </p>
      )}
      <p className="receipt-foot">hachi-lol.netlify.app</p>
    </div>
  );
}

export function CombinedReceipt({
  scan,
  picks,
  name,
  date,
  mode,
  proof,
}: {
  proof?: string;
  scan: ScanResult;
  picks: Picks;
  name: string;
  date: string;
  mode: PrivacyMode;
}) {
  const v = verdict(picks);
  const hideMoments = mode === "full" || mode === "top";
  const hideCalls = mode === "partial" || mode === "full";
  return (
    <div className="receipt receipt-wrap" aria-label="Your moments and your eight calls, one receipt">
      <p className="receipt-logo" aria-hidden="true">八</p>
      <p className="receipt-brand">H A C H I</p>
      <p className="receipt-sub">
        {mode === "off" ? `eight moments, eight calls · ${scan.short}` : "it is private"}
      </p>
      <div className="receipt-rule" />
      <p className="receipt-section">your 2026 in eight moments</p>
      <ol className="receipt-rows">
        {scan.moments.map((m, i) =>
          hideMoments ? (
            <li key={m.label}>
              <span className="redacted" style={{ width: `${68 - (i % 3) * 9}%` }} />
              <span className="redacted" style={{ width: "20%" }} />
            </li>
          ) : (
            <li key={m.label} className="moment-row">
              <span className="receipt-label">
                {i + 1}. {m.label}
                <span className="moment-sub">{m.sub}</span>
              </span>
              <span className="moment-value">{m.value}</span>
            </li>
          ),
        )}
      </ol>
      <p className="receipt-verdict" style={{ marginTop: 18 }}>{scan.title}</p>
      <p className="receipt-line">{scan.line}</p>
      <div className="receipt-rule" />
      <p className="receipt-section">eight calls for 2027</p>
      <div className="stamp-zone">
      <ol className="receipt-rows">
        {CALLS.map((call, i) =>
          hideCalls ? (
            <li key={call.id}>
              <span className="redacted" style={{ width: `${70 - (i % 3) * 10}%` }} />
              <span className="redacted" style={{ width: "18%" }} />
            </li>
          ) : (
            <li key={call.id}>
              <span className="receipt-label">
                {i + 1}. {call.receipt}
              </span>
              <span className={picks[i] === 0 ? "chip chip-yes" : "chip chip-no"}>
                {call.sides[picks[i]]}
              </span>
            </li>
          ),
        )}
      </ol>
      {mode !== "off" && <p className="private-stamp">PRIVATE</p>}
      </div>
      <div className="receipt-rule" />
      <p className="receipt-verdict">{v.title}</p>
      <p className="receipt-line">{v.line}</p>
      <p className="receipt-name">{name.trim() ? name.trim() : "locked in"}</p>
      <p className="receipt-foot">
        receipt #{v.receiptNo} of 256 · {prettyDate(date)}
      </p>
      {mode !== "off" && (
        <p className="receipt-foot">proof {proof ?? proofCode(picks.join("") + date)}</p>
      )}
      <p className="receipt-foot">score me in Dec 2027 · hachi-lol.netlify.app</p>
    </div>
  );
}
