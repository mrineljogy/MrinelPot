import { useEffect, useRef, useState } from "react";
import { playPortfolioSound } from "@/lib/portfolio-sounds";

const buttonClass = "rounded-xl border border-violet-200/20 bg-violet-200/[0.08] px-4 py-2.5 text-sm text-violet-50 transition hover:bg-violet-200/[0.16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-200";
const statClass = "font-mono text-xs uppercase tracking-[0.14em] text-white/50";

export function BugWhack() {
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");
  const [bugs, setBugs] = useState<("bug" | "coffee" | null)[]>(Array(9).fill(null));
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(30);
  const [hitFlash, setHit] = useState<boolean[]>(Array(9).fill(false));
  const scoreRef = useRef(0);
  const endsAt = useRef(0);
  const flashTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(flashTimer.current), []);

  useEffect(() => {
    if (phase !== "playing") return;
    const clock = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt.current - performance.now()) / 1000));
      setTime(remaining);
      if (remaining === 0) { setPhase("over"); setBugs(Array(9).fill(null)); }
    }, 100);
    let alive = true;
    let hideTimer = 0;
    const spawn = () => {
      if (!alive) return;
      const cell = Math.floor(Math.random() * 9);
      const kind = Math.random() < 0.2 ? "coffee" : "bug";
      setBugs((old) => old.map((item, i) => i === cell ? kind : item));
      hideTimer = window.setTimeout(() => setBugs((old) => old.map((item, i) => i === cell ? null : item)), 850);
      window.setTimeout(spawn, 520);
    };
    spawn();
    return () => { alive = false; window.clearInterval(clock); window.clearTimeout(hideTimer); };
  }, [phase]);

  const start = () => { scoreRef.current = 0; endsAt.current = performance.now() + 30_000; setScore(0); setTime(30); setHit(Array(9).fill(false)); setBugs(Array(9).fill(null)); setPhase("playing"); };
  const hit = (index: number) => {
    const target = bugs[index];
    if (phase !== "playing" || !target) return;
    setBugs((old) => old.map((item, i) => i === index ? null : item));
    playPortfolioSound(target === "bug" ? "match" : "warning");
    if (target === "bug") {
      setHit((old) => old.map((value, i) => i === index ? true : value));
      window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setHit((old) => old.map((value, i) => i === index ? false : value)), 820);
    }
    scoreRef.current = Math.max(0, scoreRef.current + (target === "bug" ? 1 : -2));
    setScore(scoreRef.current);
  };

  return <div className="mx-auto flex min-h-[calc(100dvh-76px)] max-w-xl flex-col justify-center px-5 py-10 sm:px-8">
    <div className="mb-5 flex items-center justify-between"><p className={statClass}>SCORE <b className="ml-2 text-2xl text-white">{score}</b></p><p className={statClass}>TIME <b className="ml-2 text-2xl text-white">{time}s</b></p></div>
    <p className="mb-4 text-sm text-white/55">Squash the bugs. Spare the coffee.</p>
    <div className="grid grid-cols-3 gap-3 rounded-3xl border border-white/10 bg-black/20 p-4 sm:gap-4 sm:p-6" role="group" aria-label="Bug Whack board">
      {bugs.map((bug, index) => <button key={index} onClick={() => hit(index)} disabled={phase !== "playing"} aria-label={bug ? (bug === "bug" ? "Squash bug" : "Coffee, leave it") : "Empty spot"} className={`bug-whack-cell grid aspect-square place-items-center rounded-2xl border text-4xl transition disabled:cursor-default sm:text-5xl ${hitFlash[index] ? "bug-whack-cell-hit ring-2 ring-rose-300/90 shadow-[0_0_55px_14px_rgba(244,63,94,.82),inset_0_0_42px_rgba(255,255,255,.5)]" : "border-violet-200/15 bg-[#171224]/90 text-violet-100 shadow-[inset_0_0_22px_rgba(139,92,246,.045)] hover:border-violet-200/40 hover:bg-[#201832]"}`}>{bug === "bug" ? "🐛" : bug === "coffee" ? "☕" : <span className="text-xl text-white/10">·</span>}</button>)}
    </div>
    <div className="mt-5 flex items-center justify-between"><p className="text-sm text-white/50" aria-live="polite">{phase === "over" ? `Time! You squashed ${score} bugs.` : "Coffee costs 2 points."}</p>{phase !== "playing" && <button className={buttonClass} onClick={start}>{phase === "over" ? "Play again" : "Start game"}</button>}</div>
  </div>;
}

type Drop = { x: number; y: number; kind: "bean" | "treat" | "bug" };
export function CoffeeCatch() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef({ x: 240, target: 240, drops: [] as Drop[], lives: 3, score: 0 });
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);

  useEffect(() => {
    if (phase !== "playing") return;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    let frame = 0; let last = performance.now(); let elapsed = 0; let spawn = 0;
    const draw = (now: number) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; elapsed += dt; spawn -= dt;
      const g = game.current;
      if (spawn <= 0) { spawn = Math.max(.28, .75 - elapsed * .008); const r = Math.random(); g.drops.push({ x: 20 + Math.random() * 440, y: -15, kind: r < Math.min(.32, .12 + elapsed * .003) ? "bug" : r < .23 ? "treat" : "bean" }); }
      g.x += (g.target - g.x) * Math.min(1, dt * 14);
      for (const d of g.drops) d.y += (125 + elapsed * 4) * dt;
      g.drops = g.drops.filter((d) => {
        if (d.y > 270 && d.y < 314 && Math.abs(d.x - g.x) < 47) {
          if (d.kind === "bug") { playPortfolioSound("warning"); g.lives--; setLives(g.lives); } else { playPortfolioSound("match"); g.score += d.kind === "treat" ? 3 : 1; setScore(g.score); }
          return false;
        }
        return d.y < 355;
      });
      ctx.clearRect(0, 0, 480, 340); ctx.fillStyle = "#110d19"; ctx.fillRect(0, 0, 480, 340);
      ctx.strokeStyle = "rgba(196,181,253,.09)"; ctx.lineWidth = 1;
      for (let x = 0; x < 480; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 340); ctx.stroke(); }
      for (let y = 0; y < 340; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(480, y); ctx.stroke(); }
      g.drops.forEach((d) => { ctx.font = "25px system-ui"; ctx.textAlign = "center"; ctx.fillText(d.kind === "bug" ? "🐛" : d.kind === "treat" ? "🥐" : "🫘", d.x, d.y); });
      ctx.fillStyle = "#c4b5fd"; ctx.strokeStyle = "#ede9fe"; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(g.x - 37, 285, 74, 34, 8); ctx.fill(); ctx.stroke(); ctx.font = "17px system-ui"; ctx.textAlign = "center"; ctx.fillText("☕", g.x, 308);
      if (g.lives <= 0) { setPhase("over"); return; }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const start = () => { game.current = { x: 240, target: 240, drops: [], lives: 3, score: 0 }; setScore(0); setLives(3); setPhase("playing"); };
  return <div className="mx-auto flex min-h-[calc(100dvh-76px)] max-w-2xl flex-col justify-center px-5 py-10 sm:px-8">
    <div className="mb-4 flex justify-between"><p className={statClass}>SCORE <b className="ml-2 text-xl text-white">{score}</b></p><p className={statClass}>LIVES <b className="ml-2 text-xl text-rose-200">{"♥".repeat(lives)}{"♡".repeat(3-lives)}</b></p></div>
    <div className="relative overflow-hidden rounded-2xl border border-violet-200/20 bg-[#110d19]"><canvas ref={canvas} width={480} height={340} tabIndex={0} aria-label="Coffee Catch game. Move the cup with mouse, touch, or arrow keys." onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); game.current.target = (e.clientX - r.left) / r.width * 480; }} onKeyDown={(e) => { if (e.key === "ArrowLeft") game.current.target -= 42; if (e.key === "ArrowRight") game.current.target += 42; }} className="block aspect-[480/340] w-full touch-none" />{phase !== "playing" && <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b0813]/85 p-6 text-center backdrop-blur-sm"><h2 className="mb-2 font-serif text-3xl text-white">{phase === "over" ? "Game over" : "Coffee Catch"}</h2><p className="mb-5 max-w-sm text-sm text-white/60">Catch beans and croissants, dodge bugs. Move with your pointer or arrow keys.</p><button className={buttonClass} onClick={start}>{phase === "over" ? "Play again" : "Start game"}</button></div>}</div>
  </div>;
}

const faces = ["React", "Node.js", "SQL", "AWS", "Git", "Python", "Tailwind", "☕ Coffee"];
type MemoryCard = { id: number; face: string };
const deck = (): MemoryCard[] => faces.flatMap((face, i) => [{ id: i * 2, face }, { id: i * 2 + 1, face }]);
function shuffledDeck() { const cards = deck(); for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; } return cards; }
export function MemoryMatch() {
  const [cards, setCards] = useState(deck);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const locked = useRef(false);
  const timeout = useRef<number | undefined>(undefined);
  const won = matched.length === faces.length;
  useEffect(() => () => window.clearTimeout(timeout.current), []);
  const start = () => { window.clearTimeout(timeout.current); locked.current = false; setCards(shuffledDeck()); setOpen([]); setMatched([]); setMoves(0); };
  const flip = (card: MemoryCard) => {
    if (locked.current || won || open.includes(card.id) || matched.includes(card.face)) return;
    const next = [...open, card.id]; setOpen(next);
    if (next.length !== 2) return;
    setMoves((n) => n + 1); locked.current = true;
    const first = cards.find((c) => c.id === next[0]);
    if (first?.face === card.face) timeout.current = window.setTimeout(() => { playPortfolioSound("match"); setMatched((m) => [...m, card.face]); setOpen([]); locked.current = false; }, 450);
    else timeout.current = window.setTimeout(() => { playPortfolioSound("warning"); setOpen([]); locked.current = false; }, 850);
  };
  return <div className="mx-auto flex min-h-[calc(100dvh-76px)] max-w-2xl flex-col justify-center px-5 py-10 sm:px-8">
    <div className="mb-4 flex items-center justify-between"><p className={statClass}>MOVES <b className="ml-2 text-xl text-white">{moves}</b></p><p className={statClass}>PAIRS <b className="ml-2 text-xl text-white">{matched.length}/8</b></p></div>
    <div className="grid grid-cols-4 gap-2.5 sm:gap-3" role="group" aria-label="Memory Match cards">{cards.map((card) => { const faceUp = open.includes(card.id) || matched.includes(card.face); return <button key={card.id} onClick={() => flip(card)} disabled={!won && (locked.current || false)} aria-label={faceUp ? card.face : "Hidden card"} aria-pressed={faceUp} className={`aspect-[1.05] rounded-xl border text-sm font-medium transition sm:rounded-2xl sm:text-base ${faceUp ? "border-violet-200/35 bg-violet-300/15 text-violet-50" : "border-white/10 bg-white/[0.035] text-white/40 hover:border-violet-200/30 hover:bg-white/[0.07]"}`}>{faceUp ? card.face : "?"}</button>; })}</div>
    <div className="mt-5 flex items-center justify-between"><p className="text-sm text-white/55" aria-live="polite">{won ? `All pairs found in ${moves} moves!` : "Find all eight developer themed pairs."}</p><button className={buttonClass} onClick={start}>{won ? "Play again" : "Shuffle cards"}</button></div>
  </div>;
}

const cyberQuestions = [
  { topic: "ACCOUNT SECURITY", prompt: "Your phone gets repeated sign-in approval prompts while you are not logging in. What is the safest response?", options: ["Approve one to make them stop", "Deny every prompt, then secure the account through its official site", "Ignore the prompts and keep using the account"], answer: 1, explanation: "Repeated prompts can be an MFA fatigue attack. Deny them, change your password through a trusted route, and report the activity." },
  { topic: "SOCIAL ENGINEERING", prompt: "A caller claims to be IT and asks for the six-digit code you just received. What should you do?", options: ["Share it if they can confirm your employee number", "Read only the last three digits", "Never share it; contact IT through a number or channel you already trust"], answer: 2, explanation: "A one-time code can grant access to your account. Verify support requests using a known contact method." },
  { topic: "PHISHING", prompt: "A payroll email links to a page with a padlock, but the domain is slightly misspelled. What is the clue?", options: ["The padlock means the sender is verified", "The misspelled domain is suspicious; open payroll using a known bookmark", "It is safe if the company logo looks right"], answer: 1, explanation: "HTTPS encrypts the connection, but does not prove who owns the site. Check the address and navigate through a trusted bookmark." },
  { topic: "INCIDENT RESPONSE", prompt: "A work laptop shows a ransom note and files begin changing names. What is the best first move?", options: ["Disconnect it from the network and alert security from another device", "Plug in a backup drive to check if it works", "Delete the note and continue working"], answer: 0, explanation: "Disconnecting can limit spread. Contact your security team from a separate device and follow their response steps." },
  { topic: "QR SAFETY", prompt: "A lobby poster asks you to scan a QR code to reconnect to office Wi-Fi. What should you do?", options: ["Scan it and enter your password if asked", "Confirm the setup with official instructions or IT", "Trust it if the poster looks professionally printed"], answer: 1, explanation: "A QR code hides its destination. Confirm network setup through an official source before entering credentials." },
  { topic: "APP PERMISSIONS", prompt: "A calendar add-on requests permission to read and send all email, but you only need meeting times. What now?", options: ["Approve because it came from an app store", "Decline and find an approved tool with narrower access", "Approve it, then change your password"], answer: 1, explanation: "Grant an app only the access it needs. An app store listing does not make broad permissions appropriate." },
  { topic: "DEVICE SECURITY", prompt: "You find a USB drive labeled 'Payroll' in a shared workspace. What is the safest move?", options: ["Plug it in to identify the owner", "Give it to IT or security without connecting it", "Check it on a personal laptop first"], answer: 1, explanation: "Unknown USB devices can carry malware. Let IT or security inspect it using their safe handling process." },
  { topic: "PASSWORDS", prompt: "A service reports a breach, and you reused that password on two other accounts. What should you do?", options: ["Change it only on the breached service", "Change it everywhere it was reused and use unique passwords going forward", "Add a symbol to the old password"], answer: 1, explanation: "Change the exposed password anywhere it was reused. Unique passwords prevent one breach from unlocking other accounts." },
];

export function CyberQuiz({ onBlankExit }: { onBlankExit: () => void }) {
  const [question, setQuestion] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [phase, setPhase] = useState<"playing" | "result" | "disintegrating" | "blank">("playing");

  useEffect(() => {
    if (phase !== "result" || correct > 1) return;
    const timer = window.setTimeout(() => setPhase("disintegrating"), 2200);
    return () => window.clearTimeout(timer);
  }, [phase, correct]);
  useEffect(() => {
    if (phase !== "disintegrating") return;
    const timer = window.setTimeout(() => setPhase("blank"), 1500);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const current = cyberQuestions[question]!;
  const score = Math.round((correct / Math.max(question + (answered ? 1 : 0), 1)) * 100);
  const barColor = score < 40 ? "#fb7185" : score < 60 ? "#fb923c" : score < 75 ? "#facc15" : "#4ade80";
  const answerQuestion = () => {
    if (choice === null || answered) return;
    const isCorrect = choice === current.answer;
    playPortfolioSound(isCorrect ? "match" : "warning");
    if (isCorrect) setCorrect((count) => count + 1);
    setAnswered(true);
  };
  const advance = () => {
    if (!answered) return;
    if (question === cyberQuestions.length - 1) setPhase("result");
    else { setQuestion((n) => n + 1); setChoice(null); setAnswered(false); }
  };
  const restart = () => { setQuestion(0); setChoice(null); setAnswered(false); setCorrect(0); setPhase("playing"); };

  if (phase === "blank") return <button aria-label="Return to the games from the blank screen" onClick={onBlankExit} className="fixed inset-0 z-[100] h-full w-full cursor-default border-0 bg-black p-0" />;
  return (
    <div className="relative flex min-h-[calc(100dvh-76px)] items-center justify-center overflow-hidden px-5 py-10 sm:px-8">
      {phase === "disintegrating" && <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 grid grid-cols-10 grid-rows-10">{Array.from({ length: 100 }, (_, i) => <span key={i} className="quiz-fragment" style={{ animationDelay: `${((i * 37) % 280) / 1000}s` }} />)}</div>}
      {phase === "disintegrating" && <div className="absolute inset-0 z-10 animate-[quiz-darken_1.5s_ease-in_forwards] bg-black" />}
      <div className={`relative z-0 w-full max-w-2xl rounded-3xl border border-violet-200/15 bg-[#100c19]/95 p-6 shadow-[0_0_80px_rgba(139,92,246,.12)] sm:p-10 ${phase === "disintegrating" ? "quiz-disintegrate" : ""}`}>
        <div className="mb-7 flex items-center justify-between gap-3"><div><p className="mb-2 font-mono text-[10px] tracking-[0.2em] text-violet-200/70">CYBERSECURITY FIELD CHECK</p><p className="font-mono text-[9px] tracking-[0.16em] text-white/40">{phase === "playing" ? current.topic : "ASSESSMENT REPORT"}</p></div>{phase === "playing" && <span className="rounded-full border border-white/10 px-3 py-1.5 font-mono text-xs text-white/55">{String(question + 1).padStart(2, "0")} / 08</span>}</div>
        {phase === "result" ? <div className="py-4 text-center"><p className="mb-3 font-mono text-xs tracking-[0.2em] text-violet-200/70">FINAL SCORE · {correct}/8</p><div className="mx-auto mb-6 h-2.5 max-w-sm overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full transition-all" style={{ width: `${correct / 8 * 100}%`, backgroundColor: correct <= 1 ? "#fb7185" : correct <= 3 ? "#fb923c" : correct <= 5 ? "#facc15" : "#4ade80" }} /></div><h2 className="mb-3 font-serif text-3xl text-white">{correct >= 7 ? "Security instincts: sharp." : correct >= 4 ? "Good foundation. Keep practicing." : "A few habits need a refresh."}</h2><p className="mx-auto mb-7 max-w-lg text-sm leading-relaxed text-white/60">{correct <= 1 ? "The system is initiating a reset. Review the explanations next time and try again." : "You’ve seen the key move for each scenario. Revisit any topic that felt uncertain."}</p><button onClick={restart} className={buttonClass}>Run another check</button></div> : <>
          <div className="mb-2 flex items-center justify-between text-[10px] font-mono tracking-[0.12em] text-white/45"><span>ANSWER ACCURACY</span><span>{score}%</span></div>
          <div className="mb-7 h-2.5 overflow-hidden rounded-full bg-white/10" role="meter" aria-label="Answer accuracy" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score}><div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(score, 4)}%`, backgroundColor: barColor, boxShadow: `0 0 18px ${barColor}88` }} /></div>
          <h2 className="mb-6 font-serif text-2xl font-medium leading-snug text-white sm:text-3xl">{current.prompt}</h2>
          <div className="space-y-3">{current.options.map((option, index) => { const isAnswer = index === current.answer; const selected = choice === index; const reveal = answered && (isAnswer || selected); return <button key={option} disabled={answered} onClick={() => setChoice(index)} aria-pressed={selected} className={`w-full rounded-xl border px-4 py-3 text-left text-sm leading-relaxed transition ${reveal && isAnswer ? "border-emerald-300/45 bg-emerald-300/10 text-emerald-50" : reveal && selected ? "border-rose-300/45 bg-rose-300/10 text-rose-50" : selected ? "border-violet-200/60 bg-violet-300/15 text-white" : "border-white/10 bg-white/[0.025] text-white/65 hover:border-violet-200/30 hover:bg-white/[0.06]"}`}>{option}</button>; })}</div>
          {answered && <div className={`mt-5 rounded-xl border p-4 text-sm leading-relaxed ${choice === current.answer ? "border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-50/80" : "border-amber-200/20 bg-amber-200/[0.05] text-amber-50/80"}`} aria-live="polite"><b className="mr-2">{choice === current.answer ? "Correct." : "Good to know."}</b>{current.explanation}</div>}
          <div className="mt-7 flex items-center justify-between gap-4"><span className="text-xs text-white/40">{correct} correct so far</span>{answered ? <button onClick={advance} className={buttonClass}>{question === cyberQuestions.length - 1 ? "View results" : "Next scenario"}</button> : <button disabled={choice === null} onClick={answerQuestion} className={`${buttonClass} disabled:cursor-not-allowed disabled:opacity-35`}>Check answer</button>}</div>
        </>}
      </div>
    </div>
  );
}
