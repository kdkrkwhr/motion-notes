/* ==========================================================================
   Interactive Lesson Studio — viewer
   데이터: data/catalog.json → data/lessons/*.json
   단일 HTML 빌드: window.__ILS_EMBEDDED__ = { lesson } 로 주입된다.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- utils */

  var STORE_KEY = "ils.progress.v1";
  var THEME_KEY = "ils.theme.v1";
  var VIEW_KEY = "ils.view.v1";
  var iso = null, isoOn = false, viewMode = "3d";
  var sidebarTrack = "design", chapterOpen = new Map();
  var DEFAULT_DWELL = 7500;
  var DATA_VERSION = "18"; // data/*.json 캐시 무효화용 (데이터 수정 시 올린다)

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }

  function num(v, fallback) {
    var n = Number(v);
    return isFinite(n) ? n : (fallback == null ? 0 : fallback);
  }

  var LEVEL_LABEL = { beginner: "입문", intermediate: "중급", advanced: "고급" };

  var ICONS = {
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><line x1="10.4" y1="5.6" x2="13.6" y2="5.6"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><line x1="7" y1="7.5" x2="7.01" y2="7.5"/><line x1="7" y1="16.5" x2="7.01" y2="16.5"/>',
    database: '<ellipse cx="12" cy="5.6" rx="7.6" ry="3"/><path d="M4.4 5.6v6c0 1.7 3.4 3 7.6 3s7.6-1.3 7.6-3v-6"/><path d="M4.4 11.6v6c0 1.7 3.4 3 7.6 3s7.6-1.3 7.6-3v-6"/>',
    table: '<rect x="3.5" y="4" width="17" height="16" rx="2.2"/><line x1="3.5" y1="9.2" x2="20.5" y2="9.2"/><line x1="9.6" y1="9.2" x2="9.6" y2="20"/>',
    queue: '<rect x="3" y="4.4" width="18" height="4.6" rx="1.7"/><rect x="3" y="11" width="18" height="4.6" rx="1.7"/><rect x="3" y="17.6" width="18" height="2.6" rx="1.3"/>',
    chip: '<rect x="6.6" y="6.6" width="10.8" height="10.8" rx="2.2"/><path d="M9.6 3v3.6M14.4 3v3.6M9.6 17.4V21M14.4 17.4V21M3 9.6h3.6M3 14.4h3.6M17.4 9.6H21M17.4 14.4H21"/>',
    lock: '<rect x="4.8" y="10.4" width="14.4" height="10" rx="2.6"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/><line x1="12" y1="14.4" x2="12" y2="16.6"/>',
    bell: '<path d="M18 16.2H6l1.7-2.5V9.9a4.3 4.3 0 0 1 8.6 0v3.8L18 16.2Z"/><path d="M10.3 18.6a1.9 1.9 0 0 0 3.4 0"/>',
    tray: '<path d="M4.2 13.4 6.2 4.6h11.6l2 8.8"/><path d="M4.2 13.4h4l1.2 2.4h5.2l1.2-2.4h4V19.2H4.2z"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.7-6"/><path d="M20.2 4.2v4.4h-4.4"/>',
    cloud: '<path d="M7.2 18a4.1 4.1 0 0 1-.5-8.1A5.6 5.6 0 0 1 17.2 9.7 3.7 3.7 0 0 1 16.8 18H7.2Z"/>',
    user: '<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>',
    shield: '<path d="M12 3.4 19 6v5.6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6l7-2.6Z"/><path d="m8.8 11.9 2.3 2.3 4.2-4.3"/>',
    globe: '<circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8"/><path d="M12 3.6c2.2 2.4 3.4 5.3 3.4 8.4S14.2 18 12 20.4C9.8 18 8.6 15.1 8.6 12S9.8 6 12 3.6Z"/>'
  };

  function iconMarkup(name, x, y, size) {
    var body = ICONS[name] || ICONS.server;
    var scale = size / 24;
    return '<g class="node-icon" transform="translate(' + x + ',' + y + ') scale(' + scale + ')">' + body + "</g>";
  }

  /* ---------------------------------------------------------------- state */

  var state = {
    catalog: null,
    lesson: null,
    step: 0,
    timeline: [],
    playing: false,
    autoplayStart: 0,
    dots: [],
    metricShown: {},
    metricEls: {},
    cache: {},
    embedded: false,
    lastTs: 0,
    glossary: null,
    glossaryIndex: {},
    glossaryReturn: null,
    reports: null,
    reportDay: null,
    reportPane: "doc",
    reportsOpen: true
  };

  var els = {};

  /* -------------------------------------------------------------- storage */

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var obj = raw ? JSON.parse(raw) : null;
      if (!obj || typeof obj !== "object") obj = {};
      if (!obj.lessons) obj.lessons = {};
      if (!obj.lastLesson) obj.lastLesson = null;
      return obj;
    } catch (e) {
      return { lessons: {}, lastLesson: null };
    }
  }

  function saveStore(store) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* private mode */ }
  }

  function recordProgress(lessonId, stepIndex) {
    var store = loadStore();
    store.lessons[lessonId] = { step: stepIndex };
    store.lastLesson = lessonId;
    saveStore(store);
  }

  /* --------------------------------------------------------------- theme */

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    els.themeIcon.textContent = theme === "dark" ? "☀" : "☾";
    els.themeBtn.setAttribute("aria-label", theme === "dark" ? "라이트 테마로 전환" : "다크 테마로 전환");
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
  }

  function toggleTheme() {
    var now = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(now);
  }

  /* -------------------------------------------------------------- catalog */

  function buildEmbeddedCatalog(lesson) {
    return {
      title: "Motion Notes",
      tagline: lesson.subtitle || "",
      chapters: [{
        id: "embedded",
        title: lesson.chapter || "레슨",
        lessons: [{
          id: lesson.id,
          title: lesson.title,
          subtitle: lesson.subtitle,
          level: lesson.level,
          minutes: lesson.minutes,
          path: null,
          embeddedLesson: lesson
        }]
      }]
    };
  }

  function findLessonEntry(id) {
    var found = null;
    (state.catalog.chapters || []).forEach(function (ch) {
      (ch.lessons || []).forEach(function (l) { if (l.id === id) found = { chapter: ch, lesson: l }; });
    });
    return found;
  }

  function chapterTrack(chapter) {
    return chapter.track === "technology" ? "technology" : "design";
  }

  function renderSidebar(revealLesson) {
    var allChapters = state.catalog.chapters || [];
    var tracks = new Set(allChapters.map(chapterTrack));
    els.tracks.hidden = state.embedded || tracks.size < 2;
    $all("[data-track]", els.tracks).forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.dataset.track === sidebarTrack));
    });
    var visible = allChapters.filter(function (ch) { return chapterTrack(ch) === sidebarTrack; });
    var html = reportsSidebarHtml();
    var focused = document.activeElement;
    var focusChapter = focused && focused.dataset.chapterButton;
    var focusLesson = focused && focused.dataset.lesson;
    var focusReport = focused && focused.dataset.report;
    var scroll = els.nav.scrollTop;
    var found = state.lesson ? findLessonEntry(state.lesson.id) : null;
    var current = found ? found.chapter.id : null;
    $all("details.chapter", els.nav).forEach(function (d) {
      if (d.dataset.chapter !== "daily-reports") chapterOpen.set(d.dataset.chapter, d.open);
    });
    visible.forEach(function (ch, i) {
      var lessons = ch.lessons || [];
      var open = (revealLesson && current === ch.id) ||
        (chapterOpen.has(ch.id) ? chapterOpen.get(ch.id) : (current === ch.id || i === 0));
      html += '<details class="chapter" data-chapter="' + esc(ch.id) + '"' + (open ? ' open' : '') + '>';
      html += '<summary class="chapter-head" data-chapter-button="' + esc(ch.id) + '"><span class="chapter-title">' + esc(ch.title) + "</span>" +
        '<span class="chapter-count">' + lessons.length + "</span></summary>";
      lessons.forEach(function (l, i) {
        var active = state.lesson && state.lesson.id === l.id;
        var cls = "lesson-item" + (active ? " active" : "");
        html += '<button class="' + cls + '" data-lesson="' + esc(l.id) + '" role="link"' + (active ? ' aria-current="page"' : "") + ">" +
          '<span class="li-index">' + String(i + 1).padStart(2, "0") + "</span>" +
          '<span class="li-main">' +
          '<span class="li-title">' + esc(l.title) + "</span>" +
          '<span class="li-meta"><span>' + esc(LEVEL_LABEL[l.level] || l.level || "") + "</span>" +
          (l.minutes ? '<span class="sep">·</span><span>' + l.minutes + "분</span>" : "") + "</span>" +
          "</span></button>";
      });
      html += "</details>";
    });
    els.nav.innerHTML = html;
    els.nav.scrollTop = scroll;
    var restore = $all("[data-chapter-button],[data-lesson],[data-report]", els.nav).find(function (el) {
      return (focusChapter && el.dataset.chapterButton === focusChapter) ||
        (focusLesson && el.dataset.lesson === focusLesson) ||
        (focusReport && el.dataset.report === focusReport);
    });
    if (restore) restore.focus({preventScroll:true});
    var reportChapter = $("details.report-chapter", els.nav);
    if (reportChapter) {
      reportChapter.open = state.reportsOpen;
      reportChapter.addEventListener("toggle", function () {
        // 삭제되는 details의 닫힘 이벤트까지 사용자의 선택으로 저장하지 않는다.
        if (!reportChapter.isConnected) return;
        state.reportsOpen = reportChapter.open;
      });
    }
    $all(".lesson-item", els.nav).forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.hasAttribute("data-report")) openReport(parseInt(btn.getAttribute("data-report"), 10));
        else {
          state.reportsOpen = false;
          openLesson(btn.getAttribute("data-lesson"));
        }
      });
    });
  }

  /* ---------------------------------------------------------------- loading */

  function loadLessonData(entry) {
    var lesson = entry.embeddedLesson;
    if (lesson) return Promise.resolve(lesson);
    if (state.cache[entry.id]) return Promise.resolve(state.cache[entry.id]);
    return fetch(entry.path + "?v=" + DATA_VERSION, { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error(entry.path + " (" + res.status + ")");
      return res.json();
    }).then(function (json) {
      state.cache[entry.id] = json;
      return json;
    });
  }

  function openLesson(id, startStep) {
    var found = findLessonEntry(id);
    if (!found) { showToast("레슨을 찾을 수 없습니다: " + id); return; }
    closeDrawer();
    leaveReport();
    els.loading.classList.remove("hidden");

    loadLessonData(found.lesson).then(function (lesson) {
      state.lesson = lesson;
      state.lessonPath = found.lesson.path;
      state.chapterTitle = found.chapter.title;
      sidebarTrack = chapterTrack(found.chapter);
      state.timeline = lesson.opening ? [Object.assign({ n: 0 }, lesson.opening.scene)].concat(lesson.steps) : lesson.steps;
      state.step = timelineIndex(startStep);
      state.metricShown = {};
      state.metricEls = {};
      els.loading.classList.add("hidden");
      els.loading.setAttribute("aria-hidden", "true");
      renderLessonMeta();
      renderSidebar(true);
      renderStep(true);
      els.infoCol.scrollTop = 0;
      document.title = lesson.title + " · Motion Notes";
      window.scrollTo(0, 0);
    }).catch(function (err) {
      els.loading.classList.add("hidden");
      els.loading.setAttribute("aria-hidden", "true");
      els.stageEmpty.hidden = false;
      els.stageEmpty.textContent = "레슨을 불러오지 못했습니다. " + (err && err.message ? err.message : "");
      console.error(err);
    });
  }

  /* ------------------------------------------------------- daily reports */

  function loadReports() {
    if (window.__ILS_EMBEDDED__ && window.__ILS_EMBEDDED__.lesson) return Promise.resolve(null);
    return fetch("data/daily-reports.json?v=" + DATA_VERSION, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("data/daily-reports.json (" + res.status + ")");
        return res.json();
      })
      .then(function (json) {
        state.reports = json;
        return json;
      })
      .catch(function (err) {
        console.warn("데일리 리포트를 불러오지 못했습니다:", err && err.message);
        state.reports = null;
        return null;
      });
  }

  function reportList() {
    return (state.reports && state.reports.reports) || [];
  }

  function findReport(day) {
    var list = reportList();
    for (var i = 0; i < list.length; i++) if (list[i].day === day) return list[i];
    return null;
  }

  function reportsSidebarHtml() {
    var list = reportList();
    if (!list.length) return "";
    var html = '<details class="chapter report-chapter" data-chapter="daily-reports"' + (state.reportsOpen ? " open" : "") + ">";
    html += '<summary class="chapter-head" data-chapter-button="daily-reports"><span class="chapter-title">📋 데일리 리포트</span>' +
      '<span class="chapter-count">' + list.length + "</span></summary>";
    list.forEach(function (r) {
      var active = state.reportDay === r.day;
      html += '<button class="lesson-item report-item' + (active ? " active" : "") + '" data-report="' + r.day + '"' +
        (active ? ' aria-current="page"' : "") +
        ' title="' + esc(r.day + "일차 · " + r.date + " · " + (r.topic || "")) + '">' +
        '<span class="li-main"><span class="li-title">' + esc(r.title || r.topic) + "</span>" +
        '<span class="li-meta"><span class="ri-day">' + r.day + '일차</span>' +
        (r.lessonId ? '<span class="sep">·</span><span>3D</span>' : "") +
        (r.html ? '<span class="sep">·</span><span>HTML</span>' : "") +
        "</span></span></button>";
    });
    html += "</details>";
    return html;
  }

  function openReport(day) {
    var report = findReport(day);
    if (!report) return;
    closeDrawer();
    state.reportDay = day;
    state.reportPane = "doc";
    state.reportsOpen = true;
    els.app.classList.add("report-mode");
    els.reportView.hidden = false;
    renderSidebar();
    renderReport(report);
    document.title = day + "일차 · " + (report.title || report.topic) + " · Motion Notes";
    window.scrollTo(0, 0);
    els.reportDoc.scrollTop = 0;
  }

  function leaveReport() {
    if (state.reportDay == null) return;
    state.reportDay = null;
    els.app.classList.remove("report-mode");
    els.reportView.hidden = true;
    if (state.lesson) document.title = state.lesson.title + " · Motion Notes";
  }

  function renderReport(report) {
    els.reportKicker.textContent = "DAILY REPORT · " + report.day + "일차";
    els.reportTitle.textContent = report.title || report.topic;
    els.reportMeta.textContent = [report.date, report.subtitle, "백엔드 핵심 리포트"].filter(Boolean).join(" · ");

    var html = "";
    if (report.summary && report.summary.length) {
      html += '<h2 class="rd-h">핵심 요약</h2><ul class="rd-list">' +
        report.summary.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>";
    }
    if (report.questions && report.questions.length) {
      html += '<h2 class="rd-h">면접 예상 질문</h2><ol class="rd-q">' +
        report.questions.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ol>";
    }
    var list = reportList();
    var older = findReport(report.day - 1);
    var newer = findReport(report.day + 1);
    html += '<div class="rd-nav">';
    html += older ? '<button type="button" class="rd-step" data-report-nav="' + older.day + '">← ' + older.day + '일차 · ' + esc(older.title || older.topic) + "</button>" : "<span></span>";
    html += newer ? '<button type="button" class="rd-step next" data-report-nav="' + newer.day + '">' + newer.day + '일차 · ' + esc(newer.title || newer.topic) + " →</button>" : "<span></span>";
    html += "</div>";
    if (!list.length) html = '<p class="rd-empty">리포트가 없습니다.</p>' + html;
    els.reportDoc.innerHTML = html;
    $all("[data-report-nav]", els.reportDoc).forEach(function (btn) {
      btn.addEventListener("click", function () { openReport(parseInt(btn.getAttribute("data-report-nav"), 10)); });
    });

    els.reportHtmlBtn.hidden = !report.html;
    els.reportHtmlBtn.setAttribute("aria-pressed", "false");
    els.reportLessonBtn.hidden = !report.lessonId;
    els.reportOpen.hidden = !report.html;
    if (report.html) els.reportOpen.href = report.html;
    showReportPane("doc");
  }

  function showReportPane(pane) {
    var report = findReport(state.reportDay);
    if (!report) return;
    state.reportPane = pane === "html" && report.html ? "html" : "doc";
    var isHtml = state.reportPane === "html";
    els.reportDoc.hidden = isHtml;
    els.reportFrame.hidden = !isHtml;
    els.reportDocBtn.setAttribute("aria-pressed", String(!isHtml));
    els.reportHtmlBtn.setAttribute("aria-pressed", String(isHtml));
    els.reportOpen.hidden = !(isHtml && report.html);
    if (isHtml && els.reportFrame.getAttribute("src") !== report.html) els.reportFrame.setAttribute("src", report.html);
  }

  function openLatestReport() {
    var list = reportList();
    if (!list.length) { showToast("데일리 리포트를 불러오는 중입니다"); return; }
    openReport(list[0].day);
  }

  function renderLessonSource(source) {
    var url = null;
    try { if (source && source.url) url = new URL(source.url); } catch (_) {}
    var visible = !!(url && url.protocol === "https:");
    els.source.hidden = !visible;
    els.source.removeAttribute("href");
    if (!visible) { els.source.textContent = ""; return; }
    var blog = url.hostname === "kdkrkwhr.github.io";
    els.source.href = url.href;
    els.source.textContent = (blog ? "관련 블로그" : "참고 자료") + " · " + (source.title || url.hostname) + " ↗";
  }

  function renderLessonMeta() {
    var lesson = state.lesson;
    els.chapter.textContent = state.chapterTitle || "레슨";
    els.lessonTitle.textContent = lesson.title;
    els.lessonSubtitle.textContent = lesson.subtitle || "";
    renderLessonSource(lesson.source);
    els.level.textContent = LEVEL_LABEL[lesson.level] || lesson.level || "";
    els.level.hidden = !lesson.level;
    els.minutes.textContent = lesson.minutes ? lesson.minutes + "분" : "";
    els.minutes.hidden = !lesson.minutes;
    els.tags.innerHTML = (lesson.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("");
    els.stepTotal.textContent = String(lesson.steps.length);
  }

  /* ------------------------------------------------------------------ step */

  function currentStep() { return state.timeline[state.step]; }

  // Persist and resolve numbered links by original lesson steps. The optional
  // prologue is /0; it must not shift share links or glossary references.
  function timelineIndex(numberedIndex) {
    if (numberedIndex == null) return 0;
    return clamp(numberedIndex + (state.lesson.opening ? 1 : 0), 0, state.timeline.length - 1);
  }

  function renderStep(rebuildMetrics) {
    var step = currentStep();
    var wasOpening = els.metricRow.hidden;
    els.metricRow.hidden = step.n === 0;
    if (!els.metricRow.hidden) {
      if (rebuildMetrics || wasOpening) renderMetricCards();
      else updateMetrics();
    }
    renderCurrentStage(!rebuildMetrics);
    renderInfo(step);
    renderStepTerms(step);
    renderDots();
    updateControls();
    if (state.playing) restartAutoplay();
    recordProgress(state.lesson.id, step.n - 1);
    updateHash();
  }

  function goTo(index) {
    if (!state.lesson) return;
    var next = clamp(index, 0, state.timeline.length - 1);
    if (next === state.step) return;
    state.step = next;
    renderStep(false);
  }

  function nextStep() {
    if (!state.lesson) return;
    if (state.step < state.timeline.length - 1) {
      goTo(state.step + 1);
    } else {
      stopPlaying();
    }
  }

  function prevStep() {
    if (!state.lesson) return;
    goTo(state.step - 1);
  }

  function resetStep() {
    goTo(0);
    stopPlaying();
    showToast("처음으로 돌아왔습니다");
  }

  /* ------------------------------------------------------------- stage: SVG */

  function nodeSize(n) {
    return { w: num(n.w, 170), h: num(n.h, 92) };
  }

  function nodeCenter(n) {
    var s = nodeSize(n);
    return { x: num(n.x) + s.w / 2, y: num(n.y) + s.h / 2, w: s.w, h: s.h, left: num(n.x), top: num(n.y) };
  }

  function edgeGeometry(edge, byId) {
    var a = byId[edge.from], b = byId[edge.to];
    if (!a || !b) return null;
    var A = nodeCenter(a), B = nodeCenter(b);
    var dx = B.x - A.x, dy = B.y - A.y;
    var x1, y1, x2, y2, c1x, c1y, c2x, c2y;

    if (Math.abs(dx) >= Math.abs(dy) * 0.9) {
      var right = dx >= 0;
      x1 = right ? A.left + A.w : A.left;
      y1 = A.y;
      x2 = right ? B.left : B.left + B.w;
      y2 = B.y;
      var kx = Math.max(36, Math.abs(x2 - x1) * 0.42);
      c1x = x1 + (right ? kx : -kx); c1y = y1;
      c2x = x2 - (right ? kx : -kx); c2y = y2;
    } else {
      var down = dy >= 0;
      x1 = A.x; y1 = down ? A.top + A.h : A.top;
      x2 = B.x; y2 = down ? B.top : B.top + B.h;
      var ky = Math.max(28, Math.abs(y2 - y1) * 0.42);
      c1x = x1; c1y = y1 + (down ? ky : -ky);
      c2x = x2; c2y = y2 - (down ? ky : -ky);
    }

    if (edge.curve && edge.curve.c1 && edge.curve.c2) {
      c1x = num(edge.curve.c1[0]); c1y = num(edge.curve.c1[1]);
      c2x = num(edge.curve.c2[0]); c2y = num(edge.curve.c2[1]);
    }

    var d = "M" + r2(x1) + " " + r2(y1) + " C" + r2(c1x) + " " + r2(c1y) + ", " + r2(c2x) + " " + r2(c2y) + ", " + r2(x2) + " " + r2(y2);
    var t = 0.5, mt = 0.5;
    var lx = mt * mt * mt * x1 + 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t * x2;
    var ly = mt * mt * mt * y1 + 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t * y2;
    return {
      d: d, lx: lx, ly: ly,
      x1: x1, y1: y1, x2: x2, y2: y2,
      c1x: c1x, c1y: c1y, c2x: c2x, c2y: c2y
    };
  }

  function bezierPoint(g, t) {
    var mt = 1 - t;
    return {
      x: mt * mt * mt * g.x1 + 3 * mt * mt * t * g.c1x + 3 * mt * t * t * g.c2x + t * t * t * g.x2,
      y: mt * mt * mt * g.y1 + 3 * mt * mt * t * g.c1y + 3 * mt * t * t * g.c2y + t * t * t * g.y2
    };
  }

  // 엣지 라벨이 노드 상자에 가리지 않도록 경로 위 후보 지점을 훑어 빈 자리를 고른다.
  function placeEdgeLabel(geo, label, byId, W, H) {
    var width = 0;
    Array.from(String(label)).forEach(function (ch) {
      width += /[\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch) ? 13 : 7.2;
    });
    var pad = 5;
    var boxes = Object.keys(byId).map(function (k) {
      var n = byId[k], s = nodeSize(n);
      return { l: num(n.x) - pad, r: num(n.x) + s.w + pad, t: num(n.y) - pad, b: num(n.y) + s.h + pad };
    });
    var ts = [0.5, 0.44, 0.56, 0.38, 0.62, 0.3, 0.7, 0.24, 0.76];
    // 위/아래뿐 아니라 좌우로도 물러나며 빈자리를 찾는다 (짧은 엣지가 많은 3D 장면용)
    var offs = [[0, 0], [0, -17], [0, 17], [-22, 0], [22, 0], [0, -28], [0, 28], [-34, 0], [34, 0],
      [0, -34], [0, 34], [-46, 0], [46, 0], [0, -46], [0, 46], [-58, 0], [58, 0], [0, -58], [0, 58],
      [-72, 0], [72, 0], [0, -72], [0, 72]];
    var first = null;
    for (var i = 0; i < ts.length; i++) {
      for (var j = 0; j < offs.length; j++) {
        var p = bezierPoint(geo, ts[i]);
        var x = p.x + offs[j][0], y = p.y + offs[j][1];
        var half = width / 2;
        if (x - half < 4 || x + half > W - 4) continue;
        var hit = false;
        for (var k = 0; k < boxes.length; k++) {
          var b = boxes[k];
          if (x - half < b.r && b.l < x + half && y - 12 < b.b && b.t < y + 4) { hit = true; break; }
        }
        if (!first) first = { x: x, y: y };
        if (!hit) return { x: x, y: y };
      }
    }
    return first || { x: geo.lx, y: geo.ly };
  }

  function r2(n) { return Math.round(n * 10) / 10; }

  function labelLines(label) {
    var text = String(label || "");
    if (text.indexOf("·") > -1) {
      var parts = text.split("·").map(function (s) { return s.trim(); }).filter(Boolean);
      if (parts.length === 2) return parts;
    }
    if (Array.from(text).length <= 8) return [text];
    var words = text.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      var best = null;
      for (var i = 1; i < words.length; i++) {
        var left = words.slice(0, i).join(" ");
        var rightW = words.slice(i).join(" ");
        var diff = Math.abs(left.length - rightW.length);
        if (!best || diff < best.diff) best = { a: left, b: rightW, diff: diff };
      }
      return [best.a, best.b];
    }
    var chars = Array.from(text);
    var mid = Math.ceil(chars.length / 2);
    return [chars.slice(0, mid).join(""), chars.slice(mid).join("")];
  }

  function calloutFor(node, text, tone) {
    var chars = Array.from(String(text));
    var lines = [String(text)];
    if (chars.length > 18) {
      var mid = chars.length / 2, best = -1;
      for (var i = 0; i < chars.length; i++) {
        if (chars[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
      }
      var cut = best > 2 ? best : Math.ceil(chars.length / 2);
      lines = [chars.slice(0, cut).join("").trim(), chars.slice(cut).join("").trim()];
    }
    var maxLen = lines.reduce(function (m, l) { return Math.max(m, Array.from(l).length); }, 0);
    var w = clamp(maxLen * 13 + 26, 120, 320);
    var h = lines.length === 2 ? 52 : 32;
    var nx = nodeCenter(node);
    var x = clamp(nx.x - w / 2, 8, 2400 - w - 8);
    var y = nx.top - h - 12;
    if (y < 8) y = nx.top + nx.h + 12;
    var out = '<g class="callout callout-' + esc(tone || "accent") + '">';
    out += '<rect class="callout-box" x="' + r2(x) + '" y="' + r2(y) + '" width="' + w + '" height="' + h + '" rx="9" stroke-width="1.2"/>';
    lines.forEach(function (line, i) {
      out += '<text class="callout-text" x="' + r2(x + w / 2) + '" y="' + r2(y + (lines.length === 2 ? 21 + i * 18 : 21)) + '" text-anchor="middle">' + esc(line) + "</text>";
    });
    out += "</g>";
    return out;
  }

  var MARKERS = "";

  function buildMarkers() {
    var colors = { idle: "var(--border-strong)", active: "var(--accent)", ok: "var(--ok)", warn: "var(--warn)", error: "var(--error)" };
    var out = "";
    Object.keys(colors).forEach(function (k) {
      out += '<marker id="arrow-' + k + '" viewBox="0 0 8 8" refX="6.2" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="strokeWidth">' +
        '<path d="M0.6 0.8 L7 4 L0.6 7.2 Z" style="fill:' + colors[k] + '"/></marker>';
    });
    MARKERS = out;
  }

  function renderCurrentStage(transition) {
    var step = currentStep();
    var opening = step.n === 0 ? state.lesson.opening : null;
    var stageLesson = opening ? Object.assign({}, state.lesson, { stage: opening.stage }) : state.lesson;
    var available = iso && window.MotionNotesIso.supports(stageLesson);
    els.viewPicker.hidden = !available;
    $all("[data-view]", els.viewPicker).forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.view === viewMode));
    });
    var enable = available && viewMode === "3d";
    els.stage.parentElement.classList.toggle("isometric", !!enable);
    if (!enable) {
      if (isoOn) iso.clear();
      isoOn = false;
      renderStage(stageLesson, step, opening);
      return;
    }
    state.dots = [];
    els.stageEmpty.hidden = true;
    els.stage.setAttribute("aria-label", state.lesson.title + " — " + currentStep().title + " · 3D");
    iso.render(stageLesson, step, step.n - 1, !!transition && isoOn, opening);
    isoOn = true;
  }

  function openingLabels(signal, title, w, h, isIso) {
    var x = w / 2, bottom = h - (isIso ? 55 : 58);
    var size = isIso ? 27 : 32;
    var pill = Math.min(w - 36, Math.max(210, Array.from(signal).length * (isIso ? 19 : 23) + 36));
    return '<g class="opening-labels" text-anchor="middle">' +
      '<text class="opening-eyebrow" x="' + x + '" y="39" font-size="' + (isIso ? 13 : 17) + '">도입 · 가상 상황</text>' +
      '<text class="opening-title" x="' + x + '" y="73" font-size="' + size + '">' + esc(title) + '</text>' +
      '<rect class="opening-signal-box" x="' + (x - pill / 2) + '" y="' + bottom + '" width="' + pill + '" height="38" rx="10"/>' +
      '<text class="opening-signal" x="' + x + '" y="' + (bottom + 25) + '" font-size="' + (isIso ? 18 : 22) + '">' + esc(signal) + '</text></g>';
  }

  function renderStage(lesson, step, opening) {
    var stage = lesson.stage || {};
    var nodes = stage.nodes || [];
    var edges = stage.edges || [];
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });

    var W = num(stage.width, 1400), H = num(stage.height, 760);
    els.stage.setAttribute("viewBox", "0 0 " + W + " " + H);
    els.stage.setAttribute("aria-label", lesson.title + " — " + step.title);

    var nodeStates = step.nodes || {};
    var edgeStates = step.edges || {};
    var highlights = step.highlights || [];

    var svg = "";
    svg += "<defs>" + MARKERS + "</defs>";

    /* edges (라벨은 패킷 위에 다시 그린다) */
    var labelLayer = "";
    svg += '<g class="edge-layer">';
    edges.forEach(function (edge) {
      var geo = edgeGeometry(edge, byId);
      if (!geo) return;
      var st = edgeStates[edge.id] || "idle";
      svg += '<g class="edge e-' + st + '" data-edge-group="' + esc(edge.id) + '">';
      svg += '<path class="edge-path' + (edge.dashed || edge.kind === "error" ? " dash" : "") + '" data-edge="' + esc(edge.id) + '" d="' + geo.d + '" marker-end="url(#arrow-' + st + ')"/>';
      svg += "</g>";
      if (edge.label) {
        var lp = placeEdgeLabel(geo, edge.label, byId, W, H);
        labelLayer += '<text class="edge-label e-' + st + '" x="' + r2(lp.x) + '" y="' + r2(lp.y) + '" text-anchor="middle">' + esc(edge.label) + "</text>";
      }
    });
    svg += "</g>";

    /* packets placeholder */
    svg += '<g class="packet-layer" id="packet-layer"></g>';

    /* edge labels above packets */
    svg += '<g class="edge-label-layer">' + labelLayer + "</g>";

    /* nodes */
    svg += '<g class="node-layer">';
    nodes.forEach(function (n) {
      var size = nodeSize(n);
      var st = nodeStates[n.id] || "idle";
      var lines = labelLines(n.label);
      var labelY = lines.length > 1 ? 37 : 46;
      var subY = labelY + (lines.length - 1) * 21 + 18;
      var cls = "node s-" + st + (highlights.indexOf(n.id) > -1 ? " hl" : "");
      svg += '<g class="' + cls + '" data-node="' + esc(n.id) + '" transform="translate(' + num(n.x) + ',' + num(n.y) + ')">';
      svg += '<rect class="node-pulse" x="0" y="0" width="' + size.w + '" height="' + size.h + '" rx="17" stroke-width="1.6"/>';
      svg += '<rect class="node-halo" x="-7" y="-7" width="' + (size.w + 14) + '" height="' + (size.h + 14) + '" rx="22"/>';
      svg += '<rect class="node-box" x="0" y="0" width="' + size.w + '" height="' + size.h + '" rx="15"/>';
      svg += iconMarkup(n.icon, 16, 20, 26);
      lines.forEach(function (line, i) {
        svg += '<text class="node-label" x="53" y="' + (labelY + i * 21) + '">' + esc(line) + "</text>";
      });
      if (n.sub) svg += '<text class="node-sub" x="53" y="' + subY + '">' + esc(n.sub) + "</text>";
      svg += '<circle class="node-dot" cx="' + (size.w - 13) + '" cy="13" r="3.6"/>';
      svg += "</g>";
    });
    svg += "</g>";

    /* callouts */
    (step.callouts || []).forEach(function (c) {
      var n = byId[c.node];
      if (n) svg += calloutFor(n, c.text, c.tone);
    });

    if (opening) svg += openingLabels(opening.signal, step.title, W, H, false);

    var doc;
    try {
      doc = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '">' + svg + "</svg>", "image/svg+xml");
    } catch (e) {
      doc = null;
    }

    var parsed = doc && doc.documentElement;
    if (parsed && parsed.nodeName.toLowerCase() === "svg" && !parsed.querySelector("parsererror")) {
      while (els.stage.firstChild) els.stage.removeChild(els.stage.firstChild);
      var kids = Array.prototype.slice.call(parsed.childNodes);
      kids.forEach(function (k) { els.stage.appendChild(document.adoptNode(k)); });
    } else {
      els.stage.innerHTML = svg;
    }

    els.stageEmpty.hidden = true;
    startPackets(step);
  }

  /* ----------------------------------------------------------- packets */

  function packetColor(name) {
    if (name === "ok") return "var(--ok)";
    if (name === "warn") return "var(--warn)";
    if (name === "error") return "var(--error)";
    if (name === "muted") return "var(--muted)";
    return "var(--accent)";
  }

  function startPackets(step) {
    state.dots = [];
    var layer = $("#packet-layer", els.stage);
    if (!layer) return;
    var paths = {};
    $all("path[data-edge]", els.stage).forEach(function (p) {
      paths[p.getAttribute("data-edge")] = p;
    });

    var now = performance.now();
    (step.packets || []).forEach(function (spec) {
      var path = paths[spec.edge];
      if (!path) return;
      var len = 0;
      try { len = path.getTotalLength(); } catch (e) { len = 0; }
      if (!len) return;
      var count = clamp(num(spec.count, 1), 1, 10);
      var duration = clamp(num(spec.duration, 2200), 300, 9000);
      var stagger = spec.stagger != null ? clamp(num(spec.stagger), 0, 6000) : duration / count;
      var color = packetColor(spec.color);
      for (var i = 0; i < count; i++) {
        var glow = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        glow.setAttribute("r", "9");
        glow.setAttribute("class", "packet packet-glow");
        glow.setAttribute("style", "fill:" + color);
        layer.appendChild(glow);
        var dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("r", "4.8");
        dot.setAttribute("class", "packet");
        dot.setAttribute("style", "fill:" + color);
        layer.appendChild(dot);
        state.dots.push({
          dot: dot,
          glow: glow,
          path: path,
          len: len,
          duration: duration,
          offset: (i * stagger) / duration,
          reverse: spec.direction === "reverse",
          start: now
        });
      }
    });
  }

  function animate(ts) {
    if (isoOn) iso.frame(ts);
    var elapsed = ts - state.lastTs;
    state.lastTs = ts;

    for (var i = 0; i < state.dots.length; i++) {
      var d = state.dots[i];
      var p = ((ts - d.start) / d.duration + d.offset) % 1;
      if (p < 0) p += 1;
      var q = d.reverse ? 1 - p : p;
      var pt;
      try { pt = d.path.getPointAtLength(q * d.len); } catch (e) { continue; }
      d.dot.setAttribute("cx", pt.x.toFixed(1));
      d.dot.setAttribute("cy", pt.y.toFixed(1));
      d.glow.setAttribute("cx", pt.x.toFixed(1));
      d.glow.setAttribute("cy", pt.y.toFixed(1));
      var fade = Math.min(1, Math.min(p, 1 - p) * 7);
      d.dot.setAttribute("opacity", (0.25 + 0.75 * fade).toFixed(2));
      d.glow.setAttribute("opacity", (0.10 + 0.16 * fade).toFixed(2));
    }

    if (state.playing) updateAutoplay(ts);
    window.requestAnimationFrame(animate);
  }

  /* ------------------------------------------------------------- metrics */

  function fmtMetric(v, def) {
    var f = def.format || "int";
    if (f === "float2") return Number(v).toFixed(2);
    if (f === "float1") return Number(v).toFixed(1);
    return Math.round(v).toLocaleString("ko-KR");
  }

  function metricPct(v, def) {
    var min = num(def.min, 0), max = num(def.max, 1);
    if (max <= min) return 0;
    return clamp(((v - min) / (max - min)) * 100, 0, 100);
  }

  function metricColor(v, def) {
    var ratio = clamp((v - num(def.min, 0)) / Math.max(1, num(def.max, 1) - num(def.min, 0)), 0, 1);
    var badRatio = def.betterWhen === "higher" ? 1 - ratio : ratio;
    if (badRatio > 0.82) return "var(--error)";
    if (badRatio > 0.55) return "var(--warn)";
    if (def.betterWhen === "higher") return "var(--accent)";
    return "var(--accent)";
  }

  function renderMetricCards() {
    var defs = state.lesson.metrics || [];
    els.metricRow.innerHTML = defs.map(function (m) {
      return '<div class="metric" data-metric="' + esc(m.id) + '" title="' + esc(m.hint || "") + '">' +
        '<div class="m-top"><span class="m-label">' + esc(m.label) + '</span><span class="m-delta"></span></div>' +
        '<div class="m-value"><span class="m-num">0</span><span class="m-unit">' + esc(m.unit || "") + "</span></div>" +
        '<div class="m-bar"><i></i></div>' +
        "</div>";
    }).join("");

    state.metricEls = {};
    defs.forEach(function (m) {
      var card = $('[data-metric="' + m.id + '"]', els.metricRow);
      state.metricEls[m.id] = {
        card: card,
        num: $(".m-num", card),
        delta: $(".m-delta", card),
        bar: $(".m-bar i", card)
      };
      state.metricShown[m.id] = 0;
    });
    updateMetrics();
  }

  function tweenNumber(from, to, dur, onUpdate) {
    var start = performance.now();
    function frame(now) {
      var t = clamp((now - start) / dur, 0, 1);
      var e = 1 - Math.pow(1 - t, 3);
      onUpdate(from + (to - from) * e);
      if (t < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  function updateMetrics() {
    if (!state.lesson) return;
    var defs = state.lesson.metrics || [];
    var step = currentStep();
    var prev = state.step > 0 ? state.timeline[state.step - 1] : null;

    defs.forEach(function (m) {
      var entry = state.metricEls[m.id];
      if (!entry) return;
      var to = num((step.metrics || {})[m.id], 0);
      var from = num(state.metricShown[m.id], 0);
      state.metricShown[m.id] = to;

      entry.num.textContent = fmtMetric(from, m);
      entry.bar.style.width = metricPct(from, m) + "%";
      entry.card.style.setProperty("--m-color", metricColor(to, m));
      tweenNumber(from, to, 700, function (v) {
        entry.num.textContent = fmtMetric(v, m);
        entry.bar.style.width = metricPct(v, m) + "%";
      });

      var deltaEl = entry.delta;
      deltaEl.className = "m-delta";
      if (!prev || (prev.metrics || {})[m.id] == null) {
        deltaEl.textContent = "";
        return;
      }
      var before = num((prev.metrics || {})[m.id], 0);
      var diff = to - before;
      if (Math.abs(diff) < 0.0001) { deltaEl.textContent = "—"; return; }
      var better = m.betterWhen === "higher" ? diff > 0 : diff < 0;
      deltaEl.textContent = (diff > 0 ? "▲ " : "▼ ") + fmtMetric(Math.abs(diff), m);
      deltaEl.classList.add(better ? "good" : "bad");
      entry.card.classList.remove("flash-good", "flash-bad");
      // force reflow so the class can re-trigger
      void entry.card.offsetWidth;
      entry.card.classList.add(better ? "flash-good" : "flash-bad");
      window.setTimeout(function () { entry.card.classList.remove("flash-good", "flash-bad"); }, 1400);
    });
  }

  /* ---------------------------------------------------------------- info */

  function renderInfo(step) {
    els.kicker.textContent = step.n === 0 ? "도입 · 왜 필요할까?" : "STEP " + step.n + " / " + state.lesson.steps.length;
    els.stepTitle.textContent = step.title;
    els.stepSubtitle.textContent = step.subtitle || "";
    els.narrative.textContent = step.narrative || "";
    els.keyIdea.textContent = step.keyIdea || "";
  }

  function renderDots() {
    var total = state.timeline.length;
    var html = "";
    var focused = els.dots.contains(document.activeElement);
    for (var i = 0; i < total; i++) {
      var cls = "dot" + (i === state.step ? " active" : i < state.step ? " done" : "");
      var step = state.timeline[i];
      var title = step.title;
      var label = step.n === 0 ? "도입" : step.shortTitle || title;
      html += '<button type="button" class="' + cls + '" data-step="' + i + '"' +
        (i === state.step ? ' aria-current="step"' : '') + ' title="' + esc(title) + '">' +
        '<span class="step-index">' + (step.n === 0 ? "●" : step.n) + '</span><span class="step-label">' + esc(label) + '</span></button>';
    }
    var x = els.dots.scrollLeft;
    els.dots.innerHTML = html;
    els.dots.scrollLeft = x;
    var selected = $("[aria-current=step]", els.dots);
    if (selected) {
      if (focused) selected.focus({preventScroll:true});
      var rail = els.dots.getBoundingClientRect(), item = selected.getBoundingClientRect();
      if (item.left < rail.left) els.dots.scrollLeft += item.left - rail.left;
      else if (item.right > rail.right) els.dots.scrollLeft += item.right - rail.right;
    }
    $all(".dot", els.dots).forEach(function (btn) {
      btn.addEventListener("click", function () { goTo(parseInt(btn.getAttribute("data-step"), 10)); });
    });
    els.stepNow.textContent = currentStep().n === 0 ? "도입" : String(currentStep().n);
    els.stepTotal.textContent = String(state.lesson.steps.length);
  }

  function updateControls() {
    if (!state.lesson) return;
    els.prevBtn.disabled = state.step === 0;
    els.nextBtn.disabled = state.step >= state.timeline.length - 1;
    els.playBtn.innerHTML = state.playing ? "⏸ <span>일시정지</span>" : "▶ <span>자동 재생</span>";
    els.playBtn.setAttribute("aria-label", state.playing ? "자동 재생 일시정지" : "자동 재생");
    els.controls.classList.toggle("playing", state.playing);
    if (!state.playing) els.autoplayBar.style.width = "0%";
  }

  /* ------------------------------------------------------------ autoplay */

  function startPlaying() {
    if (!state.lesson) return;
    if (state.step >= state.timeline.length - 1) {
      state.step = 0;
      renderStep(false);
    }
    state.playing = true;
    state.autoplayStart = performance.now();
    updateControls();
    els.stepNow.textContent = currentStep().n === 0 ? "도입" : String(currentStep().n);
  }

  function stopPlaying() {
    state.playing = false;
    updateControls();
  }

  function togglePlaying() {
    if (state.playing) stopPlaying();
    else startPlaying();
  }

  function restartAutoplay() {
    state.autoplayStart = performance.now();
    els.autoplayBar.style.width = "0%";
  }

  function updateAutoplay(now) {
    var dwell = num(currentStep().dwell, DEFAULT_DWELL);
    var p = clamp((now - state.autoplayStart) / dwell, 0, 1);
    els.autoplayBar.style.width = (p * 100).toFixed(1) + "%";
    if (p >= 1) {
      if (state.step < state.timeline.length - 1) {
        state.step += 1;
        renderStep(false);
        restartAutoplay();
      } else {
        stopPlaying();
      }
    }
  }

  /* ------------------------------------------------------------- glossary */

  function loadGlossary() {
    var inline = window.__ILS_GLOSSARY__;
    if (inline && inline.terms) {
      state.glossary = inline;
      buildGlossaryIndex();
      return Promise.resolve(inline);
    }
    return fetch("data/glossary.json?v=" + DATA_VERSION, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("data/glossary.json (" + res.status + ")");
        return res.json();
      })
      .then(function (json) {
        state.glossary = json;
        buildGlossaryIndex();
        return json;
      })
      .catch(function (err) {
        console.warn("용어 사전을 불러오지 못했습니다:", err && err.message);
        state.glossary = null;
        if (els.glossaryBtn) els.glossaryBtn.hidden = true;
        return null;
      });
  }

  function buildGlossaryIndex() {
    var index = {};
    ((state.glossary && state.glossary.terms) || []).forEach(function (term) {
      (term.lessons || []).forEach(function (ref) {
        var key = ref.lessonId + ":" + ref.step;
        if (!index[key]) index[key] = [];
        index[key].push(term);
      });
    });
    state.glossaryIndex = index;
    return index;
  }

  function stepTerms(step) {
    if (!state.lesson || !state.glossaryIndex) return [];
    return state.glossaryIndex[state.lesson.id + ":" + step.n] || [];
  }

  function renderStepTerms(step) {
    if (!els.stepTerms) return;
    var terms = stepTerms(step);
    els.stepTerms.hidden = !terms.length;
    if (!terms.length) { els.stepTermList.innerHTML = ""; return; }
    var prefix = "term-" + state.lesson.id + "-" + step.n;
    els.stepTermList.innerHTML = terms.map(function (term, i) {
      var popId = prefix + "-" + i;
      return '<div class="term-wrap">' +
        '<button type="button" class="term-chip" data-term="' + esc(term.term) + '" aria-expanded="false" aria-controls="' + esc(popId) + '">' +
          '<span class="tc-term">' + esc(term.term) + '</span><span class="tc-plus" aria-hidden="true">+</span>' +
        '</button>' +
        '<div class="term-pop" id="' + esc(popId) + '" hidden>' +
          '<p class="tp-short">' + esc(term.shortDef) + '</p>' +
          '<p class="tp-detail">' + esc(term.detail) + '</p>' +
          '<button type="button" class="tp-link" data-glossary-term="' + esc(term.term) + '">용어 사전에서 크게 보기 →</button>' +
        '</div></div>';
    }).join("");

    $all(".term-chip", els.stepTermList).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pop = document.getElementById(btn.getAttribute("aria-controls"));
        var open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        btn.classList.toggle("on", !open);
        if (pop) pop.hidden = open;
      });
    });
    $all("[data-glossary-term]", els.stepTermList).forEach(function (btn) {
      btn.addEventListener("click", function () {
        openGlossary(btn.getAttribute("data-glossary-term"));
      });
    });
  }

  function lessonLabel(lessonId) {
    var found = findLessonEntry(lessonId);
    return found ? found.lesson.title : lessonId;
  }

  function renderGlossaryList(query) {
    if (!state.glossary) return;
    var q = String(query || "").trim().toLowerCase();
    var all = state.glossary.terms || [];
    var terms = all.filter(function (t) {
      if (!q) return true;
      var hay = [t.term, t.shortDef, t.detail].concat(t.aliases || []).join(" ").toLowerCase();
      return hay.indexOf(q) > -1;
    });
    els.glossaryCount.textContent = q ? terms.length + " / " + all.length + "개" : all.length + "개";
    if (!terms.length) {
      els.glossaryList.innerHTML = '<p class="glossary-empty">"' + esc(query) + '"에 해당하는 용어가 없습니다. 다른 단어로 찾아보세요.</p>';
      return;
    }
    els.glossaryList.innerHTML = terms.map(function (t, i) {
      var badges = (t.lessons || []).map(function (ref) {
        if (!findLessonEntry(ref.lessonId)) return "";
        return '<button type="button" class="gc-badge" data-goto-lesson="' + esc(ref.lessonId) + '" data-goto-step="' + num(ref.step, 1) + '">' +
          '<span class="gcb-title">' + esc(lessonLabel(ref.lessonId)) + '</span>' +
          '<span class="gcb-step">' + num(ref.step, 1) + '단계</span></button>';
      }).join("");
      return '<article class="glossary-card" id="glossary-card-' + i + '">' +
        '<h3 class="gc-term">' + esc(t.term) + '</h3>' +
        '<p class="gc-short">' + esc(t.shortDef) + '</p>' +
        '<p class="gc-detail">' + esc(t.detail) + '</p>' +
        (badges ? '<div class="gc-links">' + badges + '</div>' : "") +
        '</article>';
    }).join("");
    $all("[data-goto-lesson]", els.glossaryList).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-goto-lesson");
        var step = parseInt(btn.getAttribute("data-goto-step"), 10) - 1;
        closeGlossary();
        openLesson(id, step);
      });
    });
  }

  function openGlossary(term) {
    if (!els.glossary || !state.glossary) {
      if (!state.glossary) showToast("용어 사전을 불러오는 중입니다");
      return;
    }
    state.glossaryReturn = document.activeElement;
    els.glossary.hidden = false;
    document.body.classList.add("glossary-open");
    els.glossaryBtn.setAttribute("aria-expanded", "true");
    els.glossaryInput.value = term || "";
    renderGlossaryList(term || "");
    var target = term ? $all(".gc-term", els.glossaryList).find(function (el) { return el.textContent === term; }) : null;
    if (target && target.parentElement) target.parentElement.scrollIntoView({ block: "center" });
    window.setTimeout(function () { els.glossaryInput.focus(); if (term) els.glossaryInput.select(); }, 40);
  }

  function closeGlossary() {
    if (!els.glossary || els.glossary.hidden) return;
    els.glossary.hidden = true;
    document.body.classList.remove("glossary-open");
    els.glossaryBtn.setAttribute("aria-expanded", "false");
    var back = state.glossaryReturn;
    state.glossaryReturn = null;
    if (back && back.focus) { try { back.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }

  /* -------------------------------------------------------------- misc UI */

  var toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { els.toast.classList.remove("show"); }, 2400);
  }

  function closeDrawer() {
    els.app.classList.remove("drawer-open");
    els.menuBtn.setAttribute("aria-expanded", "false");
    els.scrim.hidden = true;
  }

  function toggleDrawer() {
    var open = !els.app.classList.contains("drawer-open");
    els.app.classList.toggle("drawer-open", open);
    els.menuBtn.setAttribute("aria-expanded", String(open));
    els.scrim.hidden = !open;
  }

  function updateHash() {
    if (!state.lesson) return;
    var target = "#" + state.lesson.id + "/" + currentStep().n;
    if (location.hash !== target) {
      try { history.replaceState(null, "", target); } catch (e) { location.hash = target; }
    }
  }

  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, "");
    if (!raw) return null;
    var parts = raw.split("/");
    return { id: parts[0], step: /^\d+$/.test(parts[1]) ? parseInt(parts[1], 10) - 1 : undefined };
  }

  /* ------------------------------------------------------------------ boot */

  function bindUI() {
    els.viewPicker.addEventListener("click", function (e) {
      var button = e.target.closest("[data-view]");
      if (!button || !iso || !window.MotionNotesIso.supports(state.lesson) || button.dataset.view === viewMode) return;
      viewMode = button.dataset.view;
      try { localStorage.setItem(VIEW_KEY, viewMode); } catch (_) {}
      renderCurrentStage(false);
    });
    if (iso) {
      var refreshView = function () { if (isoOn && state.lesson) renderCurrentStage(false); };
      iso.mobile.addEventListener("change", refreshView);
      iso.reduce.addEventListener("change", refreshView);
    }
    if (els.reportDocBtn) els.reportDocBtn.addEventListener("click", function () { showReportPane("doc"); });
    if (els.reportHtmlBtn) els.reportHtmlBtn.addEventListener("click", function () { showReportPane("html"); });
    if (els.reportLessonBtn) els.reportLessonBtn.addEventListener("click", function () {
      var report = findReport(state.reportDay);
      if (report && report.lessonId) {
        state.reportsOpen = false;
        openLesson(report.lessonId);
      }
    });
    if (els.glossaryBtn) els.glossaryBtn.addEventListener("click", function () { openGlossary(""); });
    if (els.glossaryClose) els.glossaryClose.addEventListener("click", closeGlossary);
    $all("[data-glossary-close]").forEach(function (el) { el.addEventListener("click", closeGlossary); });
    if (els.glossaryInput) {
      els.glossaryInput.addEventListener("input", function () { renderGlossaryList(els.glossaryInput.value); });
      els.glossaryInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          var first = $( ".gc-badge", els.glossaryList);
          if (first) { e.preventDefault(); first.click(); }
        }
      });
    }
    els.tracks.addEventListener("click", function (e) {
      var button = e.target.closest("[data-track]");
      if (!button || sidebarTrack === button.dataset.track) return;
      sidebarTrack = button.dataset.track;
      renderSidebar();
      els.nav.scrollTop = 0;
    });
    els.prevBtn.addEventListener("click", prevStep);
    els.nextBtn.addEventListener("click", nextStep);
    els.playBtn.addEventListener("click", togglePlaying);
    els.resetBtn.addEventListener("click", resetStep);
    els.themeBtn.addEventListener("click", toggleTheme);
    els.menuBtn.addEventListener("click", toggleDrawer);
    els.scrim.addEventListener("click", closeDrawer);
    els.brand.addEventListener("click", function (e) { e.preventDefault(); if (state.lesson) resetStep(); });

    document.addEventListener("keydown", function (e) {
      if (els.glossary && !els.glossary.hidden) {
        if (e.key === "Escape") { e.preventDefault(); closeGlossary(); }
        return;
      }
      if (state.reportDay != null && e.key === "Escape") {
        e.preventDefault();
        leaveReport();
        renderSidebar();
        return;
      }
      var tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.code === "Space" || e.key === " ") && e.target.closest && e.target.closest("#view-picker, #step-dots, #lesson-tracks, .chapter-head, .lesson-item")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); nextStep(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prevStep(); }
      else if (e.code === "Space" || e.key === " ") { e.preventDefault(); togglePlaying(); }
      else if (e.key === "r" || e.key === "R") { e.preventDefault(); resetStep(); }
      else if (e.key === "t" || e.key === "T") { e.preventDefault(); toggleTheme(); }
      else if (e.key === "g" || e.key === "G") { e.preventDefault(); openGlossary(""); }
      else if (e.key === "d" || e.key === "D") { e.preventDefault(); openLatestReport(); }
      else if (/^[1-9]$/.test(e.key)) {
        var idx = parseInt(e.key, 10) - 1;
        if (state.lesson && idx < state.lesson.steps.length) { e.preventDefault(); goTo(timelineIndex(idx)); }
      }
    });

    window.addEventListener("hashchange", function () {
      var h = parseHash();
      if (h && state.lesson && h.id === state.lesson.id) {
        goTo(timelineIndex(h.step));
      } else if (h && h.id) {
        openLesson(h.id, h.step);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1100) closeDrawer();
    });
  }

  function boot() {
    els = {
      app: $("#app"),
      nav: $("#lesson-nav"),
      tracks: $("#lesson-tracks"),
      catalogTitle: $("#catalog-title"),
      themeBtn: $("#theme-btn"),
      themeIcon: $("#theme-icon"),
      menuBtn: $("#menu-btn"),
      scrim: $("#scrim"),
      chapter: $("#lesson-chapter"),
      lessonTitle: $("#lesson-title"),
      lessonSubtitle: $("#lesson-subtitle"),
      source: $("#lesson-source"),
      level: $("#lesson-level"),
      minutes: $("#lesson-minutes"),
      metricRow: $("#metric-row"),
      stage: $("#stage"),
      viewPicker: $("#view-picker"),
      stageEmpty: $("#stage-empty"),
      controls: $(".controls"),
      autoplayBar: $("#autoplay-bar"),
      prevBtn: $("#prev-btn"),
      nextBtn: $("#next-btn"),
      playBtn: $("#play-btn"),
      resetBtn: $("#reset-btn"),
      dots: $("#step-dots"),
      stepNow: $("#step-now"),
      stepTotal: $("#step-total"),
      kicker: $("#step-kicker"),
      stepTitle: $("#step-title"),
      stepSubtitle: $("#step-subtitle"),
      infoCol: $("#info-col"),
      narrative: $("#step-narrative"),
      keyIdea: $("#step-keyidea"),
      tags: $("#lesson-tags"),
      loading: $("#loading"),
      toast: $("#toast"),
      brand: $("#brand"),
      glossaryBtn: $("#glossary-btn"),
      glossary: $("#glossary"),
      glossaryClose: $("#glossary-close"),
      glossaryInput: $("#glossary-input"),
      glossaryList: $("#glossary-list"),
      glossaryCount: $("#glossary-count"),
      stepTerms: $("#step-terms"),
      stepTermList: $("#step-term-list"),
      reportView: $("#report-view"),
      reportKicker: $("#report-kicker"),
      reportTitle: $("#report-title"),
      reportMeta: $("#report-meta"),
      reportDoc: $("#report-doc"),
      reportFrame: $("#report-frame"),
      reportDocBtn: $("#report-doc-btn"),
      reportHtmlBtn: $("#report-html-btn"),
      reportLessonBtn: $("#report-lesson-btn"),
      reportOpen: $("#report-open")
    };

    if (window.MotionNotesIso) iso = window.MotionNotesIso.create(els.stage, esc, {icons: ICONS, nodeCenter: nodeCenter, edgeGeometry: edgeGeometry, bezierPoint: bezierPoint, openingLabels: openingLabels, placeEdgeLabel: placeEdgeLabel, labelLines: labelLines});
    try { if (localStorage.getItem(VIEW_KEY) === "2d") viewMode = "2d"; } catch (_) {}
    var savedTheme = null;
    try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }
    applyTheme(savedTheme || (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));

    buildMarkers();
    if (els.glossaryBtn) els.glossaryBtn.hidden = true;
    loadGlossary().then(function () {
      if (els.glossaryBtn) els.glossaryBtn.hidden = !state.glossary;
      if (state.glossary && state.lesson) renderStepTerms(currentStep());
    });
    loadReports().then(function () {
      if (state.reports && state.catalog) renderSidebar();
    });
    bindUI();
    window.requestAnimationFrame(function (ts) { state.lastTs = ts; animate(ts); });

    var embedded = window.__ILS_EMBEDDED__ && window.__ILS_EMBEDDED__.lesson;
    if (embedded) {
      state.embedded = true;
      document.body.classList.add("embedded");
      state.catalog = buildEmbeddedCatalog(embedded);
      els.catalogTitle.textContent = "레슨";
      renderSidebar();
      var embeddedHash = parseHash();
      openLesson(embedded.id, embeddedHash && embeddedHash.id === embedded.id ? embeddedHash.step : undefined);
      return;
    }

    fetch("data/catalog.json?v=" + DATA_VERSION, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("data/catalog.json (" + res.status + ")");
        return res.json();
      })
      .then(function (catalog) {
        state.catalog = catalog;
        els.catalogTitle.textContent = catalog.title || "레슨 라이브러리";
        renderSidebar();

        var hash = parseHash();
        if (hash && hash.id && findLessonEntry(hash.id)) {
          openLesson(hash.id, hash.step);
          return;
        }
        var store = loadStore();
        var first = null;
        (catalog.chapters || []).some(function (ch) {
          if ((ch.lessons || []).length) { first = ch.lessons[0].id; return true; }
          return false;
        });
        var target = (store.lastLesson && findLessonEntry(store.lastLesson)) ? store.lastLesson : first;
        if (target) openLesson(target, (store.lessons[target] || {}).step);
        else {
          els.loading.classList.add("hidden");
          els.stageEmpty.hidden = false;
          els.stageEmpty.textContent = "카탈로그에 레슨이 없습니다.";
        }
      })
      .catch(function (err) {
        console.error(err);
        els.loading.classList.add("hidden");
        els.loading.setAttribute("aria-hidden", "true");
        els.stageEmpty.hidden = false;
        els.stageEmpty.textContent = "카탈로그를 불러오지 못했습니다. 정적 서버(예: GitHub Pages)에서 열어 주세요. " + (err && err.message ? err.message : "");
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
