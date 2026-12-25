import { CALLS, prettyDate, verdict, type Picks } from "../lib/eight";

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
