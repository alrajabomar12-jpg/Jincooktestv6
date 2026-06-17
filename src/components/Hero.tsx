import { useState, useEffect, useRef } from "react";
import { CalendarDays, ShoppingBag } from "lucide-react";

interface HeroProps {
  onBookTable?: () => void;
}

const TAGLINES = [
  "Made with heart. Served with soul.",
  "Late-night cravings, answered.",
  "Authentic Korean comfort food.",
];

export default function Hero({ onBookTable }: HeroProps) {
  const [typedText, setTypedText] = useState("");
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const current = TAGLINES[taglineIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && typedText === current) {
      // Pause at full text, then start deleting
      timeout = setTimeout(() => setIsDeleting(true), 2500);
    } else if (isDeleting && typedText === "") {
      // Move to next tagline
      setIsDeleting(false);
      setTaglineIndex((prev) => (prev + 1) % TAGLINES.length);
    } else {
      const speed = isDeleting
        ? 35 + Math.random() * 20
        : 65 + Math.random() * 50;
      timeout = setTimeout(() => {
        setTypedText(
          isDeleting
            ? current.slice(0, typedText.length - 1)
            : current.slice(0, typedText.length + 1)
        );
      }, speed);
    }

    return () => clearTimeout(timeout);
  }, [typedText, isDeleting, taglineIndex]);

  return (
    <section
      id="home"
      className="relative min-h-[95vh] flex items-center bg-[#111111] overflow-hidden"
    >
      <div
        className="absolute inset-0 bg-cover bg-center opacity-45"
        style={{ backgroundImage: "url(/hero-bg.jpg)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/85 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-28 sm:py-32">
        <div className="max-w-2xl">
          {/* Sub-label */}
          <span className="inline-block text-sm font-semibold tracking-[0.2em] text-[#D32F2F] uppercase mb-6">
            Yorba Linda, CA
          </span>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight">
            AUTHENTIC
            <br />
            KOREAN SOUL
            <br />
            FOOD
          </h1>

          {/* Typewriter tagline */}
          <p className="mt-6 text-lg sm:text-xl text-gray-300 font-medium min-h-[2rem]">
            <span>{typedText}</span>
            <span
              ref={cursorRef}
              className="jc-typewriter-cursor text-[#D32F2F]"
            />
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <button
              onClick={onBookTable}
              className="jc-btn-lift bg-[#D32F2F] hover:bg-[#C62828] text-white font-semibold text-sm tracking-wide rounded-lg px-10 py-5 cursor-pointer"
            >
              BOOK A TABLE
            </button>
            <a
              href="#menu"
              className="jc-btn-lift inline-flex items-center justify-center border border-white/20 text-white hover:bg-white/[0.07] font-semibold text-sm tracking-wide rounded-lg px-10 py-5 transition-colors"
            >
              VIEW MENU
            </a>
          </div>

          <div className="mt-20 flex flex-wrap gap-10 text-gray-400">
            <div className="flex items-center gap-3">
              <CalendarDays className="size-5 text-[#D32F2F]" />
              <span className="text-sm font-medium tracking-wide">Dine-in</span>
            </div>
            <div className="flex items-center gap-3">
              <ShoppingBag className="size-5 text-[#D32F2F]" />
              <span className="text-sm font-medium tracking-wide">Takeout</span>
            </div>
            <div className="flex items-center gap-3">
              <svg
                className="size-5 text-[#D32F2F]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1" />
                <path d="M12 17V7m-4 5h8" />
                <circle cx="7" cy="20" r="1.5" />
                <circle cx="17" cy="20" r="1.5" />
              </svg>
              <span className="text-sm font-medium tracking-wide">
                Delivery
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}