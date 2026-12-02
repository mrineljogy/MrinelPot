import { useState } from "react";
import { ArrowRight, BadgeHelp, Brain, Bug, ChevronLeft, Coffee, Fingerprint } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { BugWhack, CoffeeCatch, CyberQuiz, MemoryMatch } from "@/components/ArcadeGames";
import "@/components/ProjectCard.css";

type GameId = "whack" | "catch" | "memory" | "quiz";

const games: { id: GameId; name: string; tagline: string; description: string; icon: typeof Bug; badge: string }[] = [
  { id: "whack", name: "Bug Whack", tagline: "30-SECOND REACTION TEST", description: "Squash the bugs as they appear, but spare the coffee. How many can you catch before time runs out?", icon: Bug, badge: "ARCADE" },
  { id: "catch", name: "Coffee Catch", tagline: "ARCADE · QUICK REFLEXES", description: "Move your cup to catch coffee beans and croissants while dodging bugs. Three lives. Beat your high score.", icon: Coffee, badge: "ARCADE" },
  { id: "memory", name: "Memory Match", tagline: "DEVELOPER MEMORY PUZZLE", description: "Match pairs of familiar tech icons in as few moves as you can. A quick test for your pattern-spotting skills.", icon: Brain, badge: "PUZZLE" },
  { id: "quiz", name: "Cyber Check", tagline: "CYBERSECURITY KNOWLEDGE CHECK", description: "Answer eight quick security questions. Keep your score bar green—and avoid a system failure.", icon: BadgeHelp, badge: "QUIZ" },
];

export const Games = () => {
  const [openGame, setOpenGame] = useState<GameId | null>(null);
  const [flippedCard, setFlippedCard] = useState<GameId | null>(null);
  const activeGame = games.find((game) => game.id === openGame);

  return (
    <Dialog open={openGame !== null} onOpenChange={(open) => !open && setOpenGame(null)}>
      <section id="games" className="relative overflow-hidden px-6 py-24 sm:px-8 lg:px-12">
        <div className="pointer-events-none absolute -left-28 top-24 h-72 w-72 rounded-full bg-violet-500/10 blur-[100px]" />
        <div className="pointer-events-none absolute -right-20 bottom-8 h-64 w-64 rounded-full bg-cyan-400/[0.07] blur-[100px]" />
        <div className="relative container mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.28em] text-violet-300"><Fingerprint className="h-4 w-4" /> Play · Think · Take a break</p>
            <h2 className="text-5xl font-serif font-light sm:text-6xl md:text-7xl">Arcade</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {games.map((game, index) => {
              const Icon = game.icon;
              const isFlipped = flippedCard === game.id;
              return (
                <article key={game.id} className={`flip-card project-card-glow group ${isFlipped ? "flipped" : ""}`} onClick={() => setFlippedCard(isFlipped ? null : game.id)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setFlippedCard(isFlipped ? null : game.id); } }} aria-label={`${game.name}, click to flip`}>
                  <div className="flip-card-inner">
                    <div className="flip-card-front items-start justify-between p-7 text-left">
                      <div className="flex w-full items-center justify-between"><span className="font-mono text-[10px] tracking-[0.22em] text-white/45">GAME 0{index + 1}</span><span className="rounded-full border border-violet-200/20 bg-violet-300/[0.07] px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-violet-100/75">{game.badge}</span></div>
                      <div><span className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-200/20 bg-violet-300/[0.07] text-violet-200 shadow-[0_0_35px_rgba(139,92,246,.12)]"><Icon className="h-8 w-8" /></span><p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-white/40">{game.tagline}</p><h3 className="font-serif text-3xl font-medium text-white">{game.name}</h3></div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">Click to flip</p>
                    </div>
                    <div className="flip-card-back items-start justify-between p-7 text-left">
                      <div><span className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-violet-200/20 bg-violet-300/[0.07] text-violet-200"><Icon className="h-6 w-6" /></span><h3 className="mb-3 font-serif text-2xl font-semibold text-white">{game.name}</h3><p className="text-sm font-light leading-relaxed text-white/70">{game.description}</p></div>
                      <button onClick={(event) => { event.stopPropagation(); setOpenGame(game.id); }} className="flex w-full items-center justify-between rounded-xl border border-violet-200/20 bg-violet-200/[0.08] px-4 py-3 text-sm text-white transition hover:bg-violet-200/[0.15]"><span>Play game</span><ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <DialogContent className="games-popup-enter !fixed !inset-0 !left-0 !top-0 !z-[60] !m-0 !h-[100dvh] !max-h-[100dvh] !w-screen !max-w-none !translate-x-0 !translate-y-0 !gap-0 !overflow-y-auto !rounded-none !border-0 !bg-transparent !p-0 !shadow-none">
        {activeGame && <div className="min-h-[100dvh] bg-[#0b0813]/90" style={{ backgroundImage: "radial-gradient(ellipse at 15% 0%, rgba(107,72,192,.26), transparent 42%), radial-gradient(ellipse at 85% 72%, rgba(82,39,255,.16), transparent 46%), linear-gradient(145deg, rgba(11,8,19,.88), rgba(6,11,19,.9))" }}>
          <header className="sticky top-0 z-10 flex min-h-[76px] items-center gap-4 border-b border-violet-200/10 bg-[#0b0813]/65 px-5 pr-16 backdrop-blur-xl sm:px-8 sm:pr-20">
            <button onClick={() => setOpenGame(null)} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-violet-200/15 bg-violet-200/[0.045] px-3 py-2 text-xs text-violet-100/75 transition hover:bg-violet-200/10 hover:text-white" aria-label="Back to games"><ChevronLeft className="h-4 w-4" /><span className="hidden sm:inline">All games</span></button>
            <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-300/[0.08] text-violet-200"><activeGame.icon className="h-5 w-5" /></span><div><DialogTitle className="text-left font-serif text-lg font-medium text-foreground">{activeGame.name}</DialogTitle><DialogDescription className="mt-1 text-left font-mono text-[9px] tracking-[0.17em] text-foreground/45">{activeGame.tagline}</DialogDescription></div></div>
          </header>
          {activeGame.id === "whack" && <BugWhack />}
          {activeGame.id === "catch" && <CoffeeCatch />}
          {activeGame.id === "memory" && <MemoryMatch />}
          {activeGame.id === "quiz" && <CyberQuiz onBlankExit={() => setOpenGame(null)} />}
        </div>}
      </DialogContent>
    </Dialog>
  );
};
