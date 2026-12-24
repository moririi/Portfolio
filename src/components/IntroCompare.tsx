// TEMPORARY: a before/after switch for the intro. "Before" is the card as committed before the
// reference rework (IntroOld), "Now" is the current one. The choice is kept in localStorage and
// the page reloads so the chosen intro plays from the start. Delete with IntroOld.

const KEY = "shin-intro-ab";

export type IntroVariant = "old" | "new";

export function introVariant(): IntroVariant {
  try {
    return localStorage.getItem(KEY) === "old" ? "old" : "new";
  } catch {
    return "new";
  }
}

export default function IntroCompare() {
  const current = introVariant();
  const pick = (v: IntroVariant) => {
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* private mode: the reload still replays the intro */
    }
    window.scrollTo(0, 0);
    location.reload();
  };
  const opts: [IntroVariant, string][] = [
    ["old", "Before"],
    ["new", "Now"],
  ];

  return (
    <div
      role="group"
      aria-label="Compare intro designs"
      className="fixed top-20 right-[clamp(16px,4vw,56px)] z-[300] flex items-center gap-1 rounded-full border border-white/15 bg-black/65 p-1 text-small text-white shadow-[0_8px_24px_rgb(0_0_0/0.3)] backdrop-blur-md"
    >
      <span className="px-3 text-white/60">Intro</span>
      {opts.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={current === v}
          onClick={() => pick(v)}
          className={`min-h-10 rounded-full px-4 transition-colors duration-150 ${
            current === v ? "bg-white text-black" : "text-white/80 hover:bg-white/10 hover:text-white"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
