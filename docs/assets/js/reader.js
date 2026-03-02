/* assets/js/reader.js */

const POS_KEY = "libro_pos_v7";
const UI_KEY  = "libro_ui_v2"; // subimos versión porque cambia el schema

/* =========================
   📖 POSICIÓN
========================= */

function savePos(file, offset) {
  try {
    localStorage.setItem(POS_KEY, JSON.stringify({ file, offset, ts: Date.now() }));
  } catch (e) {}
}

function loadPos() {
  try {
    return JSON.parse(localStorage.getItem(POS_KEY) || "null");
  } catch (e) {
    return null;
  }
}

function sectionTopAbs(sec) {
  return sec.getBoundingClientRect().top + window.scrollY;
}

function computeOffset(sec) {
  const top = sectionTopAbs(sec);
  return Math.max(0, window.scrollY - top);
}

function restorePos() {
  const pos = loadPos();
  if (!pos || !pos.file) return false;

  const sec = document.querySelector(
    `section.capitulo[data-file="${CSS.escape(pos.file)}"]`
  );
  if (!sec) return false;

  const top = sectionTopAbs(sec);
  const target = top + (Number(pos.offset) || 0);

  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo(0, target);
  return true;
}

/* =========================
   🎛️ UI STATE (modo/fuente/tamaño/ancho separados)
========================= */

const DEFAULT_UI = {
  mode: "white",         // white | sepia | black
  family: "Serif",       // Serif | SanSerif | OpenDyslexic
  fontSize: "m",         // s | m | l   -> 1em | 1.3em | 1.5em
  width: "wide",         // wide | normal | narrow -> 90ch | 70ch | 50ch
};

function loadUI() {
  try {
    const raw = localStorage.getItem(UI_KEY);
    if (!raw) return { ...DEFAULT_UI };
    const obj = JSON.parse(raw);

    return {
      mode: ["white", "sepia", "black"].includes(obj.mode) ? obj.mode : DEFAULT_UI.mode,
      family: ["Serif", "SanSerif", "OpenDyslexic"].includes(obj.family) ? obj.family : DEFAULT_UI.family,
      fontSize: ["s", "m", "l"].includes(obj.fontSize) ? obj.fontSize : DEFAULT_UI.fontSize,
      width: ["wide", "normal", "narrow"].includes(obj.width) ? obj.width : DEFAULT_UI.width,
    };
  } catch {
    return { ...DEFAULT_UI };
  }
}

function saveUI(ui) {
  try {
    localStorage.setItem(UI_KEY, JSON.stringify(ui));
  } catch (e) {}
}

/* =========================
   🎨 APARIENCIA
========================= */

const MODE_CLASSES = {
  white: { token: "_white_1ck4z_182", ucv: "ucvMode-white", reader: "orm-ChapterReader-white" },
  sepia: { token: "_sepia_1ck4z_172", ucv: "ucvMode-sepia", reader: "orm-ChapterReader-sepia" },
  black: { token: "_black_1ck4z_187", ucv: "ucvMode-black", reader: "orm-ChapterReader-black" },
};

const FAMILY_UCV = {
  Serif: "ucvFamily-Serif",
  SanSerif: "ucvFamily-SanSerif",
  OpenDyslexic: "ucvFamily-OpenDyslexic",
};

const FAMILY_READER_EXTRA = {
  Serif: null,
  SanSerif: "orm-ChapterReader-SanSerif",
  OpenDyslexic: "orm-ChapterReader-OpenDyslexic",
};

// ✅ font-size independiente
const FONT_SIZES = {
  s: "1em",
  m: "1.3em",
  l: "1.5em",
};

// ✅ max-width independiente
const WIDTHS = {
  wide: "90ch",
  normal: "70ch",
  narrow: "50ch",
};

function stripModeAndFamily(el) {
  el.classList.remove(
    "_white_1ck4z_182",
    "_sepia_1ck4z_172",
    "_black_1ck4z_187",
    "ucvMode-white",
    "ucvMode-sepia",
    "ucvMode-black",
    "ucvFamily-Serif",
    "ucvFamily-SanSerif",
    "ucvFamily-OpenDyslexic"
  );
}

function applyContentAppearance(ui) {
  const mode = MODE_CLASSES[ui.mode] || MODE_CLASSES.white;
  const family = FAMILY_UCV[ui.family] || FAMILY_UCV.Serif;

  const contentContainers = document.querySelectorAll('div[class*="_contentContainer_1ck4z_74"]');
  contentContainers.forEach((el) => {
    stripModeAndFamily(el);
    el.classList.add(mode.token, mode.ucv, family);
  });

  const ucvNodes = document.querySelectorAll('[class*="ucvMode-"], [class*="ucvFamily-"]');
  ucvNodes.forEach((el) => {
    stripModeAndFamily(el);
    el.classList.add(mode.token, mode.ucv, family);
  });
}

function applyReaderContainers(ui) {
  const mode = MODE_CLASSES[ui.mode] || MODE_CLASSES.white;
  const extraFamily = FAMILY_READER_EXTRA[ui.family] ?? null;

  const fontSize = FONT_SIZES[ui.fontSize] || FONT_SIZES.m;
  const maxWidth = WIDTHS[ui.width] || WIDTHS.normal;

  const readers = document.querySelectorAll(".orm-ChapterReader-readerContainer");
  readers.forEach((r) => {
    // modo
    r.classList.remove("orm-ChapterReader-white", "orm-ChapterReader-sepia", "orm-ChapterReader-black");
    r.classList.add(mode.reader);

    // familia extra
    r.classList.remove("orm-ChapterReader-SanSerif", "orm-ChapterReader-OpenDyslexic");
    if (extraFamily) r.classList.add(extraFamily);

    // ✅ independientes
    r.style.fontSize = fontSize;
    r.style.maxWidth = maxWidth;
  });
}

function updateButtons(ui) {
  const themeBtn = document.getElementById("toggleTheme");
  if (themeBtn) {
    const map = { white: "☀️", sepia: "📜", black: "🌙" };
    themeBtn.textContent = map[ui.mode] || "🌙";
  }

  const fontBtn = document.getElementById("toggleFont");
  if (fontBtn) {
    const map = { Serif: "Serif", SanSerif: "Sans", OpenDyslexic: "Dys" };
    fontBtn.textContent = map[ui.family] || "Serif";
  }

  const fsBtn = document.getElementById("toggleFontSize");
  if (fsBtn) {
    const map = { s: "A-", m: "A", l: "A+" };
    fsBtn.textContent = map[ui.fontSize] || "A";
  }

  const wBtn = document.getElementById("toggleWidth");
  if (wBtn) {
    const map = { wide: "90ch", normal: "70ch", narrow: "50ch" };
    wBtn.textContent = map[ui.width] || "70ch";
  }
}

function applyUI(ui) {
  applyContentAppearance(ui);
  applyReaderContainers(ui);
  updateButtons(ui);
}

/* =========================
   🔁 CYCLES
========================= */

function cycleMode(ui) {
  const order = ["white", "sepia", "black"];
  ui.mode = order[(order.indexOf(ui.mode) + 1) % order.length];
}
function cycleFamily(ui) {
  const order = ["Serif", "SanSerif", "OpenDyslexic"];
  ui.family = order[(order.indexOf(ui.family) + 1) % order.length];
}
function cycleFontSize(ui) {
  const order = ["s", "m", "l"];
  ui.fontSize = order[(order.indexOf(ui.fontSize) + 1) % order.length];
}
function cycleWidth(ui) {
  const order = ["wide", "normal", "narrow"];
  ui.width = order[(order.indexOf(ui.width) + 1) % order.length];
}

/* =========================
   ✅ GUARDADO ROBUSTO
========================= */

function getSections() {
  return [...document.querySelectorAll("section.capitulo[data-file]")];
}

function findCurrentSectionByScroll(secs) {
  if (!secs.length) return null;
  const y = window.scrollY + window.innerHeight * 0.25;

  let best = secs[0];
  for (const s of secs) {
    const top = sectionTopAbs(s);
    if (top <= y) best = s;
    else break;
  }
  return best;
}

function saveNow(secs) {
  const active = window.__active || findCurrentSectionByScroll(secs);
  if (!active) return;
  window.__active = active;
  savePos(active.dataset.file, computeOffset(active));
}

/* =========================
   ☰ TOC
========================= */

function goToFile(file, secs) {
  const sec = document.querySelector(
    `section.capitulo[data-file="${CSS.escape(file)}"]`
  );
  if (!sec) return;

  window.__active = sec;
  savePos(file, 0);

  sec.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => saveNow(secs), 500);
}

function setupToc(secs) {
  const toc = document.getElementById("toc");
  document.getElementById("toggleToc")?.addEventListener("click", () => toc?.classList.toggle("hidden"));
  document.getElementById("closeToc")?.addEventListener("click", () => toc?.classList.add("hidden"));

  document.querySelectorAll(".toc-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const file = btn.getAttribute("data-goto");
      if (file) goToFile(file, secs);
      toc?.classList.add("hidden");
    });
  });
}

/* =========================
   🚀 INIT
========================= */

document.addEventListener("DOMContentLoaded", () => {
  const ui = loadUI();
  applyUI(ui);

  const secs = getSections();

  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      restorePos();
      document.body.classList.add("is-ready");
      document.getElementById("loader")?.remove();
      document.documentElement.style.scrollBehavior = "";
      saveNow(secs);
    })
  );

  window.addEventListener("load", () => {
    const did = restorePos();
    if (did) saveNow(secs);
    document.documentElement.style.scrollBehavior = "";
  });

  if (secs.length) {
    const io = new IntersectionObserver(
      (entries) => {
        let best = null;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          if (!best || e.intersectionRatio > best.intersectionRatio) best = e;
        }
        if (!best) return;

        window.__active = best.target;
        savePos(best.target.dataset.file, computeOffset(best.target));
      },
      { threshold: [0.2, 0.4, 0.6, 0.8], rootMargin: "-35% 0px -55% 0px" }
    );

    secs.forEach((s) => io.observe(s));
  }

  let t = null;
  window.addEventListener("scroll", () => {
    if (t) return;
    t = setTimeout(() => {
      t = null;
      saveNow(secs);
    }, 250);
  });

  // Botones
  document.getElementById("toggleTheme")?.addEventListener("click", () => {
    const state = loadUI();
    cycleMode(state);
    saveUI(state);
    applyUI(state);
    setTimeout(() => saveNow(secs), 50);
  });

  document.getElementById("toggleFont")?.addEventListener("click", () => {
    const state = loadUI();
    cycleFamily(state);
    saveUI(state);
    applyUI(state);
    setTimeout(() => saveNow(secs), 50);
  });

  document.getElementById("toggleFontSize")?.addEventListener("click", () => {
    const state = loadUI();
    cycleFontSize(state);
    saveUI(state);
    applyUI(state);
    setTimeout(() => saveNow(secs), 50);
  });

  document.getElementById("toggleWidth")?.addEventListener("click", () => {
    const state = loadUI();
    cycleWidth(state);
    saveUI(state);
    applyUI(state);
    setTimeout(() => saveNow(secs), 50);
  });

  setupToc(secs);

  // Teclado opcional (si quieres)
  window.addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName;
    if (tag && ["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;

    if (e.key.toLowerCase() === "t") {
      const state = loadUI(); cycleMode(state); saveUI(state); applyUI(state);
      setTimeout(() => saveNow(secs), 50);
    }
    if (e.key.toLowerCase() === "f") {
      const state = loadUI(); cycleFamily(state); saveUI(state); applyUI(state);
      setTimeout(() => saveNow(secs), 50);
    }
    if (e.key.toLowerCase() === "z") {
      const state = loadUI(); cycleFontSize(state); saveUI(state); applyUI(state);
      setTimeout(() => saveNow(secs), 50);
    }
    if (e.key.toLowerCase() === "w") {
      const state = loadUI(); cycleWidth(state); saveUI(state); applyUI(state);
      setTimeout(() => saveNow(secs), 50);
    }
    if (e.key.toLowerCase() === "m") {
      document.getElementById("toc")?.classList.toggle("hidden");
    }
  });
});

window.addEventListener("beforeunload", () => {
  try {
    const secs = getSections();
    saveNow(secs);
  } catch (e) {}
});
