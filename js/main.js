// Marks the page as JS-enabled so reveal animations only hide content when they can show it again.
document.documentElement.classList.add("js");

// Header gets a border once the page is scrolled.
const header = document.querySelector(".site-header");
if (header) {
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

// Sections marked .reveal slide in the first time they scroll into view.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  revealItems.forEach((item) => observer.observe(item));
  // used by github-projects.js for cards added after the page loads
  window.observeReveal = (item) => observer.observe(item);
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
