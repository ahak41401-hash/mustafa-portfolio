/* ============================================================
   Mustafa — Academic Portfolio Interactions
   ============================================================ */

(function () {
  "use strict";

  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const mobileNavLinks = Array.from(document.querySelectorAll(".mobile-nav-link"));
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  /* ---------- Toast Utility ---------- */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  /* ---------- Header Scroll State ---------- */
  function updateHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* ---------- Mobile Menu Toggle ---------- */
  function setMobileMenu(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    mobileNav.classList.toggle("open", open);
    menuToggle.innerHTML = open
      ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'
      : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileNav.classList.contains("open");
      setMobileMenu(!isOpen);
    });
  }

  mobileNavLinks.forEach((link) => {
    link.addEventListener("click", () => setMobileMenu(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileNav && mobileNav.classList.contains("open")) {
      setMobileMenu(false);
    }
  });

  /* ---------- Active Section Tracking ---------- */
  const sections = Array.from(document.querySelectorAll("section[id]"));
  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
            mobileNavLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* ---------- Scroll Reveal Animations ---------- */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Copy Email Helper ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error("Copy failed"));
      } catch (err) {
        reject(err);
      }
    });
  }

  const copyButtons = Array.from(document.querySelectorAll(".copy-btn[data-copy]"));
  copyButtons.forEach((btn) => {
    const originalHTML = btn.innerHTML;
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      copyText(value)
        .then(() => {
          btn.classList.add("copied");
          btn.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span>Copied</span>';
          showToast(`Copied ${value}`);
          setTimeout(() => {
            btn.classList.remove("copied");
            btn.innerHTML = originalHTML;
          }, 2200);
        })
        .catch(() => {
          showToast(`Copy manually: ${value}`);
        });
    });
  });

  /* ---------- Editable Skill Placeholders ---------- */
  const STORAGE_KEY = "mustafa_portfolio_skill_slots_v1";
  const editSkillsBtn = document.getElementById("editSkillsBtn");
  const resetSkillsBtn = document.getElementById("resetSkillsBtn");
  const skillCards = Array.from(document.querySelectorAll(".skill-card"));
  const defaultSkills = skillCards.map((card) => ({
    title: card.querySelector(".skill-title")?.textContent.trim() || "",
    desc: card.querySelector(".skill-desc")?.textContent.trim() || "",
  }));

  function loadSavedSkills() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!Array.isArray(saved)) return;
      skillCards.forEach((card, i) => {
        if (saved[i]) {
          const t = card.querySelector(".skill-title");
          const d = card.querySelector(".skill-desc");
          if (t && typeof saved[i].title === "string") t.textContent = saved[i].title;
          if (d && typeof saved[i].desc === "string") d.textContent = saved[i].desc;
        }
      });
    } catch (_) {
      /* Storage unavailable; keep default labels */
    }
  }

  function saveSkills() {
    try {
      const data = skillCards.map((card) => ({
        title: card.querySelector(".skill-title")?.textContent.trim() || "",
        desc: card.querySelector(".skill-desc")?.textContent.trim() || "",
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      /* Storage unavailable */
    }
  }

  let isEditingSkills = false;
  if (editSkillsBtn) {
    editSkillsBtn.addEventListener("click", () => {
      isEditingSkills = !isEditingSkills;
      editSkillsBtn.classList.toggle("active", isEditingSkills);
      skillCards.forEach((card) => {
        card.classList.toggle("editing", isEditingSkills);
        const t = card.querySelector(".skill-title");
        const d = card.querySelector(".skill-desc");
        if (t) t.setAttribute("contenteditable", String(isEditingSkills));
        if (d) d.setAttribute("contenteditable", String(isEditingSkills));
      });
      if (resetSkillsBtn) {
        resetSkillsBtn.hidden = !isEditingSkills;
      }
      if (isEditingSkills) {
        editSkillsBtn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span>Save Labels</span>';
        showToast("Click any skill label to edit");
      } else {
        saveSkills();
        editSkillsBtn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg><span>Edit Labels</span>';
        showToast("Skill labels saved locally");
      }
    });
  }

  if (resetSkillsBtn) {
    resetSkillsBtn.addEventListener("click", () => {
      skillCards.forEach((card, i) => {
        const t = card.querySelector(".skill-title");
        const d = card.querySelector(".skill-desc");
        if (t) t.textContent = defaultSkills[i].title;
        if (d) d.textContent = defaultSkills[i].desc;
      });
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {}
      showToast("Skill labels reset");
    });
  }

  loadSavedSkills();

  /* ---------- Contact Form (Client-Side) ---------- */
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const mailtoLaunchBtn = document.getElementById("mailtoLaunchBtn");
  const copyMessageBtn = document.getElementById("copyMessageBtn");

  let lastDraft = "";

  function setError(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("visible", Boolean(msg));
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName").value.trim();
      const email = document.getElementById("senderEmail").value.trim();
      const message = document.getElementById("senderMessage").value.trim();

      let valid = true;
      setError("errName", "");
      setError("errEmail", "");
      setError("errMessage", "");

      if (name.length < 2) {
        setError("errName", "Please enter your name.");
        valid = false;
      }

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        setError("errEmail", "Please enter a valid email address.");
        valid = false;
      }

      if (message.length < 10) {
        setError("errMessage", "Please enter a message of at least 10 characters.");
        valid = false;
      }

      if (!valid) return;

      const subject = `Portfolio Inquiry from ${name}`;
      const body = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
      lastDraft = `To: mustafamoriya26@gmail.com\nSubject: ${subject}\n\n${body}`;

      if (mailtoLaunchBtn) {
        mailtoLaunchBtn.setAttribute(
          "href",
          `mailto:mustafamoriya26@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        );
      }

      if (formStatus) {
        formStatus.classList.add("visible");
      }
      showToast("Message draft ready");
    });
  }

  if (copyMessageBtn) {
    copyMessageBtn.addEventListener("click", () => {
      if (!lastDraft) return;
      copyText(lastDraft)
        .then(() => showToast("Message draft copied"))
        .catch(() => showToast("Unable to copy automatically"));
    });
  }
})();
