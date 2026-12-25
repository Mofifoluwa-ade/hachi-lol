import { cleanHandle, type EightState } from "../lib/eight";

export default function Card({ state }: { state: EightState }) {
  return (
    <div className="card" aria-label="Preview of your card">
      <div className="card-head">
        <div className="big-eight" aria-hidden="true">
          八
        </div>
        <div className="avatar">{(state.name.trim()[0] ?? "八").toUpperCase()}</div>
        <div className="card-name">{state.name.trim() || "Your name"}</div>
        <div className="card-handle">{cleanHandle(state.handle)}</div>
        <div className="card-cat">Top 8 {state.category.toLowerCase()}</div>
      </div>
      <ol className="card-list">
        {state.items.map((item, i) => (
          <li key={i}>
            <span className="n">{i + 1}</span>
            <span className={item.trim() ? undefined : "empty"}>
              {item.trim() || "Empty seat"}
            </span>
          </li>
        ))}
      </ol>
      <div className="card-foot">
        <span>Who got dropped?</span>
        <b>hachi.lol</b>
      </div>
    </div>
  );
}
