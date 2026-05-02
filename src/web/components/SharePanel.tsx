import { useState } from "react";
import type { AnalysisResult } from "../lib/types";

export function SharePanel({
  analysis,
  username,
}: {
  analysis: AnalysisResult;
  username: string;
}) {
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/${username}`;

  const tweetText = encodeURIComponent(
    `I just got exposed by devmirror \u{1F480}\nApparently I'm a "${analysis.devType}" ${analysis.archetypeEmoji}\n\n${analysis.brutalSummary}\n\ncheck yours \u{2192} ${shareUrl}`
  );

  const twitterUrl = `https://twitter.com/intent/tweet?text=${tweetText}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="animate-fade-up" style={{ animationDelay: "600ms" }}>
      <div className="border border-[#222] bg-[#111111] rounded-lg p-6">
        <p className="font-mono text-xs text-[#888] uppercase tracking-wider mb-4">
          Share your exposure
        </p>

        {/* Share line preview */}
        <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded p-4 mb-5">
          <p className="text-sm text-[#ccc] font-sans italic">
            "{analysis.shareLine}"
          </p>
        </div>

        <div className="flex gap-3">
          {/* Tweet button */}
          <a
            href={twitterUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 bg-[#1A1A1A] hover:bg-[#222] border border-[#333] text-[#FAFAFA] font-mono text-sm py-3 px-4 rounded transition-all duration-200"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span>Post on X</span>
          </a>

          {/* Copy link */}
          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-mono text-sm py-3 px-6 rounded transition-all duration-200"
          >
            {copied ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Copied!</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
