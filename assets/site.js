// Small bits of behaviour for the site. No frameworks, nothing clever.
// Every page loads this, so each block checks its element exists first.

document.documentElement.classList.add("js");

// --- header border once you scroll a bit
const head = document.querySelector(".site-head");
if (head) {
  const onScroll = () => head.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

// --- mobile menu
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
    toggle.textContent = open ? "Close" : "Menu";
  });
}

// --- my local time in the header. mostly so people overseas know
// why I haven't replied at 3am.
const clock = document.querySelector("[data-clock]");
if (clock) {
  const fmt = new Intl.DateTimeFormat("en-SG", {
    timeZone: "Asia/Singapore",
    hour: "numeric",
    minute: "2-digit",
  });
  const tick = () => { clock.textContent = "Singapore, " + fmt.format(new Date()).toLowerCase(); };
  tick();
  setInterval(tick, 30 * 1000);
}

// --- screenshot that follows the mouse on the work list
const peek = document.querySelector(".peek");
const rows = document.querySelectorAll(".work-row[data-img]");
if (peek && rows.length && window.matchMedia("(hover: hover)").matches) {
  const img = peek.querySelector("img");
  let x = 0, y = 0, px = 0, py = 0, raf = null;

  // ease towards the cursor instead of snapping to it
  const follow = () => {
    px += (x - px) * 0.18;
    py += (y - py) * 0.18;
    peek.style.left = px + 180 + "px";
    peek.style.top = py + "px";
    raf = requestAnimationFrame(follow);
  };

  rows.forEach((row) => {
    row.addEventListener("mouseenter", (e) => {
      img.src = row.dataset.img;
      if (!raf) { px = e.clientX; py = e.clientY; follow(); }
      peek.classList.add("is-on");
    });
    row.addEventListener("mouseleave", () => {
      peek.classList.remove("is-on");
      cancelAnimationFrame(raf);
      raf = null;
    });
  });

  window.addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
}

// --- copy email button
const copyBtn = document.querySelector("[data-copy]");
if (copyBtn && navigator.clipboard) {
  const msg = document.querySelector(".copy-msg");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copyBtn.dataset.copy);
      msg.classList.add("is-on");
      setTimeout(() => msg.classList.remove("is-on"), 1800);
    } catch (err) {
      // clipboard can be blocked (e.g. inside an iframe). the mailto link still works.
    }
  });
} else if (copyBtn) {
  copyBtn.hidden = true;
}

// --- fade sections in as they arrive
const toReveal = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  toReveal.forEach((el) => io.observe(el));
} else {
  toReveal.forEach((el) => el.classList.add("is-in"));
}

// --- footer year
const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();
