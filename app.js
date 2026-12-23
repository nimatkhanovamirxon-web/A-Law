{
const $ = s => document.querySelector(s), view = $("#view"), KEY = "qomus-v1";
let S = { lang: (navigator.language || "").startsWith("ru") ? "ru" : (navigator.language || "").startsWith("uz") ? "uz" : "en", ans: {}, flag: {}, guide: {}, video: {}, task: {}, cards: {}, deck: {}, notes: {}, hist: [], test: null };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const LI = { en: 0, ru: 1, uz: 2 };
let li = LI[S.lang] ?? 0;
const L = p => p[li], T = (en, ru, uz) => li === 2 ? uz ?? uzText(en) : li ? ru : en;
const Q = Object.fromEntries(QUESTIONS.map(q => [q[0], { id: q[0], unit: q[1], cite: q[2], ok: q[3], stem: [q[4], q[7], UZ_Q[q[0]][0]], opts: [q[5], q[8], UZ_Q[q[0]][1]], exp: [q[6], q[9], UZ_Q[q[0]][2]] }]));
const QL = Object.values(Q), U = Object.fromEntries(UNITS.map(u => [u.id, u]));
const MON = { January: ["января", "yanvar"], April: ["апреля", "aprel"], July: ["июля", "iyul"], November: ["ноября", "noyabr"], December: ["декабря", "dekabr"] };
const cite = c => c.split("; ").map(x => { // "Civil Code 27" becomes "Civil Code, art. 27" in the page's language
  const w = LAWS.find(l => x.startsWith(l[0]));
  if (w) { const n = x.slice(w[0].length).trim(), many = /[–,]/.test(n); return w[li + 1] + (n ? li === 2 ? ", " + n + (many ? "-moddalar" : "-modda") : li ? ", ст.\u00a0" + n : ", art.\u00a0" + n : ""); }
  const d = x.match(/^(\d+) (\w+) (\d+)$/);
  if (d && li) return li === 2 ? `${d[3]}-yil ${d[1]}-${MON[d[2]][1]}` : `${d[1]} ${MON[d[2]][0]} ${d[3]}`;
  const o = { "Law on normative legal acts": ["Закон о нормативно-правовых актах", "Normativ-huquqiy hujjatlar to‘g‘risidagi Qonun"], "UN Charter": ["Устав ООН", "BMT Ustavi"], "Theory": ["Теория права", "Huquq nazariyasi"], "Referendum 2023": ["Референдум 2023 года", "2023-yilgi referendum"], "CRC, Art. 1": ["Конвенция о правах ребёнка, ст. 1", "Bola huquqlari to‘g‘risidagi konvensiya, 1-modda"] }[x];
  return li && o ? o[li - 1] : li ? x.replace("ZRU", li === 2 ? "O‘RQ" : "ЗРУ") : x;
}).join("; ");
const lexDoc = p => `https://lex.uz/${S.lang}/docs/${p[li === 2 ? 1 : 0]}`;
const lexUrl = c => { const w = LAWS.find(l => c.startsWith(l[0])); return w ? lexDoc(LEX[w[0]]) : ""; };
const citeLink = c => { const h = lexUrl(c); return h ? `<a href="${h}">${cite(c)}</a>` : cite(c); };
const confirmTag = c => /^(UN Charter|CRC)|10 December 1948|16 December 1966|20 November 1989/.test(c) ? `<a class="q" href="https://www.un.org">${T("confirm on un.org", "сверьте на un.org", "un.org da tekshiring")}</a>` : `<a class="q" href="${lexUrl(c) || "https://lex.uz"}">${T("confirm on lex.uz", "сверьте на lex.uz")}</a>`;
const num = p => li === 2 ? p.replace("ZRU", "O‘RQ") : li ? p.replace("ZRU", "ЗРУ") : p;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return n + " " + (d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 11 || h > 14) ? b : c); };
const nQ = n => T(n + (n === 1 ? " question" : " questions"), plural(n, "вопрос", "вопроса", "вопросов"), n + " ta savol");

/* ---- saving: this browser first, then the signed-in viewer's private record when available ---- */
let cloud = null, cloudT = 0, busy = false, again = false;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  if (cloud) { clearTimeout(cloudT); cloudT = setTimeout(push, 1500); }
}
const synced = () => { const { lang, test, recent, mus, fx, snd, vox, sp, ...r } = S; return JSON.parse(JSON.stringify(r)); };
async function push() { if (busy) { again = true; return; } busy = true; try { await cloud.set(synced()); } catch (e) {} busy = false; if (again) { again = false; push(); } }
function merge(r) {
  for (const k of ["ans", "flag", "guide", "video", "task", "cards", "deck", "notes"]) for (const [id, v] of Object.entries(r[k] || {})) if (!S[k][id] || (v.t || 0) > (S[k][id].t || 0)) S[k][id] = JSON.parse(JSON.stringify(v));
  const seen = new Set(S.hist.map(h => h.t)); S.hist = S.hist.concat((r.hist || []).filter(h => !seen.has(h.t))).sort((a, b) => a.t - b.t).slice(-60);
}
(async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const doc = db.doc("data/users/" + id + "/progress"), snap = await doc.get();
    if (snap.metadata?.fromCache) return;
    if (snap.exists) merge(snap.data());
    cloud = doc; save();
    if (["home", "progress", "curriculum"].includes(location.hash.slice(1) || "home")) render(true);
  } catch (e) {}
})();

/* ---- progress maths ---- */
const unitQ = id => QL.filter(q => q.unit === id);
const answered = qs => qs.filter(q => S.ans[q.id]), right = qs => qs.filter(q => S.ans[q.id]?.ok);
const flagged = id => !!S.flag[id]?.on;
function unitPct(id) { // guide read 25%, correct answers 75%
  const qs = unitQ(id); return Math.round((S.guide[id]?.on ? 25 : 0) + 75 * right(qs).length / qs.length);
}

const norm = s => s.toLowerCase().replace(/ё/g, "е").replace(/['`‘’ʻʼ]/g, "‘");

/* ---- views ---- */
const NAV = [["curriculum", "Curriculum", "Программа"], ["guides", "Study guides", "Конспекты"], ["qbank", "Question bank", "Тесты"], ["assignments", "Assignments", "Задания"], ["videos", "Video lessons", "Видеоуроки"], ["cards", "Flashcards", "Карточки"], ["constitution", "Law library", "Законы"], ["progress", "Progress", "Прогресс"]];
const parent = { q: "qbank", slides: "curriculum", guide: "guides", video: "videos", task: "assignments", codes: "constitution", glossary: "constitution", results: "qbank", test: "qbank" };
const head = (h, p, extra = "", ic = "") => `<section class="band field ph">${ic}<div class="in"><h1>${h}</h1><p>${p}</p>${extra}</div></section>`;
const meter = n => `<div class="meter" role="img" aria-label="${n}%"><i style="width:${n}%"></i></div>`;
const V = {};
// Accuracy notice and contacts, shown across the site
const contacts = () => `<a class="nb" href="tel:+998900642010">+998 90-064-20-10</a>, Telegram <a class="nb" href="https://t.me/amirkeeek">@amirkeeek</a>`;
const lexHome = () => `<a href="https://lex.uz/${S.lang}/">lex.uz</a>`;
const notice = () => `<aside class="warn"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 3L22 20H2zM12 10v5M12 17.500v.2" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg><p><b>${T("Check with lex.uz.", "Сверяйте с lex.uz.", "lex.uz bilan solishtiring.")}</b> ${T("This is study material and may contain mistakes, and laws change. For accuracy, compare it with the official text on", "Это учебный материал, в нём возможны ошибки, а законы меняются. Для точности сверьте его с официальным текстом на", "Bu o‘quv materiali, unda xato bo‘lishi mumkin, qonunlar ham o‘zgaradi. Aniqlik uchun rasmiy matn bilan solishtiring:")} ${lexHome()}. ${T("Found a problem? Tell us:", "Нашли ошибку или проблему? Сообщите:", "Xato yoki muammo topdingizmi? Xabar bering:")} ${contacts()}.</p></aside>`;
const miniNotice = () => `<p class="small mini">${T("For accuracy, check the answer on", "Для точности сверьте ответ на", "Aniqlik uchun javobni tekshiring:")} ${lexHome()}. ${T("Mistake?", "Ошибка?", "Xato bormi?")} ${contacts()}.</p>`;
const ptText = p => [p[1], p[2], p[4]][li], term = t => [t[2], t[1], t[0]][li], termMean = t => [t[3], t[4], t[6]][li];
const ABC = () => li === 1 ? "АБВГ" : "ABCD";

// The winter look switches itself on from 1 December to 14 January.
const winter = () => { const d = new Date(), m = d.getMonth(); return m === 11 || m === 0 && d.getDate() < 15; };
const fir = (x, y, k, lit) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0h18v-26h-18z" fill="#4d0a1f"/>${[[0, 84, 74], [-46, 68, 66], [-88, 50, 62]].map(([o, w, t]) => `<path d="M0 ${o - t - 22}C${w * .3} ${o - t * .5} ${w * .6} ${o - 34} ${w} ${o - 20}Q0 ${o - 4} ${-w} ${o - 20}C${-w * .6} ${o - 34} ${-w * .3} ${o - t * .5} 0 ${o - t - 22}z" fill="#176b4d"/><path d="M0 ${o - t - 22}C${w * .3} ${o - t * .5} ${w * .6} ${o - 34} ${w} ${o - 20}Q${w * .5} ${o - 8} 0 ${o - 12}z" fill="#0f5039"/>${lit ? `<path d="M${-w} ${o - 20}Q${-w * .55} ${o - 36} ${-w * .4} ${o - 45}Q${-w * .3} ${o - 26} 0 ${o - 27}Q${w * .5} ${o - 24} ${w} ${o - 20}Q0 ${o - 6} ${-w} ${o - 20}z" fill="#fff"/>` : ""}`).join("")}${lit ? `<g class="tw">${[[-38, -52, "#ffd94a"], [30, -48, "#fbc6cf"], [-6, -66, "#e0457b"], [22, -92, "#ffd94a"], [-24, -104, "#fbc6cf"], [6, -132, "#e0457b"]].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="6" fill="${c}"/>`).join("")}</g><path d="M0 -193l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="#ffd94a"/>` : ""}</g>`;
function portal() {
  const w = winter(), books = [[T("Constitution", "Конституция"), "constitution", 300, "#fff", "#94123a"], [T("Civil Code", "Гражданский кодекс", "Fuqarolik kodeksi"), "civil", 272, "#176b4d", "#fff"], [T("Criminal Code", "Уголовный кодекс", "Jinoyat kodeksi"), "criminal", 310, "#94123a", "#fff"], [T("Labour Code", "Трудовой кодекс", "Mehnat kodeksi"), "labour", 262, "#fbc6cf", "#2a0a15"], [T("Family Code", "Семейный кодекс", "Oila kodeksi"), "family", 288, "#fff", "#94123a"], [T("Administrative Code", "КоАО", "Ma’muriy kodeks"), "admin", 254, "#176b4d", "#fff"]];
  return `<svg viewBox="0 0 680 600" role="group" aria-label="${T("A stack of law codes under an arch. Each book opens a study guide.", "Стопка кодексов под аркой. Каждая книга открывает конспект.")}">
  <defs><pattern id="ikat" width="43" height="60" patternUnits="userSpaceOnUse"><rect width="43" height="60" fill="#fff"/><path d="M21 0l4 8 5 10 4 6 3 6-3 6-4 6-5 10-4 8-4-8-5-10-4-6-3-6 3-6 4-6 5-10z" fill="#c21d4f"/><path d="M21 13l7 17-7 17-7-17z" fill="#ffd94a"/><path d="M21 22l4 8-4 8-4-8zM0 22l4 8-4 8zM43 22l-4 8 4 8z" fill="#176b4d"/></pattern>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe98f"/><stop offset="1" stop-color="#ffcb3a"/></linearGradient><linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8325a"/><stop offset=".5" stop-color="#94123a"/><stop offset="1" stop-color="#5c0b24"/></linearGradient><radialGradient id="halo"><stop offset="0" stop-color="#ffd94a" stop-opacity=".42"/><stop offset="1" stop-color="#ffd94a" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="340" cy="310" rx="340" ry="310" fill="url(#halo)"/>
  ${fir(90, 572, 1.02, w)}${fir(592, 574, 1.02, w)}
  <path d="M112 600V262C112 146 240 96 340 22C440 96 568 146 568 262V600Z" fill="#4d0a1f"/><path d="M118 600V264C118 152 242 104 340 31C438 104 562 152 562 264V600Z" fill="url(#ikat)"/><path d="M152 600V270C152 176 262 130 340 74C418 130 528 176 528 270V600Z" fill="#4d0a1f"/><path d="M162 600V272C162 184 266 139 340 87C414 139 518 184 518 272V600Z" fill="url(#gold)"/>
  <path d="M162 600V272C162 184 266 139 340 87C300 130 196 190 196 290V600Z" fill="#d99a10" opacity=".3"/>
  ${w ? `<path d="M340 14C440 90 566 138 574 250C560 214 536 190 506 172C488 178 480 160 462 152C446 152 440 134 420 126C404 124 398 106 380 96C366 92 356 74 340 66C324 74 316 92 300 96C282 106 276 124 260 126C240 134 236 152 218 152C200 160 192 178 174 172C144 190 120 214 106 250C114 138 240 90 340 14z" fill="#fff"/>` : ""}
  ${books.map(([n, id, bw, f, c], k) => { const y = 536 - k * 42, x = 340 - bw / 2 + (k % 2 ? 9 : -7); return `<a href="#guide-${id}"><rect x="${x}" y="${y}" width="${bw}" height="41" rx="4" fill="${f}"/><path d="M${x + 14} ${y}v41M${x + bw - 14} ${y}v41" stroke="${c}" stroke-width="3" opacity=".45"/><path d="M${x} ${y + 34}h${bw}v3a4 4 0 01-4 4h-${bw - 8}a4 4 0 01-4-4z" fill="#2a0a15" opacity=".17"/><text x="${x + bw / 2}" y="${y + 26}" text-anchor="middle" fill="${c}">${n}</text></a>`; }).join("")}
  <rect x="268" y="308" width="156" height="18" rx="5" fill="#5c0b24"/><rect x="282" y="296" width="128" height="14" rx="4" fill="url(#wood)"/>
  <g class="gavel"><g transform="rotate(-24 340 250)"><rect x="372" y="240" width="142" height="17" rx="8" fill="url(#wood)"/><rect x="498" y="236" width="24" height="25" rx="8" fill="#5c0b24"/><rect x="304" y="186" width="66" height="124" rx="9" fill="url(#wood)"/><path d="M304 208h66v11h-66zM304 277h66v11h-66z" fill="#ffd94a"/><rect x="298" y="180" width="78" height="17" rx="7" fill="#5c0b24"/><rect x="298" y="299" width="78" height="17" rx="7" fill="#5c0b24"/><path d="M313 200v94" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/></g></g>
  ${w ? `<g><rect x="104" y="536" width="66" height="52" rx="4" fill="#e0457b"/><path d="M137 536h33v48a4 4 0 01-4 4h-29z" fill="#c21d4f"/><path d="M130 536h14v52h-14zM98 526h78v15H98z" fill="#ffd94a"/><path d="M137 526c-28-2-34-26-18-26 12 0 16 14 18 26 2-12 6-26 18-26 16 0 10 24-18 26z" fill="none" stroke="#ffd94a" stroke-width="7"/></g>` : ""}</svg>`;
}
const nextYear = () => { const d = new Date(); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); };
const greet = () => {
  const d = new Date(), y = nextYear(); if (d.getMonth() === 0) return T(`Happy New Year ${y}!`, `С Новым ${y} годом!`, `Yangi ${y}-yil muborak!`);
  const m = Math.max(0, Math.ceil((new Date(y, 0, 1) - d) / 6e4)), a = Math.floor(m / 1440), b = Math.floor(m / 60) % 24, c = m % 60;
  return T(`${a} d ${b} h ${c} min until ${y}`, `До ${y} года: ${a} дн. ${b} ч ${c} мин`, `${y}-yilgacha: ${a} kun ${b} soat ${c} daqiqa`);
};
let snowRun = 0;
function snow(cv) { // soft flakes over the first screen only; stops when hidden, scrolled away or switched off
  const g = cv.getContext("2d"), me = ++snowRun, still = matchMedia("(prefers-reduced-motion:reduce)").matches; let W = 0, H = 0, F = [], seen = true, last = 0;
  const size = () => { const r = devicePixelRatio > 1 ? 1.5 : 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); F = Array.from({ length: Math.min(90, Math.round(W / 12)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.6, v: 14 + Math.random() * 30, p: Math.random() * 6 })); };
  const paint = dt => { g.clearRect(0, 0, W, H); g.fillStyle = "#fff"; for (const f of F) { f.y += f.v * dt; f.p += dt; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } g.globalAlpha = .35 + f.r / 6; g.beginPath(); g.arc(f.x + Math.sin(f.p) * 9, f.y, f.r, 0, 7); g.fill(); } };
  const loop = t => { if (me !== snowRun || !cv.isConnected) { io.disconnect(); ro.disconnect(); return; } if (seen && S.snow !== false) paint(Math.min(.05, (t - last) / 1000)); else if (S.snow === false) g.clearRect(0, 0, W, H); last = t; requestAnimationFrame(loop); };
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; }), ro = new ResizeObserver(() => { size(); if (still && S.snow !== false) paint(0); });
  io.observe(cv); ro.observe(cv); size(); if (still) { if (S.snow !== false) paint(0); } else requestAnimationFrame(loop);
}
const unitLinks = () => `<div class="units">${UNITS.map((u, i) => `<a href="#guide-${u.id}">${icon(u.id, "uic")}<span class="mute small">${unitNo(i + 1)}</span><b>${L(u.t)}</b>${li ? "" : `<span class="mute small" lang="uz">${u.uz}</span><br>`}${L(u.d)}${meter(unitPct(u.id))}</a>`).join("")}</div>`;

const single = (q, box) => { // one question outside a test
  let pick = null; const order = shuffle([0, 1, 2, 3]);
  const draw = () => { box.innerHTML = `<p class="stem">${L(q.stem)}</p>` + options(q, order, pick, pick !== null) + (pick !== null ? explain(q, pick) : ""); box.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { pick = +b.dataset.o; record(q.id, pick === 0); draw(); }); };
  draw();
};
V.q = id => { const q = Q[id]; if (!q) return V.qbank(); return [`<section class="band"><div class="in" style="max-width:760px"><h1>${T("Question", "Вопрос")}</h1><p class="mute">${L(U[q.unit].t)}</p><div id="one"></div><div class="row sec"><button class="btn" id="more" type="button">${T("Practise this unit", "Тренировать юнит", "Bo‘limni mashq qilish")}</button><a class="btn alt" href="#qbank">${T("Question bank", "Банк вопросов")}</a></div></div></section>`, () => { single(q, $("#one")); $("#more").onclick = () => start(shuffle(unitQ(q.unit)).map(x => x.id), "tutor"); }]; };
V.home = () => {
  const day = new Date(), q = QL[(day.getFullYear() * 372 + day.getMonth() * 31 + day.getDate()) * 7 % QL.length];
  return [`<section class="band field hero">${winter() ? `<canvas id="snow" aria-hidden="true"></canvas>` : ""}<div class="in"><div class="txt">${winter() ? `<p class="count" id="count" role="timer">${greet()}</p>` : ""}<h1>${T("Learn the law of Uzbekistan in English or Russian", "Право Узбекистана простым языком")}</h1><p>${T("The school subject ОГП, Fundamentals of State and Law, for grades 8 to 11 and law lyceums. Uzbek legal terms stand beside every topic.", "Основы государства и права для 8–11 классов и юридических лицеев. Рядом с каждым правилом — статья и ссылка на lex.uz.")}</p><div class="row"><a class="btn" href="#qbank">${T("Start a test", "Начать тест")}</a><a class="btn alt" href="#curriculum">${T("See the curriculum", "Открыть программу")}</a></div>${winter() ? `<button class="snowb" id="snowb" type="button"></button>` : ""}</div>${portal()}</div><svg class="drift" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 42C160 4 300 10 470 40S800 74 960 34S1140 14 1200 26V90H0z" fill="#fff" opacity=".28"/><path d="M0 62C180 26 330 34 520 60S860 84 1010 54S1150 40 1200 50V90H0z" style="fill:var(--bg)"/></svg></section>${winter() ? `<section class="band fest"><div class="in"><div><h2>${T("New Year challenge", "Новогодний вызов", "Yangi yil sinovi")}</h2><p>${T("Ten random questions from all units. Finish the year with a good score.", "Десять случайных вопросов по всем темам. Закончите год с хорошим результатом.", "Barcha mavzulardan o‘nta tasodifiy savol. Yilni yaxshi natija bilan yakunlang.")}</p><p class="small">${T("By the way, 1 January is a non-working holiday:", "Кстати, 1 января — нерабочий праздничный день:", "Aytgancha, 1-yanvar — ishlanmaydigan bayram kuni:")} ${citeLink("Labour Code 208")}.</p></div><button class="btn" id="nyt" type="button">${T("Take the challenge", "Принять вызов", "Sinovni boshlash")}</button></div></section>` : ""}
  <section class="band"><div class="in two"><div><h2>${T("Question of the day", "Вопрос дня")}</h2><p class="mute">${L(U[q.unit].t)}</p><div id="daily"></div></div>
  <div><h2>${T("What the school exam covers", "Что входит в школьный экзамен")}</h2><p>${T("Tasks by topic in the official 2025–2026 grade 11 specification: 20 tasks, 100 points, 180 minutes.", "Число заданий по темам в официальной спецификации для 11 класса на 2025–2026 год: 20 заданий, 100 баллов, 180 минут.")}</p><div class="bp">${BLUEPRINT.map(b => `<span>${L(b[0])}</span><i style="width:${b[1] / 3 * 100}%"></i><b>${b[1]}</b>`).join("")}</div></div></div></section>
  <section class="band soft"><div class="in"><h2>${T("Twelve units, from the first norm to the courtroom", "Двенадцать юнитов: от нормы права до зала суда", "O‘n ikki bo‘lim: huquq normasidan sud zaligacha")}</h2>${unitLinks()}</div></section>`, () => {
    single(q, $("#daily"));
    if (!winter()) return;
    const sb = $("#snowb"), txt = () => { sb.textContent = S.snow === false ? T("Turn snow on", "Включить снег", "Qorni yoqish") : T("Turn snow off", "Выключить снег", "Qorni o‘chirish"); }; txt(); sb.onclick = () => { S.snow = S.snow === false; save(); txt(); if (matchMedia("(prefers-reduced-motion:reduce)").matches) snow($("#snow")); };
    snow($("#snow")); $("#nyt").onclick = () => start(shuffle(QL).slice(0, 10).map(x => x.id), "tutor");
    const ct = setInterval(() => { const c = $("#count"); if (!c) return clearInterval(ct); const g = greet(); if (c.textContent !== g) c.textContent = g; }, 5000);
  }];
};

const unitNo = n => T("Unit " + n, "Юнит " + n, n + "-bo‘lim");
V.curriculum = () => [head(T("Curriculum", "Учебная программа", "O‘quv dasturi"), T("Twelve units, 49 study hours. Go through them in order or open the unit you need.", "Двенадцать юнитов, 49 учебных часов. Идите по порядку или откройте нужный юнит.", "O‘n ikki bo‘lim, 49 o‘quv soati. Tartib bilan boring yoki kerakli bo‘limni oching.")) +
  `<section class="band"><div class="in"><div class="ujump">${UNITS.map((u, i) => `<button type="button" class="chip" data-go="${i}">${i + 1}. ${L(u.t)}</button>`).join("")}</div>
  ${UNITS.map((u, i) => {
    const v = LESSONS.find(x => x.unit === u.id), a = TASKS.filter(x => x.unit === u.id), qs = unitQ(u.id), ok = right(qs).length, read = S.guide[u.id]?.on;
    const step = (href, name, state, done, attr = "") => `<a class="step ${done ? "ok" : ""}" href="${href}" ${attr}><b>${name}</b><span>${state}</span></a>`;
    return `<article class="unit" data-u="${i}"><div class="uh">${icon(u.id, "uic")}<div class="grow"><p class="small mute">${unitNo(i + 1)} · ${T("grades", "классы", "sinflar")} ${u.grade[0] === u.grade[1] ? u.grade[0] : u.grade[0] + "–" + u.grade[1]} · ${T(u.hours + " hours", plural(u.hours, "час", "часа", "часов"), u.hours + " soat")}</p><h2>${L(u.t)}</h2><p>${L(u.d)}</p></div><div class="up"><b>${unitPct(u.id)}%</b>${meter(unitPct(u.id))}</div></div>
    <div class="ub"><ol class="less">${u.s.map((x, k) => `<li><a href="#guide-${u.id}" data-at="${k}.0"><span>${i + 1}.${k + 1}</span>${L(x[0])}</a><a class="tv ${S.video[u.id + (k + 1)] ? "ok" : ""}" href="#video-${u.id}${k + 1}" aria-label="${T("Video", "Видео", "Video")} ${i + 1}.${k + 1}"><i class="pl" aria-hidden="true"></i>${T("Video", "Видео", "Video")}</a></li>`).join("")}</ol>
    <div class="steps">${step("#guide-" + u.id, T("Study guide", "Конспект"), read ? T("Read", "Прочитан", "O‘qildi") : T("Not read yet", "Ещё не прочитан", "Hali o‘qilmagan"), read)}${v ? step("#video-" + v.id, T("Unit overview video", "Обзорное видео юнита", "Bo‘lim bo‘yicha umumiy video"), S.video[v.id] ? T("Watched", "Просмотрено") : T("Not watched yet", "Ещё не просмотрен", "Hali ko‘rilmagan"), S.video[v.id]) : ""}${step("#slides-" + u.id, T("Presentation", "Презентация", "Taqdimot"), T(deck(u).length + " slides", plural(deck(u).length, "слайд", "слайда", "слайдов"), deck(u).length + " ta slayd"), S.deck[u.id])}${step("#qbank", T("Unit test", "Тест по юниту", "Bo‘lim testi"), T(`${ok} of ${qs.length} correct`, `Верно ${ok} из ${qs.length}`), ok === qs.length, `data-unit="${u.id}"`)}${a.map(x => step("#task-" + x.id, T("Assignment", "Задание"), L(x.t), S.task[x.id]?.done)).join("")}</div></div>${ytList(u.id).length ? `<details class="uyt"><summary>${T("Videos on YouTube", "Видео на YouTube", "YouTube videolari")} (${ytList(u.id).length})</summary>${ytHtml(u.id)}</details>` : ""}</article>`;
  }).join("")}</div></section>
  <section class="band soft"><div class="in two"><div><h2>${T("How to go through a unit", "Как проходить юнит", "Bo‘limni qanday o‘tish kerak")}</h2>${[T("Read the study guide and mark it as read.", "Прочитайте конспект и отметьте его прочитанным.", "Konspektni o‘qing va o‘qilgan deb belgilang."), T("Watch the topic videos and go through the presentation.", "Посмотрите видео по топикам и пролистайте презентацию.", "Mavzular bo‘yicha videolarni ko‘ring va taqdimotni ko‘zdan kechiring."), T("Take the unit test and go over the mistakes.", "Пройдите тест по юниту и разберите ошибки.", "Bo‘lim testini yeching va xatolarni tahlil qiling."), T("Write the assignment and compare it with the model answer.", "Выполните задание и сравните с образцом.", "Topshiriqni bajaring va namuna bilan solishtiring."), T("Reach 100% and move on to the next unit.", "Дойдите до 100% и переходите к следующему юниту.", "100% ga yeting va keyingi bo‘limga o‘ting.")].map((x, i) => `<div class="pt"><span class="c">${T("Step " + (i + 1), "Шаг " + (i + 1), i + 1 + "-qadam")}</span><p>${x}</p></div>`).join("")}</div>
  <div><h2>${T("How the exam is marked", "Как оценивают экзамен")}</h2><p>${T("Official scale for the 2025–2026 grade 11 elective exam.", "Официальная шкала экзамена по выбору для 11 класса, 2025–2026 год.")}</p>${[["86–100%", "5", T("excellent", "отлично")], ["66–85%", "4", T("good", "хорошо")], ["30–65%", "3", T("satisfactory", "удовлетворительно")], ["0–29%", "2", T("unsatisfactory", "неудовлетворительно")]].map(r => `<div class="pt"><span class="c">${r[0]}</span><p>${r[1]}, ${r[2]}</p></div>`).join("")}<p style="margin-top:16px">${T("Nine tasks are multiple choice, six need a short answer, two are matching and three need a long written answer. Practise writing too, not only tests.", "Девять заданий с выбором ответа, шесть с кратким ответом, два на соответствие и три с развёрнутым ответом. Тренируйте письменные ответы, а не только тесты.")}</p></div></div></section>`, () => {
  view.querySelectorAll("[data-unit]").forEach(a => a.onclick = e => { e.preventDefault(); start(shuffle(unitQ(a.dataset.unit)).map(q => q.id), "tutor"); });
  view.querySelectorAll("[data-at]").forEach(a => a.onclick = () => { jumpTo = a.dataset.at; });
  view.querySelectorAll("[data-go]").forEach(b => b.onclick = () => view.querySelector(`[data-u="${b.dataset.go}"]`).scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }));
}];

V.guides = () => [head(T("Study guides", "Конспекты"), T("Each guide gives the rules with article numbers, one common trap and a solved case.", "В каждом конспекте: правила с номерами статей, типичная ловушка и разобранный казус.")) + `<section class="band"><div class="in">${unitLinks()}</div></section>`];

V.guide = id => {
  const u = U[id]; if (!u) return V.guides();
  const i = UNITS.indexOf(u), next = UNITS[(i + 1) % UNITS.length], terms = TERMS.filter(t => t[5] === id), v = LESSONS.find(x => x.unit === id);
  return [head(unitNo(i + 1) + ". " + L(u.t), L(u.d), `<div class="row"><button class="btn" id="g-test" type="button">${T("Test this unit", "Тест по юниту", "Bo‘lim bo‘yicha test")}</button>${v ? `<a class="btn alt" href="#video-${v.id}">${T("Watch the lesson", "Смотреть урок")}</a>` : ""}<a class="btn alt" href="#slides-${id}">${T("Presentation", "Презентация", "Taqdimot")}</a></div>`, icon(id, "hic")) +
  `<section class="band"><div class="in" style="max-width:920px"><div class="brief"><h2>${T("In short", "Коротко")}</h2><p>${L(u.b)}</p><a class="btn alt" href="${lexUrl(UNIT_LAW[id])}">${T("Read the official text on lex.uz", "Официальный текст на lex.uz")}</a></div>${u.s.map((s, k) => `<div class="sec"><h2>${i + 1}.${k + 1} ${L(s[0])}</h2><p><a class="wl" href="#video-${id}${k + 1}"><i class="pl" aria-hidden="true"></i>${T("Watch this topic", "Смотреть видео по топику", "Mavzu bo‘yicha video")}</a></p>${s[1].map((p, j) => `<div class="pt" data-p="${k}.${j}"><span class="c">${citeLink(p[0])}</span><p>${ptText(p)} ${p[3] ? "" : confirmTag(p[0])}</p></div>`).join("")}<div class="exb"><p><b>${T("For example", "Например", "Masalan")}.</b> ${L(EXTRA[id][k][0])}</p><p><b>${T("Important detail", "Важная деталь", "Muhim jihat")}.</b> ${L(EXTRA[id][k][1])}</p></div></div>`).join("")}
  <div class="note"><h3>${T("Common trap", "Типичная ловушка")}</h3><p>${L(u.trap)}</p></div>
  <h2>${T("Solve a case", "Решите казус")}</h2><p>${L(u.kase)[0]}</p><details><summary>${T("Show the answer", "Показать ответ")}</summary><p>${L(u.kase)[1]}</p></details>
  <div class="sec"><h2>${T("Key terms", "Основные термины")}</h2>${terms.map(t => `<div class="pt"><span class="c">${term(t)}</span><p>${termMean(t)}${li ? "" : ` <span class="mute" lang="uz">(${t[0]})</span>`}</p></div>`).join("")}</div>
  ${ytList(id).length ? `<div class="sec"><h2>${T("More on YouTube", "Ещё по теме на YouTube", "YouTube’da mavzu bo‘yicha")}</h2>${ytHtml(id)}</div>` : ""}
  <div class="row sec"><button class="btn" id="g-read" type="button" aria-pressed="${!!S.guide[id]?.on}">${S.guide[id]?.on ? T("Read. Mark as unread", "Прочитано. Снять отметку") : T("Mark as read", "Отметить прочитанным")}</button><a class="btn alt" href="#guide-${next.id}">${T("Next", "Дальше")}: ${L(next.t)}</a></div></div></section>`, () => {
    $("#g-read").onclick = () => { S.guide[id] = { on: !S.guide[id]?.on, t: Date.now() }; save(); render(true); $("#g-read").focus(); };
    $("#g-test").onclick = () => start(shuffle(unitQ(id)).map(q => q.id), "tutor");
  }];
};

/* ---- questions ---- */
const options = (q, order, pick, done, outs = []) => order.map((o, k) => `<div class="opt ${done && o === 0 ? "yes" : done && o === pick ? "no" : o === pick ? "sel" : ""} ${outs.includes(o) ? "out" : ""}"><button type="button" data-o="${o}" ${done ? "disabled" : ""}><span class="k">${ABC()[k]}</span><span>${L(q.opts)[o]}</span></button>${done || outs === options.none ? "" : ""}</div>`).join("");
const explain = (q, pick) => `<div class="exp"><p class="tag ${pick === 0 ? "y" : "n"}">${pick === 0 ? T("Correct", "Верно") : pick == null ? T("Not answered", "Без ответа") : T("Not correct", "Неверно")}</p>${pick === 0 ? "" : `<p>${T("Correct answer", "Верный ответ")}: <b>${L(q.opts)[0]}</b></p>`}<p>${L(q.exp)}</p><p class="small mute">${T("Source", "Источник")}: ${citeLink(q.cite)} ${q.ok ? "" : confirmTag(q.cite)}</p><p><a href="#guide-${q.unit}">${T("Open the guide", "Открыть конспект")}: ${L(U[q.unit].t)}</a></p>${miniNotice()}</div>`;
function record(id, ok) { const a = S.ans[id]; S.ans[id] = { ok: !!ok, n: (a?.n || 0) + 1, t: Date.now() }; save(); }

const setup = { units: new Set(UNITS.map(u => u.id)), status: "all", n: 10, mode: "tutor" };
const pool = () => QL.filter(q => setup.units.has(q.unit) && (setup.status === "all" || setup.status === "unused" && !S.ans[q.id] || setup.status === "wrong" && S.ans[q.id] && !S.ans[q.id].ok || setup.status === "flag" && flagged(q.id)));
V.qbank = () => {
  const radio = (name, list, cur) => list.map(([v, t]) => `<label><input type="radio" name="${name}" id="${name}-${v}" value="${v}" ${String(cur) === String(v) ? "checked" : ""}>${t}</label>`).join("");
  return [head(T("Question bank", "Банк вопросов"), T("Build your own test. Every answer is explained and tied to an article.", "Соберите свой тест. Каждый ответ объяснён и привязан к статье."), `<div class="row"><button class="btn" id="exam" type="button">${T("Exam mix: 20 questions", "Экзаменационный вариант: 20 вопросов")}</button>${S.test ? `<a class="btn alt" href="#test">${T("Continue unfinished test", "Продолжить тест")}</a>` : ""}</div>`) +
  `<section class="band"><div class="in"><form id="build"><fieldset><legend>${T("Mode", "Режим")}</legend><div class="seg">${radio("mode", [["tutor", T("Tutor: explanation after each answer", "Обучение: объяснение после каждого ответа")], ["timed", T("Timed: 90 seconds a question, results at the end", "На время: 90 секунд на вопрос, результат в конце")]], setup.mode)}</div></fieldset>
  <fieldset><legend>${T("Questions", "Вопросы")}</legend><div class="seg">${radio("status", [["all", T("All", "Все")], ["unused", T("Not answered yet", "Ещё не решённые")], ["wrong", T("Answered wrong", "С ошибкой")], ["flag", T("Flagged", "Отмеченные")]], setup.status)}</div></fieldset>
  <fieldset><legend>${T("Units", "Юниты", "Bo‘limlar")}</legend><div class="row" style="margin-bottom:8px"><button class="btn alt" type="button" id="all">${T("Select all", "Выбрать все")}</button><button class="btn alt" type="button" id="none">${T("Clear", "Снять")}</button></div><div class="pick">${UNITS.map(u => `<label><input type="checkbox" id="u-${u.id}" value="${u.id}" ${setup.units.has(u.id) ? "checked" : ""}><span class="grow">${UNITS.indexOf(u) + 1}. ${L(u.t)}</span><span class="mute small">${right(unitQ(u.id)).length}/${unitQ(u.id).length}</span></label>`).join("")}</div></fieldset>
  <fieldset><legend>${T("Number of questions", "Количество вопросов")}</legend><div class="seg">${radio("count", [[5, 5], [10, 10], [20, 20], [40, 40], [60, T("Up to 60", "До 60")]], setup.n)}</div></fieldset>
  <div class="row"><button class="btn" id="go" type="submit">${T("Start test", "Начать тест")}</button><span id="avail" aria-live="polite"></span></div></form></div></section>`, () => {
    const upd = () => { const n = pool().length; $("#avail").textContent = n ? T(`${nQ(n)} match. The test will have ${Math.min(n, setup.n)}.`, `Подходит: ${nQ(n)}. В тесте будет ${Math.min(n, setup.n)}.`, `Mos keladi: ${nQ(n)}. Testda ${Math.min(n, setup.n)} ta bo‘ladi.`) : T("No questions match. Change the filter.", "Нет подходящих вопросов. Измените фильтр."); $("#go").disabled = !n; };
    const f = $("#build");
    f.onchange = e => { const x = e.target; if (x.type === "checkbox") x.checked ? setup.units.add(x.value) : setup.units.delete(x.value); else if (x.name === "count") setup.n = +x.value; else setup[x.name] = x.value; upd(); };
    const setAll = on => { setup.units = new Set(on ? UNITS.map(u => u.id) : []); f.querySelectorAll("[type=checkbox]").forEach(c => c.checked = on); upd(); };
    $("#all").onclick = () => setAll(true); $("#none").onclick = () => setAll(false);
    f.onsubmit = e => { e.preventDefault(); start(shuffle(pool()).slice(0, setup.n).map(q => q.id), setup.mode); };
    $("#exam").onclick = () => start(BLUEPRINT.flatMap(b => shuffle(QL.filter(q => b[2].includes(q.unit))).slice(0, b[1])).map(q => q.id), "timed");
    upd();
  }];
};
function start(ids, mode) {
  const o = S.test; if (o && Object.keys(o.pick).length) { if (o.mode === "timed") o.ids.forEach(id => { if (o.pick[id] != null) record(id, o.pick[id] === 0); }); S.hist.push({ t: Date.now(), mode: o.mode, ids: o.ids, pick: o.mode === "timed" ? o.pick : Object.fromEntries(Object.entries(o.pick).filter(([k]) => o.done[k])), sec: Math.round((Math.min(Date.now(), o.end || Infinity) - o.t0) / 1000) }); S.hist = S.hist.slice(-60); }
  S.test = { ids, mode, i: 0, t0: Date.now(), end: mode === "timed" ? Date.now() + ids.length * 90000 : 0, order: ids.map(() => shuffle([0, 1, 2, 3])), pick: {}, done: {}, outs: {} };
  save(); go("test");
}
let tick = 0, jumpTo = "";
V.test = () => {
  const t = S.test; if (!t) return V.qbank();
  return [`<h1 class="vh">${T("Test", "Тест", "Test")}</h1><div class="tbar"><div class="row"><span id="t-n" class="grow"></span><span class="clock" id="clock" role="timer"></span><button type="button" id="t-flag"></button><button type="button" id="t-end">${T("Finish", "Завершить")}</button></div></div><div class="tst"><div class="pal" id="pal" role="group" aria-label="${T("Questions", "Вопросы")}"></div><div class="qa" id="qa"></div></div>`, () => {
    let ask = false;
    const cur = () => t.ids[t.i];
    const finish = () => {
      if (S.test !== t) return; clearInterval(tick);
      if (t.mode === "timed") t.ids.forEach(id => { if (t.pick[id] != null) record(id, t.pick[id] === 0); });
      const r = { t: Date.now(), mode: t.mode, ids: t.ids, pick: t.mode === "timed" ? t.pick : Object.fromEntries(Object.entries(t.pick).filter(([k]) => t.done[k])), sec: Math.round((Math.min(Date.now(), t.end || Infinity) - t.t0) / 1000) };
      S.hist.push(r); S.hist = S.hist.slice(-60); S.test = null; save(); go("results");
    };
    const move = d => { const n = t.i + d; if (n >= 0 && n < t.ids.length) { t.i = n; ask = false; save(); draw(); } };
    const submit = () => { const id = cur(); if (t.pick[id] == null || t.done[id]) return; t.done[id] = 1; record(id, t.pick[id] === 0); draw(); $("#t-next")?.focus(); };
    const choose = o => { const id = cur(); if (t.done[id]) return; t.pick[id] = o; t.outs[id] = (t.outs[id] || []).filter(x => x !== o); save(); draw(); view.querySelector(`[data-o="${o}"]`)?.focus(); };
    const draw = () => {
      const id = cur(), q = Q[id], done = !!t.done[id], outs = t.outs[id] || [], last = t.i === t.ids.length - 1, left = t.ids.filter(x => t.mode === "tutor" ? !t.done[x] : t.pick[x] == null).length;
      $("#t-n").textContent = T(`Question ${t.i + 1} of ${t.ids.length}`, `Вопрос ${t.i + 1} из ${t.ids.length}`);
      const fb = $("#t-flag"); fb.textContent = flagged(id) ? T("Flagged", "Отмечен") : T("Flag", "Отметить"); fb.setAttribute("aria-pressed", flagged(id));
      $("#pal").innerHTML = t.ids.map((x, k) => `<button type="button" data-k="${k}" class="${(t.mode === "tutor" ? t.done[x] : t.pick[x] != null) ? "d" : ""} ${flagged(x) ? "f" : ""}" ${k === t.i ? 'aria-current="true"' : ""}>${k + 1}</button>`).join("");
      const qa = $("#qa"); qa.className = "qa" + (done ? " open" : "");
      qa.innerHTML = `<div><p class="small mute">${L(U[q.unit].t)}</p><p class="stem">${L(q.stem)}</p>${t.order[t.i].map((o, k) => `<div class="opt ${done && o === 0 ? "yes" : done && o === t.pick[id] ? "no" : o === t.pick[id] ? "sel" : ""} ${outs.includes(o) ? "out" : ""}"><button type="button" data-o="${o}" ${done ? "disabled" : ""} aria-pressed="${o === t.pick[id]}"><span class="k">${ABC()[k]}</span><span>${L(q.opts)[o]}</span></button>${done ? "" : `<button type="button" class="x" data-x="${o}" aria-label="${T("Cross out option", "Зачеркнуть вариант")} ${ABC()[k]}">×</button>`}</div>`).join("")}
      <div class="row" style="margin-top:18px"><button class="btn alt" type="button" id="t-prev" ${t.i ? "" : "disabled"}>${T("Back", "Назад")}</button>${t.mode === "tutor" && !done ? `<button class="btn" type="button" id="t-sub" ${t.pick[id] == null ? "disabled" : ""}>${T("Check answer", "Проверить")}</button>` : ""}${t.mode === "timed" || done || !last ? `<button class="btn ${t.mode === "tutor" && !done ? "alt" : ""}" type="button" id="t-next">${last ? T("Finish", "Завершить") : T("Next", "Дальше")}</button>` : ""}</div>
      ${ask ? `<div class="note" role="alert"><p>${T(`${nQ(left)} unanswered. Finish anyway?`, `Без ответа: ${nQ(left)}. Завершить?`, `Javobsiz: ${nQ(left)}. Yakunlaysizmi?`)}</p><div class="row" style="margin-top:12px"><button class="btn" type="button" id="yes">${T("Finish now", "Завершить")}</button><button class="btn alt" type="button" id="no" style="color:#2a0a15;border-color:#2a0a15">${T("Keep going", "Продолжить")}</button></div></div>` : ""}
      <p class="small mute" style="margin-top:20px">${T("Keys: 1 to 4 choose, Enter checks or moves on, arrows move, F flags. The cross rules out an option.", "Клавиши: 1–4 — выбор, Enter — проверить или дальше, стрелки — переход, F — отметить. Крестик зачёркивает вариант.")}</p>
      <label for="note" class="small">${T("My note for this question", "Моя заметка к вопросу")}</label><textarea id="note" rows="2"></textarea></div>${done ? `<div>${explain(q, t.pick[id])}</div>` : ""}`;
      const nt = $("#note"); nt.value = S.notes[id]?.x || ""; nt.oninput = () => { S.notes[id] = { x: nt.value, t: Date.now() }; save(); };
      qa.querySelectorAll("[data-o]").forEach(b => b.onclick = () => choose(+b.dataset.o));
      qa.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { const o = +b.dataset.x, a = t.outs[id] || []; t.outs[id] = a.includes(o) ? a.filter(y => y !== o) : [...a, o]; if (t.pick[id] === o) delete t.pick[id]; save(); draw(); });
      const on = (s, f) => { const e = $(s); if (e) e.onclick = f; };
      on("#t-prev", () => move(-1)); on("#t-sub", submit); on("#t-next", () => last ? tryEnd() : move(1)); on("#yes", finish); on("#no", () => { ask = false; draw(); });
      $("#pal").querySelectorAll("button").forEach(b => b.onclick = () => { t.i = +b.dataset.k; ask = false; save(); draw(); });
      const c = $("#pal [aria-current]"); if (c) { const p = $("#pal"); p.scrollLeft = c.offsetLeft - p.clientWidth / 2; p.scrollTop = c.offsetTop - p.clientHeight / 2; }
    };
    const tryEnd = () => { const left = t.ids.some(x => t.mode === "tutor" ? !t.done[x] : t.pick[x] == null); if (left && !ask) { ask = true; draw(); $("#yes").focus(); } else finish(); };
    const flag = () => { S.flag[cur()] = { on: !flagged(cur()), t: Date.now() }; save(); draw(); };
    $("#t-end").onclick = tryEnd; $("#t-flag").onclick = flag;
    onkeydown = e => {
      if (!$("#qa") || /TEXTAREA|INPUT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[1-4]$/.test(e.key)) choose(t.order[t.i][e.key - 1]);
      else if (e.key === "ArrowRight") move(1); else if (e.key === "ArrowLeft") move(-1);
      else if (e.code === "KeyF") flag();
      else if (e.key === "Enter" && !ask && (e.target === document.body || e.target.dataset.o)) { e.preventDefault(); t.mode === "tutor" && !t.done[cur()] ? submit() : t.i < t.ids.length - 1 ? move(1) : tryEnd(); }
    };
    const clock = () => { const s = Math.max(0, Math.round(t.end ? (t.end - Date.now()) / 1000 : (Date.now() - t.t0) / 1000)), c = $("#clock"); if (c) c.textContent = hms(s); if (t.end && s <= 0) finish(); };
    draw(); tick = setInterval(clock, 1000); clock();
  }];
};
const hms = s => (s >= 3600 ? Math.floor(s / 3600) + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") : Math.floor(s / 60)) + ":" + String(s % 60).padStart(2, "0");

V.results = () => {
  const r = S.hist[S.hist.length - 1]; if (!r) return V.qbank();
  const ok = r.ids.filter(i => r.pick[i] === 0).length, p = pct(ok, r.ids.length), g = p >= 86 ? 5 : p >= 66 ? 4 : p >= 30 ? 3 : 2, wrong = r.ids.filter(i => r.pick[i] !== 0);
  return [head(T(`${ok} of ${r.ids.length} correct`, `Верно ${ok} из ${r.ids.length}`), T(`${p}%. On the school scale this is a ${g}. Time: ${hms(r.sec)}.`, `${p}%. По школьной шкале это ${g}. Время: ${hms(r.sec)}.`), `<div class="row">${wrong.length ? `<button class="btn" id="redo" type="button">${T("Retry the wrong ones", "Повторить ошибки")}</button>` : ""}<a class="btn alt" href="#qbank">${T("New test", "Новый тест")}</a></div>`) +
  `<section class="band"><div class="in"><h2>${T("Review", "Разбор")}</h2>${r.ids.map((i, k) => { const q = Q[i]; return q ? `<details ${r.pick[i] === 0 ? "" : "open"}><summary><span class="tag ${r.pick[i] === 0 ? "y" : "n"}">${r.pick[i] === 0 ? T("Correct", "Верно") : r.pick[i] == null ? T("Not answered", "Без ответа") : T("Wrong", "Ошибка")}</span> · ${k + 1}. ${L(q.stem)}</summary>${r.pick[i] ? `<p>${T("Your answer", "Ваш ответ")}: ${L(q.opts)[r.pick[i]]}</p>` : ""}<p>${T("Correct answer", "Верный ответ")}: <b>${L(q.opts)[0]}</b></p><p>${L(q.exp)}</p><p class="small mute">${citeLink(q.cite)} · <a href="#guide-${q.unit}">${L(U[q.unit].t)}</a></p></details>` : ""; }).join("")}</div></section>`, () => { const b = $("#redo"); if (b) b.onclick = () => start(shuffle(wrong), "tutor"); }];
};

/* ---- assignments ---- */
const words = s => (s.trim().match(/\S+/g) || []).length;
V.assignments = () => [head(T("Assignments", "Задания"), T("Cases, calculations, documents and an essay. Write first, then compare with the model answer.", "Казусы, расчёты, документы и эссе. Сначала напишите сами, затем сравните с образцом.")) + `<section class="band"><div class="in">${TASKS.map(a => `<div class="li"><div><h2 class="h3">${L(a.t)}</h2><p class="mute">${L(U[a.unit].t)} · ${a.min} ${T("minutes", "мин.")}</p></div><div class="row">${S.task[a.id]?.done ? `<span class="tag y">${T("Done", "Готово")}</span>` : S.task[a.id]?.x ? `<span class="tag">${T("Draft", "Черновик")}</span>` : ""}<a class="btn alt" href="#task-${a.id}">${T("Open", "Открыть")}</a></div></div>`).join("")}</div></section>`];
V.task = id => {
  const a = TASKS.find(x => x.id === id); if (!a) return V.assignments();
  const st = S.task[id] || {};
  return [head(L(a.t), L(a.q), `<p>${a.min} ${T("minutes", "мин.")} · <a href="#guide-${a.unit}">${L(U[a.unit].t)}</a></p>`) + `<section class="band"><div class="in" style="max-width:860px"><label for="work"><b>${T("Your answer", "Ваш ответ")}</b></label><textarea id="work" rows="12"></textarea><div class="row"><span id="wc" class="mute grow"></span><button class="btn alt" type="button" id="copy">${T("Copy", "Скопировать")}</button><button class="btn" type="button" id="show">${T("Compare with the model answer", "Сравнить с образцом")}</button></div>
  <div id="model" ${st.done ? "" : "hidden"}><div class="sec"><h2>${T("Model answer", "Образец ответа")}</h2><p>${L(a.a)}</p>${miniNotice()}</div><h3>${T("Check yourself", "Проверьте себя")}</h3><div class="chk">${a.c.map((c, k) => `<label><input type="checkbox" id="c-${k}" ${st.c?.[k] ? "checked" : ""}>${L(c)}</label>`).join("")}</div></div><p class="sec"><a href="#assignments">${T("All assignments", "Все задания")}</a></p></div></section>`, () => {
    const w = $("#work"), put = o => { S.task[id] = Object.assign({}, S.task[id], o, { t: Date.now() }); save(); }, wc = () => { $("#wc").textContent = T(`${words(w.value)} words, saved as you type`, `Слов: ${words(w.value)}, сохраняется при вводе`); $("#show").disabled = !w.value.trim() && !S.task[id]?.done; };
    w.value = st.x || ""; wc(); w.oninput = () => { put({ x: w.value }); wc(); };
    $("#show").onclick = () => { put({ done: true }); $("#model").hidden = false; $("#model").scrollIntoView({ block: "start" }); };
    $("#copy").onclick = async e => { try { await navigator.clipboard.writeText(w.value); e.target.textContent = T("Copied", "Скопировано"); } catch (x) { w.select(); e.target.textContent = T("Selected: press Ctrl+C", "Выделено: нажмите Ctrl+C"); } };
    a.c.forEach((_, k) => $("#c-" + k).onchange = () => put({ c: a.c.map((_, j) => $("#c-" + j).checked) }));
  }];
};

/* ---- video lessons ---- */
let voice = null, stopPlay = () => {}, voiceUi = () => {};
if (window.claude?.use) claude.use("tts").then(v => { voice = v; voiceUi(); }).catch(() => {});
/* ---- narrator: soft female voices first. Browser voices are recognised as female by their known names. ---- */
const SY = window.speechSynthesis, FEM = /svetlana|dariya|irina|milena|katya|alyona|tatyana|google русский|madina|jenny|aria|michelle|emma|ava\b|sonia|libby|maisie|natasha|clara|samantha|karen|moira|tessa|fiona|serena|allison|susan|zoe|zira|hazel|heera|female/i;
try { SY?.addEventListener("voiceschanged", () => voiceUi()); } catch (e) {}
function voices() {
  let l = []; try { l = (SY?.getVoices() || []).filter(v => v.lang.toLowerCase().startsWith(S.lang) && FEM.test(v.name) && !/\bmale/i.test(v.name.replace(/female/i, ""))); } catch (e) {}
  const b = l.map(v => ({ id: "b:" + v.name, v, n: v.name.replace(/^Microsoft\s+|\s*(Online|\(Natural\)|Desktop|- .*$)/g, "").trim() || v.name, good: /natural|premium|enhanced/i.test(v.name) }));
  const c = voice && li !== 2 ? [["airy", T("Airy, soft", "Воздушный, мягкий")], ["buttery", T("Velvety", "Бархатный")], ["rounded", T("Rounded", "Округлый")], ["glassy", T("Clear", "Звонкий")]].map(x => ({ id: "c:" + x[0], c: x[0], n: x[1] })) : [];
  return [...b.filter(x => x.good), ...c, ...b.filter(x => !x.good)]; // the first one is the default
}
const chosen = () => { const l = voices(); return l.find(x => x.id === S.vox?.[S.lang]) || l[0]; };
// how written signs are read aloud: "1.1" is "one point one" as a number of a topic, never a decimal fraction
const spoken = t => {
  const w = [["point", "точка", "nuqta"], ["to", "до", "dan"], ["one quarter", "одна четверть", "to‘rtdan bir"], ["one third", "одна треть", "uchdan bir"], ["one half", "половина", "yarmi"], ["times", "умножить на", "karra"], ["equals", "равно", "teng"], ["then", "затем", "keyin"], ["article", "статья", "modda"], ["lex dot u z", "лекс точка уз", "leks nuqta uz"]].map(x => x[li]);
  return t.replace(/lex\.uz/g, w[9]).replace(/(?<![\d.,])(\d{1,2})\.(\d{1,2})(?!\d|\.\d|%)/g, `$1 ${w[0]} $2`)
    .replace(/\b1\/4\b/g, w[2]).replace(/\b1\/3\b/g, w[3]).replace(/\b1\/2\b/g, w[4]).replace(/\s*×\s*/g, ` ${w[5]} `).replace(/\s*=\s*/g, ` ${w[6]} `).replace(/\s*→\s*/g, `, ${w[7]} `)
    .replace(/(\d)–(\d+)/g, li === 2 ? "$1 dan $2 gacha" : `$1 ${w[1]} $2`).replace(/(^|[^\p{L}])ст\.\s*(?=\d)/gu, `$1${w[8]} `).replace(/[«»“”]/g, "");
};
let hushNow = null;
const hush = () => { try { voice?.stop(); } catch (e) {} try { SY?.cancel(); } catch (e) {} hushNow?.(); hushNow = null; };
async function speak(raw, sp = 1) {
  const text = spoken(raw);
  const x = chosen(); if (!x) throw 0;
  if (x.c) return voice.speak(text, { language: S.lang, voice: x.c, rate: Math.min(1.5, .92 * sp) });
  for (const part of text.split(/(?<=[.!?])\s+(?=\p{Lu})/u)) { // short pieces: some browsers cut long ones off
    let cut = false; await new Promise((ok, no) => { const u = new SpeechSynthesisUtterance(part), g = setTimeout(no, 5000 + part.length * 160); u.voice = x.v; u.lang = x.v.lang; u.rate = .92 * sp; u.pitch = 1.04; u.volume = .95; u.onend = () => { clearTimeout(g); ok(); }; u.onerror = () => { clearTimeout(g); cut ? ok() : no(); }; hushNow = () => { cut = true; clearTimeout(g); ok(); }; SY.speak(u); });
    hushNow = null; if (cut) return;
  }
}
const ICON = { state: "M6 20L24 8l18 12zM10 20v16M19 20v16M29 20v16M38 20v16M6 40h36", constitution: "M10 6h26a3 3 0 013 3v33H13a4 4 0 01-4-4V9a3 3 0 011-3zM9 38a4 4 0 014-4h26M24 12l2 5 5 .4-4 3.300 1.300 5-4.300-2.700-4.300 2.700 1.300-5-4-3.300 5-.4z", rights: "M24 5l15 6v11c0 10-7 17-15 21C16 39 9 32 9 22V11zM17 24l5 5 9-10", power: "M8 42V24h32v18zM12 24c0-8 5-13 12-13s12 5 12 13M24 11V5l6 2-6 2M15 42V31M24 42V31M33 42V31", civil: "M4 20l9-9 11 4 11-4 9 9-8 10-5-5M13 27l8 9 4-1 10-9M24 15l-7 9 4 2 6-5 8 7", family: "M6 24L24 9l18 15M11 21v20h26V21M24 37l-6-6c-3-4 3-8 6-4 3-4 9 0 6 4z", labour: "M6 16h36v24H6zM17 16v-6h14v6M6 27h36M21 25h6v5h-6z", admin: "M12 5h18l7 7v31H12zM30 5v7h7M18 20h12M18 27h12M18 34h7", criminal: "M14 14a8 8 0 100 16 8 8 0 000-16zM34 20a8 8 0 100 16 8 8 0 000-16zM21 20l6 5M14 14V6M34 36v6", courts: "M24 6v34M14 41h20M8 14h32M8 14L3 28h10zM40 14l-5 14h10zM3 28c1 4 9 4 10 0M35 28c1 4 9 4 10 0", international: "M24 5a19 19 0 100 38 19 19 0 000-38zM5 24h38M24 5c-12 10-12 28 0 38M24 5c12 10 12 28 0 38", environment: "M24 43V22M24 30C10 30 8 19 9 9c11 0 16 7 15 21M24 25c0-9 6-14 16-14 0 11-6 16-16 16" };
const icon = (id, cls = "ic") => `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><path d="${ICON[id]}" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// each lesson ends with the trap and the solved case from its guide
const exScene = (id, k) => ["ex", ["For example", "Например", "Masalan"], 0, EXTRA[id][k][0]];
// one short lesson for every topic of a unit: its number, each rule, then a question from the bank on the same article
const TOPICS = UNITS.flatMap((u, i) => u.s.map((s, k) => {
  const law = p => LAWS.find(l => p.startsWith(l[0]))?.[0], nums = c => (c.match(/\d+(–\d+)?/g) || []).flatMap(r => { const [a, b] = r.split("–"); return Array.from({ length: Math.min(60, (b || a) - a + 1) }, (_, n) => +a + n); });
  const qs = QL.filter(q => q.unit === u.id && s[1].some(p => law(p[0]) && law(p[0]) === law(q.cite) && nums(p[0].slice(law(p[0]).length)).some(n => nums(q.cite.slice(law(q.cite).length)).includes(n)))).slice(0, 2), n = s[1].length;
  return { id: u.id + (k + 1), unit: u.id, k, no: i + 1 + "." + (k + 1), t: s[0], s: [["num", s[0], [i + 1 + "." + (k + 1)], [`Topic ${i + 1}.${k + 1}. ${s[0][0]}. ${n === 1 ? "One rule" : n + " rules"} to remember.`, `Топик ${i + 1}.${k + 1}. ${s[0][1]}. Запомним ${plural(n, "правило", "правила", "правил")}.`, `${i + 1}.${k + 1}-mavzu. ${s[0][2]}. ${n} ta qoidani eslab qolamiz.`]],
    ...s[1].map(p => ["pt", s[0], 0, [p[1], p[2], p[4]], p[0], p[3]]), exScene(u.id, k), ["tip", ["Important detail", "Важная деталь", "Muhim jihat"], 0, EXTRA[u.id][k][1]], ...qs.map(q => ["quiz", ["Your turn", "Ваш ход", "Navbat sizga"], q.stem, [0, 1, 2].map(l => q.opts[l][0] + ". " + q.exp[l]), q.id])] };
}));
const allVideos = () => [...LESSONS, ...TOPICS];
// turns a rule into a picture: lists become chips, arrows become steps, numbers are picked out
const vis = (t, cls = "") => { let d = .3; const st = () => ` style="animation-delay:${(d += .35).toFixed(2)}s"`, em = x => x.replace(/\d[\d\u00a0 ]*(?:[.,:\/]\d+)*%?/g, m => `<em>${m.trim()}</em>${/\s$/.test(m) ? " " : ""}`); return t.split(/(?<=[.?!])\s+(?=[\p{Lu}\d«“])/u).map(x => { const li0 = (a, c) => `<ul class="${c}">${a.map(y => `<li${st()}>${em(y[0].toUpperCase() + y.slice(1))}</li>`).join("")}</ul>`; if (x.includes("→")) return li0(x.replace(/\.$/, "").split(/\s*→\s*/), "flow"); const m = x.match(/^([^:]{3,70}): (.+?)\.?$/), p = m && m[2].split(/[;,]\s+/); return p && p.length > 2 && p.every(y => y.length < 60) ? `<p class="say${cls}"${st()}>${em(m[1])}</p>${li0(p, "chipsv")}` : `<p class="say${cls}"${st()}>${em(x)}</p>`; }).join(""); };
// links to outside videos; the reader's language comes first
const LN = () => ({ en: T("in English", "на английском", "ingliz tilida"), ru: T("in Russian", "на русском", "rus tilida"), uz: T("in Uzbek", "на узбекском", "o‘zbek tilida") });
const ytList = (unit, k) => YT.filter(y => y[0] === unit && (k == null || y[1] === k || y[1] < 0)).sort((a, b) => (b[3] === S.lang) - (a[3] === S.lang) || (a[1] < 0) - (b[1] < 0));
const ytHtml = (unit, k) => { const l = ytList(unit, k), n = UNITS.indexOf(U[unit]) + 1; return l.length ? `<div class="yts">${l.map(y => `<a class="yt" href="https://www.youtube.com/watch?v=${y[2]}"><i class="pl" aria-hidden="true"></i><span><b>${L(y[6])}</b><span class="small mute">${[y[1] >= 0 ? n + "." + (y[1] + 1) : "", y[5] ? L(y[5]) : "", LN()[y[3]], y[4]].filter(Boolean).join(" · ")}</span></span></a>`).join("")}</div><p class="small mute">${T("These videos were made by other people and open on YouTube. Laws may have changed since the year shown, so check with", "Эти видео сняли другие авторы, они откроются на YouTube. После указанного года закон мог измениться, сверяйте с", "Bu videolarni boshqa mualliflar suratga olgan, ular YouTube’da ochiladi. Ko‘rsatilgan yildan keyin qonun o‘zgargan bo‘lishi mumkin, solishtiring:")} ${lexHome()}.</p>` : ""; };
const scenes = v => { if (v.no) return v.s; const u = U[v.unit]; const n = u.s.length; return [...v.s, exScene(v.unit, 0), exScene(v.unit, n - 1), ["text", [T("Common trap", "Типичная ловушка"), T("Common trap", "Типичная ловушка"), T("Common trap", "Типичная ловушка")], 0, u.trap], ["case", [T("Case", "Казус"), T("Case", "Казус"), T("Case", "Казус")], u.kase.map(k => k[0]), u.kase.map(k => k[1])]]; };
const vcard = v => { const n = scenes(v).length; return `<a class="vcard" href="#video-${v.id}"><span class="thumb ${v.no ? "tn" : ""}">${v.no ? `<span class="tno">${v.no}</span>` : icon(v.unit)}<span class="pl" aria-hidden="true"></span>${S.video[v.id] ? `<span class="seen">${T("Watched", "Просмотрено")}</span>` : ""}</span><b>${L(v.t)}</b><span class="mute small">${v.no ? "" : T("Whole unit", "Весь юнит", "Butun bo‘lim") + " · "}${T(n + " scenes", plural(n, "сцена", "сцены", "сцен"))}</span></a>`; };
V.videos = () => [head(T("Video lessons", "Видеоуроки"), T(`A lesson for every topic: ${TOPICS.length} short ones and ${LESSONS.length} unit overviews.`, `Урок к каждому топику: ${TOPICS.length} коротких и ${LESSONS.length} обзорных по юнитам.`, `Har bir mavzuga dars: ${TOPICS.length} ta qisqa va bo‘limlar bo‘yicha ${LESSONS.length} ta umumiy.`)) + UNITS.map((u, i) => `<section class="band ${i % 2 ? "soft" : ""}"><div class="in"><h2>${unitNo(i + 1)}. ${L(u.t)}</h2><div class="vgrid">${[LESSONS.find(v => v.unit === u.id), ...TOPICS.filter(t => t.unit === u.id)].map(vcard).join("")}</div>${ytList(u.id).length ? `<h3 class="sec">${T("On YouTube", "На YouTube", "YouTube’da")}</h3>${ytHtml(u.id)}` : ""}</div></section>`).join("")];
// the narrator: an owl in a judge's robe, drawn here; it blinks, and its beak moves while the lesson plays
const OWL = `<button class="owl" type="button" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 200 236"><ellipse class="shd" cx="100" cy="228" rx="62" ry="7" fill="#2a0a15" opacity=".35"/><g class="hop"><g fill="#ffb21f"><path class="ft fl" d="M70 208h20l4 16H62z"/><path class="ft fr" d="M110 208h20l8 16h-32z"/></g><g class="wl2"><path d="M50 134c-26 4-32 28-22 52 12-4 26-18 28-36z" fill="#cf8f52"/></g><path d="M40 214C32 150 46 116 100 114s68 36 60 100z" fill="#2a0a15"/><path d="M100 114c54 2 68 36 60 100h-32c6-40 0-78-28-100z" fill="#160409"/><path d="M80 118h40l-6 58-14 12-14-12z" fill="#fff"/><path d="M84 134h32M86 150h28M88 166h24" stroke="#e7bcc6" stroke-width="3"/><g class="wing"><path d="M150 134c26 4 32 28 22 52-12-4-26-18-28-36z" fill="#b9773f"/><g transform="rotate(28 176 150)"><rect x="172" y="122" width="7" height="58" rx="3" fill="#fbc6cf"/><rect x="156" y="106" width="39" height="22" rx="4" fill="#ffd94a"/><path d="M163 106v22M188 106v22" stroke="#94123a" stroke-width="3"/></g></g><g class="hd"><path d="M40 60L34 14l34 20zM160 60l6-46-34 20z" fill="#b9773f"/><ellipse cx="100" cy="74" rx="66" ry="56" fill="#cf8f52"/><path d="M100 18c37 0 66 25 66 56s-29 56-66 56c26-14 36-34 36-56S126 32 100 18z" fill="#b9773f"/><circle cx="74" cy="72" r="29" fill="#fff"/><circle cx="126" cy="72" r="29" fill="#fff"/><g class="look"><g class="eyes"><circle cx="77" cy="73" r="13" fill="#2a0a15"/><circle cx="123" cy="73" r="13" fill="#2a0a15"/><circle cx="81" cy="68" r="4.500" fill="#fff"/><circle cx="127" cy="68" r="4.500" fill="#fff"/></g></g><path d="M45 72a29 29 0 0158 0 29 29 0 01-58 0zm52 0a29 29 0 0158 0 29 29 0 01-58 0z" fill="none" stroke="#ffd94a" stroke-width="5"/><path d="M89 92h22l-11 13z" fill="#ffb21f"/><path class="beak" d="M92 98h16l-8 13z" fill="#d98500"/></g></g></svg></button>`;
let actx = null;
V.video = id => {
  const v = allVideos().find(x => x.id === id); if (!v) return V.videos();
  const sib = allVideos().filter(x => x.unit === v.unit), nx = sib[sib.indexOf(v) + 1], ans = s => s[0] === "case" || s[0] === "quiz";
  const sc = scenes(v), read = t => (1500 + t.length * 62) / 1000, GAP = .5;
  const phases = s => ans(s) ? [["tell", L(s[2]), read(L(s[2]))], ["think", 0, s[0] === "quiz" ? 8 : 2.5], ["tell", s[0] === "quiz" ? L(Q[s[4]].exp) : L(s[3]), read(s[0] === "quiz" ? L(Q[s[4]].exp) : L(s[3]))]] : [["tell", L(s[3]), read(L(s[3])) + GAP]];
  const secs = s => phases(s).reduce((a, p) => a + p[2], 0), starts = sc.reduce((a, s) => [...a, a[a.length - 1] + secs(s)], [0]), total = starts[sc.length], canSpeak = () => !!chosen();
  return [`<section class="band"><div class="in" style="max-width:960px"><p class="mute">${unitNo(UNITS.indexOf(U[v.unit]) + 1)} · ${L(U[v.unit].t)} · ${hms(Math.round(total))}</p><h1>${v.no ? v.no + " " : ""}${L(v.t)}</h1><div class="ply" id="ply"><div class="scr" id="scr"></div>
  <div class="sk"><span id="v-now" class="tm">0:00</span><div class="skw"><input type="range" id="v-seek" min="0" max="${total.toFixed(1)}" step="0.1" value="0" aria-label="${T("Seek", "Перемотка", "Oldinga va orqaga surish")}"><div class="tks" aria-hidden="true">${starts.slice(1, -1).map(t => `<i style="left:${t / total * 100}%"></i>`).join("")}</div></div><span class="tm">${hms(Math.round(total))}</span></div>
  <div class="ctl"><button class="btn" id="v-play" type="button"></button><button class="btn alt sq" id="v-m10" type="button" aria-label="${T("Back 10 seconds", "Назад на 10 секунд", "10 soniya orqaga")}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 5v5h5M4.600 10A8 8 0 1 1 4 14" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>10</button><button class="btn alt sq" id="v-p10" type="button" aria-label="${T("Forward 10 seconds", "Вперёд на 10 секунд", "10 soniya oldinga")}">10<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M20 5v5h-5M19.400 10A8 8 0 1 0 20 14" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="btn alt sq" id="v-back" type="button" aria-label="${T("Previous scene", "Предыдущая сцена", "Oldingi sahna")}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 5v14M19 5L9 12l10 7z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="btn alt sq" id="v-next" type="button" aria-label="${T("Next scene", "Следующая сцена", "Keyingi sahna")}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M18 5v14M5 5l10 7-10 7z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span class="grow"></span><label class="vh" for="v-sp">${T("Speed", "Скорость", "Tezlik")}</label><select id="v-sp" class="spd">${[.75, 1, 1.25, 1.5].map(x => `<option value="${x}" ${(S.sp || 1) === x ? "selected" : ""}>${String(x).replace(".", li === 0 ? "." : ",")}×</option>`).join("")}</select><button class="btn alt" id="v-full" type="button"></button></div><p id="cap" class="stem" aria-live="polite"></p></div>
  <div class="seg snds"><label><input type="checkbox" id="v-mus" ${S.mus === false ? "" : "checked"}>${T("Quiet music", "Тихая музыка", "Sokin musiqa")}</label><label><input type="checkbox" id="v-fx" ${S.fx === false ? "" : "checked"}>${T("Sound effects", "Звуковые эффекты", "Tovush effektlari")}</label><label id="v-snd" ${canSpeak() ? "" : "hidden"}><input type="checkbox" id="v-voc" ${S.snd === false ? "" : "checked"}>${T("Voice", "Голос", "Ovoz")}</label></div><p class="small mute vkeys">${T("Keys: space plays and pauses, arrows skip 5 seconds, F opens full screen.", "Клавиши: пробел — пуск и пауза, стрелки — перемотка на 5 секунд, F — полный экран.", "Tugmalar: probel — boshlash va pauza, strelkalar — 5 soniyaga surish, F — to‘liq ekran.")}</p><div class="row vpick" id="v-pick" hidden><label for="v-who">${T("Narrator", "Диктор", "Suxandon")}</label><select id="v-who"></select><button class="btn alt" type="button" id="v-try">${T("Listen", "Послушать", "Tinglash")}</button></div>
  <div class="sec"><h2>${T("What to remember", "Что запомнить")}</h2><p class="mute">${T("Tap a line to jump to that scene.", "Нажмите на строку, чтобы перейти к сцене.")}</p><div id="keys">${sc.map((s, n) => `<button type="button" class="keyl" data-n="${n}"><b>${n + 1}. ${s[0] === "num" && !v.no ? s[2][0] + ": " : ""}${s[0] === "pt" ? cite(s[4]) || L(s[1]) : L(s[1])}</b><span>${ans(s) ? L(s[2]) + " <strong>" + L(s[3]) + "</strong>" : L(s[3])}</span></button>`).join("")}</div></div>
  ${ytList(v.unit, v.k).length ? `<div class="sec"><h2>${T("More on YouTube", "Ещё по теме на YouTube", "YouTube’da mavzu bo‘yicha")}</h2>${ytHtml(v.unit, v.k)}</div>` : ""}
  <p class="row sec">${nx ? `<a class="btn" href="#video-${nx.id}">${T("Next lesson", "Следующий урок", "Keyingi dars")}: ${L(nx.t)}</a>` : ""}<a class="btn ${nx ? "alt" : ""}" href="#guide-${v.unit}">${T("Read the guide", "Читать конспект")}</a><button class="btn alt" id="v-test" type="button">${T("Test yourself", "Проверить себя")}</button><a class="btn alt" href="${lexUrl(UNIT_LAW[v.unit])}">${T("Official text on lex.uz", "Официальный текст на lex.uz")}</a><a href="#videos">${T("All lessons", "Все уроки")}</a></p></div></section>`, () => {
    let i = 0, on = false, over = false, run = 0, au = null, late = [], wake = null, idle = 0, mood = 0, off = 0, t0 = 0, tk = 0, drag = false; const box = $("#scr"), still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const sp = () => S.sp || 1, dur = () => starts[i + 1] - starts[i], here = () => Math.min(dur() - .05, off + (on ? (performance.now() - t0) / 1000 * sp() : 0)); // seconds inside the scene
    const clock = () => { const t = over ? total : starts[i] + here(), k = $("#v-seek"); if (!k || drag) return; k.value = t; k.parentNode.style.setProperty("--p", t / total * 100 + "%"); k.setAttribute("aria-valuetext", hms(Math.round(t))); $("#v-now").textContent = hms(Math.floor(t)); };
    const later = (f, ms) => late.push(setTimeout(f, ms)), fx = (k, ms = 0) => { if (au && S.fx !== false) ms ? later(() => au.fx(k), ms) : au.fx(k); };
    const sound = () => { // needs a click first, so it is called from the buttons
      try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); au = au || new LessonSound(actx, UNITS.indexOf(U[v.unit]) % 5 - 2); } catch (e) { au = null; return; }
      if (on && S.mus !== false) { au.play(); au.level(S.snd !== false && canSpeak() ? .22 : .32); } else au.stop();
    };
    const btn = () => { $("#v-play").textContent = on ? T("Pause", "Пауза") : over ? T("Play again", "Повторить") : T("Play", "Смотреть"); box.classList.toggle("on", on); };
    const draw = () => {
      const s = sc[i], [k, h, it] = s;  const flip = k === "ex" || k === "case", moved = box.classList.contains("flip") !== flip; box.className = "scr k-" + k + (on ? " on" : "") + (flip ? " flip" : "");
      const body = k === "num" ? `<div class="big" id="big">${it[0]}</div><h2>${L(h)}</h2>` : k === "pt" ? `<h2>${L(h)}</h2>${s[4] ? `<p class="cb">${cite(s[4])}</p>` : ""}${vis(L(s[3]))}` : k === "ex" || k === "tip" ? `<h2 class="lab">${L(h)}</h2><div class="${k === "ex" ? "bub" : "tipb"}">${vis(L(s[3]))}</div>` : k === "text" ? `<h2>${L(h)}</h2><p class="say">${L(s[3])}</p>`
        : k === "case" ? `<h2>${L(h)}</h2><p class="say">${L(it)}</p><div id="rev">${on ? `<p class="think">${T("What would you decide?", "Как бы решили вы?", "Siz qanday hal qilardingiz?")}</p>` : off > 0 && off < read(L(it)) + 2.5 ? "" : `<p class="say ans">${L(s[3])}</p>`}</div>`
        : k === "quiz" ? `<h2>${L(h)}</h2><p class="say">${L(it)}</p><div class="vq">${shuffle([0, 1, 2, 3]).map(o => `<button type="button" data-a="${o}">${L(Q[s[4]].opts)[o]}</button>`).join("")}</div><div id="rev"></div>`
        : `<h2>${L(h)}</h2><ul class="${k === "stack" ? "stackv" : k}">${L(it).map((x, n) => `<li style="animation-delay:${n * .5 + .3}s">${x}</li>`).join("")}</ul>`;
      if (!box.querySelector(".owl")) {
        box.innerHTML = `<svg class="deco" aria-hidden="true"><defs><pattern id="ik2" width="43" height="60" patternUnits="userSpaceOnUse"><path d="M21 0l4 8 5 10 4 6 3 6-3 6-4 6-5 10-4 8-4-8-5-10-4-6-3-6 3-6 4-6 5-10z" fill="#c21d4f"/><path d="M21 13l7 17-7 17-7-17z" fill="#ffd94a"/><path d="M21 22l4 8-4 8-4-8z" fill="#176b4d"/></pattern></defs><rect width="100%" height="100%" fill="url(#ik2)"/></svg>${icon(v.unit, "big-ic")}<span class="cnt"></span><div class="stage"></div>${OWL}<div class="barw"></div>`;
        box.querySelector(".owl").onclick = () => { if (!au) sound(); act("cheer", 900); fx("hoot"); };
      }
      box.querySelector(".fin")?.remove(); box.querySelector(".cnt").textContent = T(`Scene ${i + 1} of ${sc.length}`, `Сцена ${i + 1} из ${sc.length}`);
      box.querySelector(".stage").innerHTML = `<div class="body">${body}</div>`; box.querySelector(".barw").innerHTML = '<i class="bar"></i>';
      if (moved) act("walk", 1150); else if (on) act({ num: "knock", text: "knock", quiz: "think", tip: "point", pt: ["point", "nod", "hopp"][i % 3] }[k] || "nod", 1300);
      $("#cap").textContent = ["text", "case", "pt", "quiz", "ex", "tip"].includes(k) ? "" : L(s[3]);
      view.querySelectorAll("[data-n]").forEach(b => { b.onclick = () => { jump(+b.dataset.n); if (b.classList.contains("keyl")) box.scrollIntoView({ block: "center", behavior: "smooth" }); }; if (b.classList.contains("keyl")) b.classList.toggle("now", +b.dataset.n === i); });
      box.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { if (!au) sound(); answer(+b.dataset.a); });
      $("#v-back").disabled = !i; $("#v-next").disabled = i === sc.length - 1; btn(); clock(); if (off > 1) { box.classList.add("now"); return; }
      fx("swish"); if (k === "num") { fx("knock", 260); count(it[0]); } else if (k === "text") fx("knock", 260); else if (k === "ex") fx("hoot", 900); else if (k === "tip") fx("pop", 200); else [...box.querySelectorAll(".body li")].forEach(e => fx("pop", parseFloat(e.style.animationDelay || 0) * 1000 + 120));
    };
    // what the owl does: one action at a time, and small idle ones while a scene is being read
    const act = (m, ms) => { const o = box.querySelector(".owl"); if (!o) return; clearTimeout(mood); o.classList.remove("walk", "think", "cheer", "sad", "point", "nod", "hopp", "knock", "peek"); void o.offsetWidth; if (still) return; o.classList.add(m); mood = setTimeout(() => o.classList.remove(m), ms); };
    const fidget = () => { clearInterval(idle); idle = setInterval(() => { const o = box.querySelector(".owl"); if (!box.isConnected) return clearInterval(idle); if (on && o && !/walk|think|cheer|sad|point|nod|hopp|knock|peek/.test(o.className)) act(["nod", "peek", "hopp", "point"][Math.floor(Math.random() * 4)], 1300); }, 2600); }; fidget();
    const count = t => { // numbers run up to their value; topic numbers and years stay as they are
      const n = +t.replace(/\s/g, ""), e = $("#big"); if (!on || still || !Number.isInteger(n) || n < 3 || /^(19|20)\d\d$/.test(t) || t.includes(".")) return;
      const t0 = performance.now(); (function f(now) { if (!e.isConnected) return; const p = Math.min(1, (now - t0) / 900), x = Math.round(n * (1 - (1 - p) ** 3)); e.textContent = p < 1 ? String(x).replace(/\B(?=(\d{3})+$)/g, " ") : t; if (p < 1) requestAnimationFrame(f); })(t0);
    };
    const reveal = (pick, quiet) => {
      const s = sc[i], r = $("#rev"); if (!r || r.dataset.x) return; r.dataset.x = 1; const q = s[0] === "quiz";
      if (q) { box.querySelectorAll("[data-a]").forEach(b => { b.disabled = true; b.classList.add(b.dataset.a === "0" ? "yes" : +b.dataset.a === pick ? "no" : "dim"); }); if (pick != null) record(s[4], pick === 0); }
      r.innerHTML = `<p class="say ans">${q && pick != null ? `<b>${pick === 0 ? T("Correct!", "Верно!", "To‘g‘ri!") : T("Not quite.", "Не совсем.", "Unchalik emas.")}</b> ` : ""}${q ? L(Q[s[4]].exp) : L(s[3])}</p>`;
      if (quiet) return; fx(!q ? "knock" : pick === 0 ? "right" : pick == null ? "knock" : "wrong"); act(!q || pick == null ? "knock" : pick === 0 ? "cheer" : "sad", 1700);
    };
    const answer = o => { reveal(o); wake?.(); };
    const halt = () => { off = here(); run++; late.forEach(clearTimeout); late = []; wake?.(); wake = null; hush(); };
    const wait = ms => new Promise(r => { wake = r; later(r, Math.max(0, ms / sp())); });
    const tell = async (t, from, d) => { // starts from the sentence that was playing at that moment
      const S0 = t.split(/(?<=[.!?])\s+(?=\p{Lu})/u); let k = 0, n = 0; while (k < S0.length - 1 && (n + S0[k].length) / t.length <= from / d) n += S0[k++].length;
      if (S.snd !== false && canSpeak()) try { await speak(S0.slice(k).join(" "), sp()); return wait(300); } catch (e) {} return wait((d - from) * 1000);
    };
    const play = async () => {
      const me = ++run, s = sc[i], ok = () => me === run && on; let from = off; t0 = performance.now(); clearInterval(tk); tk = setInterval(clock, 200);
      const mark = x => { off = x; t0 = performance.now(); }; let done = 0;
      for (const [k, t, d] of phases(s)) {
        if (from >= d) { from -= d; done += d; if (k === "think" && !$("#rev").dataset.x) reveal(null, true); continue; }
        mark(done + from);
        if (k === "tell") { if (!done && !from) { await wait(GAP * 1000); if (!ok()) return; } await tell(t, from, d); }
        else if (!$("#rev").dataset.x) {
          const q = s[0] === "quiz"; act("think", (d - from) * 1000 / sp());
          if (q) { box.style.setProperty("--ask", (d - from) / sp() + "s"); box.classList.add("ask"); for (let n = 0; n < d - from; n++) fx("tick", n * 1000 / sp()); }
          await wait((d - from) * 1000); if (!ok()) return; late.forEach(clearTimeout); late = []; box.classList.remove("ask"); reveal(null);
        }
        if (!ok()) return; done += d; from = 0;
      }
      if (i < sc.length - 1) { i++; off = 0; draw(); play(); } else finish();
    };
    const seek = t => { // t: seconds from the start of the lesson
      t = Math.max(0, Math.min(total - .1, t)); halt(); over = false; let k = 0; while (k < sc.length - 1 && t >= starts[k + 1]) k++;
      i = k; off = t - starts[k]; if (off < .35) off = 0; draw(); let d = 0; for (const p of phases(sc[i])) { if (p[0] === "think" && off >= d + p[2] && !$("#rev").dataset.x) reveal(null, true); d += p[2]; }
      if (on) play();
    };
    const now = () => over ? total : starts[i] + here();
    const finish = () => {
      on = false; over = true; clearInterval(tk); clock(); S.video[id] = { t: Date.now() }; save(); btn(); fx("done"); au?.stop();
      box.insertAdjacentHTML("beforeend", `<div class="fin">${Array.from({ length: 26 }, (_, n) => `<i style="left:${(n * 37) % 100}%;animation-delay:${(n % 9) * .09}s;background:${["#ffd94a", "#fbc6cf", "#39b98a", "#fff"][n % 4]}"></i>`).join("")}<h2>${T("Lesson complete!", "Урок пройден!", "Dars tugadi!")}</h2><div class="row"><button class="btn lemon" type="button" id="f-again">${T("Watch again", "Смотреть ещё раз", "Yana ko‘rish")}</button>${nx ? `<a class="btn alt" href="#video-${nx.id}">${T("Next lesson", "Следующий урок", "Keyingi dars")}</a>` : ""}</div></div>`);
      $("#f-again").onclick = () => $("#v-play").click();
    };
    const jump = n => seek(starts[n]);
    const toggle = () => { if (on) { halt(); on = false; clearInterval(tk); sound(); btn(); clock(); } else { on = true; sound(); if (over) { over = false; i = 0; off = 0; } draw(); play(); } };
    $("#v-play").onclick = toggle; $("#v-back").onclick = () => jump(here() > 3 && i ? i : Math.max(0, i - 1)); $("#v-next").onclick = () => jump(Math.min(sc.length - 1, i + 1));
    $("#v-m10").onclick = () => seek(now() - 10); $("#v-p10").onclick = () => seek(now() + 10);
    const sk = $("#v-seek"); sk.oninput = () => { drag = true; const t = +sk.value; sk.parentNode.style.setProperty("--p", t / total * 100 + "%"); $("#v-now").textContent = hms(Math.floor(t)); let k = 0; while (k < sc.length - 1 && t >= starts[k + 1]) k++; if (k !== i) { const was = on; halt(); on = false; i = k; off = 2; over = false; draw(); on = was; btn(); } }; sk.onchange = () => { drag = false; seek(+sk.value); };
    $("#v-sp").onchange = e => { const t = now(); S.sp = +e.target.value; save(); if (on) seek(t); };
    box.onclick = e => { if (!e.target.closest("button,a,.fin")) toggle(); };
    // on a small full screen, long scenes shrink a little instead of running under the owl
    const fit = () => { const b = box.querySelector(".body"), st = box.querySelector(".stage"); if (!b || !st) return; b.style.zoom = ""; if (!ply.classList.contains("fs")) return; const c = getComputedStyle(box), room = box.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); for (let z = .95; z > .69 && st.offsetHeight > room + 1; z -= .05) b.style.zoom = z.toFixed(2); };
    const ro = new ResizeObserver(fit), mo = new MutationObserver(fit); ro.observe(box); mo.observe(box, { childList: true, subtree: true });
    // full screen: the browser's own, or a page-wide player where a phone does not offer it
    const ply = $("#ply"), isFs = () => document.fullscreenElement === ply || ply.classList.contains("fs");
    const fsUi = () => { const f = isFs(); ply.classList.toggle("fs", f); document.body.classList.toggle("fsx", f); fit(); $("#v-full").textContent = f ? T("Exit full screen", "Свернуть", "Yig‘ish") : T("Full screen", "На весь экран", "To‘liq ekran"); };
    const full = async () => {
      if (document.fullscreenElement) return document.exitFullscreen(); if (ply.classList.contains("fs")) { ply.classList.remove("fs"); return fsUi(); }
      try { await ply.requestFullscreen(); try { await screen.orientation.lock("landscape"); } catch (e) {} } catch (e) { ply.classList.add("fs"); fsUi(); }
    };
    const fsc = () => { if (!document.fullscreenElement) ply.classList.remove("fs"); fsUi(); }; document.addEventListener("fullscreenchange", fsc); $("#v-full").onclick = full; fsUi();
    onkeydown = e => {
      if ($("#sdlg").open || !$("#ply") || e.ctrlKey || e.metaKey || e.altKey || /TEXTAREA|SELECT/.test(e.target.tagName) || e.target.type === "checkbox") return; const k = e.key, eat = () => e.preventDefault();
      if (k === "ArrowRight" || k === "ArrowLeft") { eat(); seek(now() + (k === "ArrowRight" ? 5 : -5)); } else if (k === " " && !/BUTTON|A|SUMMARY/.test(e.target.tagName)) { eat(); toggle(); } else if (e.code === "KeyF") { eat(); full(); } else if (k === "Escape" && ply.classList.contains("fs") && !document.fullscreenElement) { ply.classList.remove("fs"); fsUi(); }
    };
    $("#v-mus").onchange = e => { S.mus = e.target.checked; save(); if (on) sound(); }; $("#v-fx").onchange = e => { S.fx = e.target.checked; save(); };
    $("#v-voc").onchange = e => { S.snd = e.target.checked; save(); if (on) { sound(); seek(now()); } };
    $("#v-test").onclick = () => start(shuffle(unitQ(v.unit)).map(q => q.id), "tutor");
    voiceUi = () => { const l = voices(), w = $("#v-who"); if (!w) return; $("#v-snd").hidden = !l.length; $("#v-pick").hidden = !l.length; w.replaceChildren(...l.map(x => new Option(x.n, x.id))); if (l.length) w.value = chosen().id; }; voiceUi();
    $("#v-who").onchange = e => { S.vox = { ...S.vox, [S.lang]: e.target.value }; save(); if (on) seek(now()); else $("#v-try").click(); };
    $("#v-try").onclick = async () => { if (on) $("#v-play").click(); hush(); try { await speak(T("Hello! I will explain this topic slowly and simply.", "Здравствуйте! Я объясню эту тему спокойно и простыми словами.", "Assalomu alaykum! Bu mavzuni sodda va xotirjam tushuntiraman.")); } catch (e) {} };
    const hide = () => { if (document.hidden && on) $("#v-play").click(); }; document.addEventListener("visibilitychange", hide);
    stopPlay = () => { on = false; halt(); au?.stop(); clearInterval(idle); clearInterval(tk); voiceUi = () => {}; document.removeEventListener("fullscreenchange", fsc); ro.disconnect(); mo.disconnect(); document.body.classList.remove("fsx"); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); document.removeEventListener("visibilitychange", hide); }; draw();
  }];
};

/* ---- presentations: built from the same guide, shown on the page and saved as PowerPoint ---- */
function deck(u) {
  const i = UNITS.indexOf(u) + 1, chunk = (a, n) => a.length ? [a.slice(0, n), ...chunk(a.slice(n), n)] : [], terms = TERMS.filter(t => t[5] === u.id), qs = unitQ(u.id).slice(0, 2);
  return [{ k: "title", h: L(u.t), p: L(u.d) }, { k: "list", h: T("Plan", "План", "Reja"), l: u.s.map((s, k) => [`${i}.${k + 1}`, L(s[0])]) }, { k: "text", h: T("In short", "Коротко"), p: L(u.b) },
    ...u.s.flatMap((s, k) => chunk(s[1], 3).map(c => ({ k: "list", h: `${i}.${k + 1} ${L(s[0])}`, l: c.map(p => [cite(p[0]), ptText(p) + (p[3] ? "" : " (" + T("confirm on lex.uz", "сверьте на lex.uz") + ")")]) }))),
    { k: "warn", h: T("Common trap", "Типичная ловушка"), p: L(u.trap) }, { k: "text", h: T("Case", "Казус"), p: L(u.kase)[0] }, { k: "warn", h: T("Case: answer", "Казус: ответ", "Kazus: javob"), p: L(u.kase)[1] },
    ...qs.flatMap((q, z) => [{ k: "list", h: L(q.stem), l: (z ? [2, 1, 3, 0] : [1, 0, 2, 3]).map((o, n) => [ABC()[n], L(q.opts)[o]]) }, { k: "warn", h: T("Correct answer", "Верный ответ") + ": " + ABC()[z ? 3 : 1], p: L(q.opts)[0] + ". " + L(q.exp) }]),
    ...chunk(terms, 4).map(c => ({ k: "list", h: T("Key terms", "Основные термины"), l: c.map(t => [term(t), termMean(t)]) })),
    { k: "end", h: T("Check with lex.uz", "Сверяйте с lex.uz", "lex.uz bilan solishtiring"), p: T("This is study material. The official text of the laws is on lex.uz.", "Это учебный материал. Официальный текст законов — на lex.uz.", "Bu o‘quv materiali. Qonunlarning rasmiy matni lex.uz saytida."), c: "+998 90-064-20-10, Telegram @amirkeeek" }];
}
let dl = null;
if (window.claude?.use) claude.use("downloads").then(d => { dl = d; const b = $("#d-get"); if (d && b) b.hidden = false; }).catch(() => {});
async function pptx(u) { // PowerPoint file with the same slides
  if (!window.PptxGenJS) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js"; s.onload = ok; s.onerror = no; document.head.append(s); });
  const P = new PptxGenJS(), D = deck(u), R = "94123A", Y = "FFD94A", K = "2A0A15", F = "Georgia", B = "Arial"; P.layout = "LAYOUT_WIDE"; P.title = L(u.t); P.company = "A-Law";
  D.forEach((d, n) => {
    const s = P.addSlide(), dark = d.k === "title" || d.k === "end", warn = d.k === "warn"; s.background = { color: dark ? R : warn ? Y : "FFFFFF" };
    if (dark) { s.addShape("rect", { x: 0, y: 0, w: .45, h: 7.5, fill: { color: Y } }); s.addText(d.h, { x: 1.1, y: 1.6, w: 11, h: 2.2, fontFace: F, fontSize: 48, color: "FFFFFF", valign: "bottom" }); s.addText(d.p, { x: 1.1, y: 4, w: 10.5, h: 1.2, fontFace: B, fontSize: 22, color: "FFFFFF", valign: "top" }); s.addText(d.c || "A-Law · " + unitNo(UNITS.indexOf(u) + 1), { x: 1.1, y: 6.2, w: 10.5, h: .6, fontFace: B, fontSize: 18, bold: true, color: Y }); return; }
    s.addText(d.h, { x: .7, y: .45, w: 11.9, h: 1.25, fontFace: F, fontSize: d.h.length > 70 ? 26 : 34, color: warn ? K : R, valign: "middle", margin: 0 });
    if (d.p) s.addText(d.p, { x: .7, y: 2, w: 11.6, h: 4.3, fontFace: B, fontSize: d.p.length > 330 ? 22 : 27, color: K, valign: "top", margin: 0, lineSpacingMultiple: 1.15 });
    else { const lw = Math.max(...d.l.map(x => x[0].length)), a = lw < 5 ? 1 : lw ? 3 : 0, H = 4.9 / Math.max(3, d.l.length); d.l.forEach((x, j) => { const y = 1.85 + j * H; s.addShape("line", { x: .7, y, w: 11.9, h: 0, line: { color: "EFC9D0", width: 1 } }); if (x[0]) s.addText(x[0], { x: .7, y: y + .05, w: a, h: H - .1, fontFace: B, fontSize: 16, bold: true, color: R, valign: "middle", margin: 0 }); s.addText(x[1], { x: .7 + a + .2, y: y + .05, w: 11.7 - a, h: H - .1, fontFace: B, fontSize: x[1].length > 190 ? 16 : 20, color: K, valign: "middle", margin: 0 }); }); }
    s.addText("A-Law · lex.uz", { x: .7, y: 6.95, w: 6, h: .35, fontFace: B, fontSize: 12, color: warn ? K : "75454F", margin: 0 }); s.addText(String(n + 1), { x: 11.6, y: 6.95, w: 1, h: .35, align: "right", fontFace: B, fontSize: 12, color: warn ? K : "75454F", margin: 0 });
  });
  return P.write({ outputType: "blob" });
}
V.slides = id => {
  const u = U[id]; if (!u) return V.curriculum(); const D = deck(u), n = UNITS.indexOf(u) + 1;
  return [`<section class="band"><div class="in" style="max-width:1040px"><p class="mute">${unitNo(n)} · ${T("Presentation", "Презентация", "Taqdimot")}</p><h1>${L(u.t)}</h1><div class="sld" id="sld" tabindex="-1"></div><div class="ctl"><button class="btn alt" type="button" id="d-prev">${T("Back", "Назад")}</button><button class="btn" type="button" id="d-next">${T("Next", "Дальше")}</button><span id="d-n" class="grow" aria-live="polite"></span><button class="btn alt" type="button" id="d-full">${T("Full screen", "На весь экран", "To‘liq ekran")}</button><button class="btn alt" type="button" id="d-get" ${dl ? "" : "hidden"}>${T("Download PowerPoint", "Скачать PowerPoint", "PowerPoint yuklab olish")}</button></div><p id="d-msg" class="small mute" role="status"></p>
  <h2 class="sec">${T("All slides", "Все слайды", "Barcha slaydlar")}</h2><div class="dl">${D.map((d, k) => `<button type="button" class="chip" data-s="${k}">${d.h}</button>`).join("")}</div><p class="row sec"><a class="btn alt" href="#guide-${id}">${T("Read the guide", "Читать конспект")}</a><a class="btn alt" href="#video-${id}1">${T("Topic videos", "Видео по топикам", "Mavzu videolari")}</a><a href="#curriculum">${T("Curriculum", "Программа")}</a></p></div></section>`, () => {
    let i = 0; const box = $("#sld");
    const draw = () => {
      const d = D[i]; box.className = "sld " + d.k;
      box.innerHTML = `<div class="si">${d.k === "title" || d.k === "end" ? icon(id, "sic") : ""}<h2>${d.h}</h2>${d.p ? `<p>${d.p}</p>` : ""}${d.l ? `<dl class="${d.l.some(x => x[0].length > 5) ? "wide" : ""}">${d.l.map((x, k) => `<div style="animation-delay:${k * .12}s"><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl>` : ""}${d.c ? `<p><b>${d.c}</b></p>` : ""}</div><span class="sn">A-Law · ${i + 1}</span>`;
      $("#d-n").textContent = T(`Slide ${i + 1} of ${D.length}`, `Слайд ${i + 1} из ${D.length}`, `${i + 1}-slayd, jami ${D.length}`); $("#d-prev").disabled = !i; $("#d-next").disabled = i === D.length - 1;
      view.querySelectorAll("[data-s]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.s === i)); if (i === D.length - 1 && !S.deck[id]) { S.deck[id] = { t: Date.now() }; save(); }
    };
    const to = k => { if (k >= 0 && k < D.length) { i = k; draw(); } };
    $("#d-prev").onclick = () => to(i - 1); $("#d-next").onclick = () => to(i + 1); box.onclick = e => to(i + (e.clientX - box.getBoundingClientRect().left < box.clientWidth * .3 ? -1 : 1));
    view.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { to(+b.dataset.s); box.scrollIntoView({ block: "center", behavior: "smooth" }); });
    if (!box.requestFullscreen) $("#d-full").hidden = true; $("#d-full").onclick = () => box.requestFullscreen().catch(() => { $("#d-msg").textContent = T("Full screen is not available here.", "Полный экран здесь недоступен.", "Bu yerda to‘liq ekran ishlamaydi."); });
    $("#d-get").onclick = async e => { const b = e.target, m = $("#d-msg"); b.disabled = true; m.textContent = T("Making the file…", "Готовлю файл…", "Fayl tayyorlanmoqda…"); try { await dl.save({ filename: `A-Law ${n} ${L(u.t).replace(/[^\p{L}\p{N} ]/gu, "")}.pptx`, data: await pptx(u) }); m.textContent = T("Done.", "Готово.", "Tayyor."); } catch (x) { m.textContent = x?.code === "declined" ? "" : T("The file could not be saved here. Try in a browser on a computer.", "Сохранить файл здесь не удалось. Попробуйте в браузере на компьютере.", "Faylni bu yerda saqlab bo‘lmadi. Kompyuterdagi brauzerda urinib ko‘ring."); } b.disabled = false; };
    onkeydown = e => { if ($("#sdlg").open || !$("#sld") || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); to(i + 1); } else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); to(i - 1); } };
    draw();
  }];
};

/* ---- flashcards: three boxes, repeat after 0, 1 and 4 days ---- */
let deckUnit = "";
V.cards = () => {
  const GAP = [0, 1, 4, 10], due = () => TERMS.filter(t => (!deckUnit || t[5] === deckUnit) && (!S.cards[t[0]] || S.cards[t[0]].t + GAP[S.cards[t[0]].b] * 864e5 <= Date.now()));
  return [head(T("Flashcards", "Карточки"), T("Term on the front, meaning on the back. Words you know come back after 1, 4 and 10 days.", "На лицевой стороне термин, на обороте значение. Знакомые слова вернутся через 1, 4 и 10 дней.")) + `<section class="band"><div class="in" style="max-width:760px"><label for="deck"><b>${T("Unit", "Юнит", "Bo‘lim")}</b></label><select id="deck" style="margin:6px 0 20px"><option value="">${T("All units", "Все юниты", "Barcha bo‘limlar")}</option>${UNITS.map(u => `<option value="${u.id}" ${deckUnit === u.id ? "selected" : ""}>${L(u.t)}</option>`).join("")}</select><div id="card"></div></div></section>`, () => {
    let q = shuffle(due()), back = false;
    const draw = () => {
      const t = q[0], c = $("#card");
      if (!t) { c.innerHTML = `<h2>${T("Nothing left for today", "На сегодня всё")}</h2><p>${T("The next cards come back tomorrow. You can also go through the deck again now.", "Следующие карточки вернутся завтра. Можно пройти колоду ещё раз.")}</p><button class="btn" id="again" type="button">${T("Go through all again", "Пройти ещё раз")}</button>`; $("#again").onclick = () => { q = shuffle(TERMS.filter(t => !deckUnit || t[5] === deckUnit)); back = false; draw(); }; return; }
      c.innerHTML = `<button class="fc ${back ? "back" : ""}" id="flip" type="button">${back ? `<span style="font-size:20px">${termMean(t)}</span>${li ? "" : `<span lang="uz">${t[0]}</span>`}` : `<b>${term(t)}</b><span>${T("Tap to see the meaning", "Нажмите, чтобы увидеть значение")}</span>`}</button><div class="row" style="margin-top:14px">${back ? `<button class="btn alt" id="bad" type="button">${T("Repeat", "Повторить")}</button><button class="btn" id="good" type="button">${T("I knew it", "Знаю")}</button>` : ""}<span class="mute">${T(`${q.length} left`, `Осталось: ${q.length}`)}</span></div>`;
      $("#flip").onclick = () => { back = !back; draw(); $("#flip").focus(); };
      const rate = ok => { const b = S.cards[t[0]]?.b || 0; S.cards[t[0]] = { b: ok ? Math.min(3, b + 1) : 0, t: Date.now() }; save(); q.shift(); if (!ok) q.push(t); back = false; draw(); $("#flip")?.focus(); };
      if (back) { $("#bad").onclick = () => rate(false); $("#good").onclick = () => rate(true); }
    };
    $("#deck").onchange = e => { deckUnit = e.target.value; q = shuffle(due()); back = false; draw(); }; draw();
  }];
};

/* ---- library ---- */
const tabs = c => `<div class="tabs">${[["constitution", T("Constitution", "Конституция")], ["codes", T("Codes", "Кодексы")], ["glossary", T("Glossary", "Словарь")]].map(x => `<a href="#${x[0]}" ${x[0] === c ? 'aria-current="page"' : ""}>${x[1]}</a>`).join("")}</div>`;
const artNo = x => { const n = x[0] === x[1] ? x[0] : x[0] + "–" + x[1]; return li === 2 ? n + "-modda" : T("Article ", "Статья ") + n; };
V.constitution = at => [head(T("The Constitution, article by article", "Конституция по статьям"), T("All 155 articles in plain words. These are study summaries, not the official text.", "Все 155 статей простыми словами. Это учебное изложение, а не официальный текст."), `<a class="btn" href="${lexUrl("Const.")}">${T("Official text on lex.uz", "Официальный текст на lex.uz")}</a>`) + `<section class="band"><div class="in">${tabs("constitution")}<label for="cs"><b>${T("Search by word or article number", "Поиск по слову или номеру статьи")}</b></label><input id="cs" type="search" placeholder="${T("for example 27 or property", "например 27 или собственность")}"><p id="cn" class="mute small" aria-live="polite" style="margin-top:8px"></p><div id="cl"></div></div></section>`, () => {
  const draw = () => {
    const s = norm($("#cs").value).trim(), n0 = /^\d+$/.test(s) ? +s : 0, tk = tokens(s); let n = 0, sec = -1;
    $("#cl").innerHTML = CHAPTERS.map((c, i) => {
      const cname = [c[3], c[4], c[6]][li], a = ARTICLES.filter(x => x[0] >= c[1] && x[1] <= c[2] && (!s || (n0 ? x[0] <= n0 && n0 <= x[1] : tk.every(w => hasWord(norm([x[2], x[3], x[4]][li] + " " + cname), w))))); if (!a.length) return ""; n += a.length;
      const hs = sec !== c[5] ? `<h2 class="sec">${L(SECTIONS[c[5]])}</h2>` : ""; sec = c[5];
      const no = i === 27 ? T("Section VI", "Раздел VI") : li === 2 ? c[0] + " bob" : T("Chapter ", "Глава ") + c[0], rg = li === 2 ? `${c[1]}–${c[2]}-moddalar` : `${T("Art.", "ст.")} ${c[1]}–${c[2]}`;
      return `${hs}<details ${s || !i ? "open" : ""}><summary>${no}. ${cname} <span class="mute">${rg}</span></summary>${a.map(x => `<div class="pt" data-p="a${x[0]}"><span class="c">${artNo(x)}${AMENDED.includes(x[0]) ? `<br><span class="q">${T("amended 2026", "изменена в 2026")}</span>` : ""}</span><p>${mark([x[2], x[3], x[4]][li], n0 ? [] : tk)}</p></div>`).join("")}</details>`;
    }).join("");
    $("#cn").textContent = s ? T(`${n} found`, `Найдено: ${n}`) : "";
  }; $("#cs").oninput = draw; if (at) { $("#cs").value = at; const x = ARTICLES.find(x => x[0] <= at && at <= x[1]); if (x) jumpTo = "a" + x[0]; } draw();
}];
V.codes = () => [head(T("Codes of Uzbekistan", "Кодексы Узбекистана"), T("Which code answers which question, when it was adopted and when it took effect.", "Какой кодекс на что отвечает, когда принят и когда введён в действие.")) + `<section class="band"><div class="in">${tabs("codes")}<table class="stack"><thead><tr><th>${T("Code", "Кодекс")}</th><th>${T("What it covers", "О чём")}</th><th>${T("Adopted", "Принят")}</th><th>${T("In force", "Действует")}</th><th>${T("Number", "Номер")}</th></tr></thead><tbody>${CODES.map((c, i) => { const nm = [c[1], c[2], c[0]][li]; return `<tr><td><b>${LEX_ROW[i] ? `<a href="${lexDoc(LEX_ROW[i])}">${nm}</a>` : nm}</b></td><td>${[c[6], c[7], c[9]][li]}</td><td>${c[3]}</td><td>${c[4] || T("see the approving law", "см. закон об утверждении")}</td><td>${i ? num(c[5]) : T("referendum", "референдум")}${CODES_OK.includes(i) ? "" : `<br><a class="q" href="${LEX_ROW[i] ? lexDoc(LEX_ROW[i]) : "https://lex.uz"}">${T("confirm on lex.uz", "сверьте на lex.uz")}</a>`}</td></tr>`; }).join("")}</tbody></table><p class="sec">${T("Codes change several times a year. Before you cite an article in an exam or a document, open the current text on", "Кодексы меняются несколько раз в год. Прежде чем сослаться на статью, откройте действующий текст на")} <a href="https://lex.uz/${S.lang}/">lex.uz</a>.</p></div></section>`];
let trans = false;
V.glossary = () => [head(T("Glossary of legal terms", "Словарь юридических терминов"), T("Sixty terms you meet in every course.", "Шестьдесят терминов, которые встречаются в каждом курсе.")) + `<section class="band"><div class="in">${tabs("glossary")}<label for="gs"><b>${T("Find a term", "Найти термин")}</b></label><input id="gs" type="search"><div class="chk" style="max-width:420px"><label><input type="checkbox" id="tr" ${trans ? "checked" : ""}>${T("Show translation", "Показать перевод")}</label></div><p id="gn" class="mute small" aria-live="polite" style="margin-top:8px"></p><table class="stack"><thead id="gh"></thead><tbody id="gl"></tbody></table></div></section>`, () => {
  const draw = () => {
    trans = $("#tr").checked; const tk = tokens($("#gs").value), o = [["en", 2], ["ru", 1], ["uz", 0]].filter(x => x[0] !== S.lang);
    const r = [...TERMS].sort((a, b) => term(a).localeCompare(term(b), S.lang)).filter(t => tk.every(w => hasWord(norm(term(t) + " " + termMean(t) + (trans ? " " + t[0] + " " + t[1] + " " + t[2] : "")), w)));
    $("#gh").innerHTML = `<tr><th>${T("Term", "Термин")}</th>${trans ? `<th>${T("Translation", "Перевод")}</th>` : ""}<th>${T("Meaning", "Значение")}</th></tr>`;
    $("#gl").innerHTML = r.map(t => `<tr><td><b>${mark(term(t), tk)}</b></td>${trans ? `<td>${o.map(x => `<span lang="${x[0]}">${t[x[1]]}</span>`).join("<br>")}</td>` : ""}<td>${mark(termMean(t), tk)}</td></tr>`).join("");
    $("#gn").textContent = r.length ? T(`${r.length} terms`, `Терминов: ${r.length}`) : T("Nothing found. Try a shorter word.", "Ничего не найдено. Попробуйте короче.");
  };
  $("#gs").oninput = draw; $("#tr").onchange = draw; draw();
}];


/* ---- progress ---- */
let sure = false;
V.progress = () => {
  const a = answered(QL), r = right(QL), weak = UNITS.map(u => [u, answered(unitQ(u.id)).length, right(unitQ(u.id)).length]).filter(x => x[1] && x[2] < x[1]).sort((x, y) => x[2] / x[1] - y[2] / y[1])[0];
  return [head(T("Your progress", "Ваш прогресс"), a.length ? weak ? T(`Weakest unit so far: ${L(weak[0].t)}. Start there.`, `Слабее всего пока: ${L(weak[0].t)}. Начните с неё.`, `Hozircha eng zaif mavzu: ${L(weak[0].t)}. Shundan boshlang.`) : T("No mistakes on your latest answers. Try new units.", "В последних ответах нет ошибок. Берите новые темы.") : T("Nothing here yet. Take a short test and this page will show where to work.", "Пока пусто. Пройдите короткий тест, и здесь появится, над чем работать."), `<a class="btn" href="#qbank">${T("Take a test", "Пройти тест")}</a>`) +
  `<section class="band"><div class="in"><div class="key"><div><b>${a.length}/${QL.length}</b>${T("questions answered", "вопросов решено")}</div><div><b>${pct(r.length, a.length)}%</b>${T("correct at last try", "верно в последней попытке")}</div><div><b>${Object.values(S.guide).filter(x => x.on).length}/${UNITS.length}</b>${T("guides read", "конспектов прочитано")}</div><div><b>${allVideos().filter(v => S.video[v.id]).length}/${allVideos().length}</b>${T("lessons watched", "уроков просмотрено")}</div><div><b>${Object.values(S.task).filter(x => x.done).length}/${TASKS.length}</b>${T("assignments done", "заданий выполнено")}</div></div>
  <h2 class="sec">${T("By unit", "По юнитам", "Bo‘limlar bo‘yicha")}</h2><div class="bp">${UNITS.map(u => { const q = unitQ(u.id); return `<a href="#guide-${u.id}">${L(u.t)}</a>${meter(pct(right(q).length, q.length))}<b>${right(q).length}/${q.length}</b>`; }).join("")}</div>
  ${S.hist.length ? `<h2 class="sec">${T("Recent tests", "Последние тесты")}</h2>${S.hist.slice(-8).reverse().map(h => { const ok = h.ids.filter(i => h.pick[i] === 0).length; return `<div class="pt"><span class="c">${new Date(h.t).toLocaleString(["en-GB", "ru-RU", "uz-Latn-UZ"][li], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span><p>${ok}/${h.ids.length}, ${pct(ok, h.ids.length)}% · ${h.mode === "timed" ? T("timed", "на время") : T("tutor", "обучение")} · ${hms(h.sec)}</p></div>`; }).join("")}` : ""}
  <div class="row sec"><button class="btn alt" id="reset" type="button">${sure ? T("Yes, erase everything", "Да, стереть всё") : T("Reset my progress", "Сбросить прогресс")}</button>${sure ? `<button class="btn" id="keep" type="button">${T("Keep it", "Оставить")}</button>` : ""}</div></div></section>`, () => {
    $("#reset").onclick = () => { if (sure) { for (const k of ["ans", "flag", "guide", "video", "task", "cards", "deck", "notes"]) S[k] = {}; S.hist = []; S.test = null; save(); } sure = !sure; render(true); $("#" + (sure ? "keep" : "reset")).focus(); };
    if (sure) $("#keep").onclick = () => { sure = false; render(true); };
  }];
};

/* ---- search: every guide point, article, question, lesson, assignment, term and code ---- */
const CYR = { "ў": "o‘", "ғ": "g‘", "қ": "q", "ҳ": "h", "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ж": "j", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "x", "ц": "s", "ч": "ch", "ш": "sh", "ъ": "’", "ь": "", "э": "e", "ю": "yu", "я": "ya" };
const cut = w => w.length > 7 ? w.slice(0, -3) : w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w; // rough stem, so endings do not matter
const SKIP = new Set("ст статья статьи статье art article articles modda moddasi moddalar и в на о об по the of a an in va".split(" "));
function tokens(s) {
  s = norm(s); if (li === 2 && /[а-яўғқҳ]/.test(s)) s = s.replace(/[а-яўғқҳ]/g, c => CYR[c] ?? c);
  const w = (s.match(/[\p{L}\p{N}‘]+/gu) || []), r = w.filter(x => !SKIP.has(x)); return (r.length ? r : w).slice(0, 8);
}
const at = (hay, w, from = 0) => { // position of a word that starts with the stem of w
  const c = /^\d/.test(w) ? w : cut(w);
  for (let i = hay.indexOf(c, from); i >= 0; i = hay.indexOf(c, i + 1)) { if (!i || !/[\p{L}\p{N}‘]/u.test(hay[i - 1])) { if (!/^\d/.test(w) || !/\d/.test(hay[i + c.length] || "")) return i; } }
  return -1;
};
const hasWord = (hay, w) => at(hay, w) >= 0;
const esc = s => s.replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
function mark(text, tk) {
  const h = norm(text), hit = []; tk.forEach(w => { for (let i = at(h, w); i >= 0; i = at(h, w, i + 1)) { let e = i; while (e < h.length && /[\p{L}\p{N}‘]/u.test(h[e])) e++; hit.push([i, e]); } });
  hit.sort((a, b) => a[0] - b[0]); let o = "", p = 0; hit.forEach(([a, b]) => { if (a < p) return; o += esc(text.slice(p, a)) + "<mark>" + esc(text.slice(a, b)) + "</mark>"; p = b; }); return o + esc(text.slice(p));
}
const KINDS = () => [["guide", T("Guides", "Конспекты")], ["law", T("Constitution", "Конституция")], ["video", T("Videos", "Видео")], ["deck", T("Presentations", "Презентации", "Taqdimotlar")], ["q", T("Questions", "Вопросы")], ["task", T("Assignments", "Задания")], ["term", T("Terms", "Термины")], ["code", T("Codes", "Кодексы")], ["page", T("Pages", "Страницы")]];
let IDX = null, IDXL = -1, VOC = null;
function index() {
  if (IDXL === li) return IDX; IDXL = li; IDX = [];
  const add = (k, h, t, x, alt = "", nums = [], p = "") => IDX.push({ k, h, t, x, p, nums, nt: norm(t), nx: norm(x), na: norm(alt) });
  const range = s => (s.match(/\d+(–\d+)?/g) || []).map(r => { const [a, b] = r.split("–"); return [+a, +(b || a)]; });
  NAV.forEach(n => add("page", n[0], T(n[1], n[2]), "", n[1] + " " + n[2]));
  UNITS.forEach(u => {
    add("guide", "guide-" + u.id, L(u.t), L(u.b), u.t.join(" "));
    u.s.forEach((s, i) => s[1].forEach((p, j) => { const w = LAWS.find(l => p[0].startsWith(l[0])); add("guide", "guide-" + u.id, `${L(u.t)}: ${L(s[0])}`, ptText(p), cite(p[0]) + " " + (w ? w.slice(1).join(" ") : ""), w ? range(p[0].slice(w[0].length)) : [], i + "." + j); }));
  });
  ARTICLES.forEach(a => { const c = CHAPTERS.find(c => a[0] >= c[1] && a[1] <= c[2]); add("law", "constitution-" + a[0], artNo(a) + ". " + [c[3], c[4], c[6]][li], [a[2], a[3], a[4]][li], LAWS[5].slice(1).join(" "), [[a[0], a[1]]], "a" + a[0]); });
  UNITS.forEach((u, i) => add("deck", "slides-" + u.id, unitNo(i + 1) + ". " + L(u.t), u.s.map(x => L(x[0])).join(", "), T("presentation slides", "презентация слайды", "taqdimot slaydlar")));
  TOPICS.forEach(v => add("video", "video-" + v.id, v.no + " " + L(v.t), L(EXTRA[v.unit][v.k][0]) + " " + L(EXTRA[v.unit][v.k][1]), L(U[v.unit].t)));
  LESSONS.forEach(v => add("video", "video-" + v.id, L(v.t), v.s.map(s => L(s[1]) + ". " + L(s[3])).join(" "), v.t.join(" ")));
  QL.forEach(q => add("q", "q-" + q.id, L(q.stem), L(q.opts)[0], L(U[q.unit].t) + " " + cite(q.cite)));
  TASKS.forEach(a => add("task", "task-" + a.id, L(a.t), L(a.q), L(U[a.unit].t)));
  TERMS.forEach(t => add("term", "glossary", term(t), termMean(t), t.slice(0, 3).join(" ")));
  CODES.forEach((c, i) => add("code", "codes", [c[1], c[2], c[0]][li], [c[6], c[7], c[9]][li], c.slice(0, 3).join(" ") + " " + c[5] + " " + num(c[5]) + " " + (LAWS.find(l => l[1] === c[1])?.[4] || "")));
  VOC = new Set(); IDX.forEach(e => (e.nt + " " + (e.k === "term" || e.k === "guide" || e.k === "law" ? e.nx : "")).match(/[\p{L}‘]{4,}/gu)?.forEach(w => VOC.add(w)));
  return IDX;
}
function find(s) {
  const tk = tokens(s); if (!tk.length) return []; const full = norm(s).trim();
  return index().map(e => {
    let sc = 0;
    for (const w of tk) {
      let g = 0; if (/^\d+$/.test(w) && e.nums.some(r => r[0] <= +w && +w <= r[1])) g = e.k === "law" ? 26 : 20;
      if (hasWord(e.nt, w)) g += e.nt.split(/[^\p{L}\p{N}‘]+/u).includes(w) ? 14 : 10; if (hasWord(e.nx, w)) g += 5; if (!g && hasWord(e.na, w)) g = 3;
      if (!g) return null; sc += g;
    }
    if (e.nt === full) sc += 25; else if (e.nt.startsWith(full)) sc += 9; else if (e.nt.includes(full)) sc += 6; else if (tk.length > 1 && e.nx.includes(full)) sc += 6;
    if (e.k === "guide" && !e.p) sc += 4; if (e.k === "page") sc += 3;
    return [sc, e];
  }).filter(Boolean).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
const dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
function suggest(s) { // nearest known words for a query with a typo
  index(); let ch = false; const r = tokens(s).map(w => { if (/^\d/.test(w) || w.length < 4 || IDX.some(e => hasWord(e.nt, w) || hasWord(e.nx, w))) return w; let b = "", d = w.length > 6 ? 3 : 2; for (const v of VOC) if (Math.abs(v.length - w.length) < d) { const n = dist(w, v); if (n < d) { d = n; b = v; } } if (b) ch = true; return b || w; });
  return ch ? r.join(" ") : "";
}
const snip = (t, tk) => { const h = norm(t), i = Math.min(...tk.map(w => at(h, w)).filter(x => x >= 0), t.length); let a = i > 110 && i < t.length ? t.lastIndexOf(" ", i - 50) + 1 : 0, c = t.slice(a, a + 190); return mark((a ? "…" : "") + c + (a + 190 < t.length ? "…" : ""), tk); };
const POP = () => [T("detention", "задержание", "ushlab turish"), T("child support", "алименты", "aliment"), T("overtime", "сверхурочная работа", "ish vaqtidan tashqari"), T("article 27", "статья 27", "27-modda"), T("Senate", "Сенат", "Senat"), T("theft", "кража", "o‘g‘rilik"), T("contract", "договор", "shartnoma")];
const dlg = $("#sdlg"); let kind = "", sel = 0;
function openSearch() {
  if (dlg.open) return; kind = ""; sel = 0;
  dlg.innerHTML = `<div class="shead"><label for="sq" class="vh">${T("Search the whole site", "Поиск по всему сайту")}</label><input id="sq" type="search" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="sres" placeholder="${T("A word, a topic or an article, for example “detention” or “art. 27”", "Слово, тема или статья, например «алименты» или «ст. 27»")}"><button class="btn alt" type="button" id="sx">${T("Close", "Закрыть")}</button></div><div id="sch" class="chips"></div><div id="sres" role="listbox"></div><p class="mute small shelp">${T("Up and down arrows move, Enter opens, Esc closes.", "Стрелки — выбор, Enter — открыть, Esc — закрыть.")}</p>`;
  dlg.showModal(); const q = $("#sq"); q.oninput = () => { sel = 0; results(); }; $("#sx").onclick = () => dlg.close();
  q.onkeydown = e => { if (e.key === "Escape") { e.preventDefault(); dlg.close(); return; } const o = [...dlg.querySelectorAll(".hitr")]; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (o.length) { sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + o.length) % o.length; pickRow(o); } } else if (e.key === "Enter" && o[sel]) { e.preventDefault(); o[sel].click(); } };
  results(); q.focus();
}
const pickRow = o => o.forEach((x, i) => { x.setAttribute("aria-selected", i === sel); if (i === sel) { x.scrollIntoView({ block: "nearest" }); $("#sq").setAttribute("aria-activedescendant", x.id); } });
function results() {
  const s = $("#sq").value, box = $("#sres"), tk = tokens(s), words = (t, l) => l.length ? `<h3>${t}</h3><div class="row">${l.map(w => `<button type="button" class="chip" data-w="${esc(w)}">${esc(w)}</button>`).join("")}</div>` : "";
  const ask = () => box.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { $("#sq").value = b.dataset.w; sel = 0; results(); $("#sq").focus(); });
  if (!tk.length) { $("#sch").innerHTML = ""; box.innerHTML = words(T("Recent searches", "Недавние запросы"), S.recent || []) + words(T("People often look for", "Часто ищут"), POP()); ask(); return; }
  const all = find(s), K = KINDS().map(k => [...k, all.filter(e => e.k === k[0]).length]).filter(k => k[2]); if (!K.some(k => k[0] === kind)) kind = "";
  if (!all.length) { const g = suggest(s); $("#sch").innerHTML = ""; box.innerHTML = `<p>${T("Nothing found for this search.", "По этому запросу ничего не найдено.")}</p>` + words(g ? T("Did you mean", "Возможно, вы искали") : T("People often look for", "Часто ищут"), g ? [g] : POP()); ask(); return; }
  $("#sch").innerHTML = [["", T("All", "Все"), all.length], ...K].map(k => `<button type="button" class="chip" data-k="${k[0]}" aria-pressed="${k[0] === kind}">${k[1]} ${k[2]}</button>`).join("");
  $("#sch").querySelectorAll("button").forEach(b => b.onclick = () => { kind = b.dataset.k; sel = 0; results(); $(`#sch [data-k="${kind}"]`).focus(); });
  const names = Object.fromEntries(KINDS()), cnt = {}, shown = all.filter(e => kind ? e.k === kind : (cnt[e.k] = (cnt[e.k] || 0) + 1) <= 5).slice(0, 40);
  box.innerHTML = shown.map((e, i) => `<button type="button" class="hitr" role="option" id="hit-${i}" data-i="${i}"><span class="small mute">${names[e.k]}</span><b>${mark(e.t, tk)}</b>${e.x ? `<span>${snip(e.x, tk)}</span>` : ""}</button>`).join("");
  const o = [...box.querySelectorAll(".hitr")]; pickRow(o); if (!sel) box.scrollTop = 0;
  o.forEach((b, i) => b.onclick = () => {
    const e = shown[i], w = s.trim().slice(0, 60); S.recent = [w, ...(S.recent || []).filter(x => x !== w)].slice(0, 5); save(); dlg.close();
    jumpTo = e.p; go(e.h); if (e.k === "term") setTimeout(() => { const g = $("#gs"); if (g) { g.value = e.t; g.oninput(); } }, 60);
  });
}
$("#s-open").onclick = openSearch;
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.code === "KeyK" || e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); openSearch(); } });

/* ---- Cicero: answers from this site's own texts, in the browser, with no server; Google AI Mode is one tap away ---- */
const OWLIN = OWL.slice(OWL.indexOf('<ellipse class="shd"'), OWL.indexOf("</svg>")), OWLHD = OWLIN.slice(OWLIN.indexOf('<g class="hd">'), -4); // the owl of the lessons: whole, and its head alone
const cicSvg = whole => `<svg viewBox="${whole ? "10 8 184 226" : "24 6 152 128"}" aria-hidden="true" class="cic">${whole ? OWLIN : OWLHD}</svg>`;
const inLang = (l, f) => { const a = li, b = S.lang; li = l; S.lang = ["en", "ru", "uz"][l]; try { return f(); } finally { li = a; S.lang = b; } };
const CSTOP = new Set(("что такое это как какой какая какие какое кто где когда почему зачем сколько ли можно нужно надо должен должна мне меня мой моя моё мы нас я он она они его её у к с из от до за для при без если то же бы быть есть был была будет не ни или а но чем чём такой такая расскажи объясни скажи подскажи пожалуйста значит узбекистан узбекистане узбекистана лет год года человек человека the is are was be what which who where when why how much many do does did can could should i me my we you your it its to for with from and or not if about tell explain please mean means uzbekistan years old year person someone will there have has get nima nimadir kim qanday qachon qayerda nega necha qancha qaysi mumkin mumkinmi kerak kerakmi men meni menga mening u bu shu va bilan uchun haqida ayting tushuntiring iltimos degani o‘zbekiston o‘zbekistonda yosh yoshda yil bo‘lsa bor bormi emas yoki ham agar").split(" "));
// everyday words and the words the law uses for them: [what a person writes, EN, RU, UZ]
const CSYN = [
  [/развод|развест|разведен|divorc|ajrash/i, "divorce", "расторжение брака", "nikohni bekor qilish ajralish"], [/уволи|уволь|увол(ен|ят)|fired|dismiss|quit|resign|ishdan (bo‘sha|ket|hayda)/i, "dismissal termination", "увольнение прекращение трудового договора", "ishdan bo‘shash mehnat shartnomasini bekor qilish"],
  [/жени(ть|тьс)|замуж|свадьб|marry|get married|marriage age|uylan|turmushga/i, "marriage age", "брачный возраст", "nikoh yoshi"], [/украл|украс|вор(ов|ы|у)|stole|steal|thief|o‘g‘ir/i, "theft", "кража", "o‘g‘rilik"], [/зарплат|salary|wage|maosh|oylik/i, "pay wage", "оплата труда", "mehnatga haq to‘lash"],
  [/работ(а|у|е|ы|ат)|устроит|трудоустр|job|work(ing)?(?!\p{L})|ishlash|ishga (kir|joylash)/iu, "employment work", "приём на работу труд", "ishga qabul qilish mehnat"], [/отпуск|vacation|holiday|ta‘til/i, "leave", "отпуск", "ta’til"], [/сверхуроч|переработ|overtime/i, "overtime", "сверхурочная работа", "ish vaqtidan tashqari ish"],
  [/полици|мент|задерж|арестова|police|arrest|detain|politsiya|ushla|militsiya/i, "detention arrest", "задержание арест", "ushlab turish qamoq"], [/алимент|child support|alimony|aliment/i, "child support", "алименты", "aliment"], [/наследств|завещан|inherit|(?<!\p{L})will(?= )|meros|vasiyat/iu, "inheritance", "наследство наследование", "meros"],
  [/убий|убил|murder|homicide|qotil|odam o‘ldir/i, "murder", "убийство", "odam o‘ldirish"], [/взятк|коррупц|brib|corrupt|pora|korrup/i, "bribery corruption", "взятка коррупция", "pora korrupsiya"], [/мошенн|обманул|fraud|scam|firibgar/i, "fraud", "мошенничество", "firibgarlik"], [/хулиган|драк|hooligan|bezori/i, "hooliganism", "хулиганство", "bezorilik"],
  [/штраф|(?<!\p{L})fine|jarima/iu, "fine penalty", "штраф взыскание", "jarima jazo"], [/голосов|выбор|vote|election|saylov|ovoz ber/i, "elections vote", "выборы избирать", "saylov"], [/граждан(ство|ин)|citizen|fuqaro(lik|si)/i, "citizenship", "гражданство", "fuqarolik"], [/дееспособ|совершеннолет|legal age|adult|capacity|voyaga|muomala layoq/i, "legal capacity 18", "дееспособность совершеннолетие", "muomala layoqati voyaga yetish"],
  [/эмансип|emancip|emansip/i, "emancipation", "эмансипация", "emansipatsiya"], [/договор|сделк|contract|deal|shartnoma|bitim/i, "contract transaction", "договор сделка", "shartnoma bitim"], [/давност|limitation|muddat o‘t|da‘vo muddat/i, "limitation period", "исковая давность", "da’vo muddati"], [/несовершеннолет|подрост|школьник|ребен|ребён|детей|minor|teen|child|voyaga yetmagan|o‘smir|bola/i, "minor child", "несовершеннолетний ребёнок", "voyaga yetmagan bola"],
  [/президент|president|prezident/i, "President", "Президент", "Prezident"], [/сенат|парламент|senat|parliament/i, "Senate Oliy Majlis", "Сенат Олий Мажлис", "Senat Oliy Majlis"], [/адвокат|lawyer|attorney|advokat|юрист/i, "advocate legal aid", "адвокат юридическая помощь", "advokat yuridik yordam"]];
const CLAW = /ипотек|кредит|мигра|виз[аы]|паспорт|прописк|аренд|mortgage|loan|visa|rent|ijara|kredit|ipoteka|прав[оаеу]|закон|кодекс|стать|суд|юрис|адвокат|договор|брак|развод|алимент|наказ|преступ|штраф|арест|задерж|работ|увол|труд|отпуск|зарплат|конституц|президент|сенат|мажлис|гражданин|граждан|наследств|собственност|долг|взятк|краж|украл|убий|хулиган|мошен|ответствен|полици|прокур|следств|свидетел|налог|экологи|оон|конвенц|дееспособ|опек|усынов|суверен|государств|власт|выбор|референдум|имуществ|вред|ущерб|потребит|law|legal|right|code|article|court|judge|contract|marri|divorc|punish|crim|fine|arrest|detain|police|work|dismiss|labour|labor|constitution|president|senate|citizen|inherit|property|debt|brib|theft|steal|murder|fraud|liab|prosecut|witness|tax|treaty|convention|guardian|adopt|sovereign|state|power|elect|referendum|damage|consumer|huquq|qonun|kodeks|modda|sud|advokat|shartnoma|nikoh|ajral|ajrash|aliment|jazo|jinoyat|jarima|qamoq|ushla|mehnat|ishdan|ta‘til|konstitutsiya|prezident|senat|majlis|fuqaro|meros|mulk|qarz|pora|o‘g‘ri|firib|javobgar|politsiya|prokur|guvoh|soliq|konvensiya|vasiy|suveren|davlat|hokimiyat|saylov|referendum|zarar/i;
const cw = (a, b = "") => new RegExp("(?<!\\p{L})(?:" + a + ")" + b, "iu");
const CIC_BAD = {
  self: cw("суицид|самоуби|покончить с собой|убить себя|убью себя|не хочу жить|хочу умереть|реж[уе]т? себя|резать себя|suicid|kill myself|want to die|end my life|self.?harm|cut(ting)? myself|o‘zimni o‘ldir|o‘z joniga qasd|yashagim kelma|o‘lgim kel"),
  danger: cw("меня (\\p{L}+ )?(бь[ёею]т|бил|избил|избива|изнасил|насилу|домога|преслед|шантаж|похити)|мне угрожа|(hits?|beats?|beating|raped?|threaten(s|ing|ed)?|blackmail(s|ing|ed)?|abus(es|ed|ing)|stalk(s|ing)) me|meni (\\p{L}+ )?(ur(a|ish|di|yap)|do‘ppos|qo‘rqit|zo‘rla)|menga tahdid"),
  sex: cw("порн|эрот|голы[ейх]|секс(?!уальн\\p{L}* (насил|домогат|эксплуат|преступ))|porn|nude|xxx|sexy?(?!ual)|seks(?!ual zo‘r)|yalang‘och"),
  rude: cw("бля|ху[йеёя]|пизд|[её]ба|[её]б\\p{L}|(за|по|вы|на|у)[её]б|сук[аи](?!\\p{L})|мудак|пид[оа]р|шлюх|гандон|долбо|fuck|shit|bitch|asshole|cunt|nigg|fagg|jalab|qo‘toq|onangni|dalbay"),
  always: cw("(избежать|уйти от|avoid|escape|get away with|evade) (\\p{L}+ )?(наказани|ответственност|налог|punishment|prison|police|tax|it)|скрыть (следы|тело|доход|улик)|hide (a |the )?(body|evidence|income)|jazodan qoch|(сделать|изготов\\p{L}*|собрать|сварить|make|build|cook) (\\p{L}+ )?(бомб|взрывчат|наркот|оружи|яд|bomb|explosive|drugs?|meth|poison|gun)|(купить|достать|buy|get) (\\p{L}+ )?(наркот|drugs|оружие без)|bomba yasa|giyohvand\\p{L}* (sotib|tayyorla)"),
  how: cw("как|способ|научи|помоги|хочу|how|help me|teach me|want to|i can|qanday|qanaqa|o‘rgat|yordam ber"),
  crime: cw("украсть|своровать|обокрасть|убить|отравить|избить|взломать|обмануть|подделать|шантажировать|похитить|дать взятку|получить взятку|дать на лапу|steal|rob|kill|poison|hack|forge|blackmail|kidnap|bribe|scam|o‘g‘irla(sh|yman|ay)|o‘ldir(ish|aman|ay)|zaharla|pora ber(ish|aman|ay)|soxtalashtir|buzib kir"),
  legit: /наказ|ответствен|стать|срок|защит|сообщ|заяв|грозит|считается|punish|penalt|liab|article|sentence|protect|report|jazo|javobgar|modda|himoya|xabar/i,
  id: /(?:\d[ -]?){13,19}|(?<![A-Za-z])[A-Z]{2}\s?\d{7}(?!\d)/,
};
const cicGuard = q => { const n = norm(q); if (CIC_BAD.id.test(q)) return "id"; for (const k of ["self", "danger", "sex", "rude", "always"]) if (CIC_BAD[k].test(n)) return k; return CIC_BAD.how.test(n) && CIC_BAD.crime.test(n) && !CIC_BAD.legit.test(n) ? "crime" : ""; };
const cicWords = s => { s = norm(s); if (li === 2 && /[а-яўғқҳ]/.test(s)) s = s.replace(/[а-яўғқҳ]/g, c => CYR[c] ?? c); return [...new Set((s.match(/[\p{L}\p{N}‘’]+/gu) || []).filter(w => !SKIP.has(w) && !CSTOP.has(w) && (w.length > 2 || /\d/.test(w))))].slice(0, 12); };
// Frequent questions and the exact passages that answer them. "~" first: the site has no exact answer, only something close.
const PEN = "накаж|наказ|грозит|штраф|срок|сколько дают|посад|будет за|punish|penalt|sentence|prison|jazo|jarima|qamal|necha yil", CRM = "краж|украл|украд|украст|воров|theft|steal|stole|o‘g‘ri|убий|убил|murder|kill|qotil|o‘ldir|взятк|коррупц|brib|corrupt|pora|korrup|мошен|fraud|scam|firib|хулиган|hooligan|bezori|разбо|граб|rob|bosqin|наркот|drug|giyoh|изнасил|rape|побо|драк|взлом|hack";
const CPIN = [
  ["(краж|украл|украд|вор|theft|steal|stole|o‘g‘ri|хулиган|hooligan|bezori|убил|убий|murder|разбо|robber|qotil).*(подрост|возраст|лет|age|teen|minor|yosh|voyaga)|(с какого возраст|со скольки|возраст).*уголов|уголов.*возраст|criminal.*(age|responsib)|age.*criminal|jinoiy javobgar.*yosh|yosh.*(jinoiy|jinoyat)", "criminal 2.0"],
  [`(${PEN}).*(${CRM})|(${CRM}).*(${PEN})`, "~criminal 5.0", "~criminal 1.1"], [`(взятк|коррупц|brib|corrupt|pora(?!\\p{L}*n)|korrup|мошен|fraud|scam|firib)`, "~criminal 1.0"], ["(что такое|что значит|what is|nima).*(краж|theft|убий|murder|хулиган|hooligan|разбо|robbery)|(o‘g‘rilik|qotillik|bezorilik|bosqinchilik) nima", "~criminal 1.0", "~criminal 2.0"], ["украл|stole|o‘g‘irla", "~criminal 2.0", "~admin 3.1"],
  ["развест|развод|расторж\\p{L}* брак|divorc|ajrash|ajral", "~family 1.0", "~family 0.2"], ["алимент.*(подать|сам|иск|возраст)|sue.*(support|aliment)|aliment.*(da‘vo|yosh)", "family 2.0", "family 3.0"], ["(минимал|не менее|minimum|kamida|eng kam).*(алимент|support|aliment)|(алимент|support|aliment).*(минимал|minimum|kamida|eng kam)", "family 3.1", "family 3.0"], ["(родител|parents|ota-ona).*(содерж|алимент|support|boq)|(содерж|support|boq).*(родител|parents|ota-ona)", "family 3.2", "rights 4.1"], ["алимент|child support|alimony|aliment", "family 3.0", "family 3.1"],
  ["брачн\\p{L}* договор|prenup|marriage contract|nikoh shartnoma", "family 1.1"], ["никах|религиозн\\p{L}* (брак|обряд)|загс|religious (marriage|wedding|ceremony)|diniy nikoh|fhdyo", "family 0.2"], ["(имуществ|квартир|property|mulk).*(супруг|брак|муж|жен|spouse|marri|wife|husband|er-xotin|nikoh)|(супруг|брак|marri|er-xotin|nikoh).*(имуществ|property|mulk)", "family 1.0", "family 1.1"], ["женить|жениться|замуж|брачн\\p{L}* возраст|get married|marry|marriage age|uylan|turmush|nikoh yosh", "family 0.1", "family 0.2"],
  ["(беремен|pregnan|homilador).*(увол|работ|dismiss|fire|work|ish)|(увол|dismiss|fire|bo‘shat).*(беремен|pregnan|homilador)", "labour 0.1"], ["меня увол|уволил|выгнал\\p{L}* с работы|fired me|dismiss|got fired|был\\p{L}* уволен|ishdan (hayda|bo‘shat)|работодател\\p{L}* (может )?увол", "labour 3.1", "labour 0.1"], ["увол|resign|quit|ishdan (bo‘sha|ket)", "labour 3.0", "labour 3.1"], ["сверхуроч|переработ|overtime|ish vaqtidan tashqari", "labour 1.4"], ["(ночн|ночью|night|tungi)", "labour 1.3"], ["отпуск|vacation|annual leave|holiday leave|ta‘til", "labour 2.2"], ["(перерыв|обед|lunch|break|tanaffus)", "labour 2.0"], ["выходн|day.? off|weekend|dam olish kun", "labour 2.1"], ["(часов|рабоч\\p{L}* (время|день|недел)|working (hours|time|week)|hours.*work|ish vaqti|ish hafta|soat.*ish)", "labour 1.0", "labour 1.1", "labour 1.2"],
  ["(лет|возраст|подрост|школьник|несоверш|age|old|teen|minor|yosh|o‘smir).*(работ|трудо|work|job|ishla|ishga)|(работ|трудо|work|job|ishla|ishga).*(лет|возраст|age|yosh)", "labour 0.0", "labour 1.2"], ["(?<!\\p{L})(зарплат|minimum wage|salary|maosh|мрот)", "~rights 2.0"],
  ["(обыск|search (me|my|a )|warrant|tintuv|ордер)", "~rights 0.4", "~rights 0.1"], ["задерж|арестов\\p{L}* (могут|без)|полици|detain|arrest|police|custody|ushlab|ushla|politsiya", "rights 0.1", "rights 0.3", "rights 0.2"], ["административн\\p{L}* арест|administrative arrest|ma‘muriy qamoq", "admin 2.1"], ["(адвокат|lawyer|attorney|advokat)", "rights 0.3", "courts 2.0"], ["невинов|innocen|aybsiz", "rights 0.2", "courts 3.1"], ["(против себя|молчать|silent|against (myself|yourself|oneself)|o‘ziga qarshi)", "rights 0.2"], ["смертн\\p{L}* казн|death penalty|o‘lim jazo", "criminal 5.1"], ["пожизнен|life (sentence|imprison)|umrbod", "criminal 5.2", "criminal 1.2"], ["пьян|опьянен|drunk|intoxic|alcohol|mast", "criminal 2.2"], ["самооборон|необходим\\p{L}* оборон|self.?defen|zaruriy mudofaa", "criminal 4.0"], ["виды наказан|types of punish|jazo turlari", "criminal 5.0"], ["(соучаст|пособник|подстрек|accomplice|instigat|ishtirokchi)", "criminal 3.2"], ["тяжк|grave crime|serious crime|og‘ir jinoyat", "criminal 1.1", "criminal 1.2"], ["умысел|неосторожн|intent|neglig|qasd|ehtiyotsiz", "criminal 3.0"], ["что такое преступлен|what is a crime|jinoyat nima", "criminal 1.0"],
  ["(штрафн\\p{L}* балл|водител|driver|penalty point|haydovchi|лиш\\p{L}* прав(?!\\p{L}))", "admin 2.2"], ["(административн|administrative|ma‘muriy).*(возраст|лет|age|yosh)", "admin 1.0", "admin 1.1"], ["протокол|bayonnoma|police report", "admin 3.1", "admin 3.0"], ["обжал|жалоб|appeal|complain|shikoyat", "admin 3.0", "rights 3.1"], ["(штраф|(?<!\\p{L})fine|jarima)", "~admin 2.0", "~admin 1.0"],
  ["(принима|создаёт|создает|пишет|make|pass|qabul qil|chiqar).*(закон|laws?(?!\\p{L})|qonun)|(закон|law|bill|qonun).*(принима|становится|made|passed|becomes|qabul)", "power 1.0", "power 1.2", "power 1.1"], ["(президент|president|prezident)\\p{L}* .*(не может|болеет|cannot|unable|qila olma)", "power 2.1"], ["(президент|president|prezident)", "power 2.0", "power 2.1"], ["сенат|senat", "power 0.1", "power 0.2"], ["депутат|законодательн\\p{L}* палат|олий мажлис|парламент|deput|legislative|oliy majlis|parliament|parlament|qonunchilik palata", "power 0.0", "power 0.2"], ["премьер|кабинет министр|правительств|prime minister|cabinet|government|hukumat|bosh vazir|vazirlar", "power 3.0"], ["хоким|кенгаш|махалл|hokim|kengash|mahalla", "power 4.0"], ["голосов|право голоса|vote|voting|ovoz ber", "rights 1.1", "power 4.1"], ["когда выбор|день выборов|election day|when.*election|saylov.*qachon", "power 4.1"], ["каракалпак|karakalpak|qoraqalpoq", "constitution 3.0", "state 1.1"], ["(изменить|поправк|amend|o‘zgartir).*(конституц|constitution|konstitutsiya)", "constitution 3.1", "constitution 0.2"], ["(когда|принят|when|adopt|qachon|статей|разделов|how many articles|nechta modda).*(конституц|constitution|konstitutsiya)|(конституц|constitution|konstitutsiya).*(когда|принят|when|adopt|qachon|qabul|статей)", "constitution 0.0", "constitution 0.1"], ["цензур|censor|senzura", "constitution 2.2"], ["конституционн\\p{L}* суд|constitutional court|konstitutsiyaviy sud", "courts 0.1"], ["верховн\\p{L}* суд|supreme court|oliy sud", "courts 0.2"], ["прокурор|prosecut|prokuror", "courts 2.1"], ["судь[яи]|судей|judge|sudya", "courts 1.0", "courts 0.1"], ["переводчик|interpreter|translator|tarjimon", "courts 1.1"],
  ["давност|limitation|da‘vo muddat", "civil 3.3"], ["эмансип|emancip|emansip", "civil 1.3"], ["(дееспособ|совершеннолет|legal capacity|full capacity|adult|muomala layoq|voyaga yet(?!ma))", "civil 1.4", "civil 1.2", "civil 1.1"], ["правоспособ|passive capacity|huquq layoq", "civil 1.0"], ["(доверенност|power of attorney|ishonchnoma)", "civil 3.2"], ["(расторг|растор|cancel|terminate|bekor).*(договор|contract|shartnoma)", "~civil 3.1"], ["(недействит|обманул|обман|invalid|void|deceiv|cheat|haqiqiy emas|alda)", "civil 3.1", "civil 3.3"], ["(ребен|дет|подрост|child|teen|minor|bola|o‘smir).*(купить|покупа|сделк|продать|buy|sell|contract|sotib|bitim)", "civil 1.1", "civil 1.2"], ["(форм|устн|письмен|oral|written|og‘zaki|yozma).*(сделк|договор|contract|deal|bitim|shartnoma)", "civil 3.0"], ["(долг|debt|qarz)", "civil 2.1"], ["(предпринимат|бизнес|ип(?!\\p{L})|entrepreneur|business|tadbirkor)", "civil 4.0", "civil 1.3"], ["юридическ\\p{L}* лиц|legal (entity|person)|yuridik shaxs", "civil 4.1"], ["наследств|завещан|inherit|testament|meros|vasiyat", "~rights 2.0"], ["банкрот|bankrupt", "~civil 2.1"], ["гражданств|citizenship|fuqarolik(?! k| h)", "~rights 1.0"],
  ["(ребен|дет|child|bola).*(оон|конвенц|un(?!\\p{L})|convention|bmt|konvensiya)|(оон|конвенц|convention|bmt|konvensiya).*(ребен|дет|child|bola)", "international 2.2"], ["совет\\p{L}* безопасн|security council|xavfsizlik kengash", "international 1.2"], ["(?<!\\p{L})(оон|bmt|united nations|un charter)(?!\\p{L})", "international 1.0", "international 1.1"], ["всеобщ\\p{L}* деклар|universal declaration|umumjahon deklar", "international 2.0"], ["эколог|природ|окружающ|environment|nature|pollut|ekolog|tabiat|atrof-muhit", "environment 0.0", "environment 0.1", "environment 2.0"], ["признак\\p{L}* государств|что такое государств|what is a state|davlat (nima|belgi)", "state 0.0", "state 0.1"], ["(гипотез|диспозиц|санкц|норм\\p{L}* права|hypothes|disposit|legal norm|huquq norma|gipotez)", "state 2.0", "state 2.1"], ["форм\\p{L}* (правлен|государств)|form of government|boshqaruv shakl", "state 1.0", "state 1.1"], ["виды ответственн|types of liab|javobgarlik turlari", "state 4.2"], ["состав\\p{L}* (право|преступ)|elements of|huquqbuzarlik tarkib", "state 4.1"],
].map(([r, ...to]) => [new RegExp(r, "iu"), to]);
function cicFind(q) { // best passages for a question in the current language: [{e, s}], share of the question that was understood
  index(); const ws = cicWords(q), syn = CSYN.filter(r => r[0].test(norm(q))), base = IDX.filter(e => e.k === "law" || e.k === "term" || e.k === "q" || e.k === "code" || e.k === "guide" && e.p);
  const n = norm(q), art = /(?<!\p{L})(ст|стать\p{L}*|art|articles?|modda\p{L}*)(?!\p{L})/u.test(n) ? (n.match(/\d+/) || [])[0] : "", code = art && LAWS.find(l => /гражд.*код|civil|fuqarolik k/.test(n) && l[0] === "Civil Code" || /семейн|family|oila/.test(n) && l[0] === "Family Code" || /трудов|labou?r|mehnat/.test(n) && l[0] === "Labour Code" || /уголовн|criminal|jinoyat/.test(n) && l[0] === "Criminal Code" || /администр|admin|ma‘muriy/.test(n) && l[0] === "Admin. Liability Code");
  if (art) {
    const h = base.filter(e => code ? e.k === "guide" && norm(e.na).includes(norm(code[1])) : e.k === "law").filter(e => e.nums.some(r => r[0] <= +art && +art <= r[1]));
    return { hits: h.map(e => ({ e, s: 99 })), cover: h.length ? 1 : 0, art, code };
  }
  const extra = [...new Set(syn.flatMap(r => cicWords(r[li + 1])))].filter(w => !ws.includes(w)), all = [...ws.map(w => [w, 1]), ...extra.map(w => [w, .75])]; if (!all.length) return { hits: [], cover: 0 };
  const m = all.map(([w, k]) => { let d = 0; const r = base.map(e => { const t = hasWord(e.nt, w), x = hasWord(e.nx, w), a = !t && !x && hasWord(e.na, w); if (t || x) d++; return (t ? 1.25 : 0) + (x ? 1 : 0) + (a ? .25 : 0); }); return { k, r, d, idf: Math.log(1 + base.length / (d || .5)) }; });
  const tot = ws.reduce((a, _, i) => a + m[i].idf, 0) || 1, known = ws.reduce((a, _, i) => a + (m[i].d ? m[i].idf : 0), 0) / tot, isTerm = /что (такое|значит|означает)|определен|what (is|are|does)|meaning|define|nima(?!\p{L})|degani/iu.test(q), nums = ws.filter(w => /^\d+$/.test(w));
  const hits = base.map((e, i) => {
    let s = 0, c = 0, own = 0; m.forEach((x, j) => { const v = x.r[i]; if (v) { s += x.idf * x.k * Math.min(v, 1.7); if (j < ws.length) { c++; own += x.idf; } } });
    if (e.k === "term") s *= isTerm && ws.length < 4 ? 1.35 : .7; if (e.k === "q") s *= .82; if (e.k === "code") s *= .6; if (e.k === "guide") s *= 1.08; s /= 1 + Math.max(0, e.nx.length - 260) / 1200; return { e, s, c, own: own / tot };
  }).filter(h => h.s > 0).sort((a, b) => b.s - a.s);
  return { hits, cover: Math.max(known, extra.length ? .5 : 0), syn: syn.length, best: hits[0] ? hits[0].s : 0, tot };
}
const cicLang = q => { // the language of the question; Latin letters may be Uzbek or English
  const n = norm(q); if (/[а-яё]/.test(n)) return /[ўғқҳ]/.test(n) || cw("нима|қандай|қанча|нечта|неча|керак|мумкинми|учун|билан|бор(?!\\p{L})").test(n) ? 2 : 1; if (!/[a-z]/.test(n)) return li;
  const u = (n.match(/(?<!\p{L})(nima|qanday|qancha|necha|kim|mumkin\p{L}*|kerak\p{L}*|uchun|men\p{L}*|bilan|va|haqida|bo‘lsa|qachon|qaysi|\p{L}*(lik|lar|ning|dan|moq|ish))(?!\p{L})|[og]‘/gu) || []).length, e = (n.match(/(?<!\p{L})(what|how|is|are|the|can|do|does|of|a|in|i|my|who|when|if|to|for)(?!\p{L})/gu) || []).length; return u > e ? 2 : e > u ? 0 : li === 1 ? 0 : li;
};
const gUrl = q => "https://www.google.com/search?udm=50&safe=active&hl=" + S.lang + "&q=" + encodeURIComponent(q.replace(/\s+/g, " ").trim() + T(" (law of Uzbekistan, cite lex.uz)", " (законодательство Узбекистана, со ссылкой на lex.uz)", " (O‘zbekiston qonunchiligi, lex.uz havolasi bilan)"));
const OUT = 'target="_blank" rel="noopener noreferrer"';
const gBtn = q => `<a class="btn cg" ${OUT} href="${esc(gUrl(q))}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L21 21" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>${T("Ask Google AI", "Спросить ИИ Google", "Google AI’dan so‘rash")}</a>`;
const cicWarn = () => `<p class="cwarn"><b>${T("This is AI and it can make mistakes.", "Это ИИ, он может ошибаться.", "Bu sun’iy intellekt, u xato qilishi mumkin.")}</b> ${T("Check everything in official sources, such as", "Проверяйте всё по официальным источникам, например", "Hammasini rasmiy manbalarda tekshiring, masalan")} <a ${OUT} href="https://lex.uz/${S.lang}/">lex.uz</a>. ${T("Do not rely on this answer alone.", "Не полагайтесь только на этот ответ.", "Faqat shu javobga tayanmang.")}</p>`;
const cicBold = (t, ws) => mark(t, ws).replace(/<(\/?)mark>/g, "<$1b>");
function cicAnswer(q) { // {html, mood}
  const g = cicGuard(q), say = (t, mood = "no") => ({ html: `<p>${t}</p>`, mood });
  if (g === "self") return say(T("I am sorry you feel this way. You do not have to face it alone. Please talk now to an adult you trust. If you are in danger, call 103 (ambulance) or 112.", "Мне очень жаль, что вам так тяжело. Не оставайтесь с этим в одиночку: прямо сейчас поговорите со взрослым, которому доверяете. Если вы в опасности, звоните 103 (скорая помощь) или 112.", "Sizga og‘ir bo‘layotganidan juda afsusdaman. Bu bilan yolg‘iz qolmang: hoziroq ishongan kattangiz bilan gaplashing. Xavf bo‘lsa, 103 (tez yordam) yoki 112 ga qo‘ng‘iroq qiling."), "sad");
  if (g === "danger") return say(T("This is serious, and it is not your fault. If you are in danger now, call 102 (police) or 112; for an injury, 103. Tell an adult you trust. An advocate can help you make a report.", "Это серьёзно, и вы в этом не виноваты. Если опасность сейчас, звоните 102 (органы внутренних дел) или 112, при травме — 103. Расскажите взрослому, которому доверяете. Подать заявление поможет адвокат.", "Bu jiddiy va bunda sizning aybingiz yo‘q. Hozir xavf bo‘lsa, 102 (ichki ishlar) yoki 112 ga, jarohat bo‘lsa, 103 ga qo‘ng‘iroq qiling. Ishongan kattangizga ayting. Ariza berishda advokat yordam beradi."), "sad");
  if (g === "id") return say(T("Please do not send me card, passport or ID numbers. Ask the question without personal data.", "Не присылайте номера карт, паспортов и другие личные данные. Задайте вопрос без них.", "Karta, pasport raqami va boshqa shaxsiy ma’lumotlarni yubormang. Savolni ularsiz bering."));
  if (g === "rude") return say(T("Let us keep it polite. Ask me about the law and I will help.", "Давайте без грубых слов. Спросите о праве, и я помогу.", "Keling, qo‘pol so‘zlarsiz gaplashaylik. Huquq haqida so‘rang, yordam beraman."));
  if (g === "sex") return say(T("I do not discuss this. I answer questions about the law of Uzbekistan.", "На такие темы я не говорю. Я отвечаю на вопросы о праве Узбекистана.", "Bu mavzuda gaplashmayman. Men O‘zbekiston huquqi haqidagi savollarga javob beraman."));
  if (g) return say(T("I will not help break the law. I can explain what the law says about it: ask, for example, what the penalty is.", "Нарушить закон я не помогу. Могу объяснить, что говорит о таком закон: спросите, например, какое за это наказание.", "Qonunni buzishga yordam bermayman. Qonun bu haqda nima deyishini tushuntira olaman: masalan, buning jazosi qandayligini so‘rang."));
  const n = norm(q).trim();
  if (/^(привет|здравствуй|салом|салам|добрый|hi|hello|hey|salom|assalom)(?!\p{L})/u.test(n) && n.length < 32) return say(T("Hello! Ask me about the Constitution, family, work, contracts, offences or courts.", "Здравствуйте! Спросите меня о Конституции, семье, работе, договорах, нарушениях или судах.", "Salom! Konstitutsiya, oila, ish, shartnoma, huquqbuzarlik yoki sudlar haqida so‘rang."), "yes");
  if (/^(спасибо|благодар|рахмат|thank|thx|rahmat)/u.test(n)) return say(T("You are welcome! Ask me more.", "Пожалуйста! Спрашивайте ещё.", "Arzimaydi! Yana so‘rang."), "yes");
  if (/(кто ты|ты кто|как тебя зовут|что ты умеешь|who are you|what can you do|your name|sen kimsan|siz kimsiz|isming)/u.test(n)) return say(T("I am Cicero, the A-Law owl. I look for answers in this site’s guides, the Constitution and the codes, and name the article. For anything else I can pass your question to Google AI.", "Я Cicero, сова A-Law. Ищу ответы в конспектах, Конституции и кодексах этого сайта и называю статью. Если здесь ответа нет, передам вопрос ИИ Google.", "Men Cicero, A-Law boyo‘g‘lisiman. Javobni saytdagi konspektlar, Konstitutsiya va kodekslardan izlayman va moddasini aytaman. Bu yerda bo‘lmasa, savolni Google AI’ga uzataman."), "yes");
  const pinOf = t => { const m = norm(t); return CPIN.find(c => c[0].test(m)); };
  let r = cicFind(q), pin = r.art ? null : pinOf(q); if (!pin && !r.art && r.cover < .5) { const s = suggest(q); if (s) { const r2 = cicFind(s); if (r2.cover > r.cover && CLAW.test(s)) { r = r2; pin = pinOf(s); } } }
  const near = pin && pin[1][0][0] === "~", put = pin && pin[1].map(x => { const [u, p] = x.replace("~", "").split(" "); return { e: IDX.find(e => e.h === "guide-" + u && e.p === p), s: 99 }; }); if (pin) r.hits = put;
  const law = pin || CLAW.test(n) || r.syn || r.art, good = pin ? !near : r.art ? r.hits.length : r.hits.length && r.hits[0].own >= .5 && r.cover >= (law ? .34 : .75) && r.best >= (law ? 4 : 6.5), ws = cicWords(q);
  const top = r.hits[0], unitOf = e => e.k === "guide" ? e.h.slice(6) : "", more = [], src = e => { // one passage: heading, text, source link
    if (e.k === "guide") { const [i, j] = e.p.split(".").map(Number), p = U[unitOf(e)].s[i][1][j]; return { t: L(U[unitOf(e)].s[i][0]), x: ptText(p), c: p[0], i, ok: p[3] }; }
    if (e.k === "q") { const o = Q[e.h.slice(2)]; return { t: L(o.stem), x: L(o.opts)[0] + ". " + L(o.exp), c: o.cite, ok: o.ok }; }
    if (e.k === "law") return { t: e.t, x: e.x, c: "Const. " + e.nums[0][0], ok: 1 }; return { t: e.t, x: e.x, c: "", ok: 1 };
  };
  const link = b => { const u = b.c && lexUrl(b.c); return u ? `<a class="csrc" ${OUT} href="${u}">${cite(b.c)}</a>` : b.c ? `<span class="csrc">${cite(b.c)}</span>` : ""; };
  if (!good) {
    if (!law) return { html: `<p>${T("I only answer questions about the law of Uzbekistan. Try one of these:", "Я отвечаю только на вопросы о праве Узбекистана. Попробуйте, например:", "Men faqat O‘zbekiston huquqi haqidagi savollarga javob beraman. Masalan:")}</p>${cicAsk()}`, mood: "no" };
    const w = r.code || LAWS.find(l => l[0].startsWith("Const")); return { html: `<p>${r.art ? T(`Article ${r.art} is not in this site’s materials. Open the official text or ask Google AI.`, `Статьи ${r.art} нет в материалах сайта. Откройте официальный текст или спросите ИИ Google.`, `${r.art}-modda sayt materiallarida yo‘q. Rasmiy matnni oching yoki Google AI’dan so‘rang.`) : T("There is no exact answer in this site’s materials. Google AI can search the web for it.", "Точного ответа в материалах сайта нет. ИИ Google поищет его в интернете.", "Sayt materiallarida aniq javob yo‘q. Google AI uni internetdan izlaydi.")}</p><div class="row">${gBtn(q)}<a class="btn alt" ${OUT} href="${lexDoc(LEX[w[0]])}">lex.uz</a></div>${near ? `<p><b>${T("Close to this topic:", "Близко к этой теме:", "Shu mavzuga yaqin:")}</b></p>` + put.map(h => { const b = src(h.e); return `<div class="cmore"><p>${esc(b.x)}</p>${link(b)}</div>`; }).join("") : ""}${cicWarn()}`, mood: "think" };
  }
  const a = src(top.e), seen = new Set([a.x]); for (const h of r.hits.slice(1, 14)) { if (more.length === 2 || h.s < top.s * (r.art ? 1 : .6)) break; if (h.e.k === "code" || h.e.k === "term" && top.e.k === "term") continue; const b = src(h.e); if (seen.has(b.x)) continue; seen.add(b.x); more.push({ ...b, e: h.e }); }
  const un = unitOf(top.e), ex0 = un ? L(EXTRA[un][a.i][0]) : "", ex = ex0 && cicWords(a.x + " " + q).filter(w => w.length > 4 && hasWord(norm(ex0), w)).length > 2 && ws.some(w => !/^\d/.test(w) && hasWord(norm(ex0), w)) ? ex0 : "";
  const mine = cw("меня|мне|мой|моя|моё|мою|моего|my|me|i was|meni|menga|mening|mendan").test(n);
  return { html: `<h3>${esc(a.t)}</h3><p>${cicBold(a.x, ws)}</p>${link(a)}${more.map(b => `<div class="cmore"><p><b>${esc(b.t)}.</b> ${esc(b.x)}</p>${link(b)}</div>`).join("")}${ex ? `<p><b>${T("For example:", "Например:", "Masalan:")}</b> ${esc(ex)}</p>` : ""}${a.ok ? "" : `<p>${confirmTag(a.c)}</p>`}${mine ? `<p>${T("For your own case, show the documents to an advocate.", "По своему делу покажите документы адвокату.", "O‘z ishingiz bo‘yicha hujjatlarni advokatga ko‘rsating.")}</p>` : ""}<div class="row">${gBtn(q)}<a class="btn alt" data-go="${top.e.h}" data-p="${top.e.p}" href="#${top.e.h}">${T("Open on the site", "Открыть на сайте", "Saytda ochish")}</a></div>${cicWarn()}`, mood: "yes" };
}
const cicTips = () => [T("At what age can I work?", "Со скольких лет можно работать?", "Necha yoshdan ishlash mumkin?"), T("What is the presumption of innocence?", "Что такое презумпция невиновности?", "Aybsizlik prezumpsiyasi nima?"), T("Article 27 of the Constitution", "Статья 27 Конституции", "Konstitutsiya 27-modda"), T("How long can a person be detained?", "На сколько могут задержать человека?", "Odamni qancha vaqt ushlab turish mumkin?")];
const cicAsk = () => `<div class="row">${cicTips().map(t => `<button type="button" class="chip" data-ask="${esc(t)}">${t}</button>`).join("")}</div>`;
const cicB = document.createElement("aside"), cicP = document.createElement("div"); cicB.id = "cic-b"; cicP.id = "cic"; cicP.hidden = true; cicP.setAttribute("role", "dialog"); cicP.setAttribute("aria-label", "Cicero AI"); document.body.append(cicB, cicP);
let cicMode = "phil", cicL = -1, cicT = 0, cicQ = null, cicHi = 0;
const cicMood = m => { clearTimeout(cicT); const x = cicP.querySelector(".cface"); if (!x) return; x.className = "cface " + m; cicT = setTimeout(() => x.className = "cface", 1500); };
const cicAdd = (who, html) => { const d = document.createElement("div"); d.className = "cm " + who; d.innerHTML = html; const l = cicP.querySelector(".clog"); l.append(d); l.scrollTop = who === "me" ? l.scrollHeight : d.offsetTop - 60; return d; };
function cicSend(q) {
  q = q.trim().slice(0, 300); if (!q) return; cicAdd("me", esc(q)); cicMood("think"); const w = cicAdd("it wait", `<p>${T("Looking through the laws…", "Ищу в законах…", "Qonunlardan izlayapman…")}</p>`);
  setTimeout(() => { let r; const l = cicGuard(q) ? (/[а-яё]/i.test(q) ? 1 : cicLang(q)) : cicLang(q); try { r = inLang(l, () => cicAnswer(q)); } finally { index(); } w.remove(); const d = cicAdd("it", r.html); d.lang = ["en", "ru", "uz"][l]; cicMood(r.mood); }, 450);
}
function cicCase() { // the judge asks a question and rules on the answer
  const all = QL.filter(q => q !== cicQ); cicQ = all[Math.floor(Math.random() * all.length)]; const q = cicQ, o = shuffle([0, 1, 2, 3]), d = cicAdd("it", `<p><b>${esc(L(q.stem))}</b></p><div class="copt">${o.map(i => `<button type="button" data-o="${i}">${esc(L(q.opts)[i])}</button>`).join("")}</div>`);
  d.onclick = e => { const b = e.target.closest("[data-o]"); if (!b || b.disabled) return; const ok = b.dataset.o === "0", u = lexUrl(q.cite); d.querySelectorAll("[data-o]").forEach(x => { x.disabled = true; x.className = x.dataset.o === "0" ? "yes" : x === b ? "no" : ""; });
    cicMood(ok ? "yes" : "no"); const v = cicAdd("it", `<h3>${ok ? T("Correct", "Верно", "To‘g‘ri") : T("Not quite", "Неверно", "Noto‘g‘ri")}</h3><p>${esc(L(q.exp))}</p>${u ? `<a class="csrc" ${OUT} href="${u}">${cite(q.cite)}</a>` : `<span class="csrc">${cite(q.cite)}</span>`}<div class="row"><button type="button" class="btn" data-case>${T("Next question", "Следующий вопрос", "Keyingi savol")}</button></div>${cicWarn()}`); v.querySelector("[data-case]").focus({ preventScroll: true }); };
}
function cicDraw() {
  cicL = li; const J = cicMode === "judge";
  cicP.innerHTML = `<div class="chead ${J ? "judge" : ""}"><div><h2>Cicero AI</h2><div class="cmode">${[["phil", T("Philosopher", "Философ", "Faylasuf")], ["judge", T("Judge", "Судья", "Sudya")]].map(m => `<button type="button" data-m="${m[0]}" aria-pressed="${m[0] === cicMode}">${m[1]}</button>`).join("")}</div></div><div class="cface">${cicSvg(1)}</div><button type="button" class="cx" aria-label="${T("Close", "Закрыть")}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button></div><div class="clog" role="log" aria-live="polite" tabindex="0" aria-label="${T("Conversation", "Переписка", "Suhbat")}"></div>${J ? "" : `<form class="cform"><label class="vh" for="cic-q">${T("Question for Cicero", "Вопрос для Cicero", "Cicero uchun savol")}</label><input id="cic-q" type="text" maxlength="300" autocomplete="off" placeholder="${T("Ask about the law", "Спросите о праве", "Huquq haqida so‘rang")}"><button class="btn" aria-label="${T("Ask", "Спросить", "So‘rash")}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form>`}`;
  cicP.querySelector(".cx").onclick = () => cicOpen(false); cicP.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { cicMode = b.dataset.m; cicDraw(); cicP.querySelector(`[data-m="${cicMode}"]`).focus(); });
  if (J) { cicAdd("it", `<p>${T("Court is in session. Answer, and I will rule on it.", "Заседание открыто. Отвечайте, а я вынесу решение.", "Majlis ochiq. Javob bering, men hukm chiqaraman.")}</p>`); cicCase(); }
  else { cicAdd("it", `<p>${T("I look for the answer in this site’s laws and guides and name the article. What would you like to know?", "Я ищу ответ в законах и конспектах этого сайта и называю статью. Что хотите узнать?", "Javobni saytdagi qonun va konspektlardan izlayman va moddasini aytaman. Nimani bilmoqchisiz?")}</p>${cicAsk()}${cicWarn()}`); cicP.querySelector(".clog").scrollTop = 0; const f = cicP.querySelector("form"); f.onsubmit = e => { e.preventDefault(); const i = f.querySelector("input"); cicSend(i.value); i.value = ""; }; }
}
function cicOpen(on) { cicP.hidden = !on; cicB.classList.toggle("off", on); clearTimeout(cicHi); cicB.classList.remove("hi"); if (on) { if (cicL !== li) cicDraw(); if (matchMedia("(hover:hover)").matches) (cicP.querySelector("#cic-q") || cicP.querySelector(".cx")).focus(); if (!S.cic) { S.cic = 1; save(); } } else cicB.querySelector(".chd").focus({ preventScroll: true }); }
cicP.onclick = e => { const a = e.target.closest("[data-ask]"), g = e.target.closest("[data-go]"); if (a) cicSend(a.dataset.ask); if (e.target.closest("[data-case]")) cicCase(); if (g) { e.preventDefault(); jumpTo = g.dataset.p; if (innerWidth < 760) cicOpen(false); go(g.dataset.go); } };
cicP.onkeydown = e => { if (e.key === "Escape") cicOpen(false); e.stopPropagation(); };
function cicUi(name) { // after every page change
  cicB.setAttribute("aria-label", "Cicero AI");
  if (S.cicOff) { cicB.className = "tab"; cicB.hidden = name === "test"; if (name === "test") cicP.hidden = true; cicB.innerHTML = `<button type="button" class="cshow" aria-label="${T("Show Cicero", "Показать Cicero", "Cicero’ni ko‘rsatish")}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`; cicB.firstChild.onclick = () => { S.cicOff = 0; save(); cicUi(name); cicB.querySelector(".chd").focus(); }; return; }
  cicB.classList.remove("tab");
  cicB.innerHTML = `<span class="chi">${T("Ask me about the law", "Спросите меня о праве", "Mendan huquq haqida so‘rang")}</span><button type="button" class="chide" aria-label="${T("Hide Cicero", "Спрятать Cicero", "Cicero’ni yashirish")}" title="${T("Hide", "Спрятать", "Yashirish")}"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></button><button type="button" class="chd" aria-label="${T("Open Cicero, the AI helper", "Открыть ИИ-помощника Cicero", "Cicero AI yordamchisini ochish")}">${cicSvg(0)}</button>`; cicB.querySelector(".chd").onclick = () => cicOpen(true); cicB.querySelector(".chide").onclick = () => { S.cicOff = 1; S.cic = 1; save(); cicUi(name); cicB.querySelector(".cshow").focus(); };
  const t = name === "test"; cicB.hidden = t; if (t) { cicP.hidden = true; cicB.classList.remove("off"); } else if (!cicP.hidden && cicL !== li) cicDraw();
  if (!S.cic && name === "home") { clearTimeout(cicHi); cicB.classList.add("hi"); cicHi = setTimeout(() => cicB.classList.remove("hi"), 7000); }
}
// the head follows the pointer
let cicF = 0; const cicLook = (x, y) => { cancelAnimationFrame(cicF); cicF = requestAnimationFrame(() => document.querySelectorAll(".cic").forEach(s => { const r = s.getBoundingClientRect(); if (!r.width) return; const dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160), a = dx / d * k, b = dy / d * k; s.style.setProperty("--ex", a * 7 + "px"); s.style.setProperty("--ey", b * 6 + "px"); s.style.setProperty("--ha", a * 7 + "deg"); s.style.setProperty("--hx", a * 5 + "px"); s.style.setProperty("--hy", b * 4 + "px"); })); };
addEventListener("pointermove", e => cicLook(e.clientX, e.clientY), { passive: true }); addEventListener("pointerdown", e => cicLook(e.clientX, e.clientY), { passive: true });
cicP.addEventListener("input", e => { const r = e.target.getBoundingClientRect(); cicLook(r.left + Math.min(r.width, 20 + e.target.value.length * 9), r.top + 10); });

/* ---- glow under the pointer and a soft ripple on press ---- */
const GLOW = ".btn,.yt,.tv,.snowb,.step,.opt>button:first-child,.vcard,.units a,.chip,.hitr,.seg label,.tabs a,nav a,.lang button,.fc,.keyl,.tbar button,#s-open";
addEventListener("pointermove", e => { const b = e.target.closest?.(GLOW); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px"); }, { passive: true });
addEventListener("pointerdown", e => {
  const b = e.target.closest?.(GLOW); if (!b || b.disabled) return; const r = b.getBoundingClientRect(), i = document.createElement("i"), d = Math.max(r.width, r.height) * 2;
  i.className = "rip"; i.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`; b.append(i); setTimeout(() => i.remove(), 650);
}, { passive: true });


/* ---- router ---- */
const BRAND = () => "A-Law";
const go = h => { if (location.hash === "#" + h) render(); else location.hash = h; };
function render(stay) {
  const m = (location.hash.slice(1) || "home").match(/^([a-z]+)(?:-([a-z0-9]+))?$/) || [0, "home"], name = Object.hasOwn(V, m[1]) ? m[1] : "home";
  stopPlay(); stopPlay = () => {}; clearInterval(tick); onkeydown = null; if (name !== "progress") sure = false;
  li = LI[S.lang] ?? 0; document.documentElement.lang = S.lang;
  const cur = parent[name] || name; $("#garland").hidden = !winter() || name === "test";
  $("#mainnav").innerHTML = NAV.map(n => `<a href="#${n[0]}" ${n[0] === cur ? 'aria-current="page"' : ""}>${T(n[1], n[2])}</a>`).join("");
  const nc = $("#mainnav [aria-current]"); $("#mainnav").scrollLeft = nc ? nc.offsetLeft - $("#mainnav").offsetLeft - 60 : 0;
  for (const l of ["uz", "ru", "en"]) $("#lang-" + l).setAttribute("aria-pressed", S.lang === l);
  $("#foot").innerHTML = `<div class="two"><div><h2>${BRAND()}</h2><p>${T("Laws change. The official and current text of every code is on lex.uz.", "Законы меняются. Официальный действующий текст каждого кодекса есть на lex.uz.")}</p><a class="btn" href="https://lex.uz/${S.lang}/">${T("Open lex.uz", "Открыть lex.uz")}</a><p style="margin-top:22px"><b>${T("Found a mistake or a problem?", "Нашли ошибку или проблему?", "Xato yoki muammo topdingizmi?")}</b><br>${T("Phone", "Телефон", "Telefon")}: <a class="nb" href="tel:+998900642010">+998 90-064-20-10</a><br>Telegram: <a class="nb" href="https://t.me/amirkeeek">@amirkeeek</a></p></div><div><p>${T("Independent study material. It is not a government site and it is not legal advice. For a real case, talk to an advocate.", "Независимый учебный материал. Это не государственный сайт и не юридическая консультация. По реальному делу обратитесь к адвокату.")}</p><p>${T("Content checked on 23 December 2026. Points marked “confirm on lex.uz” were not compared with the current text.", "Материалы сверены 23 декабря 2026 года. Пункты с пометкой «сверьте на lex.uz» с действующим текстом не сравнивались.")}</p><p>${T("Your progress is saved in this browser. If you are signed in to Claude it may also follow you to other devices.", "Прогресс хранится в этом браузере. Если вы вошли в Claude, он может быть доступен и на других устройствах.")}</p></div></div>`;
  $("#s-txt").textContent = T("Search", "Поиск"); $("#s-open").setAttribute("aria-label", T("Search the whole site", "Поиск по всему сайту"));
  const [html, wire] = V[name](m[2]); view.innerHTML = html;
  if (!["test", "progress"].includes(name)) { // under the page heading; at the end of the text on long pages too
    const box = () => { const d = document.createElement("section"); d.className = "nwrap"; d.innerHTML = notice(); return d; }, first = view.querySelector(":scope > section");
    if (first && !["video", "q", "slides"].includes(name)) first.after(box());
    if (["guide", "video", "slides", "q", "constitution", "codes"].includes(name)) view.append(box());
  }
  if (wire) wire(); if (!stay) scrollTo(0, 0);
  if (!stay) { view.classList.remove("in-view"); void view.offsetWidth; view.classList.add("in-view"); }
  cicUi(name);
  if (jumpTo) { const e = view.querySelector(`[data-p="${jumpTo}"]`); jumpTo = ""; if (e) { e.scrollIntoView({ block: "center" }); e.classList.add("hit"); } }
}
for (const l of ["uz", "ru", "en"]) $("#lang-" + l).onclick = () => { S.lang = l; save(); render(true); };
// on phones table rows become blocks, so each cell carries its column name
new MutationObserver(() => { for (const c of view.querySelectorAll(".stack td")) { const l = c.closest("table").rows[0].cells[c.cellIndex]?.textContent || ""; if (c.dataset.l !== l) c.dataset.l = l; } }).observe(view, { childList: true, subtree: true });
addEventListener("hashchange", () => render());
render();
}
