import { cn } from "@/lib/utils";

interface TextRollProps {
  text: string;
  className?: string;
}

/** Staggered hover roll for the hero name; used only on the landing page. */
export const TextRoll = ({ text, className }: TextRollProps) => (
  <span
    role="text"
    aria-label={text}
    tabIndex={0}
    className={cn(
      "group relative inline-block h-[0.84em] cursor-default overflow-hidden align-bottom focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300/70",
      className
    )}
  >
    <span aria-hidden="true" className="block whitespace-nowrap">
      {text.split("").map((letter, index) => {
        const delay = Math.abs(index - (text.length - 1) / 2) * 35;
        return (
          <span
            key={`top-${index}`}
            style={{ transitionDelay: `${delay}ms`, transitionTimingFunction: "cubic-bezier(.22,1,.36,1)" }}
            className="inline-block leading-[0.84] transition-transform duration-500 group-hover:-translate-y-full group-focus:-translate-y-full motion-reduce:transition-none"
          >
            {letter === " " ? "\u00a0" : letter}
          </span>
        );
      })}
    </span>

    <span aria-hidden="true" className="absolute inset-0 whitespace-nowrap">
      {text.split("").map((letter, index) => {
        const delay = Math.abs(index - (text.length - 1) / 2) * 35;
        return (
          <span
            key={`bottom-${index}`}
            style={{ transitionDelay: `${delay}ms`, transitionTimingFunction: "cubic-bezier(.22,1,.36,1)" }}
            className="inline-block translate-y-full leading-[0.84] transition-transform duration-500 group-hover:translate-y-0 group-focus:translate-y-0 motion-reduce:transition-none"
          >
            {letter === " " ? "\u00a0" : letter}
          </span>
        );
      })}
    </span>
  </span>
);
