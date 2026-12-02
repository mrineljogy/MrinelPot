import { useEffect, useRef } from "react";

interface Walker {
  x: number;
  floor: number;
  depth: number;
  scale: number;
  direction: 1 | -1;
  speed: number;
  phase: number;
  outfit: string;
  isThreat: boolean;
  reaction: "normal" | "freeze" | "panic" | "flee";
  reactionTime: number;
  fleeDirection: 1 | -1;
}

const outfits = ["#73758f", "#627580", "#817992", "#596a77", "#7b847f", "#68647f"];

const createCrowd = (width: number, height: number): Walker[] => {
  const count = Math.max(12, Math.min(26, Math.round(width / 68)));
  const threatIndex = Math.floor(count * 0.58);

  return Array.from({ length: count }, (_, index) => {
    const depth = 0.2 + Math.random() * 0.8;
    const direction = Math.random() > 0.5 ? 1 : -1;
    return {
      x: Math.random() * width,
      floor: height * (0.56 + depth * 0.39),
      depth,
      scale: 0.9 + depth * 0.8,
      direction,
      speed: (22 + depth * 42) * (0.8 + Math.random() * 0.45),
      phase: Math.random() * Math.PI * 2,
      outfit: outfits[index % outfits.length],
      isThreat: index === threatIndex,
      reaction: "normal",
      reactionTime: 0,
      fleeDirection: direction,
    };
  });
};

const drawWalker = (ctx: CanvasRenderingContext2D, walker: Walker) => {
  const { x, floor, depth, scale, direction, phase, outfit, isThreat, reaction } = walker;
  const stride = Math.sin(phase) * (isThreat && reaction === "normal" ? 2 : 5);
  const bounce = Math.abs(Math.cos(phase)) * 1.4;
  const legColor = isThreat ? "#32131a" : "#242733";

  ctx.save();
  ctx.globalAlpha = 0.54 + depth * 0.42;
  ctx.translate(x, floor - bounce * scale);
  ctx.scale(scale * direction, scale * 1.14);
  if (isThreat && reaction === "normal") ctx.rotate(0.07 + Math.sin(phase * 0.5) * 0.045);
  if (isThreat && reaction === "panic") ctx.rotate(Math.sin(phase) * 0.08);

  // Soft pools of light make the crowd sit naturally in the dark scene.
  ctx.fillStyle = isThreat ? "rgba(239, 45, 65, 0.2)" : "rgba(144, 126, 205, 0.09)";
  ctx.beginPath();
  ctx.ellipse(0, -2, 18, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isThreat) {
    ctx.shadowColor = "rgba(248, 43, 64, 0.82)";
    ctx.shadowBlur = 13;
  }

  // Alternating legs and arms create a continuous walking stride.
  ctx.lineCap = "round";
  ctx.lineWidth = 4.4;
  ctx.strokeStyle = legColor;
  ctx.beginPath();
  ctx.moveTo(-4, -20);
  ctx.lineTo(-5 + stride, -9);
  ctx.lineTo(-6 + stride * 1.35, -1);
  ctx.moveTo(4, -20);
  ctx.lineTo(5 - stride, -9);
  ctx.lineTo(6 - stride * 1.35, -1);
  ctx.stroke();

  ctx.strokeStyle = isThreat ? "#a82131" : outfit;
  ctx.lineWidth = 3.7;
  ctx.beginPath();
  if (isThreat && reaction === "normal") {
    // Keep the intruder's arms close to the body for a furtive walk.
    ctx.moveTo(-8, -43); ctx.lineTo(-4 - stride * 0.35, -34); ctx.lineTo(-1 - stride * 0.4, -29);
    ctx.moveTo(8, -43); ctx.lineTo(4 + stride * 0.35, -34); ctx.lineTo(1 + stride * 0.4, -29);
  } else if (isThreat && reaction === "freeze") {
    ctx.moveTo(-8, -43); ctx.lineTo(-12, -53); ctx.lineTo(-10, -60);
    ctx.moveTo(8, -43); ctx.lineTo(12, -53); ctx.lineTo(10, -60);
  } else if (isThreat && reaction === "panic") {
    const wave = Math.sin(phase) * 11;
    ctx.moveTo(-8, -43); ctx.lineTo(-17 + wave, -54); ctx.lineTo(-20 - wave, -65);
    ctx.moveTo(8, -43); ctx.lineTo(17 - wave, -54); ctx.lineTo(20 + wave, -65);
  } else {
    const armSwing = reaction === "flee" ? stride * 1.4 : stride * 0.58;
    ctx.moveTo(-8, -43); ctx.lineTo(-11 - armSwing, -31); ctx.lineTo(-10 - armSwing * 1.3, -24);
    ctx.moveTo(8, -43); ctx.lineTo(11 + armSwing, -31); ctx.lineTo(10 + armSwing * 1.3, -24);
  }
  ctx.stroke();

  if (isThreat && (reaction === "freeze" || reaction === "panic")) {
    ctx.fillStyle = "#d74a5b";
    const handWave = reaction === "panic" ? Math.sin(phase * 1.4) * 5 : 0;
    ctx.beginPath(); ctx.arc(-20 + handWave, -65, 2.5, 0, Math.PI * 2); ctx.arc(20 - handWave, -65, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  // Jacket / hoodie silhouette.
  ctx.shadowBlur = isThreat ? 10 : 0;
  ctx.fillStyle = isThreat ? "#9e1d2d" : outfit;
  ctx.beginPath();
  ctx.moveTo(-8, -48);
  ctx.quadraticCurveTo(-11, -47, -12, -39);
  ctx.lineTo(-10, -24);
  ctx.quadraticCurveTo(0, -20, 10, -24);
  ctx.lineTo(12, -39);
  ctx.quadraticCurveTo(11, -47, 8, -48);
  ctx.lineTo(5, -51);
  ctx.lineTo(-5, -51);
  ctx.closePath();
  ctx.fill();

  // A single hood and dark face covering distinguish the intruder from the crowd.
  if (isThreat) {
    ctx.fillStyle = "#651722";
    ctx.beginPath();
    ctx.arc(0, -62, 10.2, Math.PI, Math.PI * 2);
    ctx.lineTo(9, -58);
    ctx.lineTo(-9, -58);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = isThreat ? "#28202a" : "#b8a5a2";
  ctx.beginPath();
  ctx.arc(0, -62, isThreat ? 7.3 : 7.5, 0, Math.PI * 2);
  ctx.fill();

  if (isThreat) {
    ctx.fillStyle = "#30151c";
    ctx.fillRect(-6.2, -61, 12.4, 4.8);
    ctx.fillStyle = "#ff5265";
    ctx.fillRect(-4.6, -59.2, 2.1, 1.2);
    ctx.fillRect(2.5, -59.2, 2.1, 1.2);
    // Small device held close to the body, without symbols or text.
    ctx.shadowBlur = 5;
    ctx.fillStyle = "#12131a";
    ctx.fillRect(9, -31, 5.5, 8);
    ctx.fillStyle = "#ff5265";
    ctx.fillRect(10.7, -29, 2.1, 1.2);
  }

  ctx.restore();
};

export const CrowdEnding = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [caughtCount, setCaughtCount] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let walkers: Walker[] = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let animationFrame = 0;
    let previousTime = 0;
    let stopped = false;

    const render = (delta: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(pixelRatio, pixelRatio);

      // Faint perspective traces add a quiet cyber atmosphere behind the crowd.
      const horizon = height * 0.57;
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(157, 138, 215, 0.075)";
      for (let line = 0; line < 7; line++) {
        const y = horizon + ((height - horizon) * line * line) / 49;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      for (let line = -8; line <= 8; line++) {
        ctx.beginPath();
        ctx.moveTo(width / 2 + line * 5, horizon);
        ctx.lineTo(width / 2 + line * width * 0.105, height);
        ctx.stroke();
      }

      walkers.sort((a, b) => a.floor - b.floor);
      walkers.forEach((walker) => {
        if (!reducedMotion.matches) {
          const margin = 24 * walker.scale;
          if (walker.reaction === "freeze") {
            walker.reactionTime -= delta;
            if (walker.reactionTime <= 0) { walker.reaction = "panic"; walker.reactionTime = 950; }
          } else if (walker.reaction === "panic") {
            walker.phase += delta * 0.075;
            walker.reactionTime -= delta;
            if (walker.reactionTime <= 0) { walker.reaction = "flee"; walker.reactionTime = 1750; }
          } else if (walker.reaction === "flee") {
            walker.x += walker.fleeDirection * walker.speed * 3.4 * delta / 1000;
            walker.phase += delta * 0.034;
            walker.reactionTime -= delta;
            if (walker.reactionTime <= 0 || walker.x < -margin || walker.x > width + margin) {
              walker.reaction = "normal";
              walker.direction = walker.fleeDirection;
              if (walker.x < -margin) walker.x = width + margin;
              if (walker.x > width + margin) walker.x = -margin;
            }
          } else {
            walker.x += walker.direction * walker.speed * delta / 1000;
            walker.phase += delta * (walker.isThreat ? 0.007 : 0.011);
            if (walker.direction > 0 && walker.x > width + margin) walker.x = -margin;
            if (walker.direction < 0 && walker.x < -margin) walker.x = width + margin;
          }
        }
        drawWalker(ctx, walker);
      });

      ctx.restore();
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      walkers = createCrowd(width, height);
      render(0);
    };

    const animate = (time: number) => {
      if (stopped || document.hidden) return;
      const delta = previousTime ? Math.min(time - previousTime, 40) : 16;
      previousTime = time;
      render(delta);
      if (!reducedMotion.matches) animationFrame = window.requestAnimationFrame(animate);
    };

    const start = () => {
      window.cancelAnimationFrame(animationFrame);
      previousTime = 0;
      if (reducedMotion.matches) render(0);
      else animationFrame = window.requestAnimationFrame(animate);
    };

    const onVisibilityChange = () => {
      if (document.hidden) window.cancelAnimationFrame(animationFrame);
      else start();
    };

    const findThreatAt = (clientX: number, clientY: number) => {
      const bounds = canvas.getBoundingClientRect();
      const x = clientX - bounds.left;
      const y = clientY - bounds.top;
      return walkers.find((walker) => walker.isThreat && walker.reaction === "normal" && Math.abs(x - walker.x) <= 22 * walker.scale && y >= walker.floor - 78 * walker.scale && y <= walker.floor + 3 * walker.scale);
    };
    const onPointerMove = (event: PointerEvent) => {
      canvas.style.cursor = findThreatAt(event.clientX, event.clientY) ? "pointer" : "default";
    };
    const onPointerDown = (event: PointerEvent) => {
      const threat = findThreatAt(event.clientX, event.clientY);
      if (!threat) return;
      const bounds = canvas.getBoundingClientRect();
      const clickX = event.clientX - bounds.left;
      threat.reaction = "freeze";
      threat.reactionTime = 420;
      threat.fleeDirection = clickX < threat.x ? 1 : -1;
      if (reducedMotion.matches) {
        threat.reaction = "normal";
        threat.direction = threat.fleeDirection;
        threat.x += threat.fleeDirection * Math.min(width * 0.12, 120);
      }
      setCaughtCount((count) => count + 1);
      render(0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    start();
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.addEventListener("change", start);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);

    return () => {
      stopped = true;
      window.cancelAnimationFrame(animationFrame);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotion.removeEventListener("change", start);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      observer.disconnect();
    };
  }, []);

  return (
    <section
      id="ending-crowd"
      aria-label="A moving crowd with one red-clad cyber intruder. Click the red figure to catch him."
      className="relative h-[min(54vh,540px)] min-h-[360px] overflow-hidden bg-transparent"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 50% 92%, rgba(111,71,190,.2), transparent 62%), radial-gradient(ellipse at 12% 55%, rgba(82,39,255,.12), transparent 44%), linear-gradient(180deg, rgba(12,8,23,.08), rgba(8,9,14,.12))",
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-20 bg-gradient-to-b from-violet-950/[0.08] to-transparent" />
      <div className="pointer-events-none absolute left-1/2 top-5 z-[2] -translate-x-1/2 rounded-full border border-rose-300/20 bg-black/35 px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-rose-100/75 backdrop-blur-sm" aria-live="polite">HACKERS CAUGHT <span className="ml-2 text-base text-rose-200">{caughtCount}</span></div>
      <canvas
        ref={canvasRef}
        aria-label="Click the red-clad hacker in the crowd to catch him."
        className="absolute inset-0 h-full w-full"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-violet-950/[0.12] to-transparent" />
    </section>
  );
};
