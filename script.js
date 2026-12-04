// SLSU BS Architecture — "Facade" interactions

// ---------- Scroll reveal ----------
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// ---------- Curriculum: five bays (accordion) ----------
const bays = document.querySelectorAll(".yr");
const openBay = (bay) => {
  bays.forEach((b) => { b.classList.remove("is-open"); b.setAttribute("aria-selected", "false"); });
  bay.classList.add("is-open");
  bay.setAttribute("aria-selected", "true");
};
bays.forEach((bay, i) => {
  bay.addEventListener("click", () => openBay(bay));
  bay.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openBay(bay); }
    if (e.key === "ArrowRight" && bays[i + 1]) { bays[i + 1].focus(); openBay(bays[i + 1]); }
    if (e.key === "ArrowLeft" && bays[i - 1]) { bays[i - 1].focus(); openBay(bays[i - 1]); }
  });
});

// ---------- Gentle parallax on the photo bands ----------
const bands = document.querySelectorAll(".cta-bg");
if (bands.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const onScroll = () => {
    bands.forEach((bg) => {
      const r = bg.parentElement.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1
      bg.style.transform = `translateY(${p * -60}px)`;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// ---------- Apply Now modal ----------
const modal = document.getElementById("apply-modal");
if (modal) {
  const form = modal.querySelector("form");
  const success = modal.querySelector(".success");
  let lastFocus = null;

  const open = (e) => {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => modal.querySelector("input")?.focus(), 250);
  };
  const close = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (location.hash === "#apply") history.replaceState(null, "", location.pathname);
    lastFocus?.focus();
  };

  document.querySelectorAll("[data-apply]").forEach((b) => b.addEventListener("click", open));
  modal.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", close));
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("is-open")) close(); });

  // arriving from the About page with #apply opens the form
  if (location.hash === "#apply") open();

  const rules = {
    name: (v) => v.trim().length >= 3 || "Please enter your full name.",
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email address.",
    phone: (v) => /^(\+63|0)9\d{9}$/.test(v.replace(/[\s-]/g, "")) || "Use a PH mobile number, e.g. 0917 123 4567.",
    strand: (v) => v !== "" || "Select your senior high strand.",
    campus: (v) => v !== "" || "Choose a campus.",
  };
  const check = (input) => {
    const rule = rules[input.name];
    if (!rule) return true;
    const result = rule(input.value);
    const field = input.closest(".field");
    field.classList.toggle("invalid", result !== true);
    field.querySelector(".err").textContent = result === true ? "" : result;
    return result === true;
  };
  form.querySelectorAll("input, select").forEach((el) => el.addEventListener("blur", () => check(el)));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = [...form.querySelectorAll("input, select")].map(check).every(Boolean);
    if (!ok) { form.querySelector(".invalid input, .invalid select")?.focus(); return; }
    const data = Object.fromEntries(new FormData(form));
    const ref = "BSA-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000);
    success.querySelector("[data-first]").textContent = data.name.trim().split(" ")[0];
    success.querySelector("[data-ref]").textContent = ref;
    success.querySelector("[data-mail]").textContent = data.email;
    form.style.display = "none";
    success.classList.add("is-shown");
  });

  modal.querySelector("[data-reset]")?.addEventListener("click", () => {
    form.reset();
    form.style.display = "";
    success.classList.remove("is-shown");
    form.querySelectorAll(".field").forEach((f) => { f.classList.remove("invalid"); f.querySelector(".err").textContent = ""; });
  });
}
