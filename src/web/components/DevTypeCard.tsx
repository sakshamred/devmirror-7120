import type { AnalysisResult } from "../lib/types";

export function DevTypeCard({
  analysis,
  username,
  avatarUrl,
}: {
  analysis: AnalysisResult;
  username: string;
  avatarUrl: string;
}) {
  return (
    <div className="relative animate-fade-up">
      {/* Glow background */}
      <div className="absolute inset-0 rounded-lg bg-gradient-to-b from-[#7C3AED]/10 to-transparent blur-xl" />

      <div className="relative border border-[#222] bg-[#111111] rounded-lg p-8 pulse-glow">
        {/* Top bar */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <img
              src={avatarUrl}
              alt={username}
              className="w-14 h-14 rounded-full border-2 border-[#222] grayscale hover:grayscale-0 transition-all duration-500"
            />
            <div>
              <p className="font-mono text-sm text-[#888]">@{username}</p>
              <p className="font-mono text-xs text-[#555] mt-0.5">analyzed just now</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-4xl">{analysis.archetypeEmoji}</span>
          </div>
        </div>

        {/* Dev Type */}
        <h1 className="font-mono text-3xl md:text-4xl font-extrabold text-[#FAFAFA] leading-tight mb-4">
          {analysis.devType}
        </h1>

        {/* Brutal Summary */}
        <p className="text-base text-[#ccc] font-sans leading-relaxed border-l-2 border-[#7C3AED] pl-4">
          {analysis.brutalSummary}
        </p>

        {/* Danger Level */}
        <div className="mt-6 flex items-center gap-2">
          <span className="font-mono text-xs text-[#888]">RISK LEVEL:</span>
          <span
            className="font-mono text-xs font-bold px-2 py-0.5 rounded"
            style={{
              color: analysis.dangerLevel.toLowerCase().includes("high")
                ? "#EF4444"
                : analysis.dangerLevel.toLowerCase().includes("medium")
                ? "#F59E0B"
                : "#10B981",
              backgroundColor: analysis.dangerLevel.toLowerCase().includes("high")
                ? "#EF444415"
                : analysis.dangerLevel.toLowerCase().includes("medium")
                ? "#F59E0B15"
                : "#10B98115",
            }}
          >
            {analysis.dangerLevel}
          </span>
        </div>
      </div>
    </div>
  );
}
