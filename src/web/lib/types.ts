export interface HabitScore {
  name: string;
  score: number;
  insight: string;
}

export interface AnalysisResult {
  devType: string;
  archetypeEmoji: string;
  brutalSummary: string;
  habitBreakdown: HabitScore[];
  badHabits: string[];
  goodHabits: string[];
  hiddenTruth: string;
  oneFix: string;
  developerComparison: string;
  dangerLevel: string;
  shareLine: string;
}

export interface GitHubProfile {
  username: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  createdAt: string;
}

export interface GitHubData {
  profile: GitHubProfile;
  repos: RepoData[];
  languages: Record<string, number>;
  commitActivity: CommitActivity;
  totalStars: number;
  totalForks: number;
  accountAgeDays: number;
}

export interface RepoData {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  size: number;
  hasReadme: boolean;
  isForked: boolean;
  isFork: boolean;
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
  openIssues: number;
  topics: string[];
  defaultBranch: string;
}

export interface CommitActivity {
  totalCommits: number;
  recentCommits: number;
  longestStreak: number;
  currentStreak: number;
  avgCommitsPerWeek: number;
  activeDays: number;
  totalDays: number;
  commitsByDayOfWeek: number[];
  commitsByMonth: number[];
}
