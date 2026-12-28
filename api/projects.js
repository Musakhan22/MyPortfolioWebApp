// Vercel serverless function: GET /api/projects
// Lists Musakhan22's public GitHub repos that have the "portfolio" topic,
// so a new project shows up on the site as soon as it's tagged on GitHub.
// Each project also reads its README for a screenshot, a short summary and key features.
// Results are cached by Vercel for an hour to stay well inside GitHub's rate limits.
// Optional: add a GITHUB_TOKEN environment variable in Vercel for a higher rate limit.

const GITHUB_USER = "Musakhan22";
const TOPIC = "portfolio";

// This site's own repo always links to the live site, whatever its GitHub Website field says.
const SITE_REPO = "myportfoliowebapp";
const SITE_URL = "https://moosakhan-dev.vercel.app";

// "my-cool_app" -> "My Cool App"; names that already have capitals keep them.
function prettyName(name) {
  const spaced = name
    .replace(/[-_]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2") // QiblaVision -> Qibla Vision
    .trim();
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

// ---------- README reading ----------

const BADGE_HINTS = ["shields.io", "badge", "badgen", "travis-ci", "/workflows/", "codecov", "img.buymeacoffee"];

function isBadge(url) {
  const lower = url.toLowerCase();
  return BADGE_HINTS.some((hint) => lower.includes(hint));
}

// Turns a README image path into a full URL (relative paths point into the repo).
function resolveImage(src, repo) {
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith("data:")) return "";
  const path = src.replace(/^\.?\//, "");
  return `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/${path}`;
}

// Markdown -> plain text for short snippets.
function plain(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*_`~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(text, max) {
  return text.length > max ? text.slice(0, max - 1).replace(/\s+\S*$/, "") + "…" : text;
}

function readReadme(markdown, repo) {
  const text = markdown.replace(/<!--[\s\S]*?-->/g, "").replace(/```[\s\S]*?```/g, "");

  // first screenshot that isn't a status badge
  let image = "";
  const imagePattern = /!\[[^\]]*\]\(\s*<?([^)\s>]+)>?[^)]*\)|<img[^>]+src=["']([^"']+)["']/gi;
  for (const match of text.matchAll(imagePattern)) {
    const src = match[1] || match[2];
    if (src && !isBadge(src)) {
      image = resolveImage(src, repo);
      break;
    }
  }

  const lines = text.split(/\r?\n/);

  // first real paragraph of prose
  let summary = "";
  let paragraph = [];
  for (const line of lines) {
    const t = line.trim();
    const isProse =
      t && !/^(#|[-*+] |\d+\. |>|\||<|!\[|\[!\[|---|===)/.test(t) && plain(t).length > 0;
    if (isProse) {
      paragraph.push(t);
    } else if (paragraph.length) {
      const candidate = plain(paragraph.join(" "));
      if (candidate.length >= 40) {
        summary = candidate;
        break;
      }
      paragraph = [];
    }
  }
  if (!summary && paragraph.length) summary = plain(paragraph.join(" "));

  // up to 3 bullet points, preferring a "Features" style section
  const listItems = (startIndex) => {
    const items = [];
    for (let i = startIndex; i < lines.length; i++) {
      const t = lines[i].trim();
      if (/^#/.test(t) && items.length) break;
      const m = t.match(/^(?:[-*+]|\d+\.)\s+(.*)/);
      if (m) {
        const item = plain(m[1].replace(/^\[[ xX]\]\s*/, ""));
        if (item) items.push(clip(item, 110));
      } else if (items.length && t) {
        break;
      }
      if (items.length === 3) break;
    }
    return items;
  };

  const featureHeading = lines.findIndex((l) =>
    /^#{1,4}\s.*(feature|highlight|what it does|key|functionality)/i.test(l.trim())
  );
  let features = featureHeading >= 0 ? listItems(featureHeading + 1) : [];
  if (!features.length) features = listItems(0);

  return { image, summary: clip(summary, 260), features };
}

async function fetchReadme(repo, headers) {
  try {
    const response = await fetch(`https://api.github.com/repos/${repo.full_name}/readme`, {
      headers: { ...headers, Accept: "application/vnd.github.raw" },
    });
    if (!response.ok) return null;
    return readReadme(await response.text(), repo);
  } catch {
    return null;
  }
}

// ---------- shaping each project ----------

function toProject(repo, readme) {
  const topics = (repo.topics || []).filter((t) => t !== TOPIC).map(topicLabel);
  const tags = [repo.language, ...topics]
    .filter(Boolean)
    .filter((t, i, all) => all.findIndex((x) => x.toLowerCase() === t.toLowerCase()) === i)
    .slice(0, 6);

  const info = readme || { image: "", summary: "", features: [] };
  const description = repo.description || info.summary || "";
  // show the README summary too when it adds something beyond the one-line description
  const summary =
    repo.description && info.summary && !info.summary.startsWith(repo.description.slice(0, 30))
      ? info.summary
      : "";

  return {
    name: repo.name,
    title: prettyName(repo.name),
    description,
    summary,
    features: info.features,
    tags,
    url: repo.html_url,
    homepage: repo.name.toLowerCase() === SITE_REPO ? SITE_URL : repo.homepage || "",
    stars: repo.stargazers_count,
    updatedAt: repo.pushed_at,
    // the README's first screenshot; when empty the site draws a phone mockup instead
    image: info.image,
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
    const repos = (data.items || []).filter((repo) => !repo.archived);
    const readmes = await Promise.all(repos.map((repo) => fetchReadme(repo, headers)));
    const projects = repos.map((repo, i) => toProject(repo, readmes[i]));

    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({ projects });
  } catch (error) {
    res.setHeader("Cache-Control", "s-maxage=60");
    res.status(502).json({ projects: [], error: error.message });
  }
};
