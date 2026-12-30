/* Learning English with Mây – pages & games.
   Lessons follow the school calendar: Home → month → week → activity.
   Every activity plays with the words of its "context" (one week, one month, or the review mix). */
(() => {
  "use strict";
  const L = window.LS, ART = window.ART;
  const { $, $$, wait, shuffle, pick, img, restart, W, WEEKS, MONTHS, LETTERS, SUPPLIES, I, say, hush, praise, encourage, slowLine, sfx, addStar, buddy } = L;
  const view = $("#view");
  const slug = L.slug;

  /* ---------- context: which words and structures an activity uses ---------- */
  let ctx = null;
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const TODAY = ymd(new Date());
  const plusDays = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return ymd(d); };
  /* this week = the class week we are in (the weekend still belongs to it), else the last one taught */
  function currentWeek() {
    const now = WEEKS.find(wk => wk.from <= TODAY && TODAY <= plusDays(wk.to, 2));
    if (now) return now;
    const past = WEEKS.filter(wk => wk.from <= TODAY);
    return past.length ? past[past.length - 1] : WEEKS[0];
  }
  const uniqEn = list => { const seen = new Set(); return list.filter(w => { const k = w.en.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); };
  const monthOf = id => MONTHS.find(m => m.id === id);
  function weekCtx(wk) {
    return { scope: wk.id, wk, letter: wk.letter, back: "#w/" + wk.id, backLabel: "Week",
      fresh: wk.fresh.map(id => W[id]), words: wk.all.map(id => W[id]), qa: wk.qa };
  }
  function monthCtx(m) {
    const wks = WEEKS.filter(wk => wk.month === m.id);
    const fresh = uniqEn(wks.flatMap(wk => wk.fresh).map(id => W[id]));
    return { scope: "m" + m.id, month: m, back: "#m/" + m.id, backLabel: "Month", fresh, words: fresh, qa: wks.flatMap(wk => wk.qa) };
  }
  /* review: everything taught so far, the weakest words come up most */
  function reviewCtx() {
    const wks = WEEKS.filter(wk => wk.from <= TODAY);
    const use = wks.length ? wks : WEEKS;
    const fresh = uniqEn(use.flatMap(wk => wk.fresh).map(id => W[id]));
    return { scope: "review", back: "#home", backLabel: "Home", fresh, words: fresh, qa: use.flatMap(wk => wk.qa) };
  }
  const playCtx = () => ({ ...monthCtx(monthOf(currentWeek().month)), scope: "play", back: "#home", backLabel: "Home" });
  const quizWords = () => ctx.words.filter(w => !w.noQuiz);
  const sameAs = (a, b) => a.id === b.id || a.en === b.en;

  /* the class structures that can be asked as a question */
  const askable = () => ctx.qa.filter(q => q.type !== "say");
  function qaFor(id) {
    const qa = ctx.qa.find(q => q.type === "ask" && q.items.includes(id)) || WEEKS.flatMap(wk => wk.qa).find(q => q.type === "ask" && q.items.includes(id));
    return qa ? L.qaLines(qa, id) : null;
  }

  /* ---------- small helpers ---------- */
  const wordHTML = w => {
    const lt = ctx && ctx.letter && LETTERS[ctx.letter];
    return lt && w.en[0].toLowerCase() === lt.low ? `<span class="first-letter" style="color:${lt.color}">${w.en[0]}</span>${w.en.slice(1)}` : w.en;
  };
  const head = (en, vi, back) => `
    <div class="page-head">
      <a class="back" href="${back || (ctx ? ctx.back : "#home")}" aria-label="Back">${I.back}</a>
      <h1 class="page-title">${en}<small>${vi}</small></h1>
      ${L.buddyHTML("sm")}
    </div>`;
  const celebrate = opts => L.celebrate({ home: ctx.back, homeLabel: ctx.backLabel, ...opts });
  const finish = act => L.markDone(ctx.scope, act);
  const STEPS = ["words", "find", "qa"];
  const starsHTML = scope => `<span class="wstars" aria-label="Stars">${STEPS.map(s => `<i class="${L.isDone(scope, s) ? "on" : ""}">${I.star}</i>`).join("")}</span>`;
  const TINT = { camp: "#c7f0b5", picnic: "#ffe0b8", vietnam: "#ffd2cc", school: "#ffe28a", moon: "#ddd6ff", face: "#ffd6e5", family: "#c9e8ff", halloween: "#ffd7a8", shapes: "#d4f1ff", birds: "#dff3ff", fruit: "#e6f7c8", treats: "#ffe1ef", christmas: "#dff0e4", toys: "#d6e8ff",
    abc: "#fde2ff", color: "#fff1c4", sea: "#cdeffd", beach: "#ffeec2", summer: "#ffe0cc", places: "#d9f7d0", clothes: "#f0e0ff" };

  let cleaners = [];
  const onLeave = fn => cleaners.push(fn);
  const later = (fn, ms) => { const t = setTimeout(fn, ms); onLeave(() => clearTimeout(t)); return t; };
  const listen = (target, ev, fn, opt) => { target.addEventListener(ev, fn, opt); onLeave(() => target.removeEventListener(ev, fn, opt)); };
  let pageId = 0;
  const alive = id => id === pageId;

  /* fly a picture from one element to a point on another (Pack my bag, My friend) */
  function fly(fromEl, toEl, fx, fy, src, ms = 620) {
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const el = document.createElement("img");
    el.src = src; el.alt = ""; el.className = "flyer";
    const size = Math.min(a.width, a.height) * 0.8;
    Object.assign(el.style, { left: a.left + a.width / 2 - size / 2 + "px", top: a.top + a.height / 2 - size / 2 + "px", width: size + "px", height: size + "px" });
    document.body.appendChild(el);
    const dx = b.left + b.width * fx - (a.left + a.width / 2), dy = b.top + b.height * fy - (a.top + a.height / 2);
    if (L.reduced() || !el.animate) { el.remove(); return Promise.resolve(); }
    return el.animate([
      { transform: "translate(0,0) scale(1) rotate(0)" },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 80}px) scale(1.15) rotate(-12deg)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.45) rotate(8deg)`, opacity: 0.9 },
    ], { duration: ms, easing: "cubic-bezier(.4,0,.3,1)" }).finished.then(() => el.remove(), () => el.remove());
  }

  /* ================= HOME: this week, months, play corner ================= */
  const CLOUD = `<svg class="cloud" viewBox="0 0 64 44" aria-hidden="true"><path d="M16 40h34a12 12 0 0 0 1-24 16 16 0 0 0-30-4A13 13 0 0 0 16 40z" fill="#fff" stroke="#3a2a1f" stroke-width="3.5" stroke-linejoin="round"/><circle cx="27" cy="25" r="2.6" fill="#3a2a1f"/><circle cx="41" cy="25" r="2.6" fill="#3a2a1f"/><path d="M30 31q4 4 8 0" fill="none" stroke="#3a2a1f" stroke-width="2.6" stroke-linecap="round"/><circle cx="23" cy="30" r="3" fill="#ffb8cc"/><circle cx="45" cy="30" r="3" fill="#ffb8cc"/></svg>`;
  const weekCard = (wk, now) => `
    <a class="wcard ${now ? "now" : ""}" href="#w/${wk.id}" style="--tint:${TINT[wk.theme]}">
      ${now ? `<span class="wcard-now">Tuần này</span>` : ""}
      <span class="wcard-n">${wk.pre ? "Bài" : "Tuần"} ${wk.n}</span>
      <span class="wcard-pic"><img src="${img(wk.cover)}" alt=""></span>
      <b>${wk.en}</b><span class="wcard-vi">${wk.vi}</span>
      <span class="wcard-date">${wk.dates}</span>
      ${starsHTML(wk.id)}
    </a>`;
  const PLAY = [
    { r: "care",          en: "My friend",     vi: "Chăm sóc bạn nhỏ", im: "e_teddy",    tint: "#ffd6e5" },
    { r: "stickers",      en: "Stickers",      vi: "Sổ sticker",       im: "e_star",     tint: "#fff0b3" },
    { r: "play/bubbles",  en: "Bubble shooter", vi: "Bắn bóng",        im: "e_bubbles",  tint: "#c9e8ff" },
    { r: "play/hunt",     en: "Find the sticker", vi: "Nghe câu, tìm sticker", im: "f_castle", tint: "#e6f7c8" },
    { r: "play/numbers",  en: "Find the number", vi: "Nghe và chọn số", art: "123", tint: "#d4f1ff" },
    { r: "play/copy",     en: "Copy the cards", vi: "Kéo thẻ giống mẫu", im: "e_sparkles", tint: "#ffe28a" },
    { r: "play/memory",   en: "Find the same", vi: "Lật thẻ",          im: "e_gift",     tint: "#c7f0b5" },
    { r: "play/match3",   en: "Match 3",       vi: "Xếp 3 hình",       im: "e_party",    tint: "#ffd0dd" },
    { r: "play/shadow",   en: "Shadow match",  vi: "Tìm cái bóng",     im: "e_sparkles", tint: "#e3d7ff" },
  ];
  /* games turned off for now – remove from this list to bring one back */
  const OFF = new Set(["bubbles", "match3", "shadow"]);
  const isOn = d => !OFF.has(d.r.split("/").pop());
  const doorHTML = d => `
    <a class="door" href="#${d.r}" style="--tint:${d.tint}">
      <span class="door-pic">${d.art ? `<span class="door-num" aria-hidden="true"><i>1</i><i>2</i><i>3</i></span>` : `<img src="${img(d.im)}" alt="">`}</span>
      <b>${d.en}</b><span>${d.vi}</span>
    </a>`;

  /* the month shown on Home: this month, unless Mây picked another one during this visit */
  let homeMonth = null;
  delete L.save.month;
  function home() {
    const now = currentWeek();
    const month = homeMonth && monthOf(homeMonth) ? homeMonth : now.month;
    view.innerHTML = `
      <section class="hero">
        ${L.buddyHTML("lg")}
        <div class="hero-text">
          <h1 class="may-title" aria-label="Learning English with Mây"><span class="t1">Learning English</span><span class="t2">with Mây ${CLOUD}</span></h1>
          <p>Chào Mây! Hôm nay mình học gì nào?</p>
        </div>
      </section>
      <section class="today">
        <a class="this-week" href="#w/${now.id}" style="--tint:${TINT[now.theme]}">
          <span class="tw-badge">Tuần này · ${now.dates}</span>
          <span class="tw-pics">${now.fresh.slice(0, 3).map((id, k) => `<img src="${img(id)}" alt="" style="--k:${k}">`).join("")}</span>
          <span class="tw-text"><b>${now.en}</b><span>${now.vi}</span>${starsHTML(now.id)}</span>
          <span class="tw-go" aria-hidden="true">${I.next}</span>
        </a>
        <a class="review-card" href="#review/mix">
          <span class="rv-icon" aria-hidden="true">${I.again}</span>
          <b>Ôn nhanh</b><span>Review · 2 phút</span>
        </a>
        <a class="review-card all-card" href="#review">
          <span class="rv-icon" aria-hidden="true">📚</span>
          <b>Ôn tập toàn bộ</b><span>Tất cả từ đã học</span>
        </a>
        <a class="review-card report-card" href="#report">
          <span class="rv-icon" aria-hidden="true">📊</span>
          <b>Đánh giá</b><span>Mây nhớ được gì?</span>
        </a>
        ${homeExam() ? `<a class="review-card exam-card" href="#test/${homeExam().id}">
          <span class="rv-icon" aria-hidden="true">📝</span>
          <b>Kiểm tra</b><span>${homeExam().en}</span>
        </a>` : ""}
      </section>
      <section class="months">
        <div class="month-tabs" role="tablist" aria-label="Months">
          ${MONTHS.map(m => `<button class="mtab" role="tab" data-m="${m.id}" aria-selected="${m.id === month}"><img src="${img(m.art)}" alt=""><span>${m.vi}<small>${m.en}</small></span></button>`).join("")}
        </div>
        <div class="week-grid" id="weekGrid"></div>
      </section>
      <section class="shelf">
        <h2 class="shelf-title">Góc vui chơi <small>Play corner · từ vựng ${monthOf(now.month).vi.toLowerCase()}</small></h2>
        <nav class="doors" aria-label="Play corner">${PLAY.filter(isOn).map(doorHTML).join("")}</nav>
      </section>`;
    const grid = $("#weekGrid");
    const showMonth = m => {
      grid.innerHTML = WEEKS.filter(wk => wk.month === m).map(wk => weekCard(wk, wk === now)).join("") + `
        <a class="wcard month-review" href="#m/${m}">
          <span class="wcard-pic"><img src="${img("e_glowstar")}" alt=""></span>
          <b>Ôn cả tháng</b><span class="wcard-vi">Month review</span><span class="wcard-date">${monthOf(m).vi}</span>
        </a>`;
      $$(".mtab").forEach(t => t.setAttribute("aria-selected", String(+t.dataset.m === m)));
    };
    $$(".mtab").forEach(t => t.onclick = () => { homeMonth = +t.dataset.m; sfx("flip"); showMonth(+t.dataset.m); });
    showMonth(month);
  }

  /* ================= WEEK PAGE: learn step by step ================= */
  const EXTRA = {
    letter:      wk => ({ en: `Letter ${wk.letter}`, vi: `Chữ ${wk.letter} – tô chữ`, art: `<span class="tile-letter" style="color:${LETTERS[wk.letter].color}">${wk.letter}${LETTERS[wk.letter].low}</span>` }),
    tidy:        () => ({ en: "Tidy up", vi: "Dọn dẹp", im: "tidyup" }),
    toybox:      () => ({ en: "Toy box", vi: "Cất đồ chơi vào thùng", im: "toybox" }),
    pack:        () => ({ en: "Pack my bag", vi: "Xếp ba lô", im: "backpack" }),
    moon:        () => ({ en: "Moon night", vi: "Đêm Trung thu", im: "lanternbunny" }),
    explore:     wk => ({ en: "Explore", vi: { camp: "Đêm cắm trại", picnic: "Đi dã ngoại", vietnam: "Mừng Quốc khánh", halloween: "Đêm Halloween" }[wk.theme] || "Khám phá", im: wk.cover }),
    gingerbread: () => ({ en: "Catch me!", vi: "Bắt người bánh gừng", im: "gingerbread" }),
  };
  const tile = (href, n, en, vi, art, done, cls = "") => `
    <a class="step ${cls} ${done ? "done" : ""}" href="${href}">
      ${n ? `<span class="step-n">${n}</span>` : ""}
      <span class="step-art">${art}</span>
      <span class="step-text"><b>${en}</b><span>${vi}</span></span>
      ${done ? `<span class="step-done" aria-label="Done">${I.check}</span>` : ""}
    </a>`;
  const emojiArt = e => `<span class="emoji-art" aria-hidden="true">${e}</span>`;
  const gameDoors = (base, pics) => [
    { r: base + "/bubbles",  en: "Bubble shooter", vi: "Bắn bóng",     im: "e_bubbles", tint: "#c9e8ff" },
    { r: base + "/copy",     en: "Copy the cards", vi: "Kéo thẻ giống mẫu", im: pics[3] || pics[0], tint: "#ffe28a" },
    { r: base + "/memory",   en: "Find the same", vi: "Lật thẻ",       im: pics[1],     tint: "#c7f0b5" },
    { r: base + "/shadow",   en: "Shadow match",  vi: "Tìm cái bóng",  im: pics[2],     tint: "#e3d7ff" },
    { r: base + "/match3",   en: "Match 3",       vi: "Xếp 3 hình",    im: "e_party",   tint: "#ffd0dd" },
    { r: base + "/taphear",  en: "Tap & hear",    vi: "Chạm và nghe",  im: pics[0],     tint: "#ffe28a" },
  ].filter(isOn).map(doorHTML).join("");

  function weekPage(wk) {
    homeMonth = wk.month;
    const base = "#w/" + wk.id;
    const hasSay = wk.qa.some(q => q.type === "say");
    const m = monthOf(wk.month);
    const pics = [0, 1, 2].map(i => wk.fresh[i] || wk.cover);
    view.innerHTML = `
      ${head(wk.en, `${m.vi} · ${wk.pre ? "Bài" : "Tuần"} ${wk.n}${wk.pre ? "" : " · " + wk.dates}`, "#home")}
      <section class="week-hero" style="--tint:${TINT[wk.theme]}">
        <div class="wh-pics">${wk.fresh.slice(0, 8).map(id => `<button class="wh-pic" data-id="${id}" aria-label="${W[id].en}"><img src="${img(id)}" alt=""></button>`).join("")}</div>
        <p class="wh-vi"><b>${wk.vi}</b> · ${wk.fresh.length} từ mới${wk.review.length ? ` · ${wk.review.length} từ ôn tập` : ""} ${starsHTML(wk.id)}</p>
      </section>
      <h2 class="step-title">Học từng bước <small>Learn step by step</small></h2>
      <nav class="steps">
        ${tile(base + "/words", 1, "New words", "Từ mới – chạm để nghe", emojiArt("📖"), L.isDone(wk.id, "words"))}
        ${tile(base + "/find", 2, "Listen & find", "Nghe và chọn hình", emojiArt("👂"), L.isDone(wk.id, "find"))}
        ${tile(base + "/qa", 3, "Ask & answer", "Nghe câu hỏi, chọn câu trả lời", emojiArt("💬"), L.isDone(wk.id, "qa"))}
        ${hasSay ? tile(base + "/say", 4, "Say it", "Nói theo cô", emojiArt("🗣️"), L.isDone(wk.id, "say")) : ""}
        ${tile(base + "/teacher", hasSay ? 5 : 4, "Talk with teacher", "Nói chuyện với cô giáo", emojiArt("👩‍🏫"), L.isDone(wk.id, "teacher"))}
      </nav>
      ${wk.extra.length || wk.song ? `
      <h2 class="step-title">Hoạt động của tuần <small>This week's fun</small></h2>
      <nav class="steps extras">
        ${wk.extra.map(x => { const e = EXTRA[x](wk); return tile(`${base}/${x}`, 0, e.en, e.vi, e.art || `<img src="${img(e.im)}" alt="">`, L.isDone(wk.id, x), "extra"); }).join("")}
        ${wk.song ? `<a class="step extra song" href="${wk.song}" target="_blank" rel="noopener"><span class="step-art">${emojiArt("🎵")}</span><span class="step-text"><b>Sing along</b><span>Tập hát bài của lớp</span></span></a>` : ""}
      </nav>` : ""}
      <h2 class="step-title">Chơi với từ của tuần <small>Games</small></h2>
      <nav class="doors">${gameDoors(base.slice(1), pics)}</nav>
      ${wk.review.length ? `
      <section class="panel review-strip">
        <h2>Ôn tập <small>Review words – chạm để nghe</small></h2>
        <div class="rv-pics">${wk.review.map(id => `<button class="mini" data-w="${id}" aria-label="${W[id].en}"><img src="${img(id)}" alt=""><b>${W[id].en}</b></button>`).join("")}</div>
      </section>` : ""}`;
    $$(".wh-pic, .mini[data-w]").forEach(b => b.onclick = () => { const id = b.dataset.id || b.dataset.w; restart(b, "boing"); sfx("pop"); say("w_" + id); });
    $$(".step.song").forEach(a => a.addEventListener("click", () => { L.pauseMusic(); hush(); }));
  }

  /* ================= MONTH PAGE: review the whole month ================= */
  function monthPage(m) {
    homeMonth = m.id;
    const wks = WEEKS.filter(wk => wk.month === m.id), base = "#m/" + m.id;
    const pics = shuffle(ctx.fresh).map(w => w.id);
    view.innerHTML = `
      ${head(m.vi, `${m.en} · ôn cả tháng`, "#home")}
      <div class="week-grid">${wks.map(wk => weekCard(wk, wk === currentWeek())).join("")}</div>
      <h2 class="step-title">Ôn cả tháng <small>${ctx.fresh.length} từ · Month review</small></h2>
      <nav class="steps">
        ${tile(base + "/words", 1, "Words", "Xem lại từ của tháng", emojiArt("📖"), L.isDone(ctx.scope, "words"))}
        ${tile(base + "/find", 2, "Listen & find", "Nghe và chọn hình", emojiArt("👂"), L.isDone(ctx.scope, "find"))}
        ${tile(base + "/qa", 3, "Ask & answer", "Hỏi và đáp", emojiArt("💬"), L.isDone(ctx.scope, "qa"))}
        ${tile(base + "/mix", 4, "Big quiz", "Đố vui cả tháng", emojiArt("🏆"), L.isDone(ctx.scope, "mix"))}
        ${tile(base + "/teacher", 5, "Talk with teacher", "Nói chuyện với cô giáo", emojiArt("👩‍🏫"), L.isDone(ctx.scope, "teacher"))}
      </nav>
      <h2 class="step-title">Trò chơi <small>Games</small></h2>
      <nav class="doors">${gameDoors(base.slice(1), pics)}</nav>`;
  }

  /* ================= REVIEW EVERYTHING: all the words taught so far ================= */
  const STATES = {
    known:    { en: "Remembered", vi: "Nhớ rõ",              icon: "🌟", color: "#5dbb63" },
    learning: { en: "Learning",   vi: "Đang nhớ",            icon: "🌱", color: "#ffc53d" },
    weak:     { en: "Not yet",    vi: "Học rồi nhưng chưa nhớ", icon: "🔁", color: "#ff7a6b" },
    seen:     { en: "Seen",       vi: "Mới xem qua",         icon: "👀", color: "#7cc6f2" },
    new:      { en: "Not practised", vi: "Chưa luyện",       icon: "⚪", color: "#d9d2c5" },
    later:    { en: "Not taught yet", vi: "Chưa học ở lớp",  icon: "🔒", color: "#eee8de" },
  };
  const ORDER = ["known", "learning", "weak", "seen", "new", "later"];
  /* every word of the lessons (pictures for "How many" are left out), with its state */
  function allWords() {
    const seen = new Set(), out = [];
    WEEKS.forEach(wk => wk.fresh.forEach(id => {
      const w = W[id];
      if (!w || w.noQuiz || seen.has(w.en.toLowerCase())) return;
      seen.add(w.en.toLowerCase());
      out.push({ w, wk, state: wk.from > TODAY ? "later" : L.wordState(id) });
    }));
    return out;
  }
  const weakWords = () => allWords().filter(x => x.state === "weak").map(x => x.w);
  const toPractise = () => {
    const all = allWords();
    return [...all.filter(x => x.state === "weak"), ...shuffle(all.filter(x => x.state === "new" || x.state === "seen"))].map(x => x.w);
  };
  function reviewAllCtx() {
    const c = reviewCtx();
    const taughtWks = WEEKS.filter(wk => wk.from <= TODAY);
    c.groups = MONTHS.map(m => ({ en: m.en, vi: m.vi, ids: uniqEn(taughtWks.filter(wk => wk.month === m.id).flatMap(wk => wk.fresh).map(id => W[id]).filter(w => !w.noQuiz)).map(w => w.id) })).filter(g => g.ids.length);
    const weak = weakWords();
    if (weak.length) c.groups.push({ en: "Not yet", vi: "Từ chưa nhớ", ids: weak.map(w => w.id), rv: true });
    c.back = "#review"; c.backLabel = "Review";
    return c;
  }
  /* practise: the words not remembered first, then the ones never practised */
  function weakCtx() {
    const c = reviewAllCtx();
    let list = toPractise().slice(0, 12);
    if (list.length < 4) list = uniqEn([...list, ...shuffle(c.fresh)]).slice(0, 8);
    return { ...c, scope: "weak", fresh: list, words: list, groups: null };
  }
  const countBy = rows => Object.fromEntries(ORDER.map(k => [k, rows.filter(r => r.state === k).length]));
  const stackBar = (cnt, total) => `<div class="stack" role="img" aria-label="${ORDER.filter(k => cnt[k]).map(k => `${STATES[k].vi}: ${cnt[k]}`).join(", ")}">${ORDER.filter(k => cnt[k]).map(k => `<i style="width:${(cnt[k] / total) * 100}%;background:${STATES[k].color}" title="${STATES[k].vi}: ${cnt[k]}"></i>`).join("")}</div>`;

  function reviewPage() {
    const rows = allWords().filter(r => r.state !== "later"), cnt = countBy(rows);
    const nWeak = cnt.weak + cnt.new + cnt.seen;
    const pics = shuffle(ctx.fresh).map(w => w.id);
    view.innerHTML = `
      ${head("Ôn tập toàn bộ", `Review everything · ${rows.length} từ đã học`, "#home")}
      <section class="panel rv-sum">
        ${stackBar(cnt, rows.length || 1)}
        <div class="rv-legend">${ORDER.filter(k => cnt[k]).map(k => `<span><i style="background:${STATES[k].color}"></i>${STATES[k].vi} <b>${cnt[k]}</b></span>`).join("")}</div>
        <a class="btn blue" href="#report">📊 Xem bảng đánh giá</a>
      </section>
      <h2 class="step-title">Ôn từng bước <small>Step by step</small></h2>
      <nav class="steps">
        ${tile("#review/words", 1, "All words", "Xem lại tất cả từ – theo tháng", emojiArt("📖"), L.isDone("review", "words"))}
        ${tile("#review/find", 2, "Listen & find", "Nghe và chọn hình", emojiArt("👂"), L.isDone("review", "find"))}
        ${tile("#review/qa", 3, "Ask & answer", "Nghe câu hỏi, chọn câu trả lời", emojiArt("💬"), L.isDone("review", "qa"))}
        ${tile("#review/mix", 4, "Big quiz", "Đố vui tất cả các bài", emojiArt("🏆"), L.isDone("review", "mix"))}
        ${tile("#review/teacher", 5, "Talk with teacher", "Nói chuyện với cô giáo", emojiArt("👩‍🏫"), L.isDone("review", "teacher"))}
        ${nWeak ? tile("#review/weak", 0, "Practise", `Luyện ${Math.min(12, nWeak)} từ chưa nhớ / chưa luyện`, emojiArt("🎯"), false, "extra") : ""}
      </nav>
      <h2 class="step-title">Trò chơi ôn tập <small>Games</small></h2>
      <nav class="doors">${gameDoors("review", pics)}</nav>`;
  }

  /* ================= REPORT: what Mây knows, word by word ================= */
  function report() {
    const rows = allWords(), taught = rows.filter(r => r.state !== "later"), cnt = countBy(rows);
    const pct = k => taught.length ? Math.round((cnt[k] / taught.length) * 100) : 0;
    const known = pct("known"), sure = pct("known") + pct("learning");
    const tests = Object.entries(L.save.tests || {}).flatMap(([ex, list]) => list.map(t => ({ ...t, ex }))).sort((a, b) => a.d < b.d ? 1 : -1).slice(0, 5);
    const comment = !taught.length ? "Mây chưa bắt đầu học."
      : cnt.new + cnt.seen > taught.length / 2 ? `Mây mới luyện ${taught.length - cnt.new - cnt.seen}/${taught.length} từ. Mỗi ngày ôn 2 phút để biết thêm nhé!`
      : known >= 70 ? "Mây nhớ rất tốt! Tiếp tục ôn đều để không quên nhé."
      : cnt.weak ? `Mây đang tiến bộ. Có ${cnt.weak} từ học rồi nhưng chưa nhớ – bấm "Luyện ngay" để ôn.` : "Mây đang tiến bộ đều!";
    const monthRows = MONTHS.map(m => {
      const r = rows.filter(x => x.wk.month === m.id);
      return r.length ? `<div class="rp-row"><span class="rp-name"><img src="${img(m.art)}" alt=""><b>${m.vi}</b><small>${m.en} · ${r.length} từ</small></span>${stackBar(countBy(r), r.length)}<em>${Math.round(r.filter(x => x.state === "known").length / r.length * 100)}%</em></div>` : "";
    }).join("");
    const topicRows = WEEKS.map(wk => {
      const r = rows.filter(x => x.wk === wk);
      if (!r.length) return "";
      const k = r.filter(x => x.state === "known").length, wkn = r.filter(x => x.state === "weak").length;
      return `<a class="rp-topic" href="#w/${wk.id}"><img src="${img(wk.cover)}" alt=""><span><b>${wk.en}</b><small>${wk.vi} · ${monthOf(wk.month).vi}</small></span>${stackBar(countBy(r), r.length)}<em>${k}/${r.length}${wkn ? ` · <span class="rp-weak">${wkn} chưa nhớ</span>` : ""}</em></a>`;
    }).join("");
    const lists = ORDER.filter(k => cnt[k]).map(k => `
      <details class="rp-list" ${k === "weak" ? "open" : ""}>
        <summary><span class="dot" style="background:${STATES[k].color}"></span>${STATES[k].icon} ${STATES[k].vi} <small>${STATES[k].en}</small><b>${cnt[k]}</b></summary>
        <div class="rv-pics">${rows.filter(r => r.state === k).map(r => `<button class="mini" data-w="${r.w.id}" aria-label="${r.w.en}"><img src="${img(r.w.id)}" alt=""><b>${r.w.en}</b></button>`).join("")}</div>
      </details>`).join("");
    view.innerHTML = `
      ${head("Bảng đánh giá", "Report · Mây đã học được gì?", "#home")}
      <section class="panel report-top ${known >= 70 ? "good" : sure >= 50 ? "ok" : "low"}">
        <div class="rt-score"><b>${known}%</b><span>từ đã nhớ rõ</span></div>
        <p class="rt-comment">${comment}</p>
      </section>
      <div class="rp-tiles">
        ${ORDER.filter(k => k !== "later" || cnt.later).map(k => `<div class="rp-tile" style="--c:${STATES[k].color}"><span>${STATES[k].icon}</span><b>${cnt[k]}</b><small>${STATES[k].vi}</small></div>`).join("")}
      </div>
      <div class="rp-tiles small">
        <div class="rp-tile"><span>⭐</span><b>${L.save.stars}</b><small>Sao</small></div>
        <div class="rp-tile"><span>🎁</span><b>${L.owned()}</b><small>Sticker</small></div>
        <div class="rp-tile"><span>🗣️</span><b>${L.save.spoken || 0}</b><small>Câu đã nói với cô</small></div>
        <div class="rp-tile"><span>📝</span><b>${tests.length}</b><small>Bài kiểm tra</small></div>
      </div>
      <div class="talk-end">
        ${cnt.weak + cnt.new + cnt.seen ? `<a class="btn pink" href="#review/weak">🎯 Luyện ngay <small>từ chưa nhớ</small></a>` : ""}
        <a class="btn blue" href="#review">${I.again} Ôn tập toàn bộ</a>
      </div>
      <h2 class="step-title">Theo tháng <small>By month</small></h2>
      <div class="panel rp-rows">${monthRows}</div>
      <h2 class="step-title">Theo bài học <small>By lesson – chạm để mở bài</small></h2>
      <div class="rp-topics">${topicRows}</div>
      <h2 class="step-title">Từng từ <small>Word by word – chạm để nghe</small></h2>
      ${lists}
      ${tests.length ? `<h2 class="step-title">Bài kiểm tra <small>Tests</small></h2>
      <div class="hist">${tests.map(t => `<a class="hist-row" href="#test/${t.ex}"><b>${dmy(t.d)}</b>${Object.keys(SKILLS).filter(s => t.p[s] !== undefined).map(s => `<span title="${SKILLS[s].en}">${SKILLS[s].icon} ${Math.round(t.p[s] * 100)}%</span>`).join("")}<strong>${Math.round(t.all * 100)}%</strong></a>`).join("")}</div>` : ""}
      <p class="talk-note rp-note">Cách tính: <b>Nhớ rõ</b> = trả lời đúng ngay từ lần đầu ít nhất 3 lần và 3 lần gần nhất đều đúng. <b>Học rồi nhưng chưa nhớ</b> = trả lời sai nhiều hơn đúng, hoặc lần gần nhất còn sai. <b>Mới xem qua</b> = đã xem thẻ nhưng chưa làm câu đố. <b>Chưa luyện</b> = từ đã học ở lớp nhưng Mây chưa luyện trong app.</p>`;
    $$(".mini[data-w]").forEach(b => b.onclick = () => { restart(b, "boing"); say("w_" + b.dataset.w); });
  }

  /* ---------- sticker book ---------- */
  const SHELVES = [
    { kinds: ["food"], en: "Food", vi: "Đồ ăn" },
    { kinds: ["wear"], en: "Clothes", vi: "Trang phục" },
    { kinds: ["scene"], en: "Places", vi: "Nơi đi chơi" },
    { kinds: ["deco"], en: "Decorations", vi: "Đồ trang trí" },
    { kinds: ["bath", "sleep"], en: "Bath & bed", vi: "Tắm & ngủ" },
  ];
  function stickers() {
    const s = L.save, fresh = new Set(s.fresh), need = L.nextStickerIn();
    const pct = ((L.STARS_PER_STICKER - need) / L.STARS_PER_STICKER) * 100;
    const slot = st => {
      const n = L.count(st.id);
      if (!n && s.used && s.used[st.id]) return `<button class="sticker-slot has empty" data-id="${st.id}" aria-label="${st.en} (eaten)"><span class="sticker-art">${L.stickerArt(st)}</span><i class="st-count">×0</i></button>`;
      return n
        ? `<button class="sticker-slot has ${fresh.has(st.id) ? "new" : ""}" data-id="${st.id}" aria-label="${st.en}${n > 1 ? " ×" + n : ""}"><span class="sticker-art">${L.stickerArt(st)}</span>${n > 1 ? `<i class="st-count">×${n}</i>` : ""}</button>`
        : `<div class="sticker-slot locked" aria-label="Locked sticker"><span class="sticker-art">${L.stickerArt(st)}</span><span class="lock">?</span></div>`;
    };
    view.innerHTML = `
      ${head("My stickers", "Sổ sticker – dùng sticker để chăm sóc bạn nhỏ")}
      <div class="panel sticker-head">
        <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${L.STARS_PER_STICKER}" aria-valuenow="${L.STARS_PER_STICKER - need}">
          <div class="meter-fill" style="width:${pct}%"></div>
          <span>Còn ${need} ⭐ nữa là có sticker mới</span>
        </div>
        <b class="sticker-total">${L.owned()} / ${L.STICKERS.length}</b>
        <a class="btn pink use-stickers" href="#care">${I.star} Dùng sticker <small>My friend</small></a>
      </div>
      ${[...SHELVES, ...MONTHS.slice().reverse().map(m => ({ month: m.id, en: "Lessons · " + m.en, vi: "Từ bài học " + m.vi.toLowerCase() }))].map(sh => {
        const list = L.STICKERS.filter(st => sh.month ? st.week && WEEKS.find(wk => wk.id === st.week).month === sh.month : !st.week && sh.kinds.includes(st.kind));
        if (!list.length) return "";
        return `<section class="shelf">
          <h2 class="step-title">${sh.vi} <small>${sh.en} · ${list.filter(st => L.count(st.id)).length}/${list.length}</small></h2>
          <div class="sticker-book">${list.map(slot).join("")}</div>
        </section>`;
      }).join("")}`;
    $$(".sticker-slot.has").forEach(b => b.onclick = () => { restart(b, "jiggle"); sfx("boing"); say("w_" + b.dataset.id); });
    s.fresh = []; L.persist(); L.renderStars();
  }

  /* ================= STEP 1: NEW WORDS (flashcards, grouped by school day) ================= */
  function words(state) {
    const groups = ctx.wk
      ? ctx.wk.days.map(d => ({ en: d.label || (d.review ? "Review " + d.d : "Day " + d.d), vi: d.review ? "Ôn tập" : ctx.wk.pre ? "Nhóm từ" : "Ngày học", ids: d.words, rv: d.review }))
      : ctx.groups ? ctx.groups
      : [];
    state = state || { g: ctx.groups ? 0 : -1, i: 0, seen: new Set() };
    const list = (state.g < 0 ? ctx.fresh.map(w => w.id) : groups[state.g].ids).map(id => W[id]);
    const w = list[state.i];
    state.seen.add(w.id); L.seen(w.id);
    view.innerHTML = `
      ${head("New words", "Từ mới – chạm vào thẻ để nghe")}
      ${groups.length > 1 ? `<div class="chips" role="group" aria-label="School days">
        <button class="chip" data-g="-1" aria-pressed="${state.g < 0}">All new words<small>Tất cả từ mới</small></button>
        ${groups.map((g, k) => `<button class="chip ${g.rv ? "rv" : ""}" data-g="${k}" aria-pressed="${k === state.g}">${g.en}<small>${g.vi}</small></button>`).join("")}
      </div>` : ""}
      <div class="flash">
        <button class="btn round white prev" aria-label="Previous word">${I.prev}</button>
        <button class="card" style="--edge:${w.edge}" aria-label="Say ${w.en}">
          <span class="tap-hint" aria-hidden="true">${I.sound}</span>
          <img src="${img(w.id)}" alt="">
          <span class="word">${wordHTML(w)}</span><span class="vi">${w.vi}</span>
        </button>
        <button class="btn round white next" aria-label="Next word">${I.next}</button>
      </div>
      ${list.length > 24 ? `<p class="dots-n">${state.i + 1} / ${list.length}</p>` : `<div class="dots" aria-hidden="true">${list.map((x, k) => `<i class="${k === state.i ? "on" : state.seen.has(x.id) ? "seen" : ""}"></i>`).join("")}</div>`}`;
    const card = $(".card");
    const go = d => { state.i = (state.i + d + list.length) % list.length; sfx("flip"); render(() => words(state)); say("w_" + list[state.i].id); };
    card.onclick = () => { restart(card, "pop"); say("w_" + w.id); };
    $(".prev").onclick = () => go(-1);
    $(".next").onclick = () => go(1);
    $$(".chip").forEach(c => c.onclick = () => { state.g = +c.dataset.g; state.i = 0; render(() => words(state)); say("w_" + (state.g < 0 ? ctx.fresh[0].id : groups[state.g].ids[0])); });
    let sx = null;
    card.addEventListener("pointerdown", e => { sx = e.clientX; });
    card.addEventListener("pointerup", e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 60) { card.onclick = null; go(dx < 0 ? 1 : -1); } });
    listen(document, "keydown", e => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
    // every new word seen → the step is done
    // (a quick tap to the next card cancels the timer; the next render schedules it again)
    if (!state.cheered && (ctx.groups ? list : ctx.fresh).every(x => state.seen.has(x.id))) {
      if (state.first === undefined) state.first = !L.isDone(ctx.scope, "words");
      finish("words");
      if (!state.first) state.cheered = true;
      else later(() => { state.cheered = true; addStar(2, card); celebrate({ title: "Great!", sub: "Mây đã xem hết từ mới!", again: () => render(() => words()) }); }, 1500);
    }
  }

  /* ================= STEP 2 + 3: LISTEN & FIND / ASK & ANSWER (one quiz engine) =================
     find  – hear a word, tap its picture (adapts: misses → fewer pictures, a glow on the right one)
     ask   – see a picture, hear the question, choose the answer sentence
     yesno – look at the bag / the wish bubble, choose "Yes, …" or "No, …"
     point – "Where are your ears? Point to the ears." → tap the picture */
  function buildRounds(mode, n) {
    const qas = askable();
    const pairs = [];
    const queues = qas.map(qa => shuffle(qa.items));
    let guard = 0;
    while (pairs.length < n && qas.length && guard++ < 200) {
      qas.forEach((qa, k) => {
        if (pairs.length >= n) return;
        if (!queues[k].length) queues[k] = shuffle(qa.items);
        const id = queues[k].shift();
        const last = pairs[pairs.length - 1];
        if (last && last.id === id) queues[k].push(id); else pairs.push({ t: qa.type, qa, id });
      });
    }
    if (mode === "find" || !pairs.length) return Array.from({ length: n }, () => ({ t: "find" }));
    if (mode === "qa") return shuffle(pairs);
    return Array.from({ length: n }, (_, i) => i % 2 ? pairs[(i - 1) / 2] : { t: "find" });
  }
  const TITLES = {
    find: ["Listen & find", "Nghe và chọn đúng hình"],
    qa: ["Ask & answer", "Nghe câu hỏi – chọn câu trả lời đúng"],
    mix: ["Big quiz", "Đố vui – nghe và chọn"],
  };
  function quiz(mode, opts = {}) {
    const id = pageId, N = opts.n || 8, pool = quizWords(), log = [];
    const rounds = buildRounds(mode, N);
    let n = 0, got = 0, streak = 0, lastMiss = false, prev = null;
    const [en, vi] = opts.title ? opts.title : ctx.scope === "review" && mode === "mix" ? ["Review", "Ôn bài – nghe và chọn"] : ctx.exam && mode === "mix" ? ["Mock test", "Thi thử – nghe và chọn"] : TITLES[mode];
    view.innerHTML = `
      ${head(en, vi)}
      <div class="find-top">
        <button class="ear" aria-label="Listen again">${I.sound}</button>
        <div class="progress" aria-label="Progress">${rounds.map(() => `<i>${I.star}</i>`).join("")}</div>
      </div>
      <div id="qz" class="qz"></div>`;
    const ear = $(".ear"), box = $("#qz");
    let replay = () => {};
    let idleT = 0, nudges = 0;
    const hear = async (...keys) => {
      clearTimeout(idleT); ear.classList.add("playing");
      const ok = await say(...keys);
      if (alive(id)) { ear.classList.remove("playing"); if (ok) wake(); }
    };
    ear.onclick = () => replay();
    /* slow to answer: cheer and ask again; the second time, the right answer shines */
    const okEl = () => $(".answer[data-ok='1']", box) || $(`.choice[data-id="${box.dataset.ans}"]`, box);
    function wake() { clearTimeout(idleT); if (nudges < 2) idleT = setTimeout(nudge, 9000); }
    async function nudge() {
      if (!alive(id) || $(".right", box) || !okEl()) return;
      nudges++; buddy.mood("think", 1800);
      if (nudges >= 2) okEl().classList.add("hint");
      if (await say(nudges >= 2 ? "need_help" : slowLine()) && alive(id) && !$(".right", box)) replay();
    }
    /* a wrong answer: cheer, and once the right answer shines, point at it */
    const wrongSay = () => okEl() && okEl().classList.contains("hint") ? "look_shine" : encourage();

    /* a correct choice: stars, learning record, then the next round */
    async function right(el, wid, misses, ...voice) {
      sfx("good"); clearTimeout(idleT);
      if (wid) { L.learn(wid, misses === 0); log.push({ id: wid, ok: misses === 0 }); }
      if (misses === 0) { got++; streak++; $$(".progress i")[n].classList.add("got"); addStar(1, el); } else streak = 0;
      lastMiss = misses > 0;
      await say(...voice, misses ? "got_it" : praise());
      if (!alive(id)) return;
      n++; later(() => next(false), 300);
    }
    function next(first) {
      if (n >= rounds.length) {
        if (opts.onDone) { opts.onDone({ got, total: rounds.length, log }); return; }
        finish(mode);
        celebrate({ title: `${got} / ${rounds.length}`, sub: got >= rounds.length - 2 ? "Mây giỏi quá!" : "Cố lên nhé Mây!", again: () => render(() => quiz(mode, opts)) });
        return;
      }
      const r = rounds[n];
      nudges = 0; box.dataset.ans = r.t === "point" ? r.id : "";
      if (r.t === "find") findRound(first);
      else if (r.t === "point") pointRound(r, first);
      else if (r.t === "yesno") yesnoRound(r, first);
      else askRound(r, first);
    }

    function pictureChoices(ans, others, count) {
      const rest = uniqEn(shuffle(others.filter(w => !sameAs(w, ans))));
      const opts = shuffle([ans, ...rest.slice(0, count - 1)]);
      box.innerHTML = `<div class="choices" data-n="${opts.length}">${opts.map(o => `<button class="choice" data-id="${o.id}" aria-label="${o.en}"><img src="${img(o.id)}" alt=""></button>`).join("")}</div><p class="find-word" aria-live="polite"></p>`;
    }
    function findRound(first) {
      const ans = L.pickWeighted(pool, prev); prev = ans.id; box.dataset.ans = ans.id;
      const easy = lastMiss || L.skill(ans.id) < 0;
      const count = easy ? 2 : streak >= 3 && innerWidth >= 700 ? 4 : 3;
      pictureChoices(ans, pool, count);
      const word = $(".find-word", box);
      let misses = 0, locked = false;
      replay = () => hear("find_" + ans.id);
      $$(".choice", box).forEach(c => c.onclick = () => {
        if (locked || c.disabled) return;
        if (c.dataset.id === ans.id) {
          locked = true; c.classList.remove("hint"); c.classList.add("right"); word.innerHTML = wordHTML(ans);
          right(c, ans.id, misses, "w_" + ans.id);
        } else {
          misses++; sfx("bad"); restart(c, "wrong");
          c.disabled = true; setTimeout(() => c.classList.add("gone"), 350);
          if (misses >= 2 || $$(".choice:not(:disabled)", box).length <= 2) $$(".choice", box).find(x => x.dataset.id === ans.id).classList.add("hint");
          hear(wrongSay(), "find_" + ans.id);
        }
      });
      first ? hear("listen", "find_" + ans.id) : hear("find_" + ans.id);
    }
    function pointRound(r, first) {
      const ans = W[r.id], lines = L.qaLines(r.qa, r.id);
      pictureChoices(ans, r.qa.items.map(x => W[x]), lastMiss ? 3 : 4);
      const word = $(".find-word", box);
      word.innerHTML = `<span class="q-line">${lines.q} ${lines.a}</span>`;
      let misses = 0, locked = false;
      replay = () => hear(slug(lines.q), slug(lines.a));
      $$(".choice", box).forEach(c => c.onclick = () => {
        if (locked || c.disabled) return;
        if (c.dataset.id === ans.id) { locked = true; c.classList.remove("hint"); c.classList.add("right"); right(c, ans.id, misses, "w_" + ans.id); }
        else {
          misses++; sfx("bad"); restart(c, "wrong"); c.disabled = true; setTimeout(() => c.classList.add("gone"), 350);
          if (misses >= 2) $$(".choice", box).find(x => x.dataset.id === ans.id).classList.add("hint");
          hear(wrongSay(), slug(lines.a));
        }
      });
      first ? hear("choose_answer", slug(lines.q), slug(lines.a)) : replay();
    }
    /* answer sentences: the right one + others built the same way (or from the week's other questions) */
    function answerOptions(r, count) {
      const ok = L.qaLines(r.qa, r.id).a;
      const cands = [];
      shuffle(r.qa.items).forEach(x => { if (x !== r.id && W[x].en !== W[r.id].en) cands.push({ id: x, a: L.qaLines(r.qa, x).a }); });
      shuffle(askable().filter(q => q !== r.qa && q.type === "ask")).forEach(q => shuffle(q.items).forEach(x => cands.push({ id: x, a: L.qaLines(q, x).a })));
      const seen = new Set([ok]), opts = [{ id: r.id, a: ok, ok: true }];
      for (const c of cands) { if (opts.length >= count) break; if (!seen.has(c.a) && W[c.id].en !== W[r.id].en) { seen.add(c.a); opts.push(c); } }
      return shuffle(opts);
    }
    function askRound(r, first) {
      const w = W[r.id], lines = L.qaLines(r.qa, r.id);
      const opts = answerOptions(r, lastMiss ? 2 : 3);
      box.innerHTML = `
        <div class="ask">
          <div class="ask-pic" style="--edge:${w.edge}"><img src="${img(w.id)}" alt="${w.en}"></div>
          <div class="ask-side">
            <button class="q-bubble" id="qb"><span class="who" aria-hidden="true">👩‍🏫</span><span class="q-text">${lines.q}</span>${I.sound}</button>
            <div class="answers">${opts.map(o => `
              <button class="answer" data-ok="${o.ok ? 1 : 0}"><span class="who" aria-hidden="true">🧒</span><img src="${img(o.id)}" alt=""><span>${o.a}</span></button>`).join("")}
            </div>
          </div>
        </div>`;
      let misses = 0, locked = false;
      replay = () => hear(slug(lines.q));
      $("#qb", box).onclick = replay;
      $$(".answer", box).forEach(b => b.onclick = () => {
        if (locked || b.disabled) return;
        if (b.dataset.ok === "1") { locked = true; b.classList.remove("hint"); b.classList.add("right"); right(b, w.id, misses, slug(lines.a)); }
        else {
          misses++; sfx("bad"); restart(b, "wrong"); b.disabled = true; setTimeout(() => b.classList.add("gone"), 350);
          if ($$(".answer:not(:disabled)", box).length <= 2) $$(".answer", box).find(x => x.dataset.ok === "1").classList.add("hint");
          hear(wrongSay(), slug(lines.q));
        }
      });
      first ? hear("choose_answer", slug(lines.q)) : replay();
    }
    function yesnoRound(r, first) {
      const w = W[r.id], lines = L.qaLines(r.qa, r.id);
      const others = shuffle(r.qa.items.filter(x => x !== r.id && W[x].en !== w.en));
      const yes = Math.random() < 0.5;
      const lookKey = { want: "look_want", this: "look_this" }[r.qa.scene] || "look_bag";
      let scene;
      if (r.qa.scene === "want") {
        const wish = yes ? r.id : others[0];
        scene = `<div class="yn-scene want"><span class="wish"><img src="${img(wish)}" alt=""></span><span class="kid" aria-hidden="true">🧒</span><small>Mây muốn món này</small></div>`;
      } else if (r.qa.scene === "this") {
        const shown = W[yes ? r.id : others[0]];
        scene = `<div class="ask-pic" style="--edge:${shown.edge}"><img src="${img(shown.id)}" alt=""></div>`;
      } else {
        const inBag = yes ? [r.id, others[0]] : others.slice(0, 2);
        scene = `<div class="yn-scene bag"><img class="yn-bag" src="${img("campbag")}" alt="Backpack">${shuffle(inBag).map((x, k) => `<img class="in-bag k${k}" src="${img(x)}" alt="">`).join("")}<small>Ba lô của Mây có gì?</small></div>`;
      }
      box.innerHTML = `
        <div class="ask">
          ${scene}
          <div class="ask-side">
            <button class="q-bubble" id="qb"><span class="who" aria-hidden="true">👩‍🏫</span>${r.qa.scene === "this" ? "" : `<img src="${img(w.id)}" alt="">`}<span class="q-text">${lines.q}</span>${I.sound}</button>
            <div class="answers yn">
              <button class="answer yes" data-ok="${yes ? 1 : 0}"><span class="thumb" aria-hidden="true">👍</span><span>${lines.yes}</span></button>
              <button class="answer no" data-ok="${yes ? 0 : 1}"><span class="thumb" aria-hidden="true">👎</span><span>${lines.no}</span></button>
            </div>
          </div>
        </div>`;
      let misses = 0, locked = false;
      replay = () => hear(slug(lines.q));
      $("#qb", box).onclick = replay;
      $$(".answer", box).forEach(b => b.onclick = () => {
        if (locked) return;
        if (b.dataset.ok === "1") { locked = true; b.classList.remove("hint"); b.classList.add("right"); right(b, w.id, misses, slug(yes ? lines.yes : lines.no)); }
        else { misses++; sfx("bad"); restart(b, "wrong"); $$(".answer", box).find(x => x.dataset.ok === "1").classList.add("hint"); hear(wrongSay(), lookKey, slug(lines.q)); }
      });
      first ? hear(lookKey, slug(lines.q)) : replay();
    }
    next(true);
  }

  /* ================= STEP 4: SAY IT (listen, then say it together) ================= */
  function sayIt() {
    const id = pageId;
    const items = ctx.qa.filter(q => q.type === "say").flatMap(q => q.lines.map(t => ({ t, pic: q.pic })));
    const done = new Set();
    view.innerHTML = `
      ${head("Say it", "Nghe rồi nói theo nhé")}
      <div class="say-list">${items.map((x, k) => `
        <div class="say-card panel" data-k="${k}">
          <button class="say-pic" aria-label="Listen"><img src="${img(x.pic)}" alt=""></button>
          <p class="say-text">${x.t}</p>
          <div class="say-actions">
            <button class="btn blue listen">${I.sound} Nghe</button>
            <button class="btn green said">${I.check} Mây nói rồi!</button>
          </div>
        </div>`).join("")}</div>`;
    const play = k => say(slug(items[k].t));
    $$(".say-card").forEach(c => {
      const k = +c.dataset.k;
      $(".say-pic", c).onclick = $(".listen", c).onclick = async () => { restart($(".say-pic", c), "boing"); if (await play(k) && alive(id)) say("your_turn"); };
      $(".said", c).onclick = async e => {
        restart(c, "pop"); sfx("good"); L.floaters(c, "e_heart", 5);
        if (!done.has(k)) { done.add(k); addStar(1, e.currentTarget); c.classList.add("ok"); }
        await say("you_said");
        if (alive(id) && done.size === items.length && !L.isDone(ctx.scope, "say")) { finish("say"); celebrate({ title: "Great talking!", sub: "Mây nói giỏi quá!", again: sayIt }); }
      };
    });
    (async () => { if (await say("say_it") && alive(id) && items.length) play(0); })();
  }

  /* ================= LETTER (S / A / P) – question, sound, tracing ================= */
  function letter() {
    const lt = LETTERS[ctx.letter || "S"];
    const letterKey = lt.up === "S" ? "a_letter" : "a_letter_" + lt.up;
    view.innerHTML = `
      ${head("Letter " + lt.up, `Chữ ${lt.up} – âm /${lt.low}/`)}
      <div class="letter-grid">
        <section class="panel">
          <button class="big-s" aria-label="Letter ${lt.up}" style="color:${lt.color}">${lt.up}${lt.low}</button>
          <div class="qa">
            <div class="qa-row"><button class="btn green" data-q="letter">${I.sound}<span>What letter is it?</span></button><span class="bubble" id="ansLetter">?</span></div>
            <div class="qa-row"><button class="btn pink" data-q="sound">${I.sound}<span>What sound is it?</span></button><span class="bubble" id="ansSound">?</span></div>
          </div>
          <div class="s-words">${lt.words.map(id => `<button class="mini" data-w="${id}" aria-label="Say ${W[id].en}"><img src="${img(id)}" alt=""><b>${wordHTML(W[id])}</b></button>`).join("")}</div>
        </section>
        <section class="panel">
          <h2>Trace the ${lt.up}<small>Mây tô chữ ${lt.up} bằng ngón tay</small></h2>
          <div class="trace-wrap"><canvas id="trace" aria-label="Tracing area"></canvas></div>
          <div class="trace-tools"><button class="btn white" id="clear">${I.erase} Clear</button><button class="btn green" id="traced">${I.check} I did it!</button></div>
        </section>
      </div>`;
    const bigS = $(".big-s");
    bigS.onclick = () => { restart(bigS, "wiggle"); say(letterKey, lt.sound); };
    let askedL = false, askedS = false;
    $$("[data-q]").forEach(b => b.onclick = async () => {
      const isL = b.dataset.q === "letter", el = $(isL ? "#ansLetter" : "#ansSound");
      el.classList.remove("show"); el.textContent = "?";
      if (!(await say(isL ? "q_letter" : "q_sound"))) return;
      el.textContent = isL ? `Letter “${lt.up}”` : `Sound /${lt.low}/`; el.classList.add("show"); restart(bigS, "wiggle"); sfx("good");
      await say(...(isL ? [letterKey] : ["a_sound", lt.sound]));
      if (isL && !askedL) { askedL = true; addStar(1, el); }
      if (!isL && !askedS) { askedS = true; addStar(1, el); }
    });
    $$(".mini").forEach(b => b.onclick = () => say("w_" + b.dataset.w));
    const cv = $("#trace"), c2 = cv.getContext("2d");
    let drawn = 0, last = null;
    const size = () => {
      const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      if (!r.width) return;
      cv.width = r.width * dpr; cv.height = r.height * dpr; c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width;
      c2.clearRect(0, 0, w, w);
      c2.font = `700 ${w * 0.92}px Andika, "Baloo 2", sans-serif`; c2.textAlign = "center"; c2.textBaseline = "middle";
      c2.fillStyle = "rgba(93,187,99,.22)"; c2.fillText(lt.up, w / 2, w * 0.54);
      c2.setLineDash([10, 12]); c2.lineWidth = 4; c2.strokeStyle = "rgba(58,42,31,.45)"; c2.strokeText(lt.up, w / 2, w * 0.54); c2.setLineDash([]);
      drawn = 0;
    };
    const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); last = pt(e); });
    cv.addEventListener("pointermove", e => {
      if (!last) return;
      const p = pt(e);
      c2.lineCap = "round"; c2.lineJoin = "round"; c2.lineWidth = 18; c2.strokeStyle = "#ff5c8a";
      c2.beginPath(); c2.moveTo(...last); c2.lineTo(...p); c2.stroke();
      drawn += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p;
    });
    const up = () => { last = null; };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    $("#clear").onclick = size;
    $("#traced").onclick = e => {
      if (drawn < cv.getBoundingClientRect().width * 0.8) { sfx("bad"); say("trace_it"); return; }
      sfx("good"); addStar(1, e.currentTarget); finish("letter"); say(praise(), letterKey); later(size, 1400);
    };
    const myId = pageId;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => alive(myId) && size());
    let rw = innerWidth;
    listen(window, "resize", () => { if (Math.abs(innerWidth - rw) > 40) { rw = innerWidth; size(); } });
    later(() => say("q_letter"), 300);
  }

  /* ================= EXPLORE: a themed scene, tap everything ================= */
  const SPOTS = [[6, 8], [40, 4], [74, 10], [10, 40], [44, 34], [78, 42], [22, 68], [58, 66]]; // spread over the scene
  function explore() {
    const id = pageId, wk = ctx.wk;
    const items = ctx.fresh.filter(w => !w.noQuiz).slice(0, SPOTS.length);
    const found = new Set();
    let finished = false;
    view.innerHTML = `
      ${head(EXTRA.explore(wk).vi, "Chạm vào từng hình để nghe")}
      <div class="stage scene scene-${wk.theme}" id="scene">
        <div class="scene-deco" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        ${shuffle(items).map((w, k) => { const [x, y] = SPOTS[Math.floor(k * SPOTS.length / items.length)]; return `<button class="sc-item" data-id="${w.id}" aria-label="${w.en}" style="left:${x}%;top:${y}%;animation-delay:${k * 0.3}s"><img src="${img(w.id)}" alt=""></button>`; }).join("")}
        <p class="mn-say" id="scSay" aria-live="polite"></p>
      </div>`;
    const line = $("#scSay"), scene = $("#scene");
    later(() => say("tap_explore"), 300);
    $$(".sc-item").forEach(el => el.onclick = async () => {
      const wid = el.dataset.id, first = !found.has(wid), qa = qaFor(wid);
      found.add(wid); el.classList.add("seen"); restart(el, "boing"); sfx("pop");
      line.textContent = qa ? `${qa.q} ${qa.a}` : W[wid].en; restart(line, "show");
      if (first) addStar(1, el);
      await (qa ? say(slug(qa.q), slug(qa.a)) : say("w_" + wid));
      if (!alive(id) || finished || found.size < items.length) return;
      finished = true; L.floaters(scene, wk.theme === "halloween" ? "e_glowstar" : "e_firework", 6); finish("explore");
      later(() => { addStar(2); celebrate({ title: "You found them all!", sub: "Mây tìm được hết rồi!", again: explore, voice: ["found_all"] }); }, 500);
    });
  }

  /* ================= CATCH THE GINGERBREAD MAN ================= */
  function gingerbread() {
    const id = pageId, GOAL = 5;
    let caught = 0, running = false, anim = null;
    view.innerHTML = `
      ${head("Catch me!", "Chạm để bắt người bánh gừng")}
      <div class="stage scene scene-ginger" id="gstage">
        <div class="pop-meter" aria-label="Caught"><span id="gBar"></span></div>
        <button class="ginger" id="ginger" aria-label="Gingerbread man"><img src="${img("gingerbread")}" alt=""></button>
        <p class="mn-say show" id="gSay">Run, run, as fast as you can!</p>
      </div>`;
    const st = $("#gstage"), g = $("#ginger"), bar = $("#gBar"), line = $("#gSay");
    function run() {
      if (!alive(id) || caught >= GOAL) return;
      running = true;
      const r = st.getBoundingClientRect(), sz = g.getBoundingClientRect();
      const fromLeft = Math.random() < 0.5;
      const y = 50 + Math.random() * Math.max(10, r.height - sz.height - 110);
      const x0 = fromLeft ? -sz.width : r.width, x1 = fromLeft ? r.width : -sz.width;
      g.style.top = y + "px"; g.classList.toggle("flip", !fromLeft); g.classList.remove("caught");
      anim = g.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { duration: Math.max(2400, 4600 - caught * 400), easing: "linear", fill: "forwards" });
      anim.onfinish = () => { if (alive(id) && running) later(run, 300); };
    }
    g.addEventListener("pointerdown", async e => {
      e.preventDefault();
      if (!running || !anim) return;
      running = false;
      const x = new DOMMatrix(getComputedStyle(g).transform).m41;
      anim.cancel(); g.style.transform = `translateX(${x}px)`;
      g.classList.add("caught"); sfx("boing"); addStar(1, g); caught++;
      bar.style.width = (caught / GOAL) * 100 + "%";
      line.textContent = caught % 2 ? "You can't catch me! I'm the gingerbread man!" : "Run, run, as fast as you can!"; restart(line, "show");
      await say(caught % 2 ? "ginger_catch" : "ginger_run");
      if (!alive(id)) return;
      if (caught >= GOAL) { finish("gingerbread"); celebrate({ title: "You caught him!", sub: "Mây bắt được rồi!", again: gingerbread }); }
      else later(run, 200);
    });
    onLeave(() => { running = false; if (anim) anim.cancel(); });
    (async () => { await say("ginger_go", "ginger_run"); if (alive(id)) run(); })();
  }

  /* ================= LITTLE GAMES (use the words of the context) ================= */
  function taphear() {
    const list = shuffle(ctx.fresh.filter(w => !w.noQuiz)).slice(0, 12);
    const heard = new Set();
    view.innerHTML = `
      ${head("Tap & hear", "Chạm vào hình để nghe")}
      <div class="board">
        ${list.map(w => `<button class="talk-tile" data-id="${w.id}" aria-label="${w.en}" style="--edge:${w.edge}"><img src="${img(w.id)}" alt=""><b>${wordHTML(w)}</b></button>`).join("")}
      </div>`;
    say("tap_hear");
    $$(".talk-tile").forEach(t => t.onclick = () => {
      const wid = t.dataset.id;
      restart(t, "boing"); sfx("pop");
      say("w_" + wid);
      if (!heard.has(wid)) {
        heard.add(wid); t.classList.add("heard");
        if (heard.size % 3 === 0) addStar(1, t);
        if (heard.size === list.length) later(() => { addStar(2); celebrate({ again: taphear }); }, 1300);
      }
    });
  }

  /* Bubble shooter: pull the slingshot back (or tap where to shoot).
     3 or more of the same picture touching → they pop, and what hangs below them drops. */
  function bubbles() {
    const id = pageId, COLS = 7, ROWS = 3;
    const kinds = shuffle(uniqEn(quizWords())).slice(0, 4);
    view.innerHTML = `
      ${head("Bubble shooter", "Kéo ná bắn bóng, 3 hình giống nhau là rơi")}
      <div class="stage shooter" id="stage">
        <svg class="sling" id="sling" aria-hidden="true">
          <line class="band" id="bandL"/><line class="band" id="bandR"/>
          <path class="fork" id="fork"/>
        </svg>
        <div class="aim" id="aim"></div>
        <p class="pop-word" id="popWord" aria-live="polite"></p>
      </div>`;
    const stage = $("#stage"), aim = $("#aim"), word = $("#popWord");
    const grid = new Map(); // "r,c" → { w, el }
    const key = (r, c) => r + "," + c;
    let D, R, TOP, MAXROW, sx, sy, ball = null, next = null, flying = false, pull = null, raf = 0, misses = 0;

    function measure() {
      const w = stage.clientWidth, h = stage.clientHeight;
      D = Math.min(w / (COLS + 0.5), h / 7.5); R = D / 2; TOP = 6;
      const left = (w - D * (COLS + 0.5)) / 2;
      measure.left = left;
      sx = w / 2; sy = h - D * 1.25;
      MAXROW = Math.max(ROWS + 1, Math.floor((sy - D * 2.6 - TOP - R) / (D * 0.87))); // one spare row below it
      const fork = $("#fork"), fy = sy + R * 0.2;
      fork.setAttribute("d", `M${sx} ${h} L${sx} ${fy + D * 0.75} M${sx - D * 0.55} ${fy} Q${sx - D * 0.5} ${fy + D * 0.75} ${sx} ${fy + D * 0.75} Q${sx + D * 0.5} ${fy + D * 0.75} ${sx + D * 0.55} ${fy}`);
      measure.tips = [[sx - D * 0.55, fy], [sx + D * 0.55, fy]];
      stage.style.setProperty("--d", D + "px");
    }
    const cx = (r, c) => measure.left + R + c * D + (r % 2 ? R : 0);
    const cy = r => TOP + R + r * D * 0.87;
    const at = (el, x, y) => { el.style.translate = `${x - R}px ${y - R}px`; }; // not transform: CSS scale would scale it too
    const neighbours = (r, c) => (r % 2
      ? [[r, c - 1], [r, c + 1], [r - 1, c], [r - 1, c + 1], [r + 1, c], [r + 1, c + 1]]
      : [[r, c - 1], [r, c + 1], [r - 1, c - 1], [r - 1, c], [r + 1, c - 1], [r + 1, c]])
      .filter(([a, b]) => a >= 0 && b >= 0 && b < COLS);

    function bubbleEl(w, cls = "") {
      const el = document.createElement("span");
      el.className = "sb " + cls;
      el.innerHTML = `<img src="${img(w.id)}" alt=""><span class="bubble-shine"></span>`;
      stage.appendChild(el);
      return el;
    }
    function put(r, c, w) {
      const el = bubbleEl(w);
      grid.set(key(r, c), { w, el });
      at(el, cx(r, c), cy(r));
    }
    measure();
    // clumps of the same picture so matches come easily
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const near = neighbours(r, c).map(([a, b]) => grid.get(key(a, b))).filter(Boolean);
      put(r, c, near.length && Math.random() < 0.55 ? pick(near).w : pick(kinds));
    }

    /* what to shoot next: a picture still on the board, preferably one the child can reach.
       After a miss it helps: the lowest picture (a straight shot hits it), best one that already has a twin. */
    function nextWord(help) {
      const cells = [...grid.entries()].map(([k, v]) => { const [r, c] = k.split(",").map(Number); return { r, c, w: v.w }; });
      const open = cells.filter(x => neighbours(x.r, x.c).some(([a, b]) => !grid.has(key(a, b))));
      if (!open.length) return cells.length ? pick(cells).w : pick(kinds);
      if (!help) return pick(open).w;
      const low = Math.max(...open.map(x => x.r));
      const bottom = open.filter(x => x.r >= low - 1).sort((x, y) => y.r - x.r);
      const twin = x => neighbours(x.r, x.c).some(([a, b]) => { const v = grid.get(key(a, b)); return v && v.w.id === x.w.id; });
      return (bottom.find(twin) || bottom[0]).w;
    }
    function load() {
      if (!grid.size) return;
      const onBoard = new Set([...grid.values()].map(v => v.w.id));
      const w = misses ? nextWord(true) : next && onBoard.has(next.w.id) ? next.w : nextWord();
      if (next) next.el.remove();
      ball = { w, el: bubbleEl(w, "ready"), x: sx, y: sy };
      at(ball.el, sx, sy);
      const nw = nextWord();
      next = { w: nw, el: bubbleEl(nw, "next") };
      at(next.el, sx + D * 1.9, sy + R * 0.35);
      next.el.onclick = swap;
      bands(sx, sy);
    }
    function swap() {
      if (flying || !ball || !next) return;
      [ball.w, next.w] = [next.w, ball.w];
      [ball.el.innerHTML, next.el.innerHTML] = [next.el.innerHTML, ball.el.innerHTML];
      sfx("flip"); say("w_" + ball.w.id);
    }
    function bands(x, y) {
      [["#bandL", 0], ["#bandR", 1]].forEach(([sel, i]) => {
        const l = $(sel), [tx, ty] = measure.tips[i];
        l.setAttribute("x1", tx); l.setAttribute("y1", ty); l.setAttribute("x2", x); l.setAttribute("y2", y);
      });
    }

    /* aiming: drag down to pull the band (it shoots the other way), or point up where to shoot */
    function direction(px, py) {
      let dx, dy;
      if (py > sy - R) { dx = sx - px; dy = sy - py; } else { dx = px - sx; dy = py - sy; }
      const len = Math.hypot(dx, dy);
      if (len < R * 0.6) return null;
      dx /= len; dy /= len;
      if (dy > -0.22) { dy = -0.22; dx = Math.sign(dx || 1) * Math.sqrt(1 - dy * dy); }
      return { dx, dy, back: py > sy - R ? Math.min(len, D * 1.2) : 0 };
    }
    // walk the path in small steps: walls bounce, stop on the top or next to a bubble
    function travel(x, y, dx, dy, each) {
      const w = stage.clientWidth, minX = measure.left + R, maxX = w - measure.left - R;
      for (let i = 0; i < 4000; i++) {
        x += dx * R * 0.25; y += dy * R * 0.25;
        if (x < minX) { x = minX; dx = -dx; } else if (x > maxX) { x = maxX; dx = -dx; }
        if (each && each(x, y, i) === false) break;
        if (y <= TOP + R) break;
        let hit = false;
        for (const k of grid.keys()) { const [r, c] = k.split(",").map(Number); if (Math.hypot(cx(r, c) - x, cy(r) - y) < D * 0.82) { hit = true; break; } }
        if (hit) break;
      }
      return { x, y };
    }
    function showAim(d) {
      if (!d) { aim.innerHTML = ""; return; }
      const dots = [];
      travel(sx, sy, d.dx, d.dy, (x, y, i) => { if (i % 6 === 5) dots.push([x, y]); return dots.length < 22; });
      aim.innerHTML = dots.map(([x, y], i) => `<i style="transform:translate(${x}px,${y}px);opacity:${1 - i / 26}"></i>`).join("");
    }
    const point = e => { const b = stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    listen(stage, "pointerdown", e => {
      if (flying || !ball || e.target.closest(".next")) return;
      e.preventDefault();
      const [px, py] = point(e);
      pull = { onBall: Math.hypot(px - sx, py - sy) < D, moved: false };
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* */ }
      aimAt(px, py);
    });
    function aimAt(px, py) {
      const d = direction(px, py);
      pull.d = d;
      if (pull.onBall && !pull.moved && Math.hypot(px - sx, py - sy) < R * 0.6) { showAim(null); return; }
      pull.moved = true;
      showAim(d);
      const back = d && d.back ? d.back : 0;
      const bx = d ? sx - d.dx * back : sx, by = d ? sy - d.dy * back : sy;
      at(ball.el, bx, by); bands(bx, by);
    }
    listen(stage, "pointermove", e => { if (pull) aimAt(...point(e)); });
    listen(stage, "pointerup", () => {
      if (!pull) return;
      const p = pull; pull = null; showAim(null);
      if (!p.moved) { if (p.onBall) say("w_" + ball.w.id); at(ball.el, sx, sy); bands(sx, sy); return; }
      if (!p.d) { at(ball.el, sx, sy); bands(sx, sy); return; }
      shoot(p.d);
    });
    listen(stage, "pointercancel", () => { if (pull) { pull = null; showAim(null); at(ball.el, sx, sy); bands(sx, sy); } });

    function shoot(d) {
      flying = true; sfx("whoosh");
      ball.el.classList.remove("ready");
      bands(sx, sy);
      const speed = stage.clientHeight * 2.1;
      let x = sx, y = sy, dx = d.dx, dy = d.dy, last = 0;
      const w = stage.clientWidth, minX = measure.left + R, maxX = w - measure.left - R;
      const step = now => {
        if (!alive(id)) return;
        const dt = Math.min(0.04, (now - (last || now)) / 1000); last = now;
        let move = speed * dt, stop = false;
        while (move > 0 && !stop) {
          const s = Math.min(move, R * 0.25); move -= s;
          x += dx * s; y += dy * s;
          if (x < minX) { x = minX; dx = -dx; sfx("tap"); } else if (x > maxX) { x = maxX; dx = -dx; sfx("tap"); }
          if (y <= TOP + R) stop = true;
          else for (const k of grid.keys()) { const [r, c] = k.split(",").map(Number); if (Math.hypot(cx(r, c) - x, cy(r) - y) < D * 0.82) { stop = true; break; } }
        }
        at(ball.el, x, y);
        if (stop) land(x, y); else raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    /* snap to the nearest free place that touches the top or another bubble */
    async function land(x, y) {
      let best = null, bd = Infinity;
      for (let r = 0; r <= MAXROW + 1; r++) for (let c = 0; c < COLS; c++) {
        if (grid.has(key(r, c))) continue;
        if (r > 0 && !neighbours(r, c).some(([a, b]) => grid.has(key(a, b)))) continue;
        const dd = Math.hypot(cx(r, c) - x, cy(r) - y);
        if (dd < bd) { bd = dd; best = [r, c]; }
      }
      const shot = ball; ball = null;
      if (!best) best = [0, Math.max(0, Math.min(COLS - 1, Math.round((x - measure.left - R) / D)))];
      const [r, c] = best;
      shot.el.classList.add("snap");
      at(shot.el, cx(r, c), cy(r));
      grid.set(key(r, c), { w: shot.w, el: shot.el });
      await wait(140);
      if (!alive(id)) return;

      // same pictures touching
      const same = new Set([key(r, c)]), todo = [[r, c]];
      while (todo.length) {
        const [a, b] = todo.pop();
        for (const [na, nb] of neighbours(a, b)) {
          const k = key(na, nb), v = grid.get(k);
          if (v && !same.has(k) && v.w.id === shot.w.id) { same.add(k); todo.push([na, nb]); }
        }
      }
      let matched = false;
      if (same.size >= 3) {
        matched = true; misses = 0;
        same.forEach(k => { const v = grid.get(k); grid.delete(k); burst(v.el); });
        // whatever no longer hangs from the top falls down
        const held = new Set(), queue = [...grid.keys()].filter(k => k.startsWith("0,"));
        queue.forEach(k => held.add(k));
        while (queue.length) {
          const [a, b] = queue.pop().split(",").map(Number);
          for (const [na, nb] of neighbours(a, b)) { const k = key(na, nb); if (grid.has(k) && !held.has(k)) { held.add(k); queue.push(k); } }
        }
        const loose = [...grid.keys()].filter(k => !held.has(k));
        loose.forEach((k, i) => { const v = grid.get(k); grid.delete(k); setTimeout(() => fall(v.el), 60 * i); });
        if (loose.length) later(() => sfx("whoosh"), 150);
        word.innerHTML = wordHTML(shot.w); restart(word, "show");
        addStar(1, stage);
      } else if (r > MAXROW + 1) {
        // too low: this one just falls away (no losing in this game)
        grid.delete(key(r, c)); sfx("boing");
        fall(shot.el);
      } else sfx("tap");
      if (!matched) misses++;

      flying = false;
      if (!grid.size) {
        next && next.el.remove();
        await say("w_" + shot.w.id, "hooray");
        if (alive(id)) { addStar(2); celebrate({ again: bubbles }); }
        return;
      }
      load();
      if (matched) { if (await say("w_" + shot.w.id, praise()) && alive(id) && ball) say("w_" + ball.w.id); }
      else say("w_" + ball.w.id);
    }
    function fall(el) {
      const [x, y] = el.style.translate.split(" ").map(parseFloat);
      el.classList.add("drop"); el.style.translate = `${x}px ${y + stage.clientHeight}px`;
      setTimeout(() => el.remove(), 900);
    }
    function burst(el) {
      sfx("pop"); el.classList.add("popped");
      const ring = document.createElement("span"); ring.className = "pop-ring";
      const [x, y] = el.style.translate.split(" ").map(parseFloat);
      ring.style.left = x + R + "px"; ring.style.top = y + R + "px";
      stage.appendChild(ring); setTimeout(() => ring.remove(), 600);
      setTimeout(() => el.remove(), 320);
    }

    function layout() {
      measure();
      grid.forEach((v, k) => { const [r, c] = k.split(",").map(Number); at(v.el, cx(r, c), cy(r)); });
      if (ball && !flying) { at(ball.el, sx, sy); bands(sx, sy); }
      if (next) at(next.el, sx + D * 1.9, sy + R * 0.35);
    }
    load();
    listen(window, "resize", layout);
    onLeave(() => cancelAnimationFrame(raf));
    (async () => { if (await say("shoot_bubbles") && alive(id) && ball) say("w_" + ball.w.id); })();
  }

  /* Match 3: swap two pictures side by side (tap-tap or swipe); 3 in a row disappear */
  function match3() {
    const id = pageId, N = 6, GOAL = 30;
    let kinds = shuffle(uniqEn(quizWords())).slice(0, 5);
    if (kinds.length < 4) kinds = uniqEn([...kinds, ...shuffle(Object.values(W).filter(w => !w.noQuiz))]).slice(0, 4);
    view.innerHTML = `
      ${head("Match 3", "Đổi chỗ 2 hình, xếp 3 hình giống nhau thành hàng")}
      <div class="m3-top"><div class="pop-meter m3-meter" aria-label="Pictures matched"><span id="m3Bar"></span></div></div>
      <div class="m3" id="m3"></div>
      <p class="m3-word" id="m3Word" aria-live="polite">&nbsp;</p>`;
    const board = $("#m3"), bar = $("#m3Bar"), word = $("#m3Word");
    const g = Array.from({ length: N }, () => Array(N).fill(null)); // g[r][c] = { w, el }
    let got = 0, busy = false, sel = null, hintT = 0;

    const pos = (t, r, c) => { t.el.style.left = (c * 100) / N + "%"; t.el.style.top = (r * 100) / N + "%"; t.r = r; t.c = c; };
    function tileAt(r, c, w, fromRow) {
      const el = document.createElement("button");
      el.className = "m3-tile"; el.setAttribute("aria-label", w.en);
      el.innerHTML = `<img src="${img(w.id)}" alt="">`;
      const t = { w, el };
      pos(t, fromRow === undefined ? r : fromRow, c);
      board.appendChild(el);
      g[r][c] = t;
      if (fromRow !== undefined) { el.getBoundingClientRect(); pos(t, r, c); }
      return t;
    }
    const kindAt = (r, c) => g[r] && g[r][c] && g[r][c].w.id;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const bad = new Set();
      if (c >= 2 && kindAt(r, c - 1) === kindAt(r, c - 2)) bad.add(kindAt(r, c - 1));
      if (r >= 2 && kindAt(r - 1, c) === kindAt(r - 2, c)) bad.add(kindAt(r - 1, c));
      tileAt(r, c, pick(kinds.filter(w => !bad.has(w.id))));
    }

    function matches() {
      const hit = new Set();
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const k = kindAt(r, c);
        if (!k) continue;
        if (c <= N - 3 && kindAt(r, c + 1) === k && kindAt(r, c + 2) === k) { let e = c; while (e < N && kindAt(r, e) === k) hit.add(r + "," + e++); }
        if (r <= N - 3 && kindAt(r + 1, c) === k && kindAt(r + 2, c) === k) { let e = r; while (e < N && kindAt(e, c) === k) hit.add(e++ + "," + c); }
      }
      return hit;
    }
    const exchange = (a, b) => { const [ar, ac, br, bc] = [a.r, a.c, b.r, b.c]; g[ar][ac] = b; g[br][bc] = a; pos(a, br, bc); pos(b, ar, ac); };
    function findMove() {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const r2 = r + dr, c2 = c + dc;
        if (r2 >= N || c2 >= N) continue;
        const a = g[r][c], b = g[r2][c2];
        [g[r][c], g[r2][c2]] = [b, a];
        const ok = matches().size > 0;
        [g[r][c], g[r2][c2]] = [a, b];
        if (ok) return [a, b];
      }
      return null;
    }
    // after a few quiet seconds, two pictures wiggle to show a good swap
    function idleHint() {
      clearTimeout(hintT);
      $$(".m3-tile.hint", board).forEach(x => x.classList.remove("hint"));
      hintT = setTimeout(() => { if (!alive(id) || busy) return; const m = findMove(); if (m) m.forEach(t => t.el.classList.add("hint")); }, 6000);
    }
    onLeave(() => clearTimeout(hintT));

    async function trySwap(a, b) {
      busy = true; select(null); idleHint();
      exchange(a, b); sfx("flip");
      await wait(230);
      if (!alive(id)) return;
      if (!matches().size) {
        exchange(a, b); sfx("boing");
        restart(a.el, "wiggle"); restart(b.el, "wiggle");
        await wait(260);
        busy = false; return;
      }
      let chain = 0;
      for (let hit = matches(); hit.size; hit = matches()) {
        const first = hit.values().next().value.split(",").map(Number);
        const w = g[first[0]][first[1]].w;
        word.innerHTML = wordHTML(w); restart(word, "show");
        if (chain === 0) say("w_" + w.id); else say(praise());
        chain++;
        sfx("pop");
        hit.forEach(k => { const [r, c] = k.split(",").map(Number); const t = g[r][c]; g[r][c] = null; t.el.classList.add("gone"); setTimeout(() => t.el.remove(), 300); });
        const before = got; got += hit.size;
        bar.style.width = Math.min(100, (got / GOAL) * 100) + "%";
        if (Math.floor(got / 6) > Math.floor(before / 6)) addStar(1, board);
        await wait(300);
        if (!alive(id)) return;
        // pictures fall down, new ones come from the top
        for (let c = 0; c < N; c++) {
          let to = N - 1;
          for (let r = N - 1; r >= 0; r--) if (g[r][c]) { const t = g[r][c]; g[r][c] = null; g[to][c] = t; pos(t, to, c); to--; }
          for (let r = to, k = 1; r >= 0; r--, k++) tileAt(r, c, pick(kinds), -k);
        }
        await wait(330);
        if (!alive(id)) return;
      }
      if (got >= GOAL) {
        clearTimeout(hintT);
        later(() => { addStar(2); celebrate({ again: match3 }); }, 500);
        return;
      }
      if (!findMove()) { // no swap left: mix the board
        sfx("whoosh");
        const all = g.flat();
        for (let i = 0; i < 40; i++) {
          const ws = shuffle(all.map(t => t.w));
          all.forEach((t, k) => { t.w = ws[k]; });
          if (!matches().size && findMove()) break;
        }
        all.forEach(t => { t.el.innerHTML = `<img src="${img(t.w.id)}" alt="">`; t.el.setAttribute("aria-label", t.w.en); restart(t.el, "wiggle"); });
      }
      busy = false;
    }

    function select(t) {
      if (sel) sel.el.classList.remove("sel");
      sel = t;
      if (t) t.el.classList.add("sel");
    }
    const tileOf = el => g.flat().find(t => t && t.el === el);
    let down = null;
    listen(board, "pointerdown", e => {
      const el = e.target.closest(".m3-tile");
      if (!el || busy) return;
      e.preventDefault();
      down = { t: tileOf(el), x: e.clientX, y: e.clientY };
    });
    listen(window, "pointerup", e => {
      if (!down || busy) { down = null; return; }
      const { t, x, y } = down; down = null;
      if (!t) return;
      const dx = e.clientX - x, dy = e.clientY - y, far = board.clientWidth / N / 3;
      if (Math.hypot(dx, dy) > far) { // swipe
        const [dr, dc] = Math.abs(dx) > Math.abs(dy) ? [0, Math.sign(dx)] : [Math.sign(dy), 0];
        const o = g[t.r + dr] && g[t.r + dr][t.c + dc];
        if (o) trySwap(t, o);
        return;
      }
      say("w_" + t.w.id);
      if (sel && sel !== t && Math.abs(sel.r - t.r) + Math.abs(sel.c - t.c) === 1) trySwap(sel, t);
      else select(sel === t ? null : t);
    });
    idleHint();
    say("match_three");
  }

  function shadow() {
    const id = pageId, ROUNDS = 6, pool = quizWords();
    let n = 0, prev = null;
    view.innerHTML = `
      ${head("Shadow match", "Tìm cái bóng đúng")}
      <div class="round-dots" id="rd">${Array.from({ length: ROUNDS }, () => "<i></i>").join("")}</div>
      <div class="shadow-game"><div class="shadow-hero" id="hero"></div><div class="shadow-opts" id="opts"></div></div>`;
    const hero = $("#hero"), opts = $("#opts");
    function next(first) {
      if (n >= ROUNDS) { addStar(2); celebrate({ again: shadow }); return; }
      const w = L.pickWeighted(pool, prev); prev = w.id;
      const other = pick(pool.filter(x => !sameAs(x, w)));
      hero.innerHTML = `<button class="hero-card" aria-label="${w.en}"><img src="${img(w.id)}" alt=""></button>`;
      $(".hero-card", hero).onclick = () => say("w_" + w.id);
      opts.innerHTML = shuffle([w, other]).map(o => `<button class="shade" data-id="${o.id}" aria-label="Shadow"><img src="${img(o.id)}" alt=""></button>`).join("");
      let done = false, missed = false;
      $$(".shade", opts).forEach(b => b.onclick = async () => {
        if (done) return;
        if (b.dataset.id === w.id) {
          done = true; b.classList.remove("hint"); b.classList.add("lit"); sfx("good"); addStar(1, b); L.learn(w.id, !missed);
          $$("#rd i")[n].classList.add("on");
          await say("w_" + w.id, praise());
          if (!alive(id)) return;
          n++; later(() => next(false), 300);
        } else {
          missed = true; restart(b, "wiggle"); sfx("bad");
          $$(".shade", opts).find(x => x.dataset.id === w.id).classList.add("hint");
          say("look_shine", "w_" + w.id);
        }
      });
      if (first) say("find_shadow");
    }
    next(true);
  }

  function memory() {
    const id = pageId, LEVELS = [2, 3, 3, 4, 6];
    let pool = uniqEn(quizWords());
    if (pool.length < 6) pool = uniqEn([...pool, ...shuffle(reviewCtx().words.filter(w => !w.noQuiz))]).slice(0, Math.max(6, pool.length));
    let level = 0;
    view.innerHTML = `
      ${head("Find the same", "Lật thẻ tìm hai hình giống nhau")}
      <div class="round-dots" id="rd">${LEVELS.map(() => "<i></i>").join("")}</div>
      <div class="mem" id="mem"></div>`;
    const grid = $("#mem");
    function deal(first) {
      const pairs = Math.min(LEVELS[level], pool.length);
      const picks = shuffle(pool).slice(0, pairs);
      const cards = shuffle([...picks, ...picks]);
      grid.dataset.n = cards.length;
      grid.innerHTML = cards.map((w, k) => `
        <button class="mcard" data-id="${w.id}" aria-label="Card ${k + 1}">
          <span class="mface mback">${I.star}</span><span class="mface mfront"><img src="${img(w.id)}" alt=""></span>
        </button>`).join("");
      let open = [], lock = false, found = 0;
      $$(".mcard", grid).forEach(c => c.onclick = async () => {
        if (lock || c.classList.contains("up")) return;
        c.classList.add("up"); c.setAttribute("aria-label", W[c.dataset.id].en); sfx("flip");
        say("w_" + c.dataset.id);
        open.push(c);
        if (open.length < 2) return;
        lock = true;
        const [a, b] = open; open = [];
        await wait(750);
        if (!alive(id)) return;
        if (a.dataset.id === b.dataset.id) {
          a.classList.add("match"); b.classList.add("match"); sfx("good"); addStar(1, b); found++;
          if (found === pairs) {
            $$("#rd i")[level].classList.add("on"); level++;
            await say(praise());
            if (!alive(id)) return;
            if (level >= LEVELS.length) { addStar(1); celebrate({ again: memory }); }
            else later(() => deal(false), 400);
          }
        } else {
          sfx("boing"); await wait(350);
          a.classList.remove("up"); b.classList.remove("up");
        }
        lock = false;
      });
      if (first) say("find_same");
    }
    deal(true);
  }

  /* ================= COPY THE CARDS: drag pictures so the row looks like the example (2 → 6 cards) =================
     Tap any card to hear it. Drag a card from the box below onto an empty place; tapping a card, then a place, works too. */
  function copyCards() {
    const id = pageId, LEVELS = [2, 3, 4, 5, 6];
    let pool = uniqEn(quizWords());
    if (pool.length < 9) pool = uniqEn([...pool, ...shuffle(reviewCtx().words.filter(w => !w.noQuiz))]).slice(0, Math.max(9, pool.length));
    let level = 0;
    view.innerHTML = `
      ${head("Copy the cards", "Kéo thẻ cho giống hàng thẻ mẫu")}
      <div class="round-dots" id="rd">${LEVELS.map(() => "<i></i>").join("")}</div>
      <div class="cp" id="cp"></div>`;
    const box = $("#cp");
    const card = (w, cls, extra = "") => `<button class="cp-card ${cls}" data-id="${w.id}" style="--edge:${w.edge}" aria-label="${w.en}" ${extra}><img src="${img(w.id)}" alt="" draggable="false"></button>`;
    function deal(first) {
      const n = LEVELS[level];
      const target = shuffle(pool).slice(0, n);
      // sometimes the same picture twice in the example (from level 4)
      if (n >= 4 && Math.random() < 0.4) target[n - 1] = target[0];
      const extra = shuffle(pool.filter(w => !target.some(t => sameAs(t, w)))).slice(0, Math.min(3, Math.ceil(n / 2)));
      const deck = shuffle([...target, ...extra]);
      box.dataset.n = n;
      box.innerHTML = `
        <p class="cp-label">👀 Mẫu <small>Look</small></p>
        <div class="cp-row cp-target">${target.map(w => card(w, "show")).join("")}</div>
        <p class="cp-label">👇 Kéo thẻ vào đây <small>Make the same</small></p>
        <div class="cp-row cp-slots">${target.map((w, i) => `<div class="cp-slot" data-i="${i}" data-want="${w.id}"></div>`).join("")}</div>
        <div class="cp-deck">${deck.map(w => card(w, "pick")).join("")}</div>`;
      let picked = null, misses = 0, placed = 0, busy = false;
      $$(".cp-card.show", box).forEach(c => c.onclick = () => { restart(c, "boing"); say("w_" + c.dataset.id); });
      const slots = $$(".cp-slot", box);
      const select = c => { $$(".cp-card.picked", box).forEach(x => x.classList.remove("picked")); picked = c; if (c) c.classList.add("picked"); };
      async function drop(c, slot) {
        if (busy || !slot || slot.classList.contains("full")) return false;
        const w = W[c.dataset.id], want = W[slot.dataset.want];
        if (sameAs(w, want)) {
          slot.classList.add("full"); slot.innerHTML = `<img src="${img(w.id)}" alt="">`; slot.style.setProperty("--edge", w.edge);
          c.classList.add("used"); c.disabled = true; select(null); placed++;
          $$(".cp-card.hint", box).forEach(x => x.classList.remove("hint"));
          sfx("good"); restart(slot, "pop"); L.learn(w.id, true);
          if (placed === slots.length) {
            busy = true;
            $$("#rd i")[level].classList.add("on"); addStar(1, slot);
            await say("w_" + w.id, praise());
            if (!alive(id)) return true;
            level++;
            if (level >= LEVELS.length) { finish("copy"); addStar(1); celebrate({ again: () => render(copyCards) }); }
            else { say("copy_more"); later(() => deal(false), 500); }
          } else say("w_" + w.id);
          return true;
        }
        misses++; sfx("bad"); restart(slot, "wrong"); select(null);
        if (misses >= 2) { // show which card goes into the first empty place
          const free = slots.find(s => !s.classList.contains("full"));
          const ok = free && $$(".cp-card.pick:not(.used)", box).find(x => sameAs(W[x.dataset.id], W[free.dataset.want]));
          if (ok) ok.classList.add("hint");
        }
        say(encourage());
        return false;
      }
      slots.forEach(s => s.onclick = () => { if (picked) drop(picked, s); });
      /* dragging: a copy of the picture follows the finger; a short tap = choose + hear */
      $$(".cp-card.pick", box).forEach(c => {
        c.addEventListener("pointerdown", e => {
          if (c.disabled || busy) return;
          e.preventDefault();
          const r = c.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
          let ghost = null, moved = false;
          const move = ev => {
            const dx = ev.clientX - sx, dy = ev.clientY - sy;
            if (!moved && Math.hypot(dx, dy) < 8) return;
            if (!moved) {
              moved = true; c.classList.add("lifted");
              ghost = c.cloneNode(true); ghost.classList.add("cp-ghost");
              Object.assign(ghost.style, { width: r.width + "px", height: r.height + "px", left: r.left + "px", top: r.top + "px" });
              document.body.appendChild(ghost);
            }
            ghost.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
            const over = document.elementFromPoint(ev.clientX, ev.clientY);
            slots.forEach(s => s.classList.toggle("over", !!over && s.contains(over)));
          };
          const up = async ev => {
            removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
            slots.forEach(s => s.classList.remove("over"));
            if (!moved) { select(c); restart(c, "boing"); say("w_" + c.dataset.id); return; }
            if (ghost) ghost.style.visibility = "hidden";
            const under = ev.type === "pointerup" ? document.elementFromPoint(ev.clientX, ev.clientY) : null;
            if (ghost) ghost.remove();
            c.classList.remove("lifted");
            const slot = under && under.closest(".cp-slot");
            if (slot && box.contains(slot)) await drop(c, slot);
          };
          addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
          onLeave(() => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); $$(".cp-ghost").forEach(g => g.remove()); });
        });
      });
      if (first) say("copy_cards");
    }
    deal(true);
  }

  /* ================= FIND THE NUMBER: hear "Where is number three?", tap one 3 → a crayon circle =================
     4 levels: 1–3, 1–5, 1–7, 1–10. Every number is on the board, a few twice; one tap answers the question. */
  const NUM_LEVELS = [{ max: 3, extra: 2, ask: 4 }, { max: 5, extra: 2, ask: 5 }, { max: 7, extra: 2, ask: 6 }, { max: 10, extra: 2, ask: 7 }];
  const NUM_COLORS = ["#ff5c8a", "#3aa0e8", "#5dbb63", "#ffb020", "#9b6bff", "#ff7a3d", "#1fb5a8", "#e84a5f", "#4f7cff", "#c45cd6"];
  function numbers() {
    const id = pageId;
    let level = 0;
    view.innerHTML = `
      ${head("Find the number", "Nghe và chọn đúng số")}
      <div class="round-dots" id="rd">${NUM_LEVELS.map(() => "<i></i>").join("")}</div>
      <div class="nm-bar">
        <button class="nm-ear" id="nmEar" aria-label="Listen again">🔊</button>
        <span class="nm-q" id="nmQ" aria-live="polite">Listen!</span>
      </div>
      <div class="nm-board" id="nmBoard"></div>`;
    const board = $("#nmBoard"), q = $("#nmQ");
    let want = 0, asked = 0, last = 0, misses = 0, busy = true, idle = null;
    const ask = () => { if (want && !busy) say("numq_" + want); };
    $("#nmEar").onclick = () => { restart($("#nmEar"), "boing"); ask(); };
    const hint = () => { const b = $$(`.nm-ball[data-n="${want}"]:not(.done)`, board)[0]; if (b) b.classList.add("hint"); };
    function nudge() { // slow to answer: ask again, then show a shining one
      clearTimeout(idle);
      idle = later(() => {
        if (busy || !alive(id)) return;
        if (misses < 2) { misses = 2; say(slowLine(), "numq_" + want); } else { hint(); say("look_shine", "numq_" + want); }
        nudge();
      }, 9000);
    }

    function deal(first) {
      const lv = NUM_LEVELS[level];
      const nums = Array.from({ length: lv.max }, (_, i) => i + 1);
      const all = shuffle([...nums, ...shuffle(nums).slice(0, lv.extra)]);
      // jittered grid so the balloons never cover each other
      const cols = all.length <= 4 ? 2 : all.length <= 9 ? 3 : 4;
      const rows = Math.ceil(all.length / cols);
      const cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, all.length);
      board.style.setProperty("--cols", cols); board.style.setProperty("--rows", rows);
      board.innerHTML = all.map((n, i) => {
        const c = cells[i] % cols, r = Math.floor(cells[i] / cols);
        const x = 5 + (c + 0.5 + (Math.random() - 0.5) * 0.3) / cols * 90, y = 7 + (r + 0.5 + (Math.random() - 0.5) * 0.2) / rows * 86;
        return `<button class="nm-ball" data-n="${n}" aria-label="${n}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--c:${NUM_COLORS[n - 1]};--rot:${Math.round((Math.random() - 0.5) * 24)}deg;--d:-${(Math.random() * 2).toFixed(2)}s;--k:${i}">
          <span class="nm-num">${n}</span>
          <svg class="nm-ring" viewBox="0 0 120 120" aria-hidden="true"><path pathLength="1" d="M64 10C96 12 113 34 112 60s-22 52-53 52S7 90 8 59 31 9 64 10c18 1 30 8 36 16"/></svg>
        </button>`;
      }).join("");
      asked = 0; last = 0;
      $$(".nm-ball", board).forEach(b => b.onclick = () => tap(b));
      busy = true;
      if (first) say("num_go").then(() => { if (alive(id)) later(next, 200); });
      else later(next, 700);
    }
    function next() {
      const open = [...new Set($$(".nm-ball:not(.done)", board).map(b => +b.dataset.n))];
      const choices = open.length > 1 ? open.filter(n => n !== last) : open;
      want = pick(choices); last = want; misses = 0; busy = false; board.dataset.ready = "1";
      q.innerHTML = `Where is number <b>?</b>`;
      ask(); nudge();
    }
    async function tap(b) {
      if (busy || b.classList.contains("done")) return;
      const n = +b.dataset.n;
      if (n !== want) {
        misses++; sfx("bad"); restart(b, "wrong");
        if (misses >= 2) hint();
        say("num_" + n, misses >= 2 ? "look_shine" : encourage(), "numq_" + want);
        nudge();
        return;
      }
      busy = true; clearTimeout(idle); board.dataset.ready = "";
      $$(".nm-ball.hint", board).forEach(x => x.classList.remove("hint"));
      b.classList.add("done"); sfx("good"); later(() => sfx("sparkle"), 250); L.burst(b, 10);
      q.innerHTML = `Number <b style="color:${NUM_COLORS[n - 1]}">${n}</b>!`;
      asked++;
      const lv = NUM_LEVELS[level];
      if (asked % 2 === 0 || asked === lv.ask) addStar(1, b);
      await say("num_" + n, praise());
      if (!alive(id)) return;
      if (asked < lv.ask && $$(".nm-ball:not(.done)", board).length) { later(next, 250); return; }
      $$("#rd i")[level].classList.add("on");
      level++;
      if (level >= NUM_LEVELS.length) { finish("numbers"); addStar(2); celebrate({ again: () => render(numbers) }); return; }
      sfx("fanfare"); L.floaters(board, "e_balloon", 6);
      $$(".nm-ball", board).forEach(x => x.classList.add("away"));
      q.textContent = "Level " + (level + 1) + "!";
      await say("num_more");
      if (alive(id)) deal(false);
    }
    deal(true);
  }

  /* ================= FIND THE STICKER: pick a map, hear a class sentence, tap the right sticker =================
     Maps are in js/scenes.js. Sentences = the "Cấu trúc" of every week taught so far, so a new week brings new ones.
     First visit of a map: 8 stickers, 5 questions; after it is finished once: 10 stickers, 6 questions. */
  const HUNT = window.SCENES;
  /* the sentences that can be answered with the picture of a word: what is heard (ask) and what is said when it is found (then) */
  function huntLines(id) {
    const out = [], w = W[id];
    const add = (ask, then, text) => { if (!HUNT.SKIP.includes(text)) out.push({ ask: ask.map(slug), then: slug(then), text }); };
    WEEKS.filter(wk => wk.from <= TODAY).forEach(wk => wk.qa.forEach(qa => {
      if (qa.type === "say") {
        if (qa.pic === id) qa.lines.filter(t => t.toLowerCase().includes(w.en.toLowerCase())).forEach(t => add([t], t, t));
      } else if (qa.items.includes(id)) {
        const t = L.qaLines(qa, id);
        if (qa.type === "ask") add([t.q, t.a], t.a, t.a.toLowerCase().startsWith(w.en.toLowerCase()) ? t.q + " " + t.a : t.a); // "Yogurt." alone: show the question too
        else add([t.q], qa.type === "yesno" ? t.yes : t.a, t.q);
      }
    }));
    return out;
  }
  const apart = (a, b) => sameAs(W[a], W[b]) || HUNT.APART.some(g => g.includes(a) && g.includes(b));
  /* the stickers of one round (weak words come up more); each one gets a free place of its kind */
  function huntDeal(map, n) {
    const free = Object.fromEntries(Object.entries(map.spots).map(([k, s]) => [k, shuffle(s)]));
    let pool = Object.entries(map.words).flatMap(([k, ids]) => ids.map(id => ({ id, kind: k }))).filter(x => huntLines(x.id).length);
    const out = [];
    while (out.length < n && pool.length) {
      const { id } = L.pickWeighted(pool), it = pool.find(x => x.id === id);
      out.push({ ...it, at: free[it.kind].pop() });
      pool = pool.filter(x => x.id !== id && free[x.kind].length && !apart(x.id, id));
    }
    return out;
  }
  const huntMap = id => HUNT.MAPS.find(m => m.id === id);

  function huntMaps() {
    view.innerHTML = `
      ${head("Find the sticker", "Chọn một nơi để đi tìm sticker")}
      <nav class="hunt-maps" aria-label="Maps">${HUNT.MAPS.map(m => `
        <a class="hunt-card ${L.isDone("play", "hunt_" + m.id) ? "done" : ""}" href="#play/hunt/${m.id}" data-map="${m.id}" style="--tint:${m.tint}">
          <span class="hunt-thumb">${HUNT.art(m)}</span>
          <b>${m.en}</b><span>${m.vi}</span>
          <i class="hunt-star" aria-hidden="true">${I.star}</i>
        </a>`).join("")}</nav>`;
    say("hunt_pick");
  }

  function hunt(map) {
    const id = pageId, again = L.isDone("play", "hunt_" + map.id);
    const things = huntDeal(map, again ? 10 : 8), total = Math.min(again ? 6 : 5, things.length);
    const queue = things.slice(0, total);
    view.innerHTML = `
      ${head(map.en, "Nghe câu và tìm đúng sticker", "#play/hunt")}
      <div class="nm-bar hunt-bar">
        <button class="nm-ear" id="huEar" aria-label="Listen again">🔊</button>
        <span class="nm-q hunt-q" id="huQ" aria-live="polite">Listen!</span>
      </div>
      <div class="hunt-stage" id="huStage">${HUNT.art(map)}
        ${shuffle(things).map((t, i) => `<button class="hunt-st" data-id="${t.id}" aria-label="${W[t.id].en}" style="left:${t.at[0] / 8}%;top:${t.at[1] / 5.2}%;--rot:${Math.round((Math.random() - 0.5) * 12)}deg;--k:${i}"><img src="${img(t.id)}" alt="" draggable="false"></button>`).join("")}
      </div>
      <div class="hunt-tray" id="huTray" aria-label="Stickers found">${queue.map(() => "<span></span>").join("")}</div>`;
    const stage = $("#huStage"), q = $("#huQ"), slots = $$("#huTray span");
    let now = null, found = 0, misses = 0, busy = true, idle = null, lastText = "";
    const ask = (...first) => say(...first, ...now.line.ask);
    const el = wid => $(`.hunt-st[data-id="${wid}"]`, stage);
    /* the word stays hidden until it is found: listen, do not read */
    const showLine = open => {
      const word = W[now.id].en, at = now.line.text.toLowerCase().indexOf(word.toLowerCase()), t = now.line.text;
      q.innerHTML = at < 0 ? (open ? t : "Listen!") : `${t.slice(0, at)}<b class="${open ? "open" : ""}">${open ? t.slice(at, at + word.length) : "?"}</b>${t.slice(at + word.length)}`;
    };
    $("#huEar").onclick = () => { restart($("#huEar"), "boing"); if (now && !busy) ask(); };
    const hint = () => el(now.id).classList.add("hint");
    function nudge() { // slow to answer: say it again, then show the shining one
      clearTimeout(idle);
      idle = later(() => {
        if (busy || !alive(id)) return;
        if (misses < 2) { misses = 2; ask(slowLine()); } else { hint(); ask("look_shine"); }
        nudge();
      }, 11000);
    }
    function next() {
      const t = queue[found], lines = huntLines(t.id), other = lines.filter(x => x.text.split(" ")[0] !== lastText.split(" ")[0]);
      now = { id: t.id, line: pick(other.length ? other : lines) };
      lastText = now.line.text; misses = 0; busy = false; stage.dataset.want = t.id;
      showLine(false); ask(); nudge();
    }
    async function tap(b) {
      if (busy || b.classList.contains("found")) return;
      const wid = b.dataset.id;
      if (wid !== now.id) {
        misses++; sfx("bad"); restart(b, "wrong");
        if (misses >= 2) hint();
        ask("w_" + wid, misses >= 2 ? "look_shine" : encourage());
        nudge();
        return;
      }
      busy = true; clearTimeout(idle); stage.dataset.want = "";
      L.learn(wid, misses === 0);
      b.classList.remove("hint"); sfx("good"); later(() => sfx("sparkle"), 250); L.burst(b, 10);
      showLine(true);
      const slot = slots[found];
      const flying = fly(b, slot, 0.5, 0.5, img(wid), 700);
      b.classList.add("found");
      flying.then(() => { slot.innerHTML = `<img src="${img(wid)}" alt="${W[wid].en}">`; slot.classList.add("on"); sfx("pop"); });
      found++;
      if (found % 2 === 0 || found === total) addStar(1, slot);
      await say(now.line.then, praise());
      if (!alive(id)) return;
      if (found < total) { later(next, 300); return; }
      finish("hunt_" + map.id); addStar(2);
      celebrate({ sub: "Mây tìm được hết sticker rồi!", voice: ["hooray", "hunt_done"], again: () => render(() => hunt(map)), home: "#play/hunt", homeLabel: "Maps" });
    }
    $$(".hunt-st", stage).forEach(b => b.onclick = () => tap(b));
    say("hunt_in_" + map.id, "hunt_go").then(() => { if (alive(id)) later(next, 200); });
  }

  /* ================= SCHOOL THINGS: pack my bag ================= */
  function pack() {
    const id = pageId;
    const things = shuffle(["book", "crayon", "pencil", "gluestick", "scissors"]);
    let left = things.length;
    const btn = t => `<button class="pack-item" data-id="${t}" aria-label="${W[t].en}"><img src="${img(t)}" alt=""></button>`;
    view.innerHTML = `
      ${head("Pack my bag", "Chạm đồ dùng để cất vào ba lô")}
      <div class="pack">
        <div class="pack-row">${things.slice(0, 3).map(btn).join("")}</div>
        <div class="pack-bag" id="bag"><img src="${img("backpack")}" alt="Backpack"><p class="pack-say" id="packSay" aria-live="polite">&nbsp;</p></div>
        <div class="pack-row">${things.slice(3).map(btn).join("")}</div>
      </div>`;
    const bag = $("#bag"), bagImg = $("#bag img"), line = $("#packSay");
    say("pack_bag");
    $$(".pack-item").forEach(b => b.onclick = async () => {
      if (b.classList.contains("in")) return;
      b.classList.add("in"); sfx("whoosh");
      fly(b, bagImg, 0.5, 0.45, img(b.dataset.id)).then(() => { restart(bag, "gulp"); sfx("pop"); });
      line.textContent = `I have ${W[b.dataset.id].a}.`;
      addStar(1, bag);
      left--;
      const finished = left === 0;
      await say("have_" + b.dataset.id);
      if (!alive(id)) return;
      if (finished) {
        sfx("zip"); restart(bag, "hop"); line.textContent = "Let's go to school!";
        await say("go_school");
        if (alive(id)) { finish("pack"); celebrate({ again: pack }); }
      }
    });
  }

  /* ================= TAKE CARE OF MY FRIEND ================= */
  const FRIENDS = [
    { id: "bunny", en: "Bunny", vi: "Thỏ" },
    { id: "cat",   en: "Cat",   vi: "Mèo" },
    { id: "bear",  en: "Bear",  vi: "Gấu" },
  ];
  /* the rooms list every thing of their kind: free starters + stickers (locked until Mây gets them) */
  const kindIds = k => L.STICKERS.filter(s => s.kind === k).map(s => s.id);
  const ROOMS = {
    eat:   { en: "Eat",      vi: "Ăn",        icon: "e_apple",   intro: "hungry",    items: () => ["apple", ...kindIds("food")] },
    sleep: { en: "Sleep",    vi: "Ngủ",       icon: "e_bed",     intro: "bed_time",  items: () => ["pillow", ...kindIds("sleep"), "goodnight"] },
    out:   { en: "Go out",   vi: "Đi chơi",   icon: "f_slide",   intro: "where_go" },
    bath:  { en: "Bath",     vi: "Tắm",       icon: "e_bathtub", intro: "bath_time", items: () => ["soap", ...kindIds("bath"), "shower"] },
    dress: { en: "Dress",    vi: "Mặc đồ",    icon: "e_shirt",   intro: "dress_up",  items: () => ["shirt", ...kindIds("wear")] },
    play:  { en: "Decorate", vi: "Trang trí", icon: "e_balloon", intro: "decorate" },
  };
  /* what my friend needs (core.js keeps the numbers): the room that helps, and what it says when the need is low */
  const NEEDS = {
    food: { art: "e_apple",   room: "eat",   low: "hungry",    vi: "Đói bụng" },
    rest: { art: "e_bed",     room: "sleep", low: "sleepy",    vi: "Buồn ngủ" },
    fun:  { art: "e_balloon", room: "out",   low: "want_play", vi: "Muốn đi chơi" },
  };
  /* outings: each one reviews the lessons; gain = what it does to the needs */
  const OUTS = {
    park:   { en: "Park",        vi: "Công viên", art: "f_slide", intro: "go_park",   done: "park_done", gain: { fun: 40, rest: -15, food: -10 } },
    market: { en: "Supermarket", vi: "Siêu thị",  art: "f_store", intro: "go_market", done: "shop_done", gain: { fun: 25, rest: -10, food: 35 } },
    gym:    { en: "Exercise",    vi: "Thể dục",   art: "f_lotus", intro: "go_gym",    done: "gym_done",  gain: { fun: 30, rest: -30, food: -25 } },
  };
  const POSES = { tree: "f_tree", star: "star", cat: "blackcat", butterfly: "f_butterfly" };
  // things everyone has (not stickers)
  const BASIC = {
    apple: { en: "apple", art: "e_apple", voice: "eat_apple" },
    soap: { en: "soap", art: "e_soap", voice: "use_soap" }, shower: { en: "water", art: "e_shower", voice: "use_shower" },
    shirt: { en: "shirt", art: "e_shirt", voice: "put_shirt", slot: "body" },
    pillow: { en: "pillow", art: "pillow", voice: "use_pillow" },
    goodnight: { en: "good night", art: "e_crescent", voice: "good_night" },
  };
  // clothes drawn inside the friend picture (art.js): where they fly to
  const DRAWN = { shirt: [0.5, 0.72], shoes: [0.5, 0.94], hat: [0.5, 0.1], socks: [0.5, 0.9], sunglasses: [0.5, 0.37], crown: [0.5, 0.08] };
  const ITEM = id => BASIC[id] || L.stickerOf(id);
  const itemArt = id => id === "pillow"
    ? `<span class="svg-art">${ART.PILLOW}</span>`
    : `<img src="${img(ITEM(id).art)}" alt="">`;
  const itemSrc = id => id === "pillow" ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(ART.PILLOW) : img(ITEM(id).art);
  const isWear = id => id === "shirt" || (L.stickerOf(id) || {}).kind === "wear";
  const wearAt = id => DRAWN[id] || [ITEM(id).x / 100, ITEM(id).y / 100];
  /* Play room places: the park is free, the others are stickers. pics = what stands in the back */
  const PLACES = {
    park: { en: "park", pics: [["f_tree", "p-left"], ["e_flower", "p-low"]] },
    beach: { pics: [["beach", "p-right"], ["f_shell", "p-low"]] },
    mountains: { pics: [["mountains", "p-wide"]] },
    camping: { pics: [["tent", "p-left"], ["campfire", "p-low"]] },
    picnic: { pics: [["basket", "p-left"], ["blanket", "p-low"]] },
    school: { pics: [["school", "p-wide"]] },
    moon: { pics: [["moon", "p-sky"], ["lantern", "p-left"]] },
    halloween: { pics: [["pumpkin", "p-low"], ["e_crescent", "p-sky"]] },
    vietnam: { pics: [["flag", "p-left"], ["fireworks", "p-sky"]] },
    snow: { pics: [["f_snowman", "p-left"], ["f_xmastree", "p-right"]] },
    space: { pics: [["f_planet", "p-sky"], ["f_rocket", "p-left"]] },
    sea: { pics: [["f_fish", "p-left"], ["f_turtle", "p-low"]] },
  };
  const placeIds = () => ["park", ...kindIds("scene")];

  function care(roomId) {
    if (!L.save.friend) return pickFriend();
    const id = pageId, kind = L.save.friend;
    const used = new Set(); // first use of each item this visit gives a star (3 at most)
    let done = {}, visitStars = 0;
    L.save.room = L.save.room || { scene: "park", deco: [] };
    const room = L.save.room;
    if (!PLACES[room.scene] || !L.owns(room.scene) && room.scene !== "park") room.scene = "park";
    view.innerHTML = `
      ${head("My friend", "Chăm sóc bạn nhỏ – xem bạn cần gì nhé")}
      <div class="care">
        <div class="rooms" role="tablist" aria-label="Rooms">
          ${Object.entries(ROOMS).map(([k, r]) => `<button class="room-tab" role="tab" data-room="${k}" aria-selected="false"><img src="${img(r.icon)}" alt=""><span>${r.en}<small>${r.vi}</small></span></button>`).join("")}
          <button class="room-tab swap" id="swapFriend" aria-label="Change friend"><span class="mini-face">${ART.friend(kind)}</span><span>Friend<small>Đổi bạn</small></span></button>
        </div>
        <div class="care-stage" id="cstage">
          <div class="care-deco" id="deco" aria-hidden="true"></div>
          <div class="o-scene" id="oscene"></div>
          <div class="play-deco" id="pdeco"></div>
          <button class="friend-wrap" id="fw" aria-label="${kind}">${ART.friend(kind)}<span class="wear-on" id="wearOn"></span><img class="teddy-hold" id="teddyHold" src="${img("e_teddy")}" alt="" hidden><span class="want" id="want" hidden></span></button>
          <img class="tub" id="tub" src="${img("e_bathtub")}" alt="" hidden>
          <div class="night-layer" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="needs" id="needs" role="group" aria-label="What my friend needs"></div>
        </div>
        <div class="tray" id="tray" role="toolbar" aria-label="Things"></div>
      </div>`;
    const stage = $("#cstage"), fw = $("#fw"), svg = $(".friend", fw), tray = $("#tray"), deco = $("#deco"), pdeco = $("#pdeco"), oscene = $("#oscene"), tub = $("#tub"), teddy = $("#teddyHold"), wearOn = $("#wearOn"), want = $("#want"), needsBar = $("#needs");
    const wear = new Set((L.save.wear || []).filter(w => L.owns(w)));
    const slotOf = w => (ITEM(w) || {}).slot || w;
    function applyWear() {
      Object.keys(DRAWN).forEach(w => svg.classList.toggle("wear-" + w, wear.has(w)));
      wearOn.innerHTML = [...wear].filter(w => !DRAWN[w]).map(w => { const s = ITEM(w);
        return `<img class="wear-img w-${s.slot}" src="${img(s.art)}" alt="" style="left:${s.x}%;top:${s.y}%;width:${s.w}%">`; }).join("");
    }
    applyWear();
    let night = false, mud = false, foam = false, mode = "places", outing = null;
    /* ---------- needs: meters, a thought bubble, and the friend's face ---------- */
    const lowest = () => { const n = L.needs(); return Object.keys(NEEDS).reduce((a, k) => n[k] < n[a] ? k : a, "food"); };
    function baseMood() {
      if (night) return "sleep";
      if (outing) return "idle";
      const k = lowest(), v = L.needs()[k];
      return v >= 25 ? "idle" : k === "rest" ? "tired" : "sad";
    }
    let moodT = 0;
    const fmood = (m, ms = 1600) => { clearTimeout(moodT); L.setSvgMood(svg, m); if (ms) moodT = setTimeout(() => { if (alive(id)) L.setSvgMood(svg, baseMood()); }, ms); };
    function showNeeds() {
      const n = L.needs(), k = lowest();
      needsBar.innerHTML = Object.entries(NEEDS).map(([nk, d]) => {
        const v = Math.round(n[nk]);
        return `<button class="need ${v < 30 ? "low" : v < 60 ? "mid" : ""}" data-need="${nk}" aria-label="${d.vi} ${v}%" style="--v:${v}%"><img src="${img(d.art)}" alt=""></button>`;
      }).join("");
      const wantIt = !night && !outing && n[k] < 40;
      want.hidden = !wantIt;
      if (wantIt) want.innerHTML = `<img src="${img(NEEDS[k].art)}" alt=""><b>${NEEDS[k].vi}</b>`;
      $$(".room-tab[data-room]").forEach(t => t.classList.toggle("needed", wantIt && t.dataset.room === NEEDS[k].room));
    }
    const needUp = (k, d) => { L.need(k, d); showNeeds(); };
    listen(needsBar, "click", e => {
      const b = e.target.closest(".need"); if (!b) return;
      const d = NEEDS[b.dataset.need];
      sfx("tap"); restart(b, "boing");
      if (roomId !== d.room && !night) setRoom(d.room, L.needs()[b.dataset.need] < 40 ? d.low : null);
      else say(L.needs()[b.dataset.need] < 40 ? d.low : "s_im_happy");
    });
    const tick = setInterval(() => { if (alive(id)) showNeeds(); }, 20000);
    onLeave(() => clearInterval(tick));

    const firstUse = (key, el) => { if (!used.has(key)) { used.add(key); if (visitStars < 3) { visitStars++; addStar(1, el); } } };
    const bonus = (key, el) => { if (!done[key]) { done[key] = true; addStar(1, el); } };

    function setRoom(k, intro) {
      roomId = k; hush(); outing = null;
      $$(".room-tab[data-room]").forEach(t => t.setAttribute("aria-selected", String(t.dataset.room === k)));
      stage.className = "care-stage room-" + k + (k === "play" ? " place-" + room.scene : "");
      tray.classList.remove("o-mode");
      svg.classList.remove(...[...svg.classList].filter(c => /^(pose|act)-/.test(c)));
      tub.hidden = k !== "bath"; teddy.hidden = true;
      night = false; stage.classList.remove("is-night"); svg.classList.remove("show-blanket", "show-pillow", "show-bubbles");
      mud = k === "bath"; foam = false; svg.classList.toggle("show-mud", mud);
      deco.innerHTML = {
        eat: `<div class="win"><img src="${img("e_sun")}" alt=""></div><img class="deco-chair" src="${img("chair")}" alt=""><img class="deco-table" src="${img("table")}" alt="">`,
        bath: `<img class="deco-duck" src="${img("e_bubbles")}" alt=""><img class="deco-drop" src="${img("e_droplet")}" alt="">`,
        dress: `<div class="bunting"></div><img class="deco-bag" src="${img("backpack")}" alt=""><img class="deco-rain" src="${img("e_rainbow")}" alt="">`,
        sleep: `<div class="win night"><img src="${img("e_crescent")}" alt=""></div><div class="headboard"></div><img class="deco-lantern" src="${img("lantern")}" alt="">`,
        play: placePics(),
        out: `<img class="deco-sun" src="${img("e_sun")}" alt=""><img class="deco-tree" src="${img("f_tree")}" alt="">`,
      }[k];
      oscene.innerHTML = k === "out" ? Object.entries(OUTS).map(([o, d]) => `<button class="map-spot s-${o}" data-out="${o}" aria-label="${d.en}"><img src="${img(d.art)}" alt=""><b>${d.en}</b><small>${d.vi}</small></button>`).join("") : "";
      $$("[data-out]", oscene).forEach(b => b.onclick = () => goOut(b.dataset.out, b));
      renderDeco();
      renderTray();
      showNeeds();
      fmood("wave", 1400);
      later(() => { if (roomId === k && !outing) say(intro || ROOMS[k].intro); }, 250);
    }
    const placePics = () => PLACES[room.scene].pics.map(([art, cls]) => `<img class="place-pic ${cls}" src="${img(art)}" alt="">`).join("");

    /* ---------- tray ---------- */
    const lockedTile = it => `<button class="care-item locked" data-it="${it}" aria-label="${ITEM(it).en} (locked)">${itemArt(it)}<b>${ITEM(it).en}</b><span class="lock-badge">${I.lock}</span></button>`;
    const ownedFirst = list => [...list.filter(it => L.owns(it)), ...list.filter(it => !L.owns(it))];
    function renderTray() {
      if (roomId === "play") return renderPlayTray();
      if (roomId === "out") {
        tray.innerHTML = `<div class="tray-items">${Object.entries(OUTS).map(([o, d]) => `<button class="care-item" data-out="${o}" aria-label="${d.en}"><img src="${img(d.art)}" alt=""><b>${d.en}</b></button>`).join("")}</div>`;
        $$("[data-out]", tray).forEach(b => b.onclick = () => goOut(b.dataset.out, b));
        return;
      }
      tray.innerHTML = `<div class="tray-items">${ownedFirst(ROOMS[roomId].items()).map(it => {
        if (!L.owns(it)) return lockedTile(it);
        const label = it === "goodnight" && night ? "good morning" : ITEM(it).en;
        const art = it === "goodnight" && night ? `<img src="${img("e_sun")}" alt="">` : itemArt(it);
        const left = L.isConsumable(it) ? `<i class="st-count">×${L.count(it)}</i>` : "";
        return `<button class="care-item ${isWear(it) && wear.has(it) ? "on" : ""}" data-it="${it}" aria-label="${label}">${art}<b>${label}</b>${left}</button>`;
      }).join("")}</div>`;
      $$(".care-item", tray).forEach(b => b.onclick = () => use(b));
    }
    function renderPlayTray() {
      const left = d => L.count(d) - room.deco.filter(x => x.id === d).length;
      const modes = `<div class="tray-modes" role="group" aria-label="Places or decorations">
          <button class="mode-btn" data-mode="places" aria-pressed="${mode === "places"}"><img src="${img("f_tree")}" alt=""><b>Places</b><small>Nơi chơi</small></button>
          <button class="mode-btn" data-mode="decorate" aria-pressed="${mode === "decorate"}"><img src="${img("e_balloon")}" alt=""><b>Decorate</b><small>Trang trí</small></button>
          ${mode === "decorate" && room.deco.length ? `<button class="mode-btn clear" id="clearDeco" aria-label="Clear"><span class="emoji-art" aria-hidden="true">🧹</span><b>Clear</b><small>Dọn hết</small></button>` : ""}
        </div>`;
      const items = mode === "places"
        ? ownedFirst(placeIds()).map(p => {
            if (!L.owns(p) && p !== "park") return lockedTile(p);
            const art = p === "park" ? `<img src="${img("f_tree")}" alt="">` : itemArt(p);
            return `<button class="care-item ${room.scene === p ? "on" : ""}" data-place="${p}" aria-label="${p}">${art}<b>${p === "park" ? "park" : ITEM(p).en}</b></button>`;
          })
        : ownedFirst(kindIds("deco")).map(d => !L.owns(d) ? lockedTile(d)
            : `<button class="care-item" data-deco="${d}" aria-label="${ITEM(d).en}">${itemArt(d)}<b>${ITEM(d).en}</b><i class="st-count ${left(d) ? "" : "zero"}">${left(d)}</i></button>`);
      tray.innerHTML = modes + `<div class="tray-items">${items.join("")}</div>`;
      $$(".mode-btn[data-mode]", tray).forEach(b => b.onclick = () => { mode = b.dataset.mode; sfx("tap"); renderTray(); if (mode === "decorate") say("decorate"); });
      const clr = $("#clearDeco"); if (clr) clr.onclick = () => { room.deco = []; L.persist(); sfx("whoosh"); renderDeco(); renderTray(); say("all_clean"); };
      $$(".care-item.locked", tray).forEach(b => b.onclick = () => lockedTap(b));
      $$("[data-place]", tray).forEach(b => b.onclick = () => goPlace(b.dataset.place, b));
      $$("[data-deco]", tray).forEach(b => b.onclick = () => addDeco(b.dataset.deco, b));
    }
    function lockedTap(b) {
      restart(b, "wiggle"); sfx("boing");
      buddy.mood("think", 1800); buddy.say(`Còn ${L.nextStickerIn()} ⭐ nữa là có sticker mới!`, 2400);
      say("locked");
    }

    /* ---------- Play room: places and decorations ---------- */
    function goPlace(p, b) {
      restart(b, "pressed");
      if (room.scene === p) { say(p === "park" ? "go_park" : ITEM(p).voice); return; }
      room.scene = p; L.persist();
      stage.className = "care-stage room-play place-" + p;
      deco.innerHTML = placePics();
      sfx("whoosh"); L.floaters(fw, "e_sparkles", 4); fmood("happy");
      firstUse("place-" + p, fw);
      say(p === "park" ? "go_park" : ITEM(p).voice);
      renderTray();
    }
    // free spots around the friend (in % of the stage)
    const SPOTS = [[12, 22], [86, 20], [14, 62], [86, 60], [30, 12], [70, 12], [8, 42], [92, 40], [26, 80], [74, 80], [50, 10], [38, 86], [62, 86]];
    function addDeco(d, b) {
      if (L.count(d) - room.deco.filter(x => x.id === d).length <= 0) {
        restart(b, "wiggle"); sfx("boing"); buddy.say("Hết rồi! Học thêm để có nhiều hơn nhé", 2400); say("all_used"); return;
      }
      restart(b, "pressed");
      const taken = room.deco.map(x => x.x + "," + x.y);
      const free = SPOTS.filter(s => !taken.includes(s.join(",")));
      const [x, y] = free.length ? free[0] : [10 + Math.random() * 80, 10 + Math.random() * 70];
      room.deco.push({ id: d, x, y }); L.persist();
      renderDeco(true); renderTray();
      sfx("pop"); fmood("happy");
      firstUse("deco-" + d, fw);
      say("w_" + d);
    }
    function renderDeco(popLast) {
      if (roomId !== "play") { pdeco.innerHTML = ""; return; }
      pdeco.innerHTML = room.deco.map((x, i) => `<button class="pd ${popLast && i === room.deco.length - 1 ? "pop" : ""}" data-i="${i}" aria-label="${ITEM(x.id).en}" style="left:${x.x}%;top:${x.y}%"><img src="${img(ITEM(x.id).art)}" alt=""></button>`).join("");
    }
    // drag a decoration around; drop it on the tray to put it back
    let drag = null;
    listen(pdeco, "pointerdown", e => {
      const el = e.target.closest(".pd"); if (!el) return;
      e.preventDefault();
      drag = { el, i: +el.dataset.i, x0: e.clientX, y0: e.clientY, moved: false };
      el.classList.add("drag");
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* */ }
    });
    listen(pdeco, "pointermove", e => {
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) drag.moved = true;
      if (!drag.moved) return;
      const r = stage.getBoundingClientRect();
      drag.el.style.left = ((e.clientX - r.left) / r.width) * 100 + "%";
      drag.el.style.top = ((e.clientY - r.top) / r.height) * 100 + "%";
      tray.classList.toggle("drop-here", e.clientY > r.bottom || e.clientX > r.right || e.clientX < r.left);
    });
    const endDrag = e => {
      if (!drag) return;
      const d = drag; drag = null;
      d.el.classList.remove("drag"); tray.classList.remove("drop-here");
      const x = room.deco[d.i];
      if (!d.moved) { restart(d.el, "boing"); sfx("boing"); say("w_" + x.id); return; }
      const r = stage.getBoundingClientRect();
      if (e.clientY > r.bottom || e.clientX > r.right || e.clientX < r.left || e.clientY < r.top) {
        room.deco.splice(d.i, 1); sfx("whoosh");
      } else {
        x.x = Math.max(4, Math.min(96, ((e.clientX - r.left) / r.width) * 100));
        x.y = Math.max(4, Math.min(94, ((e.clientY - r.top) / r.height) * 100));
        sfx("tap");
      }
      L.persist(); renderDeco(); renderTray();
    };
    listen(pdeco, "pointerup", endDrag);
    listen(pdeco, "pointercancel", endDrag);

    /* ---------- Go out: park, supermarket, exercise – each one reviews what Mây learnt ---------- */
    const taught = reviewCtx();
    const taughtIds = new Set(WEEKS.filter(wk => wk.from <= TODAY).flatMap(wk => wk.all));
    const isTaught = x => taughtIds.has(x) || !taughtIds.size;
    let replayQ = () => {};
    const weakFirst = list => shuffle(list).sort((a, b) => L.skill(a) - L.skill(b));
    function goOut(o, b) {
      const n = L.needs();
      if (n.rest < 15) { restart(b, "wiggle"); fmood("tired", 2200); say("too_tired"); return; }
      if (n.food < 10 && o !== "market") { restart(b, "wiggle"); fmood("sad", 2200); say("too_hungry"); return; }
      hush(); restart(b, "pressed");
      const tok = { o, n: 0, got: 0, total: 0 };
      outing = tok;
      stage.className = `care-stage room-out out-${o}`;
      deco.innerHTML = {
        park: `<img class="deco-sun" src="${img("e_sun")}" alt=""><img class="o-bg p1" src="${img("f_tree")}" alt=""><img class="o-bg p2" src="${img("f_slide")}" alt=""><img class="o-bg p3" src="${img("f_fountain")}" alt="">`,
        market: `<div class="o-sign"><img src="${img("f_store")}" alt=""><b>Supermarket</b></div>`,
        gym: `<img class="o-bg g1" src="${img("f_lotus")}" alt=""><img class="o-bg g2" src="${img("f_cartwheel")}" alt=""><div class="o-mat"></div>`,
      }[o];
      oscene.innerHTML = "";
      showNeeds(); sfx("whoosh"); fmood("happy", 1200);
      tray.classList.add("o-mode");
      const play = { park: parkTrip, market: marketTrip, gym: gymTrip }[o];
      say(OUTS[o].intro).then(() => { if (live(tok)) play(tok); });
    }
    const live = tok => outing === tok && alive(id);
    function oTray(tok, body) {
      tray.innerHTML = `<div class="o-bar">
          <button class="mode-btn" id="oMap"><img src="${img(OUTS[tok.o].art)}" alt=""><b>Map</b><small>Về bản đồ</small></button>
          <button class="ear o-ear" id="oEar" aria-label="Listen again">${I.sound}</button>
          <span class="o-prog" aria-label="Progress">${Array.from({ length: tok.total }, (_, i) => `<i class="${i < tok.n ? "got" : ""}">${I.star}</i>`).join("")}</span>
        </div><div class="o-body">${body}</div>`;
      $("#oMap").onclick = () => setRoom("out");
      $("#oEar").onclick = () => replayQ();
    }
    function oRight(tok, el, wid, misses) {
      sfx("good");
      if (W[wid]) L.learn(wid, misses === 0);
      if (!misses) { tok.got++; addStar(1, el); }
      const dot = $$(".o-prog i", tray)[tok.n]; if (dot) dot.classList.add("got");
      tok.n++;
    }
    function oNext(tok, step, ms = 500) {
      later(() => { if (!live(tok)) return; if (tok.n >= tok.total) oDone(tok); else step(); }, ms);
    }
    async function oDone(tok) {
      const g = OUTS[tok.o].gain;
      Object.entries(g).forEach(([k, d]) => L.need(k, d));
      showNeeds(); L.floaters(fw, "e_heart", 6); sfx("fanfare"); fmood("dance", 2200);
      firstUse("out-" + tok.o, fw);
      await say(OUTS[tok.o].done, "hooray");
      if (!live(tok)) return;
      later(() => { if (live(tok)) setRoom("out"); }, 900);
    }
    /* answer buttons (picture + sentence), shared by the park and the exercise rounds */
    const ansHTML = opts => `<div class="o-answers">${opts.map(o => `<button class="o-ans" data-ok="${o.ok ? 1 : 0}" data-id="${o.id}"><img src="${img(o.pic || o.id)}" alt=""><span>${o.text}</span></button>`).join("")}</div>`;
    function oChoose(tok, opts, prompt, onRight, step) {
      oTray(tok, ansHTML(opts));
      replayQ = prompt;
      let misses = 0, locked = false;
      $$(".o-ans", tray).forEach(b => b.onclick = async () => {
        if (locked || b.disabled) return;
        if (b.dataset.ok === "1") {
          locked = true; b.classList.remove("hint"); b.classList.add("right");
          oRight(tok, b, b.dataset.id, misses);
          await onRight(b);
          if (live(tok)) oNext(tok, step);
        } else {
          misses++; sfx("bad"); restart(b, "wrong"); b.disabled = true; b.classList.add("gone"); fmood("think", 1500);
          if (misses >= 2 || $$(".o-ans:not(:disabled)", tray).length <= 2) $(".o-ans[data-ok='1']", tray).classList.add("hint");
          if (await say(encourage()) !== false && live(tok)) prompt();
        }
      });
      prompt();
    }
    /* the friend runs to the next place, then something pops up */
    async function walk(tok) {
      stage.classList.add("walking"); svg.classList.add("act-run"); sfx("whoosh");
      await wait(900);
      stage.classList.remove("walking"); svg.classList.remove("act-run");
      return live(tok);
    }

    // Park: things pop up along the way; the teacher asks the class question, Mây chooses the answer
    function parkTrip(tok) {
      const asks = taught.qa.filter(q => q.type === "ask" && new Set(q.items.map(x => W[x].en)).size >= 3);
      const seen = new Set(), rounds = [];
      shuffle(asks.flatMap(q => q.items.map(x => ({ qa: q, id: x }))))
        .sort((a, b) => L.skill(a.id) - L.skill(b.id))
        .forEach(r => { if (rounds.length < 5 && !seen.has(r.id)) { seen.add(r.id); rounds.push(r); } });
      shuffle(rounds);
      tok.total = rounds.length;
      const SPOT = [[70, 30], [78, 52], [64, 22], [80, 36], [72, 58]];
      const step = async () => {
        if (tok.n && !await walk(tok)) return;
        const r = rounds[tok.n], w = W[r.id], lines = L.qaLines(r.qa, r.id), [x, y] = SPOT[tok.n % SPOT.length];
        oscene.innerHTML = `<button class="o-pop" style="left:${x}%;top:${y}%" aria-label="${w.en}"><img src="${img(w.id)}" alt=""></button>`;
        $(".o-pop", oscene).onclick = () => replayQ();
        fmood("think", 1800);
        const others = shuffle(r.qa.items.filter(z => W[z].en !== w.en));
        const opts = shuffle([{ id: r.id, text: lines.a, ok: true }, ...others.slice(0, 2).map(z => ({ id: z, text: L.qaLines(r.qa, z).a }))]);
        oChoose(tok, opts, () => say(slug(lines.q)), async b => {
          fmood("happy", 1500); L.floaters($(".o-pop", oscene) || fw, "e_sparkles", 4);
          await say(slug(lines.a), praise());
        }, step);
      };
      step();
    }

    // Supermarket: first Mây chooses an aisle (fruit, food, clothes, toys, school things, beach shop),
    // then the friend says what it needs ("I need a kite."), Mây finds it on the shelf
    const SI = id => L.shopItem(id);
    const onSale = sh => sh.items.map(SI).filter(it => it && (!it.word || isTaught(it.id)));
    function marketTrip(tok) {
      const aisles = L.SHOP.filter(sh => onSale(sh).length >= 4);
      tok.total = 0;
      oscene.innerHTML = `<div class="o-aisles">${aisles.map(sh => `<button class="o-aisle" data-a="${sh.id}"><img src="${img(SI(sh.art).art)}" alt=""><b>${sh.en}</b><small>${sh.vi}</small></button>`).join("")}</div>`;
      oTray(tok, `<p class="o-pick">🛒 Mây muốn đi quầy nào?</p>`);
      replayQ = () => say("shop_pick");
      $$(".o-aisle", oscene).forEach(b => b.onclick = () => { if (!live(tok)) return; hush(); sfx("pop"); restart(b, "pressed"); shop(tok, L.SHOP.find(x => x.id === b.dataset.a)); });
      say("shop_pick");
    }
    function shop(tok, aisle) {
      let sold = onSale(aisle);
      // a small aisle borrows a few things from the others, so the shelf is never too easy
      if (sold.length < 6) sold = sold.concat(shuffle(L.SHOP.filter(x => x !== aisle).flatMap(onSale)).filter(it => !sold.some(s => s.en === it.en)).slice(0, 6 - sold.length));
      const mine = sold.filter(it => aisle.items.includes(it.id));
      const want = Math.min(mine.length, mine.length >= 8 ? 5 : 4);
      const list = shuffle(shuffle(mine).sort((x, y) => L.skill(x.id) - L.skill(y.id)).slice(0, want));
      const rest = [];
      shuffle(sold.filter(it => !list.includes(it))).forEach(it => { if (rest.length < 8 - list.length && !list.some(x => x.en === it.en) && !rest.some(x => x.en === it.en)) rest.push(it); });
      const shelf = shuffle([...list, ...rest]);
      tok.total = list.length; tok.n = 0;
      oscene.innerHTML = `<img class="o-cart" id="oCart" src="${img("f_cart")}" alt=""><div class="o-shelf">${shelf.map(it => `<button class="o-food" data-id="${it.id}" aria-label="${it.en}"><img src="${img(it.art)}" alt=""></button>`).join("")}</div>`;
      const cart = $("#oCart");
      const listHTML = () => `<div class="o-list">${list.map((it, i) => i < tok.n
        ? `<span class="o-item got"><img src="${img(it.art)}" alt=""><b>${it.en}</b></span>`
        : `<button class="o-item ${i === tok.n ? "now" : ""}" ${i === tok.n ? 'id="oNow"' : "disabled"}><span class="q">?</span><b>${i === tok.n ? "I need…" : ""}</b></button>`).join("")}</div>`;
      let misses = 0, locked = false;
      const step = () => {
        const it = list[tok.n]; misses = 0; locked = false;
        oTray(tok, listHTML());
        replayQ = () => say("need_" + it.id);
        const now = $("#oNow"); if (now) now.onclick = replayQ;
        fmood("think", 1400);
        tok.n ? replayQ() : say("aisle_" + aisle.id, "shop_list", "need_" + it.id);
      };
      $$(".o-food", oscene).forEach(b => b.onclick = async () => {
        if (locked || !live(tok) || b.classList.contains("taken")) return;
        const it = list[tok.n];
        if (b.dataset.id === it.id) {
          locked = true; b.classList.remove("hint"); b.classList.add("taken");
          oRight(tok, b, it.id, misses);
          sfx("whoosh"); await fly(b, cart, 0.55, 0.35, img(it.art));
          if (!live(tok)) return;
          restart(cart, "boing"); fmood("happy", 1400);
          const last = tok.n >= tok.total;
          oTray(tok, listHTML());
          await say("w_" + it.id, "s_yes_please");
          if (!live(tok)) return;
          if (!last) { step(); return; }
          if (aisle.id === "fruit" || aisle.id === "food") { fmood("eat", 1500); sfx("munch"); await say("yummy"); }
          else { fmood("dance", 1500); await say(praise()); }
          if (live(tok)) oDone(tok);
        } else {
          misses++; sfx("bad"); restart(b, "wiggle"); restart(fw, "wiggle"); fmood("think", 1500);
          if (misses >= 2) { const ok = $$(".o-food", oscene).find(x => x.dataset.id === it.id); if (ok) ok.classList.add("hint"); }
          await say("w_" + b.dataset.id, "s_no_thank_you", "need_" + it.id);
        }
      });
      step();
    }

    // Exercise: watch and choose (I can jump / run / swim), point to your nose…, and yoga poses
    function gymTrip(tok) {
      const MOVES = ["jump", "run", "swim"].filter(isTaught);
      const pointQa = taught.qa.find(q => q.type === "point");
      const parts = pointQa ? pointQa.items.filter(isTaught) : [];
      const canQa = WEEKS.flatMap(wk => wk.qa).find(q => q.type === "ask" && q.items.includes("jump"));
      const rounds = [];
      if (MOVES.length === 3 && canQa) weakFirst(MOVES).slice(0, 2).forEach(a => rounds.push({ t: "act", id: a }));
      if (parts.length >= 3) weakFirst(parts).slice(0, 2).forEach(p => rounds.push({ t: "point", id: p }));
      shuffle(Object.keys(POSES)).slice(0, 6 - rounds.length).forEach(p => rounds.push({ t: "pose", id: p }));
      // mix them so the same kind never comes twice in a row when it can be avoided
      const mixed = [];
      while (rounds.length) { const i = rounds.findIndex(r => !mixed.length || r.t !== mixed[mixed.length - 1].t); mixed.push(rounds.splice(i < 0 ? 0 : i, 1)[0]); }
      tok.total = mixed.length;
      const show = async (cls, ms) => { svg.classList.add(cls); await wait(ms); svg.classList.remove(cls); };
      const step = async () => {
        const r = mixed[tok.n];
        oscene.innerHTML = "";
        if (r.t === "act") {
          const lines = L.qaLines(canQa, r.id);
          oTray(tok, "");
          await say("gym_watch"); if (!live(tok)) return;
          await show("act-" + r.id, 2000); if (!live(tok)) return;
          const opts = shuffle(MOVES.map(a => ({ id: a, text: L.qaLines(canQa, a).a, ok: a === r.id })));
          oChoose(tok, opts, async () => { svg.classList.add("act-" + r.id); await say(slug(canQa.q)); later(() => svg.classList.remove("act-" + r.id), 600); }, async () => {
            svg.classList.add("act-" + r.id); await say(slug(lines.a), praise()); svg.classList.remove("act-" + r.id);
          }, step);
        } else if (r.t === "point") {
          const lines = L.qaLines(pointQa, r.id);
          const opts = shuffle([r.id, ...shuffle(parts.filter(p => p !== r.id)).slice(0, 2)]).map(p => ({ id: p, text: W[p].en, ok: p === r.id }));
          oChoose(tok, opts, () => say(slug(lines.q), slug(lines.a)), async () => {
            const at = { face: [0.5, 0.36], ears: [0.5, 0.06], eyes: [0.5, 0.37], mouth: [0.5, 0.5], nose: [0.5, 0.44] }[r.id] || [0.5, 0.4];
            sparkleAt(at); fmood("happy", 1400);
            await say("w_" + r.id, praise());
          }, step);
        } else {
          const opts = shuffle([r.id, ...shuffle(Object.keys(POSES).filter(p => p !== r.id)).slice(0, 2)]).map(p => ({ id: p, pic: POSES[p], text: p, ok: p === r.id }));
          oChoose(tok, opts, () => say("pose_" + r.id), async () => {
            svg.classList.add("pose-" + r.id); sfx("sparkle");
            await say("breathe"); await wait(600);
            svg.classList.remove("pose-" + r.id);
          }, step);
        }
      };
      step();
    }
    function sparkleAt([fx, fy]) {
      const b = fw.getBoundingClientRect(), s = stage.getBoundingClientRect();
      const el = document.createElement("img");
      el.className = "o-spark"; el.src = img("e_sparkles"); el.alt = "";
      el.style.left = ((b.left - s.left + b.width * fx) / s.width) * 100 + "%";
      el.style.top = ((b.top - s.top + b.height * fy) / s.height) * 100 + "%";
      oscene.appendChild(el); sfx("sparkle");
      later(() => el.remove(), 1400);
    }

    /* ---------- using things ---------- */
    async function use(b) {
      const it = b.dataset.it, info = ITEM(it);
      if (!L.owns(it)) return lockedTap(b);
      restart(b, "pressed");
      if (roomId === "eat") {
        if (L.needs().food >= 95) { restart(fw, "wiggle"); sfx("boing"); fmood("think", 1600); await say("s_no_thank_you", "full"); return; }
        // the picnic structure: "Do you want a banana?" "Yes, please."
        const ask = W[it] && slug(`Do you want ${W[it].a}?`);
        if (ask && L.TEXT[ask]) { await say(ask, "s_yes_please"); if (!alive(id)) return; }
        sfx("whoosh");
        await fly(b, fw, 0.5, 0.49, itemSrc(it));
        if (!alive(id)) return;
        fmood("eat", 1500); sfx("munch");
        firstUse(it, fw); needUp("food", 22);
        if (L.isConsumable(it)) { L.consume(it); renderTray(); }
        await say(info.voice, "yummy");
        if (!alive(id)) return;
        fmood("happy", 1500); L.floaters(fw, "e_heart", 4);
        if (L.needs().food >= 95) { bonus("full", fw); say("full"); }
      } else if (roomId === "bath") {
        sfx("whoosh");
        await fly(b, fw, 0.5, it === "shower" ? 0.02 : it === "toothbrush" ? 0.45 : 0.55, itemSrc(it));
        if (!alive(id)) return;
        if (it === "soap") { foam = true; svg.classList.add("show-bubbles"); sfx("pop"); L.floaters(fw, "e_bubbles", 6); fmood("happy"); }
        if (it === "sponge") { mud = false; svg.classList.remove("show-mud"); sfx("scrub"); restart(fw, "wiggle"); fmood("happy"); }
        if (it === "toothbrush") { sfx("scrub"); L.floaters(fw, "e_sparkles", 3); fmood("happy"); }
        if (it === "shower") { mud = false; foam = false; svg.classList.remove("show-mud", "show-bubbles"); sfx("splash"); L.floaters(fw, "e_droplet", 10, "rain"); fmood("happy"); }
        firstUse(it, fw);
        await say(info.voice);
        if (!alive(id)) return;
        if (!mud && !foam && used.has("shower")) { L.floaters(fw, "e_sparkles", 5); sfx("sparkle"); bonus("clean", fw); needUp("fun", 5); say("all_clean"); fmood("dance", 1800); }
      } else if (roomId === "dress") {
        if (wear.has(it)) { wear.delete(it); sfx("whoosh"); applyWear(); }
        else {
          sfx("whoosh");
          const [ax, ay] = wearAt(it);
          await fly(b, fw, ax, ay, itemSrc(it));
          if (!alive(id)) return;
          [...wear].forEach(w => { if (slotOf(w) === slotOf(it)) wear.delete(w); }); // one thing per place
          wear.add(it); applyWear(); sfx("pop"); fmood("happy"); L.floaters(fw, "e_sparkles", 3);
          firstUse(it, fw); needUp("fun", 3);
          await say(info.voice);
          if (!alive(id)) return;
          if (wear.size >= 3) { bonus("look", fw); fmood("dance", 1800); say("look_great"); }
        }
        L.save.wear = [...wear]; L.persist(); renderTray();
      } else if (roomId === "sleep") {
        if (it === "pillow") { sfx("whoosh"); await fly(b, fw, 0.5, 0.25, itemSrc(it)); svg.classList.add("show-pillow"); sfx("pop"); fmood("happy"); firstUse(it, fw); say(info.voice); }
        if (it === "teddy") { sfx("whoosh"); await fly(b, fw, 0.3, 0.72, itemSrc(it)); teddy.hidden = false; restart(teddy, "pop"); fmood("happy"); firstUse(it, fw); say(info.voice); }
        if (it === "goodnight") {
          if (!night && L.needs().rest >= 85) { restart(fw, "boing"); sfx("boing"); fmood("happy", 1600); await say("not_sleepy"); return; }
          night = !night;
          stage.classList.toggle("is-night", night);
          if (night) {
            svg.classList.add("show-blanket", "show-pillow"); fmood("sleep", 0); sfx("lullaby"); L.pauseMusic();
            firstUse(it, fw); bonus("night", fw);
            later(() => { if (night && alive(id)) needUp("rest", 100); }, 2500); // a good sleep fills it up
            showNeeds();
            await say("good_night");
          } else {
            svg.classList.remove("show-blanket"); fmood("wave", 1600); sfx("twinkle"); L.resumeMusic();
            showNeeds();
            await say("good_morning");
          }
          renderTray();
        }
      }
    }
    // tap my friend: "How are you?" – it answers with how it feels
    fw.onclick = () => {
      if (night) { sfx("twinkle"); buddy.say("Shh… Zzz", 1500); return; }
      sfx("boing"); restart(fw, "boing");
      if (outing) { fmood("happy", 1200); say("giggle"); return; }
      const k = lowest(), v = L.needs()[k];
      if (v < 40) { fmood(baseMood() === "idle" ? "think" : baseMood(), 2200); say("s_how_are_you", ...(v < 25 ? ["s_im_sad"] : []), NEEDS[k].low); }
      else { fmood("happy", 1600); say("s_how_are_you", "s_im_happy"); }
    };
    $$(".room-tab[data-room]").forEach(t => t.onclick = () => { if (t.dataset.room !== roomId || outing) setRoom(t.dataset.room); });
    $("#swapFriend").onclick = () => { L.save.friend = null; L.persist(); render(pickFriend); };
    onLeave(() => { if (night) L.resumeMusic(); });
    // new sticker earned while playing → refresh the tray so the new thing appears (not during an outing)
    listen(document, "sticker", () => { if (alive(id) && !outing) renderTray(); });
    // first visit: go where the friend needs help most
    if (!ROOMS[roomId]) {
      const k = lowest(), low = L.needs()[k] < 40;
      return setRoom(low ? NEEDS[k].room : "eat", low ? NEEDS[k].low : null);
    }
    setRoom(roomId);
  }

  function pickFriend() {
    view.innerHTML = `
      ${head("My friend", "Chọn một người bạn để chăm sóc")}
      <div class="pick-friends">
        ${FRIENDS.map(f => `<button class="pick-card" data-k="${f.id}" aria-label="${f.en}"><span class="pick-art">${ART.friend(f.id)}</span><b>${f.en}</b><small>${f.vi}</small></button>`).join("")}
      </div>`;
    say("pick_friend");
    $$(".pick-card").forEach(c => c.onclick = async () => {
      $$(".pick-card").forEach(x => x.disabled = true);
      const s = $(".friend", c); L.setSvgMood(s, "dance"); c.classList.add("chosen"); sfx("sparkle");
      L.save.friend = c.dataset.k; L.persist();
      await say("w_" + c.dataset.k, "care_hi");
      render(() => care("eat"));
    });
  }

  /* ================= MOON NIGHT (Mid-Autumn) ================= */
  function moon() {
    const id = pageId;
    const found = new Set();
    const NEED = ["moon", "moonlady", "rabbit", "mooncake", "lan0", "lan1", "lan2"];
    view.innerHTML = `
      ${head("Moon night", "Đêm Trung thu – chạm để khám phá")}
      <div class="stage night-sky" id="sky">
        <div class="twinkles" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 53) % 100}%;top:${(i * 29) % 55}%;animation-delay:${(i % 6) * 0.4}s"></i>`).join("")}</div>
        <div class="string" aria-hidden="true"></div>
        ${[0, 1, 2].map(k => `<button class="lan" data-k="lan${k}" style="--x:${[14, 36, 58][k]}%" aria-label="Lantern"><img src="${img(k === 1 ? "e_redlantern" : "lantern")}" alt=""></button>`).join("")}
        <button class="mn-moon" data-k="moon" aria-label="Moon"><img src="${img("moon")}" alt=""></button>
        <button class="mn-lady" data-k="moonlady" aria-label="Moon lady"><img src="${img("moonlady")}" alt=""></button>
        <div class="mn-hill" aria-hidden="true"></div>
        <button class="mn-rabbit" data-k="rabbit" aria-label="Rabbit"><img src="${img("rabbit")}" alt=""></button>
        <button class="mn-cake" data-k="mooncake" aria-label="Moon cake"><img src="${img("mooncake")}" alt=""></button>
        <p class="mn-say" id="mnSay" aria-live="polite"></p>
      </div>
      ${ctx.wk && ctx.wk.song ? `<div class="night-bar"><a class="btn pink" id="sing" href="${ctx.wk.song}" target="_blank" rel="noopener">${I.music} Sing along <small>Tập hát</small></a></div>` : ""}`;
    const sky = $("#sky"), line = $("#mnSay");
    const show = t => { line.textContent = t; restart(line, "show"); };
    later(() => say("light_lanterns"), 300);
    const ACT = {
      moon: el => { restart(el, "glow"); sfx("twinkle"); show("What is it? It's the moon."); return say("q_whatisit", "itis_moon"); },
      moonlady: el => { restart(el, "float"); sfx("sparkle"); show("Who is this? Moon lady."); return say("q_who", "a_moonlady"); },
      rabbit: el => { restart(el, "hop"); sfx("boing"); show("It's a rabbit."); return say("q_whatisit", "itis_rabbit"); },
      mooncake: el => { restart(el, "munchy"); sfx("munch"); show("It's a moon cake. Yummy!"); return say("q_whatisit", "itis_mooncake", "yummy"); },
    };
    $$("[data-k]", sky).forEach(el => el.onclick = async () => {
      const k = el.dataset.k;
      const first = !found.has(k);
      found.add(k);
      if (k.startsWith("lan")) {
        el.classList.add("lit"); restart(el, "swing");
        sfx("twinkle"); show("It's a lantern."); L.floaters(el, "e_sparkles", 3);
        await say("itis_lantern");
      } else await ACT[k](el);
      if (first) addStar(1, el);
      if (!alive(id)) return;
      if (NEED.every(x => found.has(x)) && !found.has("done")) {
        found.add("done"); sky.classList.add("festive"); L.floaters(sky, "e_firework", 6); finish("moon");
        later(() => { addStar(2); celebrate({ title: "Happy Mid-Autumn!", sub: "Trung thu vui vẻ!", again: moon, voice: ["mid_happy"] }); }, 600);
      }
    });
    const sing = $("#sing"); if (sing) sing.addEventListener("click", () => { L.pauseMusic(); hush(); });
  }

  /* ================= LETTER S week: tidy up ================= */
  /* the same game with the toys of December week 5: "Put the ball in the box." (6 of the 7 toys each time) */
  const toyBox = () => tidy({ act: "toybox", again: toyBox, items: shuffle(window.LESSONS.TOYS).slice(0, 6), line: t => `Put the ${W[t].en} in the box.`, key: t => slug(`Put the ${W[t].en} in the box.`),
    title: ["Toy box", "Kéo hoặc chạm đồ chơi để cất vào thùng"] });
  function tidy(o = {}) {
    const set = o.items || SUPPLIES, act = o.act || "tidy";
    const id = pageId, items = shuffle(set), queue = shuffle(set);
    const spots = shuffle([[4, 6, 4, 4], [40, 4, 38, 3], [76, 8, 70, 6], [5, 56, 4, 40], [78, 58, 70, 40], [24, 30, 37, 22]]);
    view.innerHTML = `
      ${head(...(o.title || ["Tidy up", "Dọn dẹp – kéo hoặc chạm đồ vật để cất vào hộp"]))}
      <div class="task"><button class="btn round pink" id="again" aria-label="Hear again">${I.sound}</button><span class="say" id="task" aria-live="polite">Let's tidy up!</span></div>
      <div class="room" id="room">
        <div class="toybox" id="box">Toy box</div>
        ${items.map((t, k) => { const [x, y, mx, my] = spots[k]; return `<button class="toy" data-id="${t}" aria-label="${W[t].en}" style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%;--rot:${Math.round(Math.random() * 36 - 18)}deg"><img src="${img(t)}" alt=""></button>`; }).join("")}
      </div>`;
    const box = $("#box"), task = $("#task");
    const current = () => queue[0];
    const ask = async (...pre) => { if (!current()) return; const t = current(); task.textContent = o.line ? o.line(t) : `Put away the ${W[t].en}.`; await say(...pre, o.key ? o.key(t) : "put_" + t); };
    $("#again").onclick = () => ask();
    const overBox = (x, y) => { const b = box.getBoundingClientRect(); return x > b.left - 10 && x < b.right + 10 && y > b.top - 40 && y < b.bottom; };
    function tryPut(el) {
      if (el.dataset.id !== current()) { sfx("bad"); el.style.translate = ""; restart(el, "wrong"); ask(encourage()); return; }
      const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
      const tx = parseFloat(el.dataset.tx) || 0, ty = parseFloat(el.dataset.ty) || 0;
      el.classList.remove("dragging");
      el.style.translate = `${b.left + b.width / 2 - (r.left + r.width / 2) + tx}px ${b.top + b.height / 3 - (r.top + r.height / 2) + ty}px`;
      el.style.scale = ".3"; el.classList.add("gone");
      restart(box, "gulp"); sfx("whoosh"); setTimeout(() => sfx("pop"), 380);
      addStar(1, box); queue.shift();
      if (queue.length) later(() => ask(praise()), 350);
      else later(async () => { task.textContent = "All tidy!"; await say("done"); if (alive(id)) { finish(act); celebrate({ again: o.again || (() => tidy()), voice: ["w_tidyup"] }); } }, 600);
    }
    $$(".toy").forEach(el => {
      let start = null, moved = false;
      el.addEventListener("pointerdown", e => { start = [e.clientX, e.clientY]; moved = false; el.dataset.tx = 0; el.dataset.ty = 0; el.setPointerCapture(e.pointerId); el.classList.add("dragging"); });
      el.addEventListener("pointermove", e => {
        if (!start) return;
        const dx = e.clientX - start[0], dy = e.clientY - start[1];
        if (Math.hypot(dx, dy) > 10) moved = true;
        el.dataset.tx = dx; el.dataset.ty = dy; el.style.translate = `${dx}px ${dy}px`;
        box.classList.toggle("hot", overBox(e.clientX, e.clientY));
      });
      el.addEventListener("pointerup", e => {
        if (!start) return;
        start = null; el.classList.remove("dragging"); box.classList.remove("hot");
        if (!moved) { el.style.translate = ""; el.dataset.tx = 0; el.dataset.ty = 0; tryPut(el); }
        else if (overBox(e.clientX, e.clientY)) tryPut(el);
        else { el.style.translate = ""; sfx("boing"); }
      });
      el.addEventListener("pointercancel", () => { start = null; el.style.translate = ""; el.classList.remove("dragging"); });
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tryPut(el); } });
    });
    later(() => ask("tidy_intro"), 300);
  }

  /* ================= TALK WITH TEACHER: she asks, Mây answers out loud =================
     The teacher's voice is the recorded mp3 lines. Mây's answer is recorded with the microphone:
     the page listens for her voice (no speech-to-text, nothing leaves the device), then the teacher
     praises her and says the model answer. Her recordings can be played back at the end.
     No microphone (or not allowed): Mây answers, then taps "Mây trả lời rồi!". */
  const TEACHER_SVG = `<svg class="tface" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="34" r="17" fill="#6b3f26" stroke="#3a2a1f" stroke-width="3"/>
      <path d="M22 70c0-30 16-44 38-44s38 14 38 44v30H22z" fill="#6b3f26" stroke="#3a2a1f" stroke-width="3"/>
      <path d="M30 120c2-18 14-26 30-26s28 8 30 26z" fill="#ff8fab" stroke="#3a2a1f" stroke-width="3"/>
      <ellipse cx="60" cy="66" rx="27" ry="29" fill="#ffd9bd" stroke="#3a2a1f" stroke-width="3"/>
      <path d="M33 58c6-14 18-20 27-20s21 6 27 20c-10-6-20-9-27-9s-17 3-27 9z" fill="#6b3f26"/>
      <circle cx="49" cy="66" r="3.4" fill="#3a2a1f"/><circle cx="71" cy="66" r="3.4" fill="#3a2a1f"/>
      <circle cx="42" cy="76" r="4.5" fill="#ffb3c4" opacity=".8"/><circle cx="78" cy="76" r="4.5" fill="#ffb3c4" opacity=".8"/>
      <ellipse class="tmouth" cx="60" cy="81" rx="7" ry="3.2" fill="#c2405a" stroke="#3a2a1f" stroke-width="2"/>
      <path d="M86 40l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#ffc53d" stroke="#3a2a1f" stroke-width="1.6"/>
    </svg>`;

  /* microphone: one stream per page, closed when leaving (the browser's mic light goes off).
     Returns { stream } or { err: "nomic" | "denied" | "busy" } so the page can tell the parent what to do. */
  async function openMic() {
    if (!window.isSecureContext && location.protocol !== "file:") return { err: "insecure" };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return { err: "nomic" };
    try {
      return { stream: await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }) };
    } catch (e) {
      const n = e && e.name;
      return { err: n === "NotAllowedError" || n === "SecurityError" ? "denied" : n === "NotFoundError" || n === "OverconstrainedError" ? "nomic" : "busy" };
    }
  }
  const MIC_HELP = {
    denied: "Micro đang bị chặn. Bố mẹ bấm vào biểu tượng 🔒 (hoặc ⓘ) cạnh địa chỉ trang web → chọn <b>Cho phép micro</b>, rồi bấm <b>Thử lại</b>. Trên iPhone/iPad: Cài đặt → Safari → Micrô → Cho phép.",
    nomic: "Không tìm thấy micro trên máy này (hoặc trình duyệt không hỗ trợ ghi âm). Hãy dùng Chrome, Edge hoặc Safari bản mới.",
    insecure: "Trang phải được mở bằng địa chỉ https:// thì mới dùng được micro.",
    busy: "Micro đang được một ứng dụng khác dùng (Zalo, Zoom…). Tắt ứng dụng đó rồi bấm <b>Thử lại</b>.",
  };
  /* record one answer. Stops ~1.2 s after Mây stops talking, after 8 s of silence, after 12 s, or when tapped again.
     spoke = her voice was heard (or she tapped stop after talking for a moment – some tablets give no level). */
  function recordAnswer(stream, ac, onLevel) {
    let stop;
    const done = new Promise(res => {
      let src = null, an = null, buf = null;
      try {
        if (ac.state !== "running") ac.resume().catch(() => {});
        src = ac.createMediaStreamSource(stream); an = ac.createAnalyser();
        an.fftSize = 1024; src.connect(an); buf = new Float32Array(an.fftSize);
      } catch (e) { an = null; }
      const chunks = [];
      let rec;
      try { rec = new MediaRecorder(stream); } catch (e) { res({ spoke: false, blob: null, err: true }); return; }
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      const t0 = performance.now();
      let floor = 0.004, n = 0, spoke = 0, quietSince = 0, last = t0, raf = 0, ended = false, manual = false, alive = false, peak = 0;
      rec.onstop = () => {
        if (src) try { src.disconnect(); } catch (e) { /* */ }
        const blob = chunks.length ? new Blob(chunks, { type: rec.mimeType || "audio/webm" }) : null;
        const len = performance.now() - t0;
        // no level from the analyser (Safari before the first tap, some Android): trust the length of the recording
        const heard = spoke >= 200 || (manual && len > 900) || (!alive && blob && blob.size > 3000 && len > 1500);
        res({ spoke: !!heard, blob, len, peak });
      };
      stop = (byHand) => {
        if (ended) return; ended = true; manual = !!byHand;
        cancelAnimationFrame(raf); clearInterval(watch); onLevel(0, 0);
        try { rec.state !== "inactive" ? rec.stop() : rec.onstop(); } catch (e) { res({ spoke: false, blob: null }); }
      };
      const tick = now => {
        const t = now - t0;
        let rms = 0;
        if (an) {
          an.getFloatTimeDomainData(buf);
          let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
          rms = Math.sqrt(sum / buf.length);
          if (rms > 0.0005) alive = true;
        }
        const dt = now - last; last = now;
        if (t < 300) { floor = (floor * n + rms) / ++n; } // room noise
        const loud = t >= 300 && rms > Math.max(0.01, floor * 2.2);
        peak = Math.max(peak, rms);
        onLevel(Math.min(1, rms / 0.08), t);
        if (loud) { spoke += dt; quietSince = 0; } else if (spoke && !quietSince) quietSince = now;
        if ((spoke >= 200 && quietSince && now - quietSince > 1200) || (!spoke && alive && t > 8000) || (!alive && t > 6000) || t > 12000) { stop(false); return; }
        raf = requestAnimationFrame(tick);
      };
      // requestAnimationFrame pauses in a background tab: a timer keeps the time limit
      const watch = setInterval(() => { if (performance.now() - t0 > 12500) stop(false); }, 500);
      rec.start(250); raf = requestAnimationFrame(tick);
    });
    return { done, stop: () => stop && stop(true) };
  }

  /* the questions: hello, two small-talk questions, then questions from the lesson */
  function talkItems(n) {
    const T = L.TEACHER, age = L.save.age;
    const items = [{ q: T.hello.q, a: T.hello.a, pic: null }];
    shuffle(T.chat).slice(0, 2).forEach(x => items.push({ q: x.q, a: x.id === "age" ? T.ages[age] || null : x.a, pic: x.id === "feel" ? "happy" : null }));
    const groups = ctx.qa.map(qa => {
      if (qa.type === "say") return shuffle(qa.lines).map(t => ({ q: t, a: t, pic: qa.pic, repeat: true }));
      if (qa.type === "ask") return shuffle(qa.items).map(id => { const x = L.qaLines(qa, id); return { q: x.q, a: x.a, pic: id }; });
      if (qa.type === "yesno") return shuffle(qa.items).map(id => { const x = L.qaLines(qa, id); return { q: x.q, a: x.yes, pic: id }; });
      return []; // "Point to …" needs a finger, not a voice
    }).filter(g => g.length);
    const lesson = [];
    for (let g = shuffle(groups), k = 0; lesson.length < n && g.some(x => x.length); k++) {
      const it = g[k % g.length].shift();
      if (it && !lesson.some(x => x.q === it.q && x.a === it.a)) lesson.push(it);
    }
    return items.concat(shuffle(lesson));
  }

  function teacher(opts = {}) {
    const id = pageId, T = L.TEACHER;
    const title = opts.title || ["Talk with teacher", "Nói chuyện với cô giáo"];
    const ageChips = () => Object.keys(T.ages).map(a => `<button class="chip age" data-age="${a}" aria-pressed="${String(+a === L.save.age)}">${a}<small>tuổi</small></button>`).join("");
    view.innerHTML = `
      ${head(title[0], title[1])}
      <section class="talk panel" id="talk">
        <div class="talk-teacher">
          <div class="tbox" id="tbox">${TEACHER_SVG}</div>
          <p class="tname">Ms. Sunny</p>
        </div>
        <div class="talk-main" id="tmain">
          <div class="t-bubble"><b>Hello Mây!</b><span>Cô giáo hỏi, Mây bấm nút 🎤 to màu xanh rồi trả lời bằng giọng nói nhé.</span></div>
          <div class="age-row"><span>Mây mấy tuổi?</span>${ageChips()}</div>
          <button class="btn green big" id="startTalk">🎤 Bắt đầu</button>
          <p class="talk-note">Bấm Bắt đầu rồi chọn <b>Cho phép</b> khi trình duyệt hỏi dùng micro. Giọng của Mây chỉ được ghi tạm trên máy này để nghe lại, không gửi đi đâu, và sẽ mất khi rời trang.</p>
        </div>
      </section>`;
    const tbox = $("#tbox"), main = $("#tmain");
    $$(".chip.age").forEach(c => c.onclick = () => {
      L.save.age = +c.dataset.age; L.persist(); sfx("pop");
      $$(".chip.age").forEach(x => x.setAttribute("aria-pressed", String(x === c)));
    });
    /* the teacher talks; false only when the page was left (a skipped line does not stop the lesson) */
    const talk = async (...keys) => { tbox.classList.add("talking"); await say(...keys); tbox.classList.remove("talking"); return alive(id); };

    let stream = null, ac = null, cur = null, mine = null;
    const urls = [];
    onLeave(() => {
      if (cur) cur.stop();
      if (mine) mine.pause();
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (ac) ac.close().catch(() => {});
      L.micMode(false); L.resumeMusic();
      if (!opts.keepUrls) urls.forEach(u => URL.revokeObjectURL(u));
    });

    async function start(withMic) {
      main.innerHTML = `<p class="talk-wait">🎤 …</p><p class="talk-note">Đang mở micro – nếu trình duyệt hỏi, bấm <b>Cho phép</b>.</p>`;
      if (withMic) {
        // inside the tap: the audio context and the iPhone audio session must be set up before waiting
        L.micMode(true);
        if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume().catch(() => {}); } catch (e) { ac = null; } }
        const r = await openMic();
        if (!alive(id)) { if (r.stream) r.stream.getTracks().forEach(t => t.stop()); return; }
        if (r.err || !ac) { L.micMode(false); return micProblem(r.err || "nomic"); }
        stream = r.stream;
      }
      L.pauseMusic();
      run(talkItems(opts.n || 4));
    }
    function micProblem(err) {
      main.innerHTML = `
        <div class="t-bubble mic-problem"><b>Cô chưa nghe được Mây 🙉</b><span>${MIC_HELP[err] || MIC_HELP.nomic}</span></div>
        <div class="talk-end">
          ${err !== "insecure" && err !== "nomic" ? `<button class="btn green" id="retryMic">🎤 Thử lại</button>` : ""}
          <button class="btn blue" id="noMic">${I.next} Nói không cần micro</button>
        </div>`;
      if ($("#retryMic")) $("#retryMic").onclick = () => start(true);
      $("#noMic").onclick = () => start(false);
    }
    $("#startTalk").onclick = () => start(true);

    /* the 🎤 button: ready at once (a tap stops the teacher), stops by itself when Mây stops talking, or on a second tap */
    function micTurn(btn, label, ring, timer, onStart) {
      return new Promise(res => {
        let state = "ready", nudge = 0;
        const set = (st, text) => { state = st; btn.dataset.state = st; label.innerHTML = text; };
        set("ready", "Bấm vào đây rồi nói");
        const nudgeLater = () => { clearTimeout(nudge); nudge = later(() => { if (state === "ready" && alive(id)) talk("t_tap_mic"); }, 10000); };
        nudgeLater();
        btn.onclick = async () => {
          if (state === "ready") {
            clearTimeout(nudge); hush(); onStart();
            if (ac && ac.state !== "running") ac.resume().catch(() => {});
            set("rec", "🔴 Mây nói đi… <small>(bấm lần nữa để dừng)</small>"); sfx("pop");
            cur = recordAnswer(stream, ac, (v, t) => {
              ring.style.setProperty("--lv", v.toFixed(2));
              if (timer) timer.textContent = t ? `${Math.floor(t / 1000)}s` : "";
            });
            const r = await cur.done; cur = null;
            if (!alive(id)) return res(null);
            set("done", r.spoke ? "✔ Cô nghe rồi!" : "");
            res(r);
          } else if (state === "rec" && cur) cur.stop();
        };
      });
    }
    /* play Mây's own voice back, so she knows it was recorded */
    const playMine = url => new Promise(res => {
      if (mine) mine.pause();
      mine = new Audio(url);
      const end = () => { clearTimeout(t); res(); };
      const t = setTimeout(end, 9000);
      mine.onended = end; mine.onerror = end;
      mine.play().catch(end);
    });

    async function run(items) {
      const answers = [];
      if (!(await talk(opts.intro || "t_intro"))) return;
      for (let k = 0; k < items.length; k++) {
        const it = items[k];
        const qKey = slug(it.q), aKey = it.a ? slug(it.a) : null;
        main.innerHTML = `
          <div class="t-bubble"><b>${it.repeat ? "Can you say it?" : it.q}</b>${it.repeat ? `<span>${it.q}</span>` : ""}</div>
          ${it.pic ? `<div class="talk-pic" style="--edge:${W[it.pic] ? W[it.pic].edge : "#ffc53d"}"><img src="${img(it.pic)}" alt=""></div>` : ""}
          <div class="m-bubble" id="mb"><span class="who" aria-hidden="true">🧒</span><span class="m-text" id="mt">${it.a ? `<span class="hint-text">${it.a}</span>` : "…"}</span></div>
          <div class="talk-ctl">
            <button class="btn round white" id="tq" aria-label="Hear the question again">${I.sound}</button>
            ${stream
              ? `<button class="mic" id="mic" data-state="ready" aria-label="Record Mây's answer"><span class="mic-ring" id="ring"></span><span class="mic-ico" aria-hidden="true">🎤</span><span class="mic-time" id="micTime"></span></button>`
              : `<button class="btn green big" id="said">${I.check} Mây trả lời rồi!</button>`}
            ${aKey ? `<button class="btn round white" id="th" aria-label="Hear the answer">💡</button>` : ""}
          </div>
          ${stream ? `<p class="mic-say" id="micSay" aria-live="polite"></p>` : ""}
          <div class="talk-progress">${items.map((_, j) => `<i class="${j < k ? "on" : j === k ? "now" : ""}"></i>`).join("")}</div>`;
        const mb = $("#mb"), mt = $("#mt");
        const ask = () => it.repeat ? talk("t_repeat", qKey) : talk(qKey);
        let recording = false;
        $("#tq").onclick = () => { if (!recording) ask(); };
        if ($("#th")) $("#th").onclick = () => { if (!recording) { mb.classList.add("show"); talk(aKey); } };

        let score = 0, blob = null;
        if (stream) {
          // the 🎤 works while the teacher is still asking: tapping it stops her and starts recording
          for (let tryN = 0; tryN < 2; tryN++) {
            const turn = micTurn($("#mic"), $("#micSay"), $("#ring"), $("#micTime"), () => { recording = true; });
            if (tryN === 0) ask(); // not awaited
            const r = await turn;
            recording = false;
            if (!r) return;
            if (r.spoke) { score = tryN ? 0.5 : 1; blob = r.blob; break; }
            if (r.blob && r.blob.size > 3000) blob = r.blob;
            mb.classList.add("show");
            $("#micSay").innerHTML = "Cô chưa nghe rõ – Mây nói to hơn nhé!";
            if (tryN === 0 && !(await talk("t_repeat", aKey || "t_turn"))) return;
          }
        } else {
          ask();
          const said = $("#said");
          await new Promise(res => { said.onclick = res; });
          if (!alive(id)) return;
          hush(); score = 1;
        }
        mb.classList.add("show");
        const ans = { q: it.q, a: it.a, score, url: null };
        if (blob) {
          ans.url = URL.createObjectURL(blob); urls.push(ans.url);
          mt.insertAdjacentHTML("beforeend", ` <button class="play-me" data-u="${ans.url}" aria-label="Play Mây's answer">▶</button>`);
          // the first answers: Mây hears herself (then only on the ▶ button, to keep the lesson short)
          if (k < 2 || !score) { if (!(await talk("t_yourvoice"))) return; await playMine(ans.url); if (!alive(id)) return; }
        }
        answers.push(ans);
        if (score) {
          sfx("good"); addStar(1, mb); restart(mb, "pop"); L.floaters(mb, "e_heart", 3);
          if (!(await talk(k === 0 ? "t_good" : praise(), ...(aKey && !it.repeat ? [aKey] : [])))) return;
        } else if (!(await talk("t_together", aKey || "t_turn"))) return;
        await wait(300);
        if (!alive(id)) return;
      }
      L.save.talks = (L.save.talks || 0) + 1;
      L.save.spoken = (L.save.spoken || 0) + answers.filter(x => x.score).length;
      L.persist();
      if (opts.onDone) { opts.onDone(answers); return; }
      finish("teacher");
      main.innerHTML = `
        <div class="t-bubble"><b>Goodbye, Mây!</b><span>Mây nói chuyện với cô giỏi lắm!</span></div>
        ${voiceList(answers)}
        <div class="talk-end">
          <button class="btn pink" id="again">${I.again} Nói lại</button>
          <a class="btn blue" href="${ctx.back}">${I.check} Xong</a>
        </div>`;
      $("#again").onclick = () => render(() => teacher(opts));
      L.floaters(main, "e_glowstar", 6);
      talk("t_bye");
    }
    playRecordings();
  }
  /* Mây's recordings: a list of ▶ rows; one click handler per page */
  const voiceList = answers => answers.some(x => x.url) ? `<div class="my-voice"><h3>Nghe lại giọng của Mây</h3>${answers.filter(x => x.url).map(x => `
    <button class="voice-row" data-u="${x.url}"><span class="vr-play" aria-hidden="true">▶</span><span><b>${x.q}</b><small>${x.a || ""}</small></span></button>`).join("")}</div>` : "";
  function playRecordings() {
    let mine = null;
    listen(view, "click", e => {
      const b = e.target.closest("[data-u]");
      if (!b) return;
      hush(); if (mine) mine.pause();
      mine = new Audio(b.dataset.u); mine.play().catch(() => {});
    });
    onLeave(() => { if (mine) mine.pause(); });
  }

  /* ================= LETTERS & SOUNDS quiz (test part): hear the sound, tap the letter ================= */
  function letterQuiz(opts) {
    const id = pageId, lts = opts.letters;
    const rounds = shuffle([...lts, ...lts]).slice(0, Math.max(3, Math.min(4, lts.length * 2)));
    const log = [];
    let n = 0;
    view.innerHTML = `
      ${head(opts.title[0], opts.title[1])}
      <div class="find-top">
        <button class="ear" aria-label="Listen again">${I.sound}</button>
        <div class="progress" aria-label="Progress">${rounds.map(() => `<i>${I.star}</i>`).join("")}</div>
      </div>
      <div id="qz" class="qz"></div>`;
    const box = $("#qz"), ear = $(".ear");
    function next() {
      if (n >= rounds.length) { opts.onDone({ got: log.filter(x => x.ok).length, total: rounds.length, log }); return; }
      const lt = LETTERS[rounds[n]];
      const hear = () => say(lt.sound, "q_letter");
      ear.onclick = hear;
      box.innerHTML = `<div class="choices letters" data-n="${lts.length}">${shuffle(lts).map(x => `<button class="choice letter-choice" data-l="${x}" style="color:${LETTERS[x].color}" aria-label="Letter ${x}">${x}${LETTERS[x].low}</button>`).join("")}</div>`;
      let misses = 0;
      $$(".choice", box).forEach(c => c.onclick = async () => {
        if (c.disabled) return;
        if (c.dataset.l === lt.up) {
          $$(".choice", box).forEach(x => { x.disabled = true; });
          c.classList.add("right"); sfx("good");
          log.push({ id: "letter_" + lt.up, ok: misses === 0 });
          if (!misses) { $$(".progress i")[n].classList.add("got"); addStar(1, c); }
          await say(lt.up === "S" ? "a_letter" : "a_letter_" + lt.up, praise());
          if (!alive(id)) return;
          n++; later(next, 300);
        } else { misses++; sfx("bad"); restart(c, "wrong"); c.disabled = true; say(encourage(), lt.sound); }
      });
      hear();
    }
    next();
  }

  /* ================= TESTS: the school's test calendar, practice and a full test with a report ================= */
  const EXAMS = L.EXAMS || [];
  const examOf = id => EXAMS.find(x => x.id === id);
  /* the test shown on Home: the next one, or the last one until a week after its result */
  const homeExam = () => EXAMS.find(x => TODAY <= plusDays(x.days[x.days.length - 1].d, 7));
  const examWeeks = ex => WEEKS.filter(wk => !wk.pre && wk.from < ex.upTo);
  function examCtx(ex) {
    const wks = examWeeks(ex);
    const fresh = uniqEn(wks.flatMap(wk => wk.fresh).map(id => W[id]));
    return { scope: ex.id, exam: ex, back: "#test/" + ex.id, backLabel: "Test", fresh, words: fresh, qa: wks.flatMap(wk => wk.qa) };
  }
  const DOW = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const dmy = d => `${+d.slice(8)}/${+d.slice(5, 7)}`;
  const SKILLS = {
    vocab:   { en: "Vocabulary", vi: "Từ vựng – nghe từ, chọn hình", icon: "📖" },
    listen:  { en: "Listening",  vi: "Nghe hiểu câu hỏi, chọn câu trả lời", icon: "👂" },
    letters: { en: "Letters & sounds", vi: "Chữ cái và âm", icon: "🔤" },
    speak:   { en: "Speaking",   vi: "Nói – trả lời cô giáo bằng giọng nói", icon: "🗣️" },
  };
  const grade = p => p >= 0.85 ? { stars: 3, vi: "Giỏi", cls: "good" } : p >= 0.6 ? { stars: 2, vi: "Khá", cls: "ok" } : { stars: 1, vi: "Cần ôn thêm", cls: "low" };
  const starRow = n => `<span class="rstars">${[1, 2, 3].map(k => `<i class="${k <= n ? "on" : ""}">${I.star}</i>`).join("")}</span>`;

  function examPage(ex) {
    const K = L.EXAM_KINDS, base = "#test/" + ex.id;
    const lastTest = ex.days.filter(d => d.kind !== "result").pop().d;
    const result = ex.days.find(d => d.kind === "result");
    const state = TODAY > lastTest ? (result && TODAY < result.d ? `Đã thi xong 🎉 Kết quả dự kiến ngày ${dmy(result.d)}.` : "Đã thi xong 🎉 Mây vẫn có thể ôn lại bài.")
      : TODAY < ex.days[0].d ? "Sắp thi – mình ôn bài mỗi ngày nhé!" : "Đang trong tuần thi – cố lên Mây!";
    const wks = examWeeks(ex);
    const hist = ((L.save.tests || {})[ex.id] || []).slice(-5).reverse();
    view.innerHTML = `
      ${head(ex.en, `${ex.vi} · ${ex.cls}`, "#home")}
      <section class="panel exam-head"><p class="exam-state">${state}</p>
        <p class="exam-cover">Ôn ${wks.length} tuần học: ${MONTHS.filter(m => wks.some(wk => wk.month === m.id)).map(m => m.vi).join(", ")} · ${ctx.fresh.length} từ</p></section>
      <a class="full-test" href="${base}/full">
        <span class="ft-icon" aria-hidden="true">🏅</span>
        <span class="ft-text"><b>Bài kiểm tra tổng hợp</b><span>Full test · Từ vựng · Nghe · ${letterSet(ex).length ? "Chữ cái · " : ""}Nói – có bảng đánh giá cho bố mẹ</span></span>
        <span class="tw-go" aria-hidden="true">${I.next}</span>
      </a>
      ${hist.length ? `<h2 class="step-title">Kết quả các lần làm bài <small>Results</small></h2>
      <div class="hist">${hist.map((h, k) => `<button class="hist-row" data-k="${k}"><b>${dmy(h.d)}</b>${Object.keys(SKILLS).filter(s => h.p[s] !== undefined).map(s => `<span title="${SKILLS[s].en}">${SKILLS[s].icon} ${Math.round(h.p[s] * 100)}%</span>`).join("")}<strong>${Math.round(h.all * 100)}%</strong></button>`).join("")}</div>` : ""}
      <h2 class="step-title">Ôn từng phần <small>Practice</small></h2>
      <nav class="steps">
        ${tile(base + "/words", 1, "Words", "Xem lại từ", emojiArt("📖"), L.isDone(ex.id, "words"))}
        ${tile(base + "/mix", 2, "Mock test", "Thi thử – nghe và chọn", emojiArt("📝"), L.isDone(ex.id, "mix"))}
        ${tile(base + "/teacher", 3, "Speaking test", "Thi nói với cô giáo", emojiArt("👩‍🏫"), L.isDone(ex.id, "teacher"))}
      </nav>
      <h2 class="step-title">Lịch thi <small>Test calendar</small></h2>
      <div class="exam-cal">${ex.days.map(d => {
        const dt = new Date(d.d + "T12:00:00"), k = K[d.kind];
        const when = d.d < TODAY ? "past" : d.d === TODAY ? "today" : "next";
        return `<div class="exam-day ${d.kind} ${when}"><span class="ed-date"><small>${DOW[dt.getDay()]}</small>${dt.getDate()}/${dt.getMonth() + 1}</span><b>${k.en}</b><span>${k.vi}</span></div>`;
      }).join("")}</div>`;
    $$(".hist-row").forEach(b => b.onclick = () => render(() => examReport(ex, hist[+b.dataset.k], false)));
  }
  const letterSet = ex => [...new Set(examWeeks(ex).map(wk => wk.letter).filter(x => x && LETTERS[x]))];

  /* the full test: 4 parts in a row, then a report card */
  function fullTest(ex) {
    const letters = letterSet(ex);
    const parts = [
      { k: "vocab", run: done => quiz("find", { n: 10, title: ["Phần 1 · Vocabulary", "Từ vựng – nghe và chọn hình"], onDone: done }) },
      { k: "listen", run: done => quiz("qa", { n: 8, title: ["Phần 2 · Listening", "Nghe câu hỏi – chọn câu trả lời"], onDone: done }) },
      ...(letters.length ? [{ k: "letters", run: done => letterQuiz({ letters, title: ["Phần 3 · Letters", "Nghe âm – chọn chữ cái"], onDone: done }) }] : []),
      { k: "speak", run: done => teacher({ title: [`Phần ${letters.length ? 4 : 3} · Speaking`, "Cô hỏi – Mây trả lời"], intro: "t_speak", n: 5, keepUrls: true, onDone: done }) },
    ];
    const res = { d: TODAY, p: {}, log: [], voice: [] };
    view.innerHTML = `
      ${head("Bài kiểm tra tổng hợp", `${ex.en} · ${parts.length} phần · khoảng 10 phút`)}
      <section class="panel ft-intro">
        <ol class="ft-parts">${parts.map(p => `<li><span aria-hidden="true">${SKILLS[p.k].icon}</span><b>${SKILLS[p.k].en}</b><small>${SKILLS[p.k].vi}</small></li>`).join("")}</ol>
        <p class="talk-note">Bố mẹ ngồi cạnh Mây nhé. Phần Nói cần micro. Làm xong sẽ có bảng đánh giá từng kỹ năng và từng chủ đề.</p>
        <button class="btn green big" id="go">${I.next} Bắt đầu</button>
      </section>`;
    $("#go").onclick = async () => { await say("test_start"); step(0); };
    function step(i) {
      if (i >= parts.length) {
        const vals = Object.values(res.p);
        res.all = vals.reduce((a, b) => a + b, 0) / vals.length;
        const save = L.save.tests || (L.save.tests = {});
        (save[ex.id] = save[ex.id] || []).push({ d: res.d, p: res.p, all: res.all, log: res.log });
        if (save[ex.id].length > 10) save[ex.id].shift();
        finish("full"); L.persist();
        render(() => examReport(ex, res, true));
        return;
      }
      const p = parts[i];
      render(() => p.run(out => {
        if (p.k === "speak") {
          res.p.speak = out.length ? out.reduce((a, x) => a + x.score, 0) / out.length : 0;
          res.voice = out;
        } else {
          res.p[p.k] = out.total ? out.got / out.total : 0;
          out.log.forEach(x => res.log.push({ ...x, part: p.k }));
        }
        step(i + 1);
      }));
    }
  }

  /* the report card: each skill, each lesson topic, the words to practise */
  function examReport(ex, res, fresh) {
    const wks = examWeeks(ex);
    const topicOf = wid => wks.find(wk => wk.all.includes(wid) || wk.qa.some(q => q.items && q.items.includes(wid)));
    const topics = wks.map(wk => {
      const rows = (res.log || []).filter(x => topicOf(x.id) === wk);
      return { wk, n: rows.length, ok: rows.filter(x => x.ok).length };
    }).filter(t => t.n).sort((a, b) => a.ok / a.n - b.ok / b.n);
    const missed = uniqEn((res.log || []).filter(x => !x.ok && W[x.id]).map(x => W[x.id]));
    const skills = Object.keys(SKILLS).filter(s => res.p[s] !== undefined);
    const best = skills.slice().sort((a, b) => res.p[b] - res.p[a])[0], weak = skills.slice().sort((a, b) => res.p[a] - res.p[b])[0];
    const all = grade(res.all);
    view.innerHTML = `
      ${head("Bảng đánh giá", `${ex.en} · làm bài ngày ${dmy(res.d)}`, "#test/" + ex.id)}
      <section class="panel report-top ${all.cls}">
        <div class="rt-score"><b>${Math.round(res.all * 100)}%</b>${starRow(all.stars)}<span>${all.vi}</span></div>
        <p class="rt-comment">Mây làm tốt nhất phần <b>${SKILLS[best].vi.split(" – ")[0]}</b>.${weak !== best && res.p[weak] < 0.85 ? ` Nên ôn thêm phần <b>${SKILLS[weak].vi.split(" – ")[0]}</b>.` : " Tất cả các phần đều tốt!"}</p>
      </section>
      <h2 class="step-title">Từng kỹ năng <small>Skills</small></h2>
      <div class="skill-cards">${skills.map(s => { const lv = grade(res.p[s]); return `
        <div class="skill-card ${lv.cls}"><span class="sk-icon" aria-hidden="true">${SKILLS[s].icon}</span>
          <b>${SKILLS[s].en}</b><small>${SKILLS[s].vi}</small>
          <div class="sk-bar"><i style="width:${Math.round(res.p[s] * 100)}%"></i></div>
          <span class="sk-val">${Math.round(res.p[s] * 100)}% · ${lv.vi}</span>${starRow(lv.stars)}</div>`; }).join("")}</div>
      ${skills.includes("speak") ? `<p class="talk-note">Phần Nói được tính theo việc Mây có trả lời bằng giọng nói hay không (trả lời ngay: đủ điểm, sau khi cô nhắc: nửa điểm). Bố mẹ nghe lại bản ghi bên dưới để xem phát âm.</p>` : ""}
      ${topics.length ? `<h2 class="step-title">Từng chủ đề <small>Topics – chủ đề yếu nhất ở trên</small></h2>
      <div class="topic-list">${topics.map(t => { const p = t.ok / t.n, lv = grade(p); return `
        <a class="topic-row ${lv.cls}" href="#w/${t.wk.id}"><img src="${img(t.wk.cover)}" alt=""><span><b>${t.wk.en}</b><small>${t.wk.vi} · ${monthOf(t.wk.month).vi}</small></span><em>${t.ok}/${t.n}</em>${starRow(lv.stars)}</a>`; }).join("")}</div>` : ""}
      ${missed.length ? `<h2 class="step-title">Từ cần ôn <small>Words to practise – chạm để nghe</small></h2>
      <div class="rv-pics">${missed.map(w => `<button class="mini" data-w="${w.id}" aria-label="${w.en}"><img src="${img(w.id)}" alt=""><b>${w.en}</b></button>`).join("")}</div>` : ""}
      ${fresh ? voiceList(res.voice || []) : ""}
      <div class="talk-end report-end">
        <a class="btn pink" href="#test/${ex.id}/full">${I.again} Làm lại</a>
        <a class="btn blue" href="#test/${ex.id}">${I.check} Xong</a>
      </div>`;
    $$(".mini[data-w]").forEach(b => b.onclick = () => { restart(b, "boing"); say("w_" + b.dataset.w); });
    if (fresh) {
      playRecordings();
      onLeave(() => (res.voice || []).forEach(x => x.url && URL.revokeObjectURL(x.url)));
      L.floaters(view, "e_glowstar", 8); sfx("fanfare");
      later(() => say("test_done"), 400);
    }
  }

  /* ---------- router ----------
     #home  #stickers  #care  #review  #review/<activity|weak>  #report  #test/<exam>  #test/<exam>/<words|mix|teacher|full>
     #w/<week>  #w/<week>/<activity>   #m/<month>  #m/<month>/<activity>   #play/<game>  #play/hunt/<map> */
  const ACTS = {
    words: () => words(), find: () => quiz("find"), qa: () => quiz("qa"), mix: () => quiz("mix"), say: sayIt,
    letter, explore, gingerbread, tidy: () => tidy(), toybox: toyBox, pack, moon, taphear, bubbles, match3, shadow, memory, copy: copyCards, numbers,
    teacher: () => ctx.exam ? teacher({ title: ["Speaking test", "Thi nói – cô hỏi, Mây trả lời"], intro: "t_speak", n: 6 }) : teacher(),
    peekaboo: match3, // Peekaboo was replaced by Match 3 (old links)
  };
  const OLD_GAMES = ["taphear", "bubbles", "match3", "peekaboo", "shadow", "memory", "copy", "numbers"];
  function resolve(hash) {
    const [a, b, c] = hash.split("/");
    if ([a, b, c].some(x => OFF.has(x) || (x === "peekaboo" && OFF.has("match3")))) { ctx = playCtx(); return ["home", home]; } // turned-off games
    if (a === "w") {
      const wk = WEEKS.find(x => x.id === b);
      if (wk && (!c || ACTS[c])) { ctx = weekCtx(wk); return c ? [c, ACTS[c]] : ["week", () => weekPage(wk)]; }
    }
    if (a === "m") {
      const m = monthOf(+b);
      if (m && (!c || ACTS[c])) { ctx = monthCtx(m); return c ? [c, ACTS[c]] : ["month", () => monthPage(m)]; }
    }
    if (a === "review") {
      if (c === undefined && b === "weak") { ctx = weakCtx(); return ["weak", () => quiz("find", { n: 10, title: ["Practise", "Luyện từ chưa nhớ – nghe và chọn"] })]; }
      ctx = reviewAllCtx();
      if (b === "mix") { ctx.back = "#home"; ctx.backLabel = "Home"; }
      return b && ACTS[b] && !OFF.has(b) ? [b, ACTS[b]] : ["review", reviewPage];
    }
    if (a === "report") { ctx = playCtx(); return ["report", report]; }
    if (a === "test") {
      const ex = examOf(b) || homeExam() || EXAMS[EXAMS.length - 1];
      if (ex) {
        ctx = examCtx(ex);
        if (c === "full") return ["full", () => fullTest(ex)];
        return c && ["words", "mix", "teacher"].includes(c) ? [c, ACTS[c]] : ["test", () => examPage(ex)];
      }
    }
    ctx = playCtx();
    if (a === "play" && b === "hunt") { const m = huntMap(c); return m ? ["hunt", () => hunt(m)] : ["hunt-maps", huntMaps]; }
    if (a === "play" && OLD_GAMES.includes(b)) return [b, ACTS[b]];
    if (OLD_GAMES.includes(a)) return [a, ACTS[a]]; // links from the old version
    const oldWeek = WEEKS.find(x => x.extra.includes(a));
    if (oldWeek) { ctx = weekCtx(oldWeek); return [a, ACTS[a]]; }
    if (a === "stickers") return ["stickers", stickers];
    if (a === "care") return ["care", () => care()];
    return ["home", home];
  }
  function render(fn) {
    cleaners.forEach(f => { try { f(); } catch (e) { /* */ } });
    cleaners = []; pageId++;
    fn();
    buddy.bind(view);
  }
  let leaving = false;
  function route() {
    leaving = false;
    hush(); L.closeCelebrate(); L.startSession();
    const [page, fn] = resolve((location.hash || "#home").slice(1));
    document.body.dataset.page = page;
    render(fn);
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }
  // Leaving a page: Bunny says bye, then we go back one level
  document.addEventListener("click", e => {
    const back = e.target.closest(".back");
    if (!back) return;
    e.preventDefault();
    if (leaving) return;
    leaving = true;
    const to = back.getAttribute("href") || "#home";
    buddy.mood("sleep", 0); buddy.say("Bye bye!", 900); say("bye");
    setTimeout(() => { if (location.hash === to) route(); else location.hash = to; }, 700);
  });
  L.mountHeader();
  addEventListener("hashchange", route);
  route();
  L.showGate(() => {
    buddy.mood("wave", 2000); buddy.say("What shall we learn?", 2600);
    if ((location.hash || "#home") === "#home") say("what_play");
  });
})();
