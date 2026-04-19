const BASE = 'https://api.github.com';

function headers(): HeadersInit {
  const h: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_TOKEN) {
    (h as Record<string, string>).Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return h;
}

export type GhUser = {
  login: string;
  name: string | null;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  avatar_url: string;
  html_url: string;
};

export type GhRepo = {
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  html_url: string;
  topics?: string[];
  fork: boolean;
  archived: boolean;
};

export async function getUser(username: string): Promise<GhUser> {
  const res = await fetch(`${BASE}/users/${encodeURIComponent(username)}`, {
    headers: headers(),
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`GitHub user fetch failed: ${res.status}`);
  return res.json();
}

export async function getRepos(username: string, max = 30): Promise<GhRepo[]> {
  const res = await fetch(
    `${BASE}/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`,
    { headers: headers(), next: { revalidate: 300 } }
  );
  if (!res.ok) throw new Error(`GitHub repos fetch failed: ${res.status}`);
  const data: GhRepo[] = await res.json();
  return data.filter((r) => !r.fork && !r.archived).slice(0, max);
}

export type PresenceSnapshot = {
  user: GhUser;
  repos: GhRepo[];
  stats: {
    totalStars: number;
    totalForks: number;
    languages: Record<string, number>;
    topLanguages: { name: string; count: number }[];
    recentPushedRepos: { name: string; pushed_at: string }[];
    accountAgeYears: number;
    avgStarsPerRepo: number;
    topicCoverage: string[];
  };
};

export async function getPresenceSnapshot(username: string): Promise<PresenceSnapshot> {
  const [user, repos] = await Promise.all([getUser(username), getRepos(username)]);

  const languages: Record<string, number> = {};
  let totalStars = 0;
  let totalForks = 0;
  const topicSet = new Set<string>();

  for (const r of repos) {
    if (r.language) languages[r.language] = (languages[r.language] || 0) + 1;
    totalStars += r.stargazers_count;
    totalForks += r.forks_count;
    r.topics?.forEach((t) => topicSet.add(t));
  }

  const topLanguages = Object.entries(languages)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const recentPushedRepos = [...repos]
    .sort((a, b) => +new Date(b.pushed_at) - +new Date(a.pushed_at))
    .slice(0, 5)
    .map((r) => ({ name: r.name, pushed_at: r.pushed_at }));

  const accountAgeYears =
    (Date.now() - +new Date(user.created_at)) / (1000 * 60 * 60 * 24 * 365);

  return {
    user,
    repos,
    stats: {
      totalStars,
      totalForks,
      languages,
      topLanguages,
      recentPushedRepos,
      accountAgeYears: Number(accountAgeYears.toFixed(1)),
      avgStarsPerRepo: repos.length ? Number((totalStars / repos.length).toFixed(2)) : 0,
      topicCoverage: Array.from(topicSet).slice(0, 20),
    },
  };
}
