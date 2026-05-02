import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { DevTypeCard } from "../components/DevTypeCard";
import { HabitBar } from "../components/HabitBar";
import { SharePanel } from "../components/SharePanel";
import type { AnalysisResult, GitHubProfile } from "../lib/types";

interface AnalysisResponse {
  analysis: AnalysisResult;
  profile: GitHubProfile;
  meta: {
    totalRepos: number;
    languages: Record<string, number>;
    totalStars: number;
    accountAgeDays: number;
  };
}

const LOADING_MESSAGES = [
  "Scanning your commits...",
  "Counting abandoned repos...",
  "Analyzing your excuses...",
  "Measuring your consistency...",
  "Judging your code quality...",
  "Calculating your dedication...",
  "Finding your bad habits...",
  "Preparing the truth...",
];

function LoadingState() {
  const [msgIndex, setMsgIndex] = useState(0);
  const [dots, setDots] = useState("");

  useEffect(() => {
    const msgTimer = setInterval(() => {
      setMsgIndex((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 2000);
    const dotTimer = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 400);
    return () => {
      clearInterval(msgTimer);
      clearInterval(dotTimer);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center relative">
      <div className="noise-overlay" />
      <div className="scan-line" />
      <div className="relative z-10 text-center">
        {/* Pulsing eye */}
        <div className="w-20 h-20 mx-auto mb-8 rounded-full border border-[#7C3AED]/30 flex items-center justify-center pulse-glow">
          <div className="w-12 h-12 rounded-full border border-[#7C3AED]/50 flex items-center justify-center">
            <div className="w-4 h-4 rounded-full bg-[#7C3AED] animate-pulse" />
          </div>
        </div>
        <p className="font-mono text-sm text-[#888] mb-2">
          {LOADING_MESSAGES[msgIndex]}{dots}
        </p>
        <p className="font-mono text-xs text-[#444]">
          this takes 10-15 seconds
        </p>
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center relative">
      <div className="noise-overlay" />
      <div className="relative z-10 text-center max-w-md px-6">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-[#EF4444]/30 flex items-center justify-center">
          <span className="text-2xl">💀</span>
        </div>
        <h2 className="font-mono text-xl font-bold text-[#FAFAFA] mb-3">
          Analysis Failed
        </h2>
        <p className="text-sm text-[#888] font-sans mb-6">
          {message}
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onRetry}
            className="font-mono text-sm bg-[#1A1A1A] hover:bg-[#222] border border-[#333] text-[#FAFAFA] px-6 py-3 rounded transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={() => setLocation("/")}
            className="font-mono text-sm bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-6 py-3 rounded transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Result() {
  const params = useParams<{ username: string }>();
  const username = params.username || "";
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const json = await res.json() as any;
      if (!res.ok) {
        throw new Error(json.error || "Analysis failed");
      }
      setData(json);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (username) fetchAnalysis();
  }, [username]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchAnalysis} />;
  if (!data) return null;

  const { analysis, profile, meta } = data;

  // Top languages
  const topLangs = Object.entries(meta.languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#0A0A0A] relative">
      <div className="noise-overlay" />

      <div className="relative z-10">
        {/* Nav */}
        <nav className="flex items-center justify-between px-6 md:px-12 py-6">
          <a href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-[#7C3AED] rounded flex items-center justify-center">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <span className="font-mono text-sm font-bold text-[#FAFAFA] group-hover:text-[#7C3AED] transition-colors">devmirror</span>
          </a>
          <a
            href="/"
            className="font-mono text-xs text-[#555] hover:text-[#888] transition-colors"
          >
            analyze another →
          </a>
        </nav>

        {/* Main content */}
        <div className="max-w-[720px] mx-auto px-6 pb-20">
          {/* Dev Type Card */}
          <section className="mb-12">
            <DevTypeCard
              analysis={analysis}
              username={profile.username}
              avatarUrl={profile.avatarUrl}
            />
          </section>

          {/* Quick Stats */}
          <section
            className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12 animate-fade-up"
            style={{ animationDelay: "150ms" }}
          >
            {[
              { label: "Repos", value: meta.totalRepos },
              { label: "Stars", value: meta.totalStars },
              { label: "Followers", value: profile.followers },
              {
                label: "Account Age",
                value: `${Math.round(meta.accountAgeDays / 365)}y`,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="border border-[#1A1A1A] bg-[#0D0D0D] rounded-lg p-4 text-center"
              >
                <p className="font-mono text-2xl font-bold text-[#FAFAFA]">
                  {stat.value}
                </p>
                <p className="font-mono text-xs text-[#555] mt-1">{stat.label}</p>
              </div>
            ))}
          </section>

          {/* Habit Breakdown */}
          <section className="mb-12">
            <h2
              className="font-mono text-xs text-[#555] uppercase tracking-widest mb-6 animate-fade-up"
              style={{ animationDelay: "200ms" }}
            >
              Habit Breakdown
            </h2>
            <div className="space-y-6">
              {analysis.habitBreakdown.map((habit, i) => (
                <HabitBar key={habit.name} habit={habit} delay={250 + i * 100} />
              ))}
            </div>
          </section>

          {/* Good & Bad Habits */}
          <section className="grid md:grid-cols-2 gap-4 mb-12">
            {/* Bad habits */}
            <div
              className="border border-[#1A1A1A] bg-[#0D0D0D] rounded-lg p-6 animate-fade-up"
              style={{ animationDelay: "400ms" }}
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm">⚠️</span>
                <h3 className="font-mono text-xs text-[#EF4444] uppercase tracking-wider">
                  Bad Habits
                </h3>
              </div>
              <ul className="space-y-3">
                {analysis.badHabits.map((habit, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-[#EF4444] mt-0.5">×</span>
                    <span className="text-sm text-[#ccc] font-sans">{habit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Good habits */}
            <div
              className="border border-[#1A1A1A] bg-[#0D0D0D] rounded-lg p-6 animate-fade-up"
              style={{ animationDelay: "450ms" }}
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm">✦</span>
                <h3 className="font-mono text-xs text-[#10B981] uppercase tracking-wider">
                  Good Habits
                </h3>
              </div>
              <ul className="space-y-3">
                {analysis.goodHabits.map((habit, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-[#10B981] mt-0.5">+</span>
                    <span className="text-sm text-[#ccc] font-sans">{habit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Languages */}
          {topLangs.length > 0 && (
            <section
              className="mb-12 animate-fade-up"
              style={{ animationDelay: "500ms" }}
            >
              <h2 className="font-mono text-xs text-[#555] uppercase tracking-widest mb-4">
                Language Distribution
              </h2>
              <div className="flex flex-wrap gap-2">
                {topLangs.map(([lang, count]) => (
                  <span
                    key={lang}
                    className="font-mono text-xs px-3 py-1.5 rounded border border-[#222] bg-[#111] text-[#888]"
                  >
                    {lang} <span className="text-[#555]">×{count}</span>
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Hidden Truth */}
          <section
            className="mb-12 animate-fade-up"
            style={{ animationDelay: "550ms" }}
          >
            <div className="relative border border-[#7C3AED]/20 bg-[#7C3AED]/5 rounded-lg p-6">
              <div className="absolute -top-3 left-4 bg-[#0A0A0A] px-2">
                <span className="font-mono text-xs text-[#7C3AED] uppercase tracking-wider">
                  Hidden Truth
                </span>
              </div>
              <p className="text-base text-[#FAFAFA] font-sans leading-relaxed mt-1">
                {analysis.hiddenTruth}
              </p>
            </div>
          </section>

          {/* One Fix */}
          <section
            className="mb-12 animate-fade-up"
            style={{ animationDelay: "575ms" }}
          >
            <div className="border border-[#222] bg-[#111] rounded-lg p-6">
              <h3 className="font-mono text-xs text-[#888] uppercase tracking-wider mb-3">
                The One Fix
              </h3>
              <p className="text-base text-[#FAFAFA] font-sans leading-relaxed">
                → {analysis.oneFix}
              </p>
            </div>
          </section>

          {/* Developer Comparison */}
          <section
            className="mb-12 animate-fade-up"
            style={{ animationDelay: "585ms" }}
          >
            <div className="text-center py-6 border-t border-b border-[#1A1A1A]">
              <p className="font-mono text-sm text-[#888]">
                {analysis.developerComparison}
              </p>
            </div>
          </section>

          {/* Share */}
          <SharePanel analysis={analysis} username={profile.username} />

          {/* Footer */}
          <div className="mt-16 text-center">
            <p className="font-mono text-xs text-[#333]">
              devmirror — brutally honest developer analysis
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
