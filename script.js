/* ============================================================
   MAÎTRISER CLAUDE CODE — SCRIPT GLOBAL
   ============================================================ */

(function () {
  "use strict";

  /* ----------------------------------------------------------
     1. CARTE DES CHAPITRES (ordre, titres, parties)
     ---------------------------------------------------------- */
  const CHAPTERS = [
    { id: "00", file: "index.html", title: "Accueil", part: null },
    { id: "01", file: "chapters/01-introduction.html", title: "La barrière qui tombe", part: "Fondations" },
    { id: "02", file: "chapters/02-fondations.html", title: "Code, programme, appli, site, serveur", part: "Fondations" },
    { id: "03", file: "chapters/03-ecosysteme-claude.html", title: "L'écosystème Claude", part: "Fondations" },
    { id: "04", file: "chapters/04-capacites-acces.html", title: "5 capacités & 3 lieux d'accès", part: "Fondations" },
    { id: "05", file: "chapters/05-securite-rgpd.html", title: "Sécurité, RGPD & confiance", part: "Fondations" },
    { id: "06", file: "chapters/06-jarvis-installation.html", title: "Installer votre Jarvis", part: "Assistant personnel" },
    { id: "07", file: "chapters/07-jarvis-connecteurs.html", title: "Connecteurs, skills & routines", part: "Assistant personnel" },
    { id: "08", file: "chapters/08-site-web-concepts.html", title: "Du code au web : 5 notions clés", part: "Site web" },
    { id: "09", file: "chapters/09-site-web-pratique.html", title: "Créer et déployer son site", part: "Site web" },
    { id: "10", file: "chapters/10-app-concepts.html", title: "Application : concepts & MVP", part: "Application" },
    { id: "11", file: "chapters/11-app-pratique.html", title: "Développer son MVP de A à Z", part: "Application" },
    { id: "12", file: "chapters/12-automatisation-niveaux.html", title: "Automatiser : niveaux 1 et 2", part: "Automatisation" },
    { id: "13", file: "chapters/13-automatisation-n8n.html", title: "Automatisations avancées (n8n)", part: "Automatisation" },
    { id: "14", file: "chapters/14-agents-sous-agents.html", title: "Sous-agents : votre équipe virtuelle", part: "Agents IA" },
    { id: "15", file: "chapters/15-agents-paperclip.html", title: "Orchestrer avec Paperclip", part: "Agents IA" },
    { id: "16", file: "chapters/16-opportunites-business.html", title: "Transformer en opportunité", part: "Business" },
    { id: "17", file: "chapters/17-resume-general.html", title: "Résumé général", part: "Bilan" },
    { id: "18", file: "chapters/18-quiz-final.html", title: "Quiz final", part: "Bilan" },
  ];

  const STORAGE_KEYS = {
    theme: "ccf_theme",
    done: "ccf_done_chapters",
    quiz: "ccf_quiz_scores",
  };

  /* ----------------------------------------------------------
     2. UTILITAIRES STOCKAGE
     ---------------------------------------------------------- */
  function getDone() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.done) || "[]"); }
    catch (e) { return []; }
  }
  function markDone(id) {
    const done = new Set(getDone());
    done.add(id);
    localStorage.setItem(STORAGE_KEYS.done, JSON.stringify([...done]));
    renderProgress();
  }
  function isDone(id) { return getDone().includes(id); }

  function getTheme() {
    return localStorage.getItem(STORAGE_KEYS.theme) || "dark";
  }
  function setTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem(STORAGE_KEYS.theme, t);
    updateThemeIcon(t);
  }

  /* ----------------------------------------------------------
     3. SIDEBAR : injection + état actif + progression
     ---------------------------------------------------------- */
  function currentChapterId() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    const found = CHAPTERS.find(c => c.file.endsWith(path));
    return found ? found.id : "00";
  }

  function depthPrefix() {
    return window.location.pathname.includes("/chapters/") ? "../" : "";
  }

  function buildSidebar() {
    const mount = document.getElementById("sidebar-mount");
    if (!mount) return;
    const prefix = depthPrefix();
    const curId = currentChapterId();
    const done = getDone();

    let parts = [];
    let lastPart = null;
    CHAPTERS.forEach(c => {
      if (c.id === "00") return;
      if (c.part !== lastPart) { parts.push({ label: c.part, items: [] }); lastPart = c.part; }
      parts[parts.length - 1].items.push(c);
    });

    const navHtml = parts.map(p => `
      <div class="nav-section">
        <div class="nav-section-title">${p.label}</div>
        ${p.items.map(c => `
          <a href="${prefix}${c.file}" class="nav-item ${c.id === curId ? "active" : ""} ${done.includes(c.id) ? "done" : ""}" data-chid="${c.id}">
            <span class="nav-check">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <span class="nav-num">${c.id}</span>
            <span>${c.title}</span>
          </a>
        `).join("")}
      </div>
    `).join("");

    mount.innerHTML = `
      <div class="sidebar-brand">
        <div class="brand-mark">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="white" stroke-width="2.2"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>
        </div>
        <div>
          <div class="brand-name">Maîtriser Claude Code</div>
          <div class="brand-sub">Formation complète &middot; 2026</div>
        </div>
      </div>
      <div class="sidebar-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="text" id="global-search" placeholder="Rechercher un concept…" autocomplete="off">
        <kbd>/</kbd>
      </div>
      <div class="sidebar-progress-global">
        <div class="label"><span>Progression</span><span id="progress-pct">0%</span></div>
        <div class="progress-track"><div class="progress-fill" id="progress-fill" style="width:0%"></div></div>
      </div>
      <nav class="sidebar-nav">
        <a href="${prefix}index.html" class="nav-item ${curId === "00" ? "active" : ""}" style="margin-bottom:6px;">
          <span class="nav-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span>
          <span class="nav-num">·</span><span>Accueil</span>
        </a>
        ${navHtml}
      </nav>
      <div class="sidebar-foot">
        <button class="theme-toggle" id="theme-toggle-btn">
          <svg id="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"></svg>
          <span id="theme-label">Mode clair</span>
        </button>
      </div>
    `;

    document.getElementById("theme-toggle-btn").addEventListener("click", () => {
      const next = getTheme() === "dark" ? "light" : "dark";
      setTheme(next);
    });

    const searchInput = document.getElementById("global-search");
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") runSearch(searchInput.value, prefix);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }

  function updateThemeIcon(t) {
    const icon = document.getElementById("theme-icon");
    const label = document.getElementById("theme-label");
    if (!icon) return;
    if (t === "dark") {
      icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
      label.textContent = "Mode clair";
    } else {
      icon.innerHTML = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
      label.textContent = "Mode sombre";
    }
  }

  function renderProgress() {
    const total = CHAPTERS.length - 1;
    const done = getDone().length;
    const pct = Math.round((done / total) * 100);
    const fillEl = document.getElementById("progress-fill");
    const pctEl = document.getElementById("progress-pct");
    if (fillEl) fillEl.style.width = pct + "%";
    if (pctEl) pctEl.textContent = pct + "%";
    const topFill = document.getElementById("topbar-fill");
    if (topFill) topFill.style.width = pct + "%";
  }

  /* ----------------------------------------------------------
     4. RECHERCHE GLOBALE
     ---------------------------------------------------------- */
  function runSearch(query, prefix) {
    query = (query || "").trim().toLowerCase();
    if (!query) return;
    const match = CHAPTERS.find(c => c.title.toLowerCase().includes(query));
    if (match) window.location.href = prefix + match.file;
  }

  /* ----------------------------------------------------------
     5. MOBILE SIDEBAR TOGGLE
     ---------------------------------------------------------- */
  function setupMobileNav() {
    const burger = document.getElementById("mobile-burger");
    const sidebar = document.querySelector(".sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    if (!burger || !sidebar) return;
    function close() { sidebar.classList.remove("open"); backdrop.classList.remove("show"); }
    burger.addEventListener("click", () => {
      sidebar.classList.toggle("open");
      backdrop.classList.toggle("show");
    });
    backdrop?.addEventListener("click", close);
    sidebar.addEventListener("click", (e) => {
      if (e.target.closest(".nav-item")) close();
    });
  }

  /* ----------------------------------------------------------
     6. ACCORDIONS
     ---------------------------------------------------------- */
  function setupAccordions() {
    document.querySelectorAll(".accordion-head").forEach(head => {
      head.addEventListener("click", () => {
        const item = head.closest(".accordion-item");
        const wasOpen = item.classList.contains("open");
        item.parentElement.querySelectorAll(".accordion-item").forEach(i => i.classList.remove("open"));
        if (!wasOpen) item.classList.add("open");
      });
    });
  }

  /* ----------------------------------------------------------
     7. FLASHCARDS
     ---------------------------------------------------------- */
  function setupFlashcards() {
    document.querySelectorAll(".flashcard").forEach(card => {
      card.addEventListener("click", () => card.classList.toggle("flipped"));
    });
  }

  /* ----------------------------------------------------------
     8. EXERCICES — solutions dépliables
     ---------------------------------------------------------- */
  function setupSolutions() {
    document.querySelectorAll(".solution-toggle").forEach(btn => {
      btn.addEventListener("click", () => {
        btn.classList.toggle("open");
        const body = btn.nextElementSibling;
        body.classList.toggle("open");
        const label = btn.querySelector(".solution-toggle-text");
        if (label) label.textContent = btn.classList.contains("open") ? "Masquer la solution" : "Voir la solution";
      });
    });
  }

  /* ----------------------------------------------------------
     9. QUIZ ENGINE — QCM simple isolé
     ---------------------------------------------------------- */
  function setupQuizzes() {
    document.querySelectorAll(".quiz-box[data-mode='single']").forEach(box => {
      const opts = box.querySelectorAll(".quiz-opt");
      const feedback = box.querySelector(".quiz-feedback");
      let answered = false;
      opts.forEach(opt => {
        opt.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const correct = opt.dataset.correct === "true";
          opts.forEach(o => o.classList.add("locked"));
          opt.classList.add(correct ? "correct" : "wrong");
          if (!correct) {
            const realCorrect = box.querySelector(".quiz-opt[data-correct='true']");
            if (realCorrect) realCorrect.classList.add("correct");
          }
          if (feedback) {
            feedback.textContent = correct
              ? (box.dataset.feedbackOk || "Exact ! C'est la bonne réponse.")
              : (box.dataset.feedbackKo || "Pas tout à fait — relis l'explication ci-dessus.");
            feedback.classList.add("show", correct ? "ok" : "ko");
          }
        });
      });
    });

    document.querySelectorAll(".tf-row").forEach(row => {
      const correctVal = row.dataset.correct;
      const buttons = row.querySelectorAll(".tf-btn");
      const feedback = row.parentElement.querySelector(".quiz-feedback");
      let answered = false;
      buttons.forEach(btn => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const val = btn.dataset.val;
          buttons.forEach(b => b.classList.add("locked"));
          if (val === correctVal) {
            btn.classList.add("correct");
          } else {
            btn.classList.add("wrong");
            row.querySelector(`.tf-btn[data-val="${correctVal}"]`)?.classList.add("correct");
          }
          if (feedback) {
            const ok = val === correctVal;
            feedback.textContent = ok ? (row.dataset.feedbackOk || "Exact !") : (row.dataset.feedbackKo || "Pas exactement.");
            feedback.classList.add("show", ok ? "ok" : "ko");
          }
        });
      });
    });
  }

  /* ----------------------------------------------------------
     10. MULTI-STEP QUIZ (fin de chapitre)
     ---------------------------------------------------------- */
  function setupMultiQuiz() {
    document.querySelectorAll(".quiz-multi").forEach(container => {
      const steps = [...container.querySelectorAll(".quiz-step")];
      const dotsWrap = container.querySelector(".quiz-progress");
      const resultBox = container.querySelector(".quiz-result");
      let current = 0;
      let score = 0;

      function renderDots() {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = steps.map((_, i) =>
          `<div class="quiz-progress-dot ${i < current ? "done" : ""}"></div>`
        ).join("");
      }

      function showStep(i) {
        steps.forEach((s, idx) => s.style.display = idx === i ? "block" : "none");
        renderDots();
      }

      steps.forEach((step, idx) => {
        const opts = step.querySelectorAll(".quiz-opt");
        const nextBtn = step.querySelector(".quiz-next-btn");
        const feedback = step.querySelector(".quiz-feedback");
        let answered = false;
        opts.forEach(opt => {
          opt.addEventListener("click", () => {
            if (answered) return;
            answered = true;
            const correct = opt.dataset.correct === "true";
            if (correct) score++;
            opts.forEach(o => o.classList.add("locked"));
            opt.classList.add(correct ? "correct" : "wrong");
            if (!correct) step.querySelector(".quiz-opt[data-correct='true']")?.classList.add("correct");
            if (feedback) {
              feedback.textContent = correct ? "✓ Bonne réponse." : "✗ " + (opt.dataset.explain || "Pas tout à fait.");
              feedback.classList.add("show", correct ? "ok" : "ko");
            }
            if (nextBtn) nextBtn.style.display = "inline-flex";
          });
        });
        if (nextBtn) {
          nextBtn.addEventListener("click", () => {
            if (idx === steps.length - 1) {
              finish();
            } else {
              current = idx + 1;
              showStep(current);
            }
          });
        }
      });

      function finish() {
        steps.forEach(s => s.style.display = "none");
        if (resultBox) {
          resultBox.style.display = "block";
          const pct = Math.round((score / steps.length) * 100);
          const scoreEl = resultBox.querySelector(".score");
          if (scoreEl) scoreEl.textContent = score + "/" + steps.length;
          const msg = resultBox.querySelector(".score-msg");
          if (msg) {
            msg.textContent = pct === 100 ? "Parfait, tu maîtrises ce chapitre !" :
              pct >= 70 ? "Très bien, quelques détails à revoir." :
              "Reviens sur les sections clés avant de continuer.";
          }
          renderDots();
          const chId = container.dataset.chapterId;
          if (chId && pct >= 60) markDone(chId);
        }
      }

      if (steps.length) showStep(0);
    });
  }

  /* ----------------------------------------------------------
     11. DRAG & DROP
     ---------------------------------------------------------- */
  function setupDragDrop() {
    document.querySelectorAll(".dd-zone").forEach(zone => {
      const chips = zone.querySelectorAll(".dd-chip");
      const targets = zone.querySelectorAll(".dd-target");

      chips.forEach(chip => {
        chip.setAttribute("draggable", "true");
        chip.addEventListener("dragstart", e => {
          e.dataTransfer.setData("text/plain", chip.dataset.value);
          e.dataTransfer.effectAllowed = "move";
        });
      });

      targets.forEach(target => {
        target.addEventListener("dragover", e => { e.preventDefault(); target.classList.add("over"); });
        target.addEventListener("dragleave", () => target.classList.remove("over"));
        target.addEventListener("drop", e => {
          e.preventDefault();
          target.classList.remove("over");
          const val = e.dataTransfer.getData("text/plain");
          const chip = zone.querySelector(`.dd-chip[data-value="${val}"]`);
          if (!chip || chip.classList.contains("placed")) return;
          const clone = chip.cloneNode(true);
          clone.removeAttribute("draggable");
          clone.style.cursor = "default";
          target.appendChild(clone);
          chip.classList.add("placed");
          const isCorrect = target.dataset.accepts.split(",").includes(val);
          target.classList.add(isCorrect ? "correct" : "wrong");
        });
      });

      let selected = null;
      chips.forEach(chip => {
        chip.addEventListener("click", () => {
          if (chip.classList.contains("placed")) return;
          chips.forEach(c => c.style.outline = "none");
          selected = chip;
          chip.style.outline = "2px solid var(--signal-soft)";
        });
      });
      targets.forEach(target => {
        target.addEventListener("click", () => {
          if (!selected) return;
          const val = selected.dataset.value;
          const clone = selected.cloneNode(true);
          clone.style.cursor = "default";
          target.appendChild(clone);
          selected.classList.add("placed");
          selected.style.outline = "none";
          const isCorrect = target.dataset.accepts.split(",").includes(val);
          target.classList.add(isCorrect ? "correct" : "wrong");
          selected = null;
        });
      });
    });
  }

  /* ----------------------------------------------------------
     12. SCROLL REVEAL
     ---------------------------------------------------------- */
  function setupScrollReveal() {
    const els = document.querySelectorAll(".fade-in");
    if (!els.length) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("in-view"); });
    }, { threshold: 0.12 });
    els.forEach(el => obs.observe(el));
  }

  /* ----------------------------------------------------------
     13. MARQUER CHAPITRE COMME LU
     ---------------------------------------------------------- */
  function setupMarkDoneButton() {
    const btn = document.getElementById("mark-done-btn");
    if (!btn) return;
    const chId = currentChapterId();
    if (isDone(chId)) {
      btn.textContent = "✓ Chapitre terminé";
      btn.classList.add("btn-ghost");
    }
    btn.addEventListener("click", () => {
      markDone(chId);
      btn.textContent = "✓ Chapitre terminé";
    });
  }

  /* ----------------------------------------------------------
     INIT
     ---------------------------------------------------------- */
  function init() {
    setTheme(getTheme());
    buildSidebar();
    renderProgress();
    setupMobileNav();
    setupAccordions();
    setupFlashcards();
    setupSolutions();
    setupQuizzes();
    setupMultiQuiz();
    setupDragDrop();
    setupScrollReveal();
    setupMarkDoneButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.CCF = { CHAPTERS, getDone, markDone, isDone };
})();
