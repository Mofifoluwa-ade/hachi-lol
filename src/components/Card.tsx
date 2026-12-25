import { CALLS, prettyDate, type Picks } from "../lib/eight";

export default function Card({
  picks,
  name,
  date,
}: {
  picks: Picks;
  name: string;
  date: string;
}) {
  return (
    <div className="receipt" aria-label="Your eight calls receipt">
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
      <p className="receipt-name">{name.trim() ? name.trim() : "locked in"}</p>
      <p className="receipt-foot">
        {prettyDate(date)} · score me in Dec 2027
      </p>
      <p className="receipt-foot">hachi-lol.netlify.app</p>
    </div>
  );
}
