import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { PartyPopper, Sparkles, Volume2, VolumeX } from "lucide-react";
import { Chimes } from "@/lib/noel/chimes";
import { NoelEngine, type Intensity } from "@/lib/noel/engine";

const MODES: Array<{ id: Intensity; label: string }> = [
  { id: "hush", label: "星辉" },
  { id: "festival", label: "盛典" },
  { id: "carnival", label: "狂欢" },
];

const BLESSINGS = [
  "愿每一盏灯，都照见你想去的地方",
  "把冬天点成一场彩色的烟火",
  "心愿升空，光芒落地",
  "愿你被温柔与热闹同时拥抱",
  "今夜，所有颜色都为你亮着",
  "雪落无声，心却轰鸣",
  "礼物可以迟一点，快乐不要",
  "Merry, bright, and wildly colorful",
];

type Wish = { id: number; text: string };

function nextMark(now: Date) {
  const y = now.getFullYear();
  const christmas = new Date(y, 11, 25, 0, 0, 0, 0);
  const boxing = new Date(y, 11, 26, 0, 0, 0, 0);
  const newYear = new Date(y + 1, 0, 1, 0, 0, 0, 0);
  if (now >= christmas && now < boxing) {
    return { label: "圣诞快乐", target: boxing, celebrate: true };
  }
  if (now < christmas) return { label: "距离圣诞", target: christmas, celebrate: false };
  if (now < newYear) return { label: "距离新年", target: newYear, celebrate: false };
  return { label: "距离圣诞", target: new Date(y + 1, 11, 25, 0, 0, 0, 0), celebrate: false };
}

function parts(ms: number) {
  const safe = Math.max(0, ms);
  const day = Math.floor(safe / 86400000);
  const hour = Math.floor((safe % 86400000) / 3600000);
  const minute = Math.floor((safe % 3600000) / 60000);
  const second = Math.floor((safe % 60000) / 1000);
  return [
    { n: String(day).padStart(2, "0"), u: "天" },
    { n: String(hour).padStart(2, "0"), u: "时" },
    { n: String(minute).padStart(2, "0"), u: "分" },
    { n: String(second).padStart(2, "0"), u: "秒" },
  ];
}

export function NoelStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<NoelEngine | null>(null);
  const chimesRef = useRef<Chimes | null>(null);
  const [mode, setMode] = useState<Intensity>("festival");
  const [sound, setSound] = useState(false);
  const [wishText, setWishText] = useState("");
  const [wish, setWish] = useState<Wish | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const clock = window.setInterval(tick, 250);
    return () => window.clearInterval(clock);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new NoelEngine(canvas);
    const chimes = new Chimes();
    engineRef.current = engine;
    chimesRef.current = chimes;
    const onKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (event.code === "Space") {
        event.preventDefault();
        engine.finale();
        chimes.flourish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      engine.destroy();
      chimes.stop();
      engineRef.current = null;
      chimesRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setIntensity(mode);
  }, [mode]);

  useEffect(() => {
    if (!wish) return;
    const id = window.setTimeout(() => setWish(null), 3600);
    return () => window.clearTimeout(id);
  }, [wish]);

  function point(event: PointerEvent<HTMLElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("[data-ui]")) return;
    const p = point(event);
    if (!p) return;
    engineRef.current?.launchAt(p.x, p.y);
    chimesRef.current?.tap();
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("[data-ui]")) return;
    const p = point(event);
    if (!p) return;
    engineRef.current?.pointer(p.x, p.y);
  }

  function ignite(event: FormEvent) {
    event.preventDefault();
    const typed = wishText.trim();
    const text = typed || BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
    setWishText("");
    setWish({ id: Date.now(), text });
    engineRef.current?.wish();
    chimesRef.current?.flourish();
  }

  const mark = now == null ? null : nextMark(new Date(now));
  const ticks = mark ? parts(mark.target.getTime() - (now ?? 0)) : parts(0);

  return (
    <main className="stage" onPointerDown={onPointerDown} onPointerMove={onPointerMove}>
      <canvas ref={canvasRef} className="sky" aria-hidden="true" />
      <div className="veil">
        <header className="mast">
          <p className="kicker">CHROMATIC NOEL</p>
          <h1 className="noel-display">万彩圣诞</h1>
          <p className="tagline">雪、极光，和不肯熄灭的颜色</p>
          <div className="jewel-row" aria-hidden="true">
            <i /><i /><i /><i /><i /><i /><i /><i /><i />
          </div>
          {mark?.celebrate ? (
            <p className="arrived">今天是圣诞节</p>
          ) : (
            <div>
              <p className="clock-label">{mark ? mark.label : "距离圣诞"}</p>
              <div className="ticks" aria-label={mark ? `${mark.label}倒计时` : "倒计时"}>
                {ticks.map((tick) => (
                  <div key={tick.u} className="tick-cell">
                    <b>{now == null ? "--" : tick.n}</b>
                    <span>{tick.u}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </header>

        {wish ? (
          <p key={wish.id} className="wish-banner" role="status">
            {wish.text}
          </p>
        ) : null}

        <footer className="dock" data-ui="true">
          <div className="spectrum" aria-hidden="true" />
          <p className="hint">轻点夜空放烟花 · 空格键绽放全场</p>
          <div className="dock-card">
            <div className="dock-row">
              <div className="mode-switch" role="radiogroup" aria-label="夜空强度">
                {MODES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={mode === item.id}
                    className={mode === item.id ? "is-on" : undefined}
                    onClick={() => setMode(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-pressed={sound}
                onClick={() => setSound(chimesRef.current?.toggle() ?? false)}
              >
                {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
                铃音
              </button>
              <button
                type="button"
                className="gold-btn"
                onClick={() => {
                  engineRef.current?.finale();
                  chimesRef.current?.flourish();
                }}
              >
                <PartyPopper size={18} />
                绽放
              </button>
            </div>
            <form className="wish-form" onSubmit={ignite}>
              <input
                value={wishText}
                maxLength={28}
                placeholder="写下心愿，交给烟火"
                aria-label="心愿"
                onChange={(event) => setWishText(event.target.value)}
              />
              <button type="submit">
                <Sparkles size={18} />
                点燃
              </button>
            </form>
          </div>
        </footer>
      </div>
    </main>
  );
}
