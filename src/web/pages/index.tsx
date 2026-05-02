import { useState, useEffect } from "react";
import { useLocation } from "wouter";

const ARCHETYPES = [
  "The Inconsistent Sprinter",
  "The Tutorial Zombie",
  "The Over-Engineer",
  "The Idea Hopper",
  "The Silent Builder",
  "The Framework Addict",
  "The Ghost",
  "The Copy-Paste Artist",
  "The README Warrior",
  "The Lone Wolf",
];

function RotatingText() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((i) => (i + 1) % ARCHETYPES.length);
        setVisible(true);
      }, 300);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <span
      className="text-[#7C3AED] transition-all duration-300"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(-8px)",
      }}
    >
      {ARCHETYPES[index]}
    </span>
  );
}

function StatsLine() {
  return (
    <div className="flex items-center gap-6 text-xs font-mono text-[#555]">
      <span className="flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
        analyzing in real-time
      </span>
      <span>powered by AI</span>
      <span>100% free</span>
    </div>
  );
}

export default function Landing() {
  const [username, setUsername] = useState("");
  const [, setLocation] = useLocation();
  const [isHovered, setIsHovered] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = username.trim().replace(/^@/, "");
    if (clean) {
      setLocation(`/${clean}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] relative overflow-hidden">
      <div className="noise-overlay" />
      <div className="grid-bg fixed inset-0" />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Nav */}
        <nav className="flex items-center justify-between px-6 md:px-12 py-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#7C3AED] rounded flex items-center justify-center">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <span className="font-mono text-sm font-bold text-[#FAFAFA]">devmirror</span>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-[#555] hover:text-[#888] transition-colors"
          >
            how it works
          </a>
        </nav>

        {/* Hero */}
        <main className="flex-1 flex items-center justify-center px-6">
          <div className="max-w-2xl w-full text-center">
            {/* Tag */}
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#222] bg-[#111] mb-8 animate-fade-up"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
              <span className="font-mono text-xs text-[#888]">your code tells the truth</span>
            </div>

            {/* Headline */}
            <h1
              className="font-mono text-4xl md:text-6xl lg:text-7xl font-extrabold text-[#FAFAFA] leading-[1.1] tracking-tight mb-4 animate-fade-up"
              style={{ animationDelay: "100ms" }}
            >
              What kind of developer
              <br />
              are you <span className="italic text-[#7C3AED]">actually</span>?
            </h1>

            {/* Rotating subtitle */}
            <div
              className="h-8 flex items-center justify-center mb-10 animate-fade-up"
              style={{ animationDelay: "200ms" }}
            >
              <p className="font-mono text-sm text-[#888]">
                you might be → <RotatingText />
              </p>
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="animate-fade-up"
              style={{ animationDelay: "300ms" }}
            >
              <div
                className="flex items-center gap-0 max-w-md mx-auto border rounded-lg overflow-hidden transition-all duration-300"
                style={{
                  borderColor: isHovered ? "#7C3AED" : "#222",
                  boxShadow: isHovered ? "0 0 30px rgba(124, 58, 237, 0.1)" : "none",
                }}
              >
                <div className="flex items-center pl-4 pr-2 text-[#555]">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onFocus={() => setIsHovered(true)}
                  onBlur={() => setIsHovered(false)}
                  placeholder="enter github username"
                  className="flex-1 bg-transparent font-mono text-sm text-[#FAFAFA] placeholder:text-[#444] py-4 outline-none"
                  autoComplete="off"
                  spellCheck={false}
                />
                <button
                  type="submit"
                  disabled={!username.trim()}
                  className="bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-[#1A1A1A] disabled:text-[#444] text-white font-mono text-sm font-medium px-6 py-4 transition-all duration-200 whitespace-nowrap"
                >
                  expose me →
                </button>
              </div>
            </form>

            {/* Stats */}
            <div
              className="mt-8 flex justify-center animate-fade-up"
              style={{ animationDelay: "400ms" }}
            >
              <StatsLine />
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="py-6 px-6 text-center">
          <p className="font-mono text-xs text-[#333]">
            your github data is analyzed in real-time and never stored
          </p>
        </footer>
      </div>
    </div>
  );
}
