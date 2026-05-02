import type { GitHubData, GitHubProfile, RepoData, CommitActivity } from "../../web/lib/types";

interface FetchOptions {
  githubToken: string;
}

async function ghFetch(url: string, opts: FetchOptions) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "devmirror-app",
  };
  if (opts.githubToken) {
    headers.Authorization = `token ${opts.githubToken}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    if (res.status === 404) throw new Error("User not found");
    if (res.status === 403) throw new Error("GitHub API rate limited. Try again later.");
    throw new Error(`GitHub API error: ${res.status}`);
  }
  return res.json();
}

export async function fetchGitHubData(username: string, opts: FetchOptions): Promise<GitHubData> {
  // Fetch profile
  const profileData: any = await ghFetch(`https://api.github.com/users/${username}`, opts);

  const profile: GitHubProfile = {
    username: profileData.login,
    name: profileData.name,
    avatarUrl: profileData.avatar_url,
    bio: profileData.bio,
    publicRepos: profileData.public_repos,
    followers: profileData.followers,
    following: profileData.following,
    createdAt: profileData.created_at,
  };

  // Fetch repos (up to 100)
  const reposData: any[] = await ghFetch(
    `https://api.github.com/users/${username}/repos?per_page=100&sort=pushed&type=owner`,
    opts
  );

  const repos: RepoData[] = reposData.map((r: any) => ({
    name: r.name,
    description: r.description,
    language: r.language,
    stars: r.stargazers_count,
    forks: r.forks_count,
    size: r.size,
    hasReadme: true, // assume true, we won't check each
    isForked: r.fork,
    isFork: r.fork,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    pushedAt: r.pushed_at,
    openIssues: r.open_issues_count,
    topics: r.topics || [],
    defaultBranch: r.default_branch,
  }));

  // Calculate languages
  const languages: Record<string, number> = {};
  for (const repo of repos) {
    if (repo.language && !repo.isFork) {
      languages[repo.language] = (languages[repo.language] || 0) + 1;
    }
  }

  // Fetch commit activity from events
  let events: any[] = [];
  try {
    events = await ghFetch(
      `https://api.github.com/users/${username}/events/public?per_page=100`,
      opts
    );
  } catch {
    // events might fail, that's ok
  }

  const pushEvents = events.filter((e: any) => e.type === "PushEvent");
  const commitDates: string[] = [];

  for (const event of pushEvents) {
    const commits = event.payload?.commits || [];
    for (const commit of commits) {
      commitDates.push(event.created_at);
    }
  }

  // Calculate commit activity
  const now = new Date();
  const dayMs = 86400000;
  const accountCreated = new Date(profile.createdAt);
  const accountAgeDays = Math.floor((now.getTime() - accountCreated.getTime()) / dayMs);

  const commitDatesObj = commitDates.map((d) => new Date(d));
  const uniqueDays = new Set(commitDatesObj.map((d) => d.toISOString().split("T")[0]));

  // Streak calculation
  let longestStreak = 0;
  let currentStreak = 0;
  const sortedDays = [...uniqueDays].sort().reverse();

  if (sortedDays.length > 0) {
    currentStreak = 1;
    for (let i = 1; i < sortedDays.length; i++) {
      const prev = new Date(sortedDays[i - 1]);
      const curr = new Date(sortedDays[i]);
      const diff = (prev.getTime() - curr.getTime()) / dayMs;
      if (diff <= 1.5) {
        currentStreak++;
      } else {
        if (currentStreak > longestStreak) longestStreak = currentStreak;
        currentStreak = 1;
      }
    }
    if (currentStreak > longestStreak) longestStreak = currentStreak;

    // Check if current streak is actually current
    const lastCommitDay = sortedDays[0];
    const todayStr = now.toISOString().split("T")[0];
    const yesterdayStr = new Date(now.getTime() - dayMs).toISOString().split("T")[0];
    if (lastCommitDay !== todayStr && lastCommitDay !== yesterdayStr) {
      currentStreak = 0;
    } else {
      // Recalculate current streak from most recent
      currentStreak = 1;
      for (let i = 1; i < sortedDays.length; i++) {
        const prev = new Date(sortedDays[i - 1]);
        const curr = new Date(sortedDays[i]);
        const diff = (prev.getTime() - curr.getTime()) / dayMs;
        if (diff <= 1.5) {
          currentStreak++;
        } else {
          break;
        }
      }
    }
  }

  // Commits by day of week
  const commitsByDayOfWeek = new Array(7).fill(0);
  for (const d of commitDatesObj) {
    commitsByDayOfWeek[d.getDay()]++;
  }

  // Commits by month (last 12 months)
  const commitsByMonth = new Array(12).fill(0);
  for (const d of commitDatesObj) {
    const monthsAgo = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
    if (monthsAgo >= 0 && monthsAgo < 12) {
      commitsByMonth[11 - monthsAgo]++;
    }
  }

  // Recent commits (last 30 days)
  const thirtyDaysAgo = new Date(now.getTime() - 30 * dayMs);
  const recentCommits = commitDatesObj.filter((d) => d >= thirtyDaysAgo).length;

  const totalWeeks = Math.max(1, Math.ceil(uniqueDays.size / 7));

  const commitActivity: CommitActivity = {
    totalCommits: commitDates.length,
    recentCommits,
    longestStreak,
    currentStreak,
    avgCommitsPerWeek: Math.round((commitDates.length / totalWeeks) * 10) / 10,
    activeDays: uniqueDays.size,
    totalDays: Math.min(90, accountAgeDays), // events API only has ~90 days
    commitsByDayOfWeek,
    commitsByMonth,
  };

  const totalStars = repos.reduce((sum, r) => sum + r.stars, 0);
  const totalForks = repos.reduce((sum, r) => sum + r.forks, 0);

  return {
    profile,
    repos,
    languages,
    commitActivity,
    totalStars,
    totalForks,
    accountAgeDays,
  };
}
