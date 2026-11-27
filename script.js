// Your email — every quote request from the form is delivered here.
const CONTACT_EMAIL = "lionelsaquilabon@gmail.com";

// Mobile menu
const toggle = document.getElementById("navToggle");
const links = document.getElementById("navLinks");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", open);
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Nav border on scroll
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Reveal on scroll (staggered within each group)
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      el.style.transitionDelay = `${siblings.indexOf(el) * 80}ms`;
      el.classList.add("is-visible");
      io.unobserve(el);
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Quote form -> sent straight to Gmail via FormSubmit (no email app needed)
const form = document.getElementById("quoteForm");
const status = document.getElementById("formStatus");
const submitBtn = form.querySelector('button[type="submit"]');
const submitHTML = submitBtn.innerHTML;

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  let valid = true;
  form.querySelectorAll("[required]").forEach((field) => {
    const ok = field.value.trim() !== "" && field.checkValidity();
    field.classList.toggle("is-invalid", !ok);
    if (!ok) valid = false;
  });
  if (!valid) {
    status.textContent = "Please fill in the highlighted fields.";
    status.className = "form__status err";
    return;
  }
  const d = Object.fromEntries(new FormData(form));
  submitBtn.disabled = true;
  submitBtn.textContent = "Sending…";
  status.textContent = "";
  status.className = "form__status";

  try {
    const res = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: `New quote request: ${d.industry} (${d.name})`,
        _template: "table",
        _replyto: d.email,
        Name: d.name,
        Company: d.company || "-",
        Email: d.email,
        "Phone / WhatsApp": d.phone || "-",
        Industry: d.industry,
        Request: d.message,
      }),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || String(out.success) !== "true") throw new Error(out.message || "Send failed");

    form.reset();
    status.textContent = "Thank you! Your request was sent. I'll reply within one business day.";
    status.className = "form__status ok";
  } catch (err) {
    status.innerHTML =
      'Sorry, the form could not be sent. Please message me on <a href="https://wa.me/639458500455" target="_blank" rel="noopener">WhatsApp</a> or email <a href="mailto:' +
      CONTACT_EMAIL + '">' + CONTACT_EMAIL + "</a>.";
    status.className = "form__status err";
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = submitHTML;
  }
});

// Industry cards pre-select the industry in the quote form
const industrySelect = document.getElementById("industrySelect");
document.querySelectorAll("[data-industry]").forEach((el) =>
  el.addEventListener("click", () => {
    industrySelect.value = el.dataset.industry;
    industrySelect.classList.remove("is-invalid");
    setTimeout(() => form.querySelector("textarea").focus({ preventScroll: true }), 600);
  })
);

// Copy WeChat ID
document.querySelectorAll(".copy-btn").forEach((btn) =>
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
    } catch {
      const t = document.createElement("textarea");
      t.value = btn.dataset.copy;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    btn.textContent = "Copied!";
    btn.classList.add("copied");
    setTimeout(() => { btn.textContent = "Copy"; btn.classList.remove("copied"); }, 1800);
  })
);

// Floating WhatsApp button appears after the hero, hides over the contact section
const fab = document.querySelector(".fab");
const contact = document.getElementById("contact");
const updateFab = () => {
  const r = contact.getBoundingClientRect();
  const inContact = r.top < window.innerHeight * 0.6 && r.bottom > 0;
  fab.classList.toggle("is-visible", window.scrollY > 500 && !inContact);
};
window.addEventListener("scroll", updateFab, { passive: true });
updateFab();

document.getElementById("year").textContent = new Date().getFullYear();
