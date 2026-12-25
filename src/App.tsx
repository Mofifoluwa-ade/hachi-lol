import { useEffect, useMemo, useRef, useState } from "react";
import Card from "./components/Card";
import {
  CATEGORIES,
  CATEGORY_HELP,
  EXAMPLES,
  SUGGESTIONS,
  cleanHandle,
  decodeState,
  downloadCard,
  emptyEight,
  seatPlaceholder,
  shareUrl,
  validate,
  type Category,
  type EightState,
} from "./lib/eight";

function loadInitial(): { state: EightState; shared: boolean } {
  const encoded = new URLSearchParams(location.search).get("s");
  if (encoded) {
    try {
      return { state: decodeState(encoded), shared: true };
    } catch {
      // A broken link falls through to a fresh eight.
    }
  }
  try {
    const saved = JSON.parse(localStorage.getItem("hachi-eight") ?? "null") as EightState | null;
    if (saved && Array.isArray(saved.items)) {
      return {
        state: {
          name: saved.name ?? "",
          handle: saved.handle ?? "",
          category: CATEGORIES.includes(saved.category) ? saved.category : "Bags",
          items: Array.from({ length: 8 }, (_, i) => saved.items[i] ?? ""),
        },
        shared: false,
      };
    }
  } catch {
    // Fresh start.
  }
  return { state: emptyEight(), shared: false };
}

export default function App() {
  const [initial] = useState(loadInitial);
  const [state, setState] = useState<EightState>(initial.state);
  const [shared, setShared] = useState(initial.shared);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);
  const dragFrom = useRef<number | null>(null);

  const filled = useMemo(
    () => state.items.map((item) => item.trim()).filter(Boolean).length,
    [state.items],
  );
  const problem = validate(state);

  useEffect(() => {
    try {
      localStorage.setItem("hachi-eight", JSON.stringify(state));
    } catch {
      // Drafts are a nicety, not the product.
    }
  }, [state]);

  function showToast(message: string) {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  }

  function update(patch: Partial<EightState>) {
    setState((current) => ({ ...current, ...patch }));
  }

  function setItem(index: number, value: string) {
    const items = [...state.items];
    items[index] = value;
    update({ items });
  }

  function addSuggestion(name: string) {
    const seat = state.items.findIndex((item) => !item.trim());
    if (seat === -1) {
      showToast("All eight seats are taken. Drop someone first.");
      return;
    }
    setItem(seat, name);
  }

  function move(from: number, to: number) {
    if (to < 0 || to > 7 || from === to) return;
    const items = [...state.items];
    const [moved] = items.splice(from, 1);
    items.splice(to, 0, moved);
    update({ items });
  }

  function dropSeat(index: number) {
    const items = state.items.filter((_, i) => i !== index);
    items.push("");
    update({ items });
  }

  function guard(): boolean {
    if (problem) {
      showToast(problem);
      return false;
    }
    return true;
  }

  function shareOnX() {
    if (!guard()) return;
    const lines = state.items.map((item, i) => `${i + 1}. ${item.trim()}`).join("\n");
    const text = `My top 8 ${state.category.toLowerCase()}:\n${lines}\n\nWho got dropped? Make yours:`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl(state))}`,
      "_blank",
      "noopener",
    );
  }

  async function copyLink() {
    if (!guard()) return;
    try {
      await navigator.clipboard.writeText(shareUrl(state));
      showToast("Link copied. Your eight is inside it.");
    } catch {
      window.prompt("Copy your link:", shareUrl(state));
    }
  }

  return (
    <div className="wrap">
      <header>
        <a className="logo" href="./">
          <span className="mark">八</span>
          hachi<small>.lol</small>
        </a>
        <div className="no-ninth">No ninth place.</div>
      </header>

      <section className="hero">
        <h1>
          Eight seats.
          <br />
          <span className="eight">Everyone else got dropped.</span>
        </h1>
        <p className="sub">
          You already have a ranking in your head. Hachi makes you pick eight and post
          it. The name you leave out is the one people will ask about.
        </p>
        <p className="plain">No wallet. No connect button. You type names, you get a card.</p>
      </section>

      <section className="steps" aria-label="How it works">
        <div className="step">
          <span className="step-n">1</span>
          <h2>Pick a category</h2>
          <p>Bags, projects, builders or calls.</p>
        </div>
        <div className="step">
          <span className="step-n">2</span>
          <h2>Name your eight</h2>
          <p>Type them in, or tap a suggestion. Order matters.</p>
        </div>
        <div className="step">
          <span className="step-n">3</span>
          <h2>Post the card</h2>
          <p>Share on X or download the image. Anyone with your link can remix it.</p>
        </div>
      </section>

      {shared && (
        <p className="notice">
          You are looking at {state.name.trim() || cleanHandle(state.handle)}&rsquo;s
          eight. Change anything below and it becomes yours.
        </p>
      )}

      <main className="grid">
        <section className="panel" aria-label="Build your eight">
          <p className="label">Step 1 · Whose eight is this?</p>
          <div className="row2">
            <label className="field">
              <span>Your name, for the card</span>
              <input
                type="text"
                maxLength={32}
                placeholder="e.g. Sage"
                autoComplete="off"
                value={state.name}
                onChange={(event) => {
                  update({ name: event.target.value });
                  setShared(false);
                }}
              />
            </label>
            <label className="field">
              <span>Your X handle, optional</span>
              <input
                type="text"
                maxLength={24}
                placeholder="@handle"
                autoComplete="off"
                value={state.handle}
                onChange={(event) => update({ handle: event.target.value })}
              />
            </label>
          </div>

          <p className="label spaced">Step 2 · What are you ranking?</p>
          <div className="pills" role="group" aria-label="Category">
            {CATEGORIES.map((category: Category) => (
              <button
                key={category}
                className="pill"
                aria-pressed={category === state.category}
                onClick={() => update({ category })}
              >
                {category}
              </button>
            ))}
          </div>
          <p className="help">{CATEGORY_HELP[state.category]}</p>

          <p className="label spaced">
            Step 3 · Name your eight seats{" "}
            <span className="count">
              {filled} of 8 seated
            </span>
          </p>
          <div className="chips" aria-label="Tap to add">
            {SUGGESTIONS[state.category].map((name) => {
              const seated = state.items.some(
                (item) => item.trim().toLowerCase() === name.toLowerCase(),
              );
              return (
                <button
                  key={name}
                  className="chip"
                  disabled={seated}
                  onClick={() => addSuggestion(name)}
                >
                  {seated ? "✓ " : "+ "}
                  {name}
                </button>
              );
            })}
          </div>

          <ol className="slots">
            {state.items.map((item, i) => (
              <li
                key={i}
                className="slot"
                draggable
                onDragStart={(event) => {
                  dragFrom.current = i;
                  event.dataTransfer.effectAllowed = "move";
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  if (dragFrom.current !== null) move(dragFrom.current, i);
                  dragFrom.current = null;
                }}
              >
                <div className="rank" title="Drag to reorder">
                  {i + 1}
                </div>
                <input
                  type="text"
                  maxLength={40}
                  value={item}
                  placeholder={seatPlaceholder(state.category, i)}
                  aria-label={`Seat ${i + 1}`}
                  onChange={(event) => setItem(i, event.target.value)}
                />
                <div className="moves">
                  <button
                    className="move"
                    aria-label="Move up"
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    className="move"
                    aria-label="Move down"
                    disabled={i === 7}
                    onClick={() => move(i, i + 1)}
                  >
                    ↓
                  </button>
                  <button
                    className="move"
                    aria-label={`Drop seat ${i + 1}`}
                    disabled={!item.trim()}
                    onClick={() => dropSeat(i)}
                  >
                    ×
                  </button>
                </div>
              </li>
            ))}
          </ol>

          <div className="progress" aria-hidden="true">
            <div style={{ width: `${(filled / 8) * 100}%` }} />
          </div>
          <p className="status">
            {filled === 8
              ? problem || "All eight seated. Post it."
              : `${8 - filled} seat${8 - filled === 1 ? "" : "s"} left.`}
          </p>

          <div className="actions">
            <button className="primary" onClick={shareOnX}>
              Share on X
            </button>
            <button
              className="ghost"
              onClick={() => {
                if (guard()) {
                  downloadCard(state);
                  showToast("Card downloaded.");
                }
              }}
            >
              Download card
            </button>
            <button className="ghost" onClick={copyLink}>
              Copy link
            </button>
          </div>
          <div className="actions">
            <button
              className="ghost"
              onClick={() => update({ items: [...EXAMPLES[state.category]] })}
            >
              Load an example
            </button>
            <button
              className="ghost"
              onClick={() => {
                update({ items: Array(8).fill("") });
                setShared(false);
                history.replaceState(null, "", location.pathname);
              }}
            >
              Clear the seats
            </button>
          </div>

          <p className="hint">
            Drag a seat number to reorder. Nothing leaves your browser until you share
            the link.
          </p>
        </section>

        <section className="card-col">
          <p className="label">Your card, live</p>
          <Card state={state} />
        </section>
      </main>

      <section className="story">
        <h2>Why eight?</h2>
        <p>
          Ten is a list. Five is easy. Eight is where somebody you rate ends up ninth.
        </p>
        <p>
          Hachi (八) means eight. No token, no wallet, no account. Your ranking, on a
          card, in public.
        </p>
      </section>

      <footer>
        <span>hachi.lol · eight seats, no ninth place</span>
        <span>Built for arguments, not advice.</span>
      </footer>

      <div className={`toast${toast ? " show" : ""}`} role="status">
        {toast}
      </div>
    </div>
  );
}
