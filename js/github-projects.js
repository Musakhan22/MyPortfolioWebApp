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
        // this site's own repo always points at the live site
        homepage:
          repo.name.toLowerCase() === "myportfoliowebapp"
            ? "https://moosakhan-dev.vercel.app"
            : repo.homepage || "",
        image: "",
      }));
  }

  // ---------- phone mockup for repos without a screenshot ----------
  // Same style as the featured project images: a phone on a soft gradient with two
  // floating cards. The color comes from the repo name, so each project keeps its own.

  const PALETTES = [
    { bg1: "#e7ecff", bg2: "#c5d0ff", accent: "#3b5bdb", soft: "#dbe4ff" }, // blue
    { bg1: "#ede7ff", bg2: "#c9f2e6", accent: "#7048e8", soft: "#e5dbff" }, // violet
    { bg1: "#fff1e0", bg2: "#ffd8b0", accent: "#f76707", soft: "#ffe8cc" }, // orange
    { bg1: "#e6fcf5", bg2: "#b2f2bb", accent: "#0ca678", soft: "#c3fae8" }, // green
    { bg1: "#fff0f6", bg2: "#fcc2d7", accent: "#d6336c", soft: "#ffdeeb" }, // pink
    { bg1: "#e3fafc", bg2: "#a5d8ff", accent: "#1c7ed6", soft: "#d0ebff" }, // sky
  ];

  function hash(text) {
    let h = 0;
    for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
    return h;
  }

  function xml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shorten(text, max) {
    return text.length > max ? text.slice(0, max - 1) + "…" : text;
  }

  function mockupImage(project) {
    const seed = hash(project.title);
    const c = PALETTES[seed % PALETTES.length];
    const font = 'font-family="Instrument Sans, -apple-system, Segoe UI, Helvetica, Arial, sans-serif"';
    const title = xml(shorten(project.title, 16));
    const tag1 = xml(shorten(project.tags[0] || "Mobile app", 14));
    const tag2 = xml(shorten(project.tags[1] || "Open source", 16));
    const feature = xml(shorten((project.features && project.features[0]) || "Built by Moosa", 22));

    // chart bars and list rows vary a little per project
    const bars = Array.from({ length: 7 }, (_, i) => {
      const h = 34 + ((seed >> (i * 3)) % 46);
      return `<rect x="${506 + i * 30}" y="${456 - h}" width="16" height="${h}" rx="5" fill="${i === seed % 7 ? c.soft : c.accent}"/>`;
    }).join("");
    const rows = [0, 1, 2, 3]
      .map((i) => {
        const w = 70 + ((seed >> (i * 4)) % 60);
        const y = 522 + i * 64;
        return `<rect x="486" y="${y}" width="228" height="54" rx="14" fill="#f3f5fb"/>
          <rect x="498" y="${y + 10}" width="34" height="34" rx="10" fill="${c.soft}"/>
          <rect x="544" y="${y + 15}" width="${w}" height="9" rx="4.5" fill="#1f2433"/>
          <rect x="544" y="${y + 31}" width="60" height="7" rx="3.5" fill="#b9bfd0"/>`;
      })
      .join("");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.bg1}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient>
    <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="24" stdDeviation="28" flood-color="#0b1020" flood-opacity="0.22"/></filter>
    <filter id="sh2" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#0b1020" flood-opacity="0.16"/></filter>
    <clipPath id="scr"><rect x="462" y="122" width="276" height="740" rx="38"/></clipPath>
  </defs>
  <rect width="1200" height="800" fill="url(#bg)"/>
  <circle cx="1040" cy="120" r="220" fill="#fff" opacity="0.12"/>
  <circle cx="140" cy="720" r="260" fill="#fff" opacity="0.10"/>
  <g ${font}>
    <g filter="url(#sh)">
      <rect x="450" y="110" width="300" height="780" rx="50" fill="#111318"/>
      <rect x="462" y="122" width="276" height="740" rx="38" fill="#fff"/>
    </g>
    <g clip-path="url(#scr)">
      <rect x="462" y="122" width="276" height="200" fill="${c.accent}"/>
      <text x="486" y="200" font-size="13" fill="#fff" opacity="0.8">Welcome to</text>
      <text x="486" y="228" font-size="22" font-weight="700" fill="#fff">${title}</text>
      <rect x="486" y="248" width="228" height="52" rx="14" fill="#fff" opacity="0.16"/>
      <rect x="502" y="262" width="80" height="8" rx="4" fill="#fff" opacity="0.7"/>
      <rect x="502" y="280" width="120" height="10" rx="5" fill="#fff"/>
      <circle cx="690" cy="274" r="14" fill="#fff" opacity="0.25"/>
      <rect x="486" y="342" width="90" height="10" rx="5" fill="#1f2433"/>
      <rect x="486" y="366" width="228" height="110" rx="16" fill="#f3f5fb"/>
      ${bars}
      <rect x="486" y="498" width="80" height="10" rx="5" fill="#1f2433"/>
      ${rows}
    </g>
    <rect x="560" y="134" width="80" height="22" rx="11" fill="#111318"/>
    <g filter="url(#sh2)">
      <rect x="160" y="250" width="250" height="120" rx="22" fill="#fff"/>
      <text x="186" y="290" font-size="14" fill="#6b7280">Built with</text>
      <text x="186" y="330" font-size="28" font-weight="800" fill="#111">${tag1}</text>
      <rect x="186" y="346" width="60" height="6" rx="3" fill="${c.accent}"/>
    </g>
    <g filter="url(#sh2)">
      <rect x="790" y="440" width="270" height="110" rx="22" fill="#fff"/>
      <circle cx="834" cy="495" r="22" fill="${c.soft}"/>
      <path d="M824 495 l7 7 l14 -14" stroke="${c.accent}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="870" y="488" font-size="16" font-weight="700" fill="#111">${tag2}</text>
      <text x="870" y="512" font-size="13" fill="#6b7280">${feature}</text>
    </g>
  </g>
</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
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
    const mockup = mockupImage(project);
    const screenshot = safeUrl(project.image);
    img.src = screenshot || mockup;
    if (!screenshot) img.classList.add("is-mockup");
    img.alt = "";
    img.loading = "lazy";
    // a README screenshot that fails to load is swapped for the mockup
    img.addEventListener("error", () => {
      if (img.src !== mockup) {
        img.src = mockup;
        img.classList.add("is-mockup");
      }
    });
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
