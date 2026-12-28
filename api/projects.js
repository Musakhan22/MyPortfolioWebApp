// Vercel serverless function: GET /api/projects
// Lists Musakhan22's public GitHub repos that have the "portfolio" topic,
// so a new project shows up on the site as soon as it's tagged on GitHub.
// Results are cached by Vercel for an hour to stay well inside GitHub's rate limits.
// Optional: add a GITHUB_TOKEN environment variable in Vercel for a higher rate limit.

const GITHUB_USER = "Musakhan22";
const TOPIC = "portfolio";

// "my-cool_app" -> "My Cool App"; names that already have capitals are kept as they are.
function prettyName(name) {
  const spaced = name.replace(/[-_]+/g, " ").trim();
  if (spaced !== spaced.toLowerCase()) return spaced;
  return spaced.replace(/\b\w/g, (c) => c.toUpperCase());
}

// GitHub topics are lowercase-with-dashes; show the common ones the way people write them.
const TOPIC_LABELS = {
  "react-native": "React Native",
  reactnative: "React Native",
  react: "React",
  nextjs: "Next.js",
  nodejs: "Node.js",
  javascript: "JavaScript",
  typescript: "TypeScript",
  flutter: "Flutter",
  dart: "Dart",
  firebase: "Firebase",
  redux: "Redux",
  web3: "Web3",
  ai: "AI",
  ios: "iOS",
  android: "Android",
  mongodb: "MongoDB",
  postgresql: "PostgreSQL",
  tailwindcss: "Tailwind CSS",
};

function topicLabel(topic) {
  if (TOPIC_LABELS[topic]) return TOPIC_LABELS[topic];
  const words = topic.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function toProject(repo) {
  const topics = (repo.topics || []).filter((t) => t !== TOPIC).map(topicLabel);
  const tags = [repo.language, ...topics]
    .filter(Boolean)
    .filter((t, i, all) => all.findIndex((x) => x.toLowerCase() === t.toLowerCase()) === i)
    .slice(0, 6);

  return {
    name: repo.name,
    title: prettyName(repo.name),
    description: repo.description || "",
    tags,
    url: repo.html_url,
    homepage: repo.homepage || "",
    stars: repo.stargazers_count,
    updatedAt: repo.pushed_at,
    // GitHub draws a preview card for every repo; the timestamp refreshes it after new pushes.
    image: `https://opengraph.githubassets.com/${encodeURIComponent(repo.pushed_at)}/${GITHUB_USER}/${repo.name}`,
  };
}

module.exports = async (req, res) => {
  const query = encodeURIComponent(`user:${GITHUB_USER} topic:${TOPIC} fork:true`);
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-site",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  try {
    const response = await fetch(
      `https://api.github.com/search/repositories?q=${query}&sort=updated&order=desc&per_page=50`,
      { headers }
    );
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);

    const data = await response.json();
    const projects = (data.items || []).filter((repo) => !repo.archived).map(toProject);

    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({ projects });
  } catch (error) {
    res.setHeader("Cache-Control", "s-maxage=60");
    res.status(502).json({ projects: [], error: error.message });
  }
};
