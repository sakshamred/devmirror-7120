import { Hono } from "hono";
import { env } from "cloudflare:workers";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import { fetchGitHubData } from "../lib/github";
import { ANALYSIS_SYSTEM_PROMPT } from "../lib/prompts";
import type { GitHubData } from "../../web/lib/types";

export const analyzeRoutes = new Hono();

function buildUserPrompt(data: GitHubData): string {
  const { profile, repos, languages, commitActivity, totalStars, totalForks, accountAgeDays } = data;

  const originalRepos = repos.filter((r) => !r.isFork);
  const forkedRepos = repos.filter((r) => r.isFork);

  // Find repos with no recent activity (stale > 6 months)
  const sixMonthsAgo = new Date(Date.now() - 180 * 86400000);
  const staleRepos = originalRepos.filter((r) => new Date(r.pushedAt) < sixMonthsAgo);

  // Small repos (< 100KB, potential abandoned/tutorial projects)
  const smallRepos = originalRepos.filter((r) => r.size < 100);

  // Top languages by count
  const sortedLangs = Object.entries(languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // Topics frequency
  const topicCounts: Record<string, number> = {};
  for (const repo of originalRepos) {
    for (const t of repo.topics) {
      topicCounts[t] = (topicCounts[t] || 0) + 1;
    }
  }

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const commitDayBreakdown = commitActivity.commitsByDayOfWeek
    .map((c, i) => `${dayNames[i]}: ${c}`)
    .join(", ");

  return `Analyze this developer's GitHub profile:

**Profile:**
- Username: ${profile.username}
- Name: ${profile.name || "Not set"}
- Bio: ${profile.bio || "None"}
- Account age: ${accountAgeDays} days (${Math.round(accountAgeDays / 365)} years)
- Public repos: ${profile.publicRepos}
- Followers: ${profile.followers}
- Following: ${profile.following}

**Repository Stats:**
- Total repos analyzed: ${repos.length}
- Original repos: ${originalRepos.length}
- Forked repos: ${forkedRepos.length}
- Fork ratio: ${repos.length > 0 ? Math.round((forkedRepos.length / repos.length) * 100) : 0}%
- Total stars received: ${totalStars}
- Total forks received: ${totalForks}
- Stale repos (no push in 6mo): ${staleRepos.length} of ${originalRepos.length}
- Small repos (<100KB): ${smallRepos.length}

**Languages (by repo count):**
${sortedLangs.map(([lang, count]) => `- ${lang}: ${count} repos`).join("\n")}

**Commit Activity (from public events, ~90 day window):**
- Total commits tracked: ${commitActivity.totalCommits}
- Recent commits (30 days): ${commitActivity.recentCommits}
- Avg commits/week: ${commitActivity.avgCommitsPerWeek}
- Active days: ${commitActivity.activeDays} of ${commitActivity.totalDays}
- Longest streak: ${commitActivity.longestStreak} days
- Current streak: ${commitActivity.currentStreak} days
- Commits by day: ${commitDayBreakdown}

**Top Repos by Stars:**
${originalRepos
  .sort((a, b) => b.stars - a.stars)
  .slice(0, 5)
  .map((r) => `- ${r.name} (${r.language || "unknown"}) — ⭐${r.stars} — "${r.description || "no description"}"`)
  .join("\n")}

**Recently Active Repos:**
${originalRepos
  .sort((a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime())
  .slice(0, 5)
  .map((r) => `- ${r.name} (last push: ${r.pushedAt.split("T")[0]})`)
  .join("\n")}

${Object.keys(topicCounts).length > 0 ? `**Topics used:** ${Object.keys(topicCounts).join(", ")}` : "**Topics used:** None"}

Now analyze this developer. Be brutally honest. Ground every insight in the data above.`;
}

analyzeRoutes.post("/", async (c) => {
  try {
    const body = await c.req.json();
    const { username } = body;

    if (!username || typeof username !== "string") {
      return c.json({ error: "Username is required" }, 400);
    }

    const cleanUsername = username.trim().replace(/^@/, "");

    if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(cleanUsername)) {
      return c.json({ error: "Invalid GitHub username" }, 400);
    }

    // Fetch GitHub data
    const githubData = await fetchGitHubData(cleanUsername, {
      githubToken: env.GITHUB_TOKEN || "",
    });

    // Call Claude
    const openai = createOpenAI({
      baseURL: env.AI_GATEWAY_BASE_URL,
      apiKey: env.AI_GATEWAY_API_KEY,
    });

    const userPrompt = buildUserPrompt(githubData);

    const { text } = await generateText({
      model: openai.chat("anthropic/claude-sonnet-4-20250514"),
      system: ANALYSIS_SYSTEM_PROMPT,
      prompt: userPrompt,
      temperature: 0.7,
      maxTokens: 2000,
    });

    // Parse JSON response
    let analysis;
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON found");
      analysis = JSON.parse(jsonMatch[0]);
    } catch {
      return c.json({ error: "Failed to parse AI response. Try again." }, 500);
    }

    return c.json({
      analysis,
      profile: githubData.profile,
      meta: {
        totalRepos: githubData.repos.length,
        languages: githubData.languages,
        totalStars: githubData.totalStars,
        accountAgeDays: githubData.accountAgeDays,
      },
    });
  } catch (err: any) {
    const message = err.message || "Something went wrong";
    const status = message.includes("not found") ? 404 : message.includes("rate limit") ? 429 : 500;
    return c.json({ error: message }, status);
  }
});
