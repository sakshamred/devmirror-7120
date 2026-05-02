import { useEffect, useRef, useState } from "react";
import type { HabitScore } from "../lib/types";

function getScoreColor(score: number): string {
  if (score >= 75) return "#10B981";
  if (score >= 50) return "#F59E0B";
  if (score >= 25) return "#EF4444";
  return "#DC2626";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Strong";
  if (score >= 60) return "Decent";
  if (score >= 40) return "Weak";
  if (score >= 20) return "Poor";
  return "Critical";
}

export function HabitBar({ habit, delay = 0 }: { habit: HabitScore; delay?: number }) {
  const [visible, setVisible] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  useEffect(() => {
    if (!visible) return;
    const duration = 1000;
    const start = performance.now();
    const target = habit.score;

    function animate(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }, [visible, habit.score]);

  const color = getScoreColor(habit.score);
  const label = getScoreLabel(habit.score);

  return (
    <div
      ref={ref}
      className="animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-sm font-medium text-[#FAFAFA]">
          {habit.name}
        </span>
        <div className="flex items-center gap-3">
          <span
            className="text-xs font-mono font-medium px-2 py-0.5 rounded"
            style={{
              color,
              backgroundColor: `${color}15`,
            }}
          >
            {label}
          </span>
          <span className="font-mono text-sm font-bold tabular-nums" style={{ color }}>
            {animatedScore}
          </span>
        </div>
      </div>
      <div className="w-full h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{
            width: visible ? `${habit.score}%` : "0%",
            backgroundColor: color,
            boxShadow: `0 0 10px ${color}40`,
          }}
        />
      </div>
      <p className="text-xs text-[#888] mt-1.5 font-sans leading-relaxed">
        {habit.insight}
      </p>
    </div>
  );
}
