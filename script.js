// Theme toggle, open-source cards and the reveal-on-scroll effect.

const root = document.documentElement;
document.getElementById("theme").addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
});
document.getElementById("year").textContent = new Date().getFullYear();

// The GitHub profile's Action rebuilds this file every 3 hours, so the numbers here
// stay in step with the profile. The copy in assets/ is used if GitHub is unreachable.
const SOURCES = [
  "https://raw.githubusercontent.com/princeizhere/princeizhere/main/assets/oss.json",
  "assets/oss.json",
];

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  for (const child of children) node.append(child);
  return node;
}

function card(project) {
  const owner = project.repo.split("/")[0];
  const prs = el("ul", { class: "prs" });
  for (const pr of project.prs) {
    const badge = el("span", { class: "pill " + (pr.merged ? "skin" : "plain") }, "#" + pr.number);
    // drop the conventional-commit prefix ("fix: ") so the titles read as sentences
    const title = pr.title.replace(/^[a-z]+(\([^)]*\))?!?:\s*/i, "");
    prs.append(el("li", {}, el("a", { href: pr.url, target: "_blank", rel: "noopener", title: pr.merged ? "Merged" : "In review" },
      badge, el("span", { class: "t" }, title.charAt(0).toUpperCase() + title.slice(1)))));
  }
  const merged = project.prs.filter((p) => p.merged).length;
  const tag = el("span", { class: "tag " + (merged ? "glow" : "plain") }, merged ? `${merged} merged` : "in review");
  return el("article", { class: "repo box reveal" },
    el("div", { class: "repo-top" },
      el("img", { class: "repo-logo", src: `https://github.com/${owner}.png?size=80`, alt: "", width: 40, height: 40 }),
      el("h3", {}, el("a", { href: `https://github.com/${project.repo}`, target: "_blank", rel: "noopener" }, project.name)),
      tag),
    el("p", { class: "area" }, project.area),
    prs);
}

async function loadOpenSource() {
  let data;
  for (const url of SOURCES) {
    try {
      const res = await fetch(url, { cache: "no-cache" });
      if (res.ok) { data = await res.json(); break; }
    } catch (_) { /* try the next source */ }
  }
  if (!data) return;
  document.querySelectorAll("[data-merged]").forEach((n) => (n.textContent = data.merged));
  document.querySelectorAll("[data-review]").forEach((n) => (n.textContent = data.in_review));
  document.querySelectorAll("[data-projects]").forEach((n) => (n.textContent = data.projects.length));
  const grid = document.getElementById("oss");
  grid.replaceChildren(...data.projects.map(card));
  observe(grid.querySelectorAll(".reveal"));
}

const io = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { threshold: 0.12 })
  : null;
function observe(nodes) {
  nodes.forEach((n) => (io ? io.observe(n) : n.classList.add("in")));
}
document.querySelectorAll(".project, .stat, .toolbox, .about .card, .contact").forEach((n) => n.classList.add("reveal"));
observe(document.querySelectorAll(".reveal"));

loadOpenSource();
