"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * "Listen" button + reader bar. Reads the page aloud with the browser's own
 * text-to-speech (Web Speech API), so it costs nothing and needs no server.
 *
 * What gets read: every element marked with `data-speak` (or the headings,
 * paragraphs, list items and captions inside it). Anything inside
 * `data-speak-skip` is left out (e.g. references, navigation).
 */

const BLOCKS = "h1, h2, h3, h4, h5, p, li, figcaption, blockquote, dt, dd";
const RATES = [0.75, 1, 1.25, 1.5, 1.75];
const MAX_CHUNK = 220; // long utterances get cut off in some browsers, so speak sentence-sized pieces
const PREF_KEY = "ksp-read-aloud";

type Block = { el: HTMLElement; chunks: string[] };
type Status = "idle" | "playing" | "paused";

function cleanText(el: HTMLElement): string {
  const c = el.cloneNode(true) as HTMLElement;
  // Citation numbers, hidden decorations and buttons are noise when spoken.
  c.querySelectorAll("sup, [aria-hidden='true'], button, script, style, .no-speak").forEach((n) => n.remove());
  return (c.textContent || "").replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1").trim();
}

function chunk(text: string): string[] {
  const sentences = text.match(/[^.!?]+(?:[.!?]+["')\]]*|$)\s*/g) || [text];
  const out: string[] = [];
  let cur = "";
  const push = (s: string) => { if (s.trim()) out.push(s.trim()); };
  for (const s of sentences) {
    if ((cur + s).length <= MAX_CHUNK) { cur += s; continue; }
    push(cur); cur = "";
    if (s.length <= MAX_CHUNK) { cur = s; continue; }
    // A very long sentence: break at commas or spaces.
    let rest = s;
    while (rest.length > MAX_CHUNK) {
      let cut = rest.lastIndexOf(", ", MAX_CHUNK);
      if (cut < MAX_CHUNK / 2) cut = rest.lastIndexOf(" ", MAX_CHUNK);
      if (cut <= 0) cut = MAX_CHUNK;
      push(rest.slice(0, cut + 1));
      rest = rest.slice(cut + 1);
    }
    cur = rest;
  }
  push(cur);
  return out;
}

function collectBlocks(): Block[] {
  const found: HTMLElement[] = [];
  document.querySelectorAll<HTMLElement>("[data-speak]").forEach((root) => {
    if (root.matches(BLOCKS)) found.push(root);
    else root.querySelectorAll<HTMLElement>(BLOCKS).forEach((el) => found.push(el));
  });
  const set = new Set(found);
  return found
    .filter((el) => !el.closest("[data-speak-skip], table, .no-print"))
    // Keep the outermost block only (a list item that contains paragraphs is read once).
    .filter((el) => { for (let p = el.parentElement; p; p = p.parentElement) if (set.has(p)) return false; return true; })
    .filter((el) => el.offsetParent !== null || el.getClientRects().length > 0)
    .map((el) => ({ el, chunks: chunk(cleanText(el)) }))
    .filter((b) => b.chunks.length > 0);
}

function loadPrefs(): { rate?: number; voice?: string } {
  try { return JSON.parse(localStorage.getItem(PREF_KEY) || "{}"); } catch { return {}; }
}
function savePrefs(p: { rate: number; voice: string }) {
  try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch { /* private mode */ }
}

function pickDefaultVoice(voices: SpeechSynthesisVoice[]): string {
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const pool = en.length ? en : voices;
  const best =
    pool.find((v) => /en[-_]in/i.test(v.lang) && /natural|online|google/i.test(v.name)) ||
    pool.find((v) => /natural|online/i.test(v.name)) ||
    pool.find((v) => /en[-_]in/i.test(v.lang)) ||
    pool.find((v) => v.default) ||
    pool[0];
  return best?.voiceURI || "";
}

export default function ReadAloud({ label = "Listen", what = "article" }: { label?: string; what?: string }) {
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [pos, setPos] = useState({ block: 0, total: 0 });
  const [rate, setRate] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");

  const blocks = useRef<Block[]>([]);
  const at = useRef({ block: 0, chunk: 0 });
  const token = useRef(0); // ignores events from utterances we already cancelled
  const settings = useRef({ rate: 1, voice: null as SpeechSynthesisVoice | null });
  const lit = useRef<HTMLElement | null>(null);
  const playBtn = useRef<HTMLButtonElement>(null);
  const speakNext = useRef<(block: number, chunk: number) => void>(() => {});

  // Feature check + voices (they load asynchronously in Chrome).
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
    const synth = window.speechSynthesis;
    const prefs = loadPrefs();
    const load = () => {
      const all = synth.getVoices();
      if (!all.length) return;
      const en = all.filter((v) => v.lang.toLowerCase().startsWith("en"));
      const list = (en.length ? en : all).slice().sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
      setVoices(list);
      setVoiceURI((cur) => cur || (prefs.voice && all.some((v) => v.voiceURI === prefs.voice) ? prefs.voice : pickDefaultVoice(all)));
    };
    /* eslint-disable react-hooks/set-state-in-effect -- reading browser-only capabilities after mount */
    setSupported(true);
    if (prefs.rate && RATES.includes(prefs.rate)) setRate(prefs.rate);
    /* eslint-enable react-hooks/set-state-in-effect */
    load();
    synth.addEventListener("voiceschanged", load);
    const stopAll = () => synth.cancel();
    window.addEventListener("pagehide", stopAll);
    return () => {
      synth.removeEventListener("voiceschanged", load);
      window.removeEventListener("pagehide", stopAll);
      // eslint-disable-next-line react-hooks/exhaustive-deps -- a plain counter, not a DOM ref
      token.current++;
      synth.cancel();
      lit.current?.classList.remove("is-speaking");
      document.body.classList.remove("reader-open");
    };
  }, []);

  useEffect(() => {
    settings.current = { rate, voice: voices.find((v) => v.voiceURI === voiceURI) || null };
    if (voiceURI) savePrefs({ rate, voice: voiceURI });
  }, [rate, voiceURI, voices]);

  const highlight = useCallback((el: HTMLElement | null) => {
    if (lit.current === el) return;
    lit.current?.classList.remove("is-speaking");
    lit.current = el;
    if (!el) return;
    el.classList.add("is-speaking");
    const r = el.getBoundingClientRect();
    if (r.top < 100 || r.bottom > window.innerHeight - 110) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }
  }, []);

  const finish = useCallback(() => {
    token.current++;
    window.speechSynthesis.cancel();
    highlight(null);
    at.current = { block: 0, chunk: 0 };
    setStatus("idle");
    setPos((p) => ({ ...p, block: 0 }));
    document.body.classList.remove("reader-open");
  }, [highlight]);

  const speakAt = useCallback((block: number, chunkIdx: number) => {
    const synth = window.speechSynthesis;
    const list = blocks.current;
    if (block >= list.length) { finish(); return; }
    at.current = { block, chunk: chunkIdx };
    setPos({ block, total: list.length });
    highlight(list[block].el);
    const my = ++token.current;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(list[block].chunks[chunkIdx]);
    const { rate: r, voice } = settings.current;
    u.rate = r;
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = document.documentElement.lang || "en";
    const next = () => {
      if (my !== token.current) return;
      if (chunkIdx + 1 < list[block].chunks.length) speakNext.current(block, chunkIdx + 1);
      else speakNext.current(block + 1, 0);
    };
    u.onend = next;
    u.onerror = (e) => {
      if (e.error === "interrupted" || e.error === "canceled") return;
      next(); // skip a piece the voice could not say rather than stopping altogether
    };
    // Chrome sometimes drops an utterance queued in the same tick as cancel().
    setTimeout(() => { if (my === token.current) synth.speak(u); }, 40);
    setStatus("playing");
  }, [finish, highlight]);
  useEffect(() => { speakNext.current = speakAt; }, [speakAt]);

  const start = () => {
    blocks.current = collectBlocks();
    if (!blocks.current.length) return;
    document.body.classList.add("reader-open");
    speakAt(0, 0);
    // Keep keyboard focus on the reader controls once the bar appears.
    setTimeout(() => playBtn.current?.focus(), 60);
  };
  const pause = () => { token.current++; window.speechSynthesis.cancel(); setStatus("paused"); };
  const resume = () => speakAt(at.current.block, at.current.chunk);
  const jump = (delta: number) => {
    const n = Math.min(Math.max(at.current.block + delta, 0), blocks.current.length - 1);
    if (status === "playing") speakAt(n, 0);
    else { at.current = { block: n, chunk: 0 }; setPos((p) => ({ ...p, block: n })); highlight(blocks.current[n].el); }
  };

  // A new speed or voice applies straight away, restarting the current sentence.
  const restartIfPlaying = () => { if (status === "playing") setTimeout(() => speakAt(at.current.block, at.current.chunk), 0); };

  if (!supported) return null;
  const active = status !== "idle";

  return (
    <>
      <button
        type="button"
        className="btn btn--ghost listen-btn no-print"
        onClick={() => (active ? (status === "playing" ? pause() : resume()) : start())}
        aria-label={active ? (status === "playing" ? `Pause reading the ${what}` : `Resume reading the ${what}`) : `Listen to this ${what} read aloud`}
      >
        <span aria-hidden="true" className="listen-btn__icon">{status === "playing" ? "❚❚" : "🔊"}</span>
        {active ? (status === "playing" ? "Pause" : "Resume") : label}
      </button>

      {active ? (
        <div className="reader-bar no-print" role="region" aria-label={`Read-aloud controls for this ${what}`}>
          <div className="reader-bar__inner">
            <div className="reader-bar__btns">
              <button type="button" className="reader-bar__btn" onClick={() => jump(-1)} aria-label="Previous paragraph" title="Previous paragraph">⏮</button>
              <button
                ref={playBtn} type="button" className="reader-bar__btn reader-bar__btn--main"
                onClick={() => (status === "playing" ? pause() : resume())}
                aria-label={status === "playing" ? "Pause" : "Play"}
              >
                {status === "playing" ? "❚❚" : "▶"}
              </button>
              <button type="button" className="reader-bar__btn" onClick={() => jump(1)} aria-label="Next paragraph" title="Next paragraph">⏭</button>
              <button type="button" className="reader-bar__btn" onClick={finish} aria-label="Stop reading" title="Stop">■</button>
            </div>
            <p className="reader-bar__status" aria-live="polite">
              <strong>{status === "playing" ? "Reading aloud" : "Paused"}</strong>
              <span>Part {pos.block + 1} of {pos.total}</span>
            </p>
            <div className="reader-bar__opts">
              <label>
                <span>Speed</span>
                <select value={rate} onChange={(e) => { setRate(Number(e.target.value)); settings.current.rate = Number(e.target.value); restartIfPlaying(); }}>
                  {RATES.map((r) => <option key={r} value={r}>{r === 1 ? "Normal" : `${r}×`}</option>)}
                </select>
              </label>
              {voices.length > 1 ? (
                <label>
                  <span>Voice</span>
                  <select
                    value={voiceURI}
                    onChange={(e) => {
                      setVoiceURI(e.target.value);
                      settings.current.voice = voices.find((v) => v.voiceURI === e.target.value) || null;
                      restartIfPlaying();
                    }}
                  >
                    {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name.replace(/^(Microsoft|Google)\s+/, "").replace(/\s*-\s*English.*$/, "")} ({v.lang})</option>)}
                  </select>
                </label>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
