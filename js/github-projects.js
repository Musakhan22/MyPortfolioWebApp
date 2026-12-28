// Fills the "My work" section with every public repo tagged "portfolio".
// On the live site it asks /api/projects (cached by Vercel); when the page is opened
// as a local file it asks GitHub directly instead.

(function () {
  const section = document.getElementById("more-projects");
  const grid = document.getElementById("repo-grid");
  if (!section || !grid) return;

  const GITHUB_USER = "Musakhan22";
  const TOPIC = "portfolio";

  async function loadFromSite() {
    const response = await fetch("/api/projects");
    if (!response.ok) throw new Error("site API unavailable");
    const data = await response.json();
    return data.projects;
  }

  // Fallback for local previews: same data, straight from GitHub.
  async function loadFromGitHub() {
    const q = encodeURIComponent(`user:${GITHUB_USER} topic:${TOPIC} fork:true`);
    const response = await fetch(
      `https://api.github.com/search/repositories?q=${q}&sort=updated&order=desc&per_page=50`,
      { headers: { Accept: "application/vnd.github+json" } }
    );
    if (!response.ok) throw new Error("GitHub unavailable");
    const data = await response.json();
    return (data.items || [])
      .filter((repo) => !repo.archived)
      .map((repo) => ({
        title: repo.name.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        description: repo.description || "",
        summary: "",
        features: [],
        tags: [repo.language, ...(repo.topics || []).filter((t) => t !== TOPIC)].filter(Boolean).slice(0, 6),
        url: repo.html_url,
        homepage: repo.homepage || "",
        image: `https://opengraph.githubassets.com/${encodeURIComponent(repo.pushed_at)}/${GITHUB_USER}/${repo.name}`,
      }));
  }

  // Built with DOM methods (not innerHTML) so repo text can never inject markup.
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function safeUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
    } catch {
      return "";
    }
  }

  function linkButton(href, iconClass, label) {
    const link = el("a", "repo-card__link");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener";
    const icon = el("i", iconClass);
    icon.setAttribute("aria-hidden", "true");
    link.append(icon, document.createTextNode(" " + label));
    return link;
  }

  function renderCard(project) {
    const card = el("article", "repo-card reveal");

    const imageWrap = el("div", "repo-card__image");
    const img = el("img");
    img.src = project.image;
    img.alt = "";
    img.loading = "lazy";
    img.addEventListener("error", () => imageWrap.remove());
    imageWrap.append(img);

    const body = el("div", "repo-card__body");
    body.append(el("h3", "repo-card__title", project.title));
    if (project.description) body.append(el("p", "repo-card__desc", project.description));
    if (project.summary) body.append(el("p", "repo-card__summary", project.summary));

    // key features read from the repo's README
    if (project.features && project.features.length) {
      const points = el("ul", "project__points repo-card__points");
      project.features.forEach((feature) => points.append(el("li", "", feature)));
      body.append(points);
    }

    if (project.tags.length) {
      const tags = el("ul", "tags");
      project.tags.forEach((tag) => tags.append(el("li", "", tag)));
      body.append(tags);
    }

    const links = el("div", "repo-card__links");
    const code = safeUrl(project.url);
    const live = safeUrl(project.homepage);
    if (code) links.append(linkButton(code, "fa-brands fa-github", "Code"));
    if (live) links.append(linkButton(live, "fa-solid fa-arrow-up-right-from-square", "Live demo"));
    body.append(links);

    card.append(imageWrap, body);
    return card;
  }

  function show(projects) {
    if (!projects || !projects.length) return; // nothing tagged yet: keep the section hidden
    grid.replaceChildren(...projects.map(renderCard));
    section.hidden = false;
    // let main.js's scroll animation pick up the new cards, or show them right away
    if (window.observeReveal) {
      grid.querySelectorAll(".reveal").forEach(window.observeReveal);
    } else {
      grid.querySelectorAll(".reveal").forEach((c) => c.classList.add("is-visible"));
    }
  }

  const isLocalFile = location.protocol === "file:";
  (isLocalFile ? loadFromGitHub() : loadFromSite().catch(loadFromGitHub))
    .then(show)
    .catch(() => {
      // GitHub couldn't be reached; the section simply stays hidden.
    });
})();
