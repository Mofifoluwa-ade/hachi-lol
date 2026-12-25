import { CALLS, prettyDate, verdict, type Picks } from "../lib/eight";
import type { ScanResult } from "../lib/wallet";

export default function Card({
  picks,
  name,
  date,
}: {
  picks: Picks;
  name: string;
  date: string;
}) {
  const v = verdict(picks);
  return (
    <div className="receipt" aria-label="Your eight calls receipt">
      <p className="receipt-logo" aria-hidden="true">八</p>
      <p className="receipt-brand">H A C H I</p>
      <p className="receipt-sub">eight calls for 2027</p>
      <div className="receipt-rule" />
      <ol className="receipt-rows">
        {CALLS.map((call, i) => (
          <li key={call.id}>
            <span className="receipt-label">
              {i + 1}. {call.receipt}
            </span>
            <span className={picks[i] === 0 ? "chip chip-yes" : "chip chip-no"}>
              {call.sides[picks[i]]}
            </span>
          </li>
        ))}
      </ol>
      <div className="receipt-rule" />
      <p className="receipt-verdict">{v.title}</p>
      <p className="receipt-line">{v.line}</p>
      <p className="receipt-name">{name.trim() ? name.trim() : "locked in"}</p>
      <p className="receipt-foot">
        receipt #{v.receiptNo} of 256 · {prettyDate(date)}
      </p>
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
