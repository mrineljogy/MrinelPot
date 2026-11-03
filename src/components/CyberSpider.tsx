import { useEffect, useState, type CSSProperties } from "react";

export const CyberSpider = () => {
  const [scrollSignal, setScrollSignal] = useState(0);
  const [smashed, setSmashed] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrollSignal(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const smashSpider = () => {
    if (smashed) return;
    setSmashed(true);
    window.setTimeout(() => setSmashed(false), 5200);
  };

  const x = 74 + Math.sin(scrollSignal / 260) * 10;
  const y = 66 + Math.cos(scrollSignal / 190) * 5;

  return (
    <div
      className="cyber-spider-zone"
      style={{ left: `${x}%`, top: `${y}%` }}
      aria-live="polite"
    >
      {smashed ? (
        <div className="cyber-splat" role="status" aria-label="Cyber spider smashed">
          {Array.from({ length: 12 }, (_, index) => (
            <span key={index} style={{ "--drop": index } as CSSProperties} />
          ))}
        </div>
      ) : (
        <button
          type="button"
          className="cyber-spider"
          onClick={smashSpider}
          aria-label="Smash the cyber spider"
          title="A tiny cyber intruder is following your scroll"
        >
          <span className="cyber-spider-leg cyber-spider-leg-1" />
          <span className="cyber-spider-leg cyber-spider-leg-2" />
          <span className="cyber-spider-leg cyber-spider-leg-3" />
          <span className="cyber-spider-leg cyber-spider-leg-4" />
          <span className="cyber-spider-leg cyber-spider-leg-5" />
          <span className="cyber-spider-leg cyber-spider-leg-6" />
          <span className="cyber-spider-leg cyber-spider-leg-7" />
          <span className="cyber-spider-leg cyber-spider-leg-8" />
          <span className="cyber-spider-body" />
          <span className="cyber-spider-eyes" />
        </button>
      )}
    </div>
  );
};
