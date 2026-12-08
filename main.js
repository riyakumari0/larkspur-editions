/* Larkspur Editions · The Arcadia Edition
   A frontend showcase in plain JavaScript: no frameworks, no build step. */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fineHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const seeded = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const smooth = reduce ? 'auto' : 'smooth';

/* ---------- data: every update in the edition ---------- */
const FEATURES = [
  ['assistant', 'Lark in every page', 'Press Space on an empty line to ask Lark. It reads the page you’re on and the docs around it.', 'New', 1],
  ['assistant', 'Prompt library', 'Save prompts as /commands and share them with your team. Forty starters are included.', 'New', 1],
  ['assistant', 'Standup summaries', 'Each morning Lark posts what moved yesterday, grouped by person and project.', 'New', 1],
  ['assistant', 'Answers with sources', 'Every answer links to the docs and tasks it came from, so you can check it.', 'Improved', 1],
  ['docs', 'Slash menu 2.0', 'Type / for thirty blocks, with fuzzy search and your recent picks at the top.', 'Improved', 0],
  ['docs', 'Live checklists', 'Checklist items become tasks in one click and stay in sync both ways.', 'New', 0],
  ['docs', 'Page summaries', 'Long page? Lark writes a five-line summary that updates as the page changes.', 'Beta', 1],
  ['docs', 'Version compare', 'See any two versions side by side, with every change marked in colour.', 'New', 0],
  ['tasks', 'Drag anything', 'Move cards between boards, lists and calendars without opening them.', 'Improved', 0],
  ['tasks', 'Smart sort', 'Lark orders a column by priority, due date and who is blocked.', 'Beta', 1],
  ['tasks', 'Keyboard moves', 'Arrow keys move the focused card across columns. No mouse needed.', 'New', 0],
  ['tasks', 'Recurring tasks', 'Repeat any task daily, weekly or on rules like “last Friday of the month”.', 'New', 0],
  ['insights', 'Flow chart', 'Tasks finished per day, with 7, 30 and 90 day views and a running average.', 'New', 0],
  ['insights', 'Cycle time', 'How long work spends in each column, and where it waits the longest.', 'New', 0],
  ['insights', 'Weekly digest', 'A Monday email with the three numbers that changed the most.', 'Improved', 1],
  ['insights', 'Goal tracking', 'Link tasks to a goal and watch its progress fill in by itself.', 'Beta', 0],
  ['automations', 'Plain-words builder', 'Write “when a form comes in, file bugs to Tasks” and get a working flow.', 'Beta', 1],
  ['automations', 'Branching', 'Send items down different paths based on what Lark reads in them.', 'New', 1],
  ['automations', 'Run history', 'Every run is logged with its input, the path it took and what it changed.', 'New', 0],
  ['automations', 'Schedules', 'Run any flow on a timer, from every five minutes to once a quarter.', 'Improved', 0],
  ['spaces', 'Theme studio', 'Pick an accent, corner style and density for each space.', 'New', 0],
  ['spaces', 'Compact mode', 'Tighter rows and smaller type for teams that live in long lists.', 'New', 0],
  ['spaces', 'Space templates', 'Start a space from twelve templates for product, sales, hiring and more.', 'Improved', 0],
  ['spaces', 'Guest access', 'Invite a client to one space without showing them the rest.', 'New', 0],
  ['mobile', 'Offline mode', 'Read, write and check things off with no signal. Changes sync when you’re back.', 'New', 0],
  ['mobile', 'Home widgets', 'Today’s tasks and your next meeting, right on your home screen.', 'New', 0],
  ['mobile', 'Quick capture', 'Long-press the app icon to jot down a task, a note or a voice memo.', 'Improved', 0],
  ['mobile', 'Ask Lark by voice', 'Hold the mic button and ask. Lark answers in text you can share.', 'Beta', 1],
  ['developer', 'REST API v3', 'Consistent names, cursor paging and clear error codes on every endpoint.', 'New', 0],
  ['developer', 'Typed SDKs', 'Official JavaScript and Python SDKs with full type hints.', 'New', 0],
  ['developer', 'Signed webhooks', 'Every webhook carries a signature and is retried for 24 hours.', 'Improved', 0],
  ['developer', 'API playground', 'Try any endpoint from the docs against your own workspace.', 'Beta', 0],
].map(([cat, title, desc, tag, ai]) => ({ cat, title, desc, tag, ai: !!ai, id: 'f-' + slug(title) }));

/* chapters come from the page itself: <section class="cover" data-n data-name> */
const covers = $$('.cover');
const CHAPTERS = covers.map(c => ({ id: c.id, n: c.dataset.n, name: c.dataset.name, el: c }));
const CH = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));

/* ---------- small helpers: toast, copy ---------- */
const toastEl = $('#toast');
let toastT;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove('show'), 2400);
}
async function copy(text, what) {
  try { await navigator.clipboard.writeText(text); toast(what + ' copied'); }
  catch { toast('Copying is blocked here. Select the text instead.'); }
}
const badges = f =>
  `<span class="badge${f.tag === 'Beta' ? ' beta' : ''}">${f.tag}</span>${f.ai ? '<span class="badge ai">Lark AI</span>' : ''}`;

/* ---------- numbers and labels derived from the data ---------- */
$$('[data-stat="total"]').forEach(el => { el.textContent = FEATURES.length; });
$('#palInput').placeholder = `Search ${FEATURES.length} updates`;
$$('[data-today]').forEach(el => { el.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' }); });
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
$$('.kbd-k').forEach(k => { k.textContent = isMac ? '⌘K' : 'Ctrl K'; });

/* ---------- feature blocks: label, big serif line, "Try it" button ---------- */
const ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M4 8.5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const leads = new Set();
$$('.feat[data-feat]').forEach(box => {
  const f = FEATURES.find(x => x.title === box.dataset.feat);
  if (!f) return;
  leads.add(f.id);
  box.id = f.id;
  const target = box.dataset.try;
  box.innerHTML = `<h4>${esc(f.title)}${badges(f)}</h4><p>${esc(f.desc)}</p>` +
    (target ? `<button class="try" type="button" data-go="${target}">${target === 'cloud' ? 'Try a prompt' : 'Try it'} ${ARROW}</button>` : '');
});
document.addEventListener('click', e => {
  const b = e.target.closest('.try[data-go]');
  if (!b) return;
  const el = document.getElementById(b.dataset.go);
  if (el) el.scrollIntoView({ behavior: smooth, block: 'center' });
});

/* the rest of each chapter's updates, in a quiet three-column list */
$$('.more[data-more]').forEach(box => {
  box.innerHTML = FEATURES.filter(f => f.cat === box.dataset.more && !leads.has(f.id)).map(f => `
    <article id="${f.id}">
      <h5>${esc(f.title)}${badges(f)}</h5>
      <p>${esc(f.desc)}</p>
    </article>`).join('');
});

/* ---------- rail (laptop) and chapter button (phone) ---------- */
const nav = $('#nav'), rail = $('#rail'), railTitle = $('#railTitle'), railLow = $('#railLow');
const railList = $('#railList'), chap = $('#chap'), chapBtn = $('#chapBtn'), chapSheet = $('#chapSheet');
railList.innerHTML = CHAPTERS.map(c => `<li><a href="#${c.id}" data-id="${c.id}"><span>${c.name}</span><i></i><em>${c.n}</em></a></li>`).join('');
chapSheet.innerHTML = CHAPTERS.map(c => `<li><a href="#${c.id}" data-id="${c.id}">${c.name}<em>${c.n}</em></a></li>`).join('');

function setSheet(open) {
  chapSheet.hidden = !open;
  chapBtn.setAttribute('aria-expanded', String(open));
}
chapBtn.addEventListener('click', () => setSheet(chapSheet.hidden));
chapSheet.addEventListener('click', e => { if (e.target.closest('a')) setSheet(false); });
document.addEventListener('click', e => { if (!chapSheet.hidden && !e.target.closest('#chap')) setSheet(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !chapSheet.hidden) { setSheet(false); chapBtn.focus(); } });

let activeId = null;
function setActive(id) {
  if (id === activeId) return;
  activeId = id;
  $$('a[data-id]', railList).concat($$('a[data-id]', chapSheet)).forEach(a => {
    const on = a.dataset.id === id;
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  const c = CH[id] || CHAPTERS[0];
  $('#chapNum').textContent = c.n;
  $('#chapName').textContent = c.name;
}

/* which colour is under a given height on screen? (covers are dark, paper is light) */
const toneEls = $$('[data-tone]');
function toneAt(y) {
  for (const el of toneEls) {
    const r = el.getBoundingClientRect();
    let bottom = r.bottom;
    let top = r.top;
    if (el.classList.contains('cover')) {
      const cut = $('.tear', el).offsetHeight * 0.55;
      bottom -= cut;
      if ($('.tear.top', el)) top += cut;
    }
    if (y >= top && y < bottom) return el.dataset.tone;
  }
  return 'light';
}

/* ---------- edition menu ---------- */
const edBtn = $('#edBtn'), edMenu = $('#edMenu');
function edToggle(open) {
  edMenu.hidden = !open;
  edBtn.setAttribute('aria-expanded', String(open));
  if (open) $('.ed-item', edMenu).focus();
}
edBtn.addEventListener('click', () => edToggle(edMenu.hidden));
document.addEventListener('click', e => { if (!edMenu.hidden && !e.target.closest('#ed')) edToggle(false); });
edMenu.addEventListener('keydown', e => {
  const items = $$('.ed-item', edMenu), i = items.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  if (e.key === 'Escape') { edToggle(false); edBtn.focus(); }
});
edMenu.addEventListener('click', e => {
  const item = e.target.closest('.ed-item');
  if (!item) return;
  edToggle(false);
  if (item.dataset.ed) toast(`The ${item.dataset.ed} Edition isn’t part of this demo`);
});

/* ---------- hero: floating cards follow the mouse, golden dust ---------- */
const hero = $('#top'), heroBox = $('#heroBox'), heroMedia = $('#heroMedia');
const floats = $$('.float', hero);
if (fineHover && !reduce) {
  hero.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    floats.forEach(f => {
      const d = +f.dataset.depth || 0;
      f.style.setProperty('--mx', (x * d).toFixed(1) + 'px');
      f.style.setProperty('--my', (y * d).toFixed(1) + 'px');
    });
  });
}

{
  const cv = $('#dust'), ctx = cv.getContext('2d');
  let W = 0, H = 0, motes = [], t = 0, running = false;
  const rand = (a, b) => a + Math.random() * (b - a);
  const make = anywhere => ({
    x: rand(0, W), y: anywhere ? rand(0, H) : H + rand(4, 40),
    r: rand(0.5, 2.1), vy: rand(0.12, 0.45), vx: rand(-0.12, 0.12),
    ph: rand(0, 6.28), tw: rand(0.6, 1.8), a: rand(0.25, 0.85),
  });
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    motes = Array.from({ length: Math.round(Math.min(110, (W * H) / 11000)) }, () => make(true));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      const a = m.a * (0.55 + 0.45 * Math.sin(t * m.tw + m.ph));
      ctx.fillStyle = `rgba(255,226,170,${(a * 0.14).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 3.2, 0, 6.2832); ctx.fill();
      ctx.fillStyle = `rgba(255,240,205,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function frame() {
    if (!running) return;
    t += 1 / 60;
    for (const m of motes) {
      m.y -= m.vy;
      m.x += m.vx + Math.sin(t * 0.6 + m.ph) * 0.15;
      if (m.y < -10) Object.assign(m, make(false));
    }
    draw();
    requestAnimationFrame(frame);
  }
  new ResizeObserver(() => { size(); draw(); }).observe(cv);
  if (!reduce) {
    new IntersectionObserver(([e]) => {
      const was = running;
      running = e.isIntersecting;
      if (running && !was) requestAnimationFrame(frame);
    }).observe(hero);
  }
}

/* ---------- covers: letter-by-letter titles, torn paper edges ---------- */
covers.forEach(c => {
  const w = $('.cover-word', c);
  w.setAttribute('aria-label', w.textContent);
  w.style.setProperty('--len', w.textContent.length);
  w.innerHTML = [...w.textContent].map((ch, i) => `<span class="l" aria-hidden="true" style="--i:${i}">${esc(ch)}</span>`).join('');
});

/* every cover after the first also tears out of the paper above it */
covers.slice(1).forEach(c => c.insertAdjacentHTML('beforeend', '<div class="tear top" aria-hidden="true"></div>'));

/* each tear is a seeded jagged line: a white fibre rim (SVG) under a paper layer cut by a mask */
function tearLine(rnd, lift, jag) {
  const p1 = rnd() * 6.28, p2 = rnd() * 6.28, p3 = rnd() * 6.28;
  const pts = [];
  for (let x = -24; x <= 2024; x += 4 + rnd() * 12) {
    const y = 54 + 20 * Math.sin(x * 0.0017 + p1) + 9 * Math.sin(x * 0.0057 + p2) + 4 * Math.sin(x * 0.019 + p3) + (rnd() - 0.5) * jag - lift(x);
    pts.push(`${x.toFixed(0)},${clamp(y, 4, 94).toFixed(1)}`);
  }
  return `M-24,101L${pts.join('L')}L2024,101Z`;
}
$$('.tear').forEach((tear, i) => {
  const seed = 97 + i * 131, wob = seeded(5 + i * 17), q = wob() * 6.28;
  const paper = tearLine(seeded(seed), () => 0, 6);
  /* same outline, lifted by a smoothly varying amount: the white fibre rim */
  const rim = tearLine(seeded(seed), x => 5 + 9 * (0.5 + 0.5 * Math.sin(x * 0.0043 + q)) + wob() * 4, 6);
  tear.innerHTML = `
    <svg viewBox="0 0 2000 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id="tb${i}" x="-2%" y="-60%" width="104%" height="220%"><feGaussianBlur stdDeviation="3.5"/></filter>
        <filter id="tf${i}" x="-2%" y="-30%" width="104%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".06 .45" numOctaves="3" seed="${i + 3}"/><feDisplacementMap in="SourceGraphic" scale="11" xChannelSelector="R" yChannelSelector="G"/></filter>
      </defs>
      <path d="${rim}" fill="#000" opacity=".42" transform="translate(0,-4)" filter="url(#tb${i})"/>
      <path d="${rim}" fill="#f7f5ee" filter="url(#tf${i})"/>
    </svg>
    <div class="tear-paper"></div>`;
  const mask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 100" preserveAspectRatio="none"><path d="${paper}"/></svg>`;
  tear.lastElementChild.style.setProperty('--m', `url("data:image/svg+xml,${encodeURIComponent(mask)}")`);
});

const coverObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); coverObs.unobserve(e.target); } });
}, { threshold: 0.18 });
covers.forEach(c => coverObs.observe(c));

/* covers near the screen get parallax; the rest are skipped */
const nearCovers = new Set();
const nearObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) nearCovers.add(e.target); else nearCovers.delete(e.target); });
}, { rootMargin: '10% 0px' });
if (!reduce) covers.forEach(c => nearObs.observe(c));

/* ---------- reveal on scroll ---------- */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    revealObs.unobserve(e.target);
  });
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
$$('[data-reveal]').forEach(el => revealObs.observe(el));

/* ---------- one scroll loop: parallax, colour of the chrome, active chapter ---------- */
let ticking = false;
function onScroll() {
  ticking = false;
  const vh = innerHeight, heroH = hero.offsetHeight, sy = scrollY;

  if (!reduce && sy < heroH * 1.2) {
    const p = clamp(sy / (heroH * 0.75), 0, 1);
    heroBox.style.setProperty('--hy', (-p * 90).toFixed(1) + 'px');
    heroBox.style.setProperty('--ho', (1 - p).toFixed(3));
    heroMedia.style.setProperty('--py', (sy * 0.32).toFixed(1) + 'px');
  }
  for (const c of nearCovers) {
    const r = c.getBoundingClientRect();
    const k = clamp((vh - r.top) / (vh + r.height), 0, 1);
    const media = $('.cover-media', c);
    media.style.setProperty('--py', ((k - 0.5) * 0.15 * r.height).toFixed(1) + 'px');
    media.style.setProperty('--ps', (1.11 - k * 0.08).toFixed(4));
  }

  nav.classList.toggle('light', toneAt(26) === 'light');
  railTitle.classList.toggle('dark', toneAt(92) === 'dark');
  railLow.classList.toggle('dark', toneAt(vh - 110) === 'dark');

  const past = sy > heroH * 0.55;
  rail.classList.toggle('show', past);
  chap.classList.toggle('show', past);
  if (!past && !chapSheet.hidden) setSheet(false);

  let cur = null;
  for (const c of CHAPTERS) if (c.el.getBoundingClientRect().top <= vh * 0.5) cur = c.id;
  setActive(cur);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } });

/* ---------- search palette (Cmd/Ctrl K, or /) ---------- */
const pal = $('#palette'), palIn = $('#palInput'), palList = $('#palList'), palEmpty = $('#palEmpty');
let results = [], sel = 0, palPrev = null, palNav = false;
function mark(text, terms) {
  if (!terms.length) return esc(text);
  const low = text.toLowerCase(), hit = new Array(text.length).fill(false);
  for (const t of terms) {
    let i = low.indexOf(t);
    while (i > -1) { for (let k = i; k < i + t.length; k++) hit[k] = true; i = low.indexOf(t, i + t.length); }
  }
  let out = '', open = false;
  for (let k = 0; k < text.length; k++) {
    if (hit[k] !== open) { out += hit[k] ? '<mark>' : '</mark>'; open = hit[k]; }
    out += esc(text[k]);
  }
  return out + (open ? '</mark>' : '');
}
function renderPal() {
  const terms = palIn.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  results = FEATURES.map(f => {
    const name = CH[f.cat].name;
    const hay = `${f.title} ${f.desc} ${name} ${f.tag} ${f.ai ? 'ai lark' : ''}`.toLowerCase();
    if (!terms.every(t => hay.includes(t))) return null;
    let score = 0;
    for (const t of terms) {
      if (f.title.toLowerCase().includes(t)) score += 3;
      if (name.toLowerCase().includes(t)) score += 2;
    }
    return { f, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score).map(r => r.f);
  sel = 0;
  palList.innerHTML = results.map((f, i) => `
    <li role="option" id="opt-${i}" data-i="${i}" aria-selected="${i === 0}">
      <span class="pal-num">${CH[f.cat].n}</span>
      <span><b>${mark(f.title, terms)}${badges(f)}</b><small>${mark(f.desc, terms)}</small></span>
      <span class="pal-cat">${CH[f.cat].name}</span>
    </li>`).join('');
  palEmpty.hidden = results.length > 0;
  if (results.length) palIn.setAttribute('aria-activedescendant', 'opt-0'); else palIn.removeAttribute('aria-activedescendant');
}
function movePal(d) {
  if (!results.length) return;
  sel = (sel + d + results.length) % results.length;
  [...palList.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === sel)));
  palList.children[sel].scrollIntoView({ block: 'nearest' });
  palIn.setAttribute('aria-activedescendant', 'opt-' + sel);
}
function goFeature(f) {
  palNav = true;
  pal.close();
  const el = document.getElementById(f.id);
  el.classList.add('in');
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ behavior: smooth, block: 'center' });
  el.classList.remove('flash');
  void el.offsetWidth;
  el.classList.add('flash');
}
function openPal() {
  if (pal.open) return;
  palPrev = document.activeElement;
  if (palPrev && palPrev !== document.body && palPrev.blur) palPrev.blur();
  palNav = false;
  palIn.value = '';
  renderPal();
  pal.showModal();
  palIn.focus();
}
palIn.addEventListener('input', renderPal);
palIn.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); movePal(1); }
  if (e.key === 'ArrowUp') { e.preventDefault(); movePal(-1); }
  if (e.key === 'Enter' && results[sel]) { e.preventDefault(); goFeature(results[sel]); }
});
palList.addEventListener('click', e => { const li = e.target.closest('li'); if (li) goFeature(results[+li.dataset.i]); });
pal.addEventListener('click', e => { if (e.target === pal) pal.close(); });
pal.addEventListener('close', () => {
  if (!palNav && palPrev && palPrev !== document.body && palPrev.focus) palPrev.focus({ preventScroll: true });
  palPrev = null;
});
$('#searchBtn').addEventListener('click', openPal);
$('#allBtn').addEventListener('click', openPal);
document.addEventListener('keydown', e => {
  const a = document.activeElement;
  const typing = a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.open ? pal.close() : openPal(); }
  else if (e.key === '/' && !typing && !pal.open) { e.preventDefault(); openPal(); }
});

/* ---------- I. Assistant: chat + floating prompt cloud ---------- */
const PROMPTS = [
  { cmd: '/standup', say: 'What shipped yesterday?', text: 'Summarize what the team shipped yesterday', lead: 'Yesterday, three things moved:', items: ['Ana closed 3 checkout bugs', 'Dev merged the new search API', 'Mia published the Q1 hiring doc'], src: 'From 14 tasks and 2 docs' },
  { cmd: '/plan', say: 'Turn my notes into tasks', text: 'Turn my meeting notes into tasks', lead: 'I made 4 tasks from your notes:', items: ['Draft launch email · Mia · Fri', 'Fix Safari export · Dev · Wed', 'Book the demo room · Ana · Tue', 'Update pricing page · You · Thu'], src: 'From “Weekly sync, 2 Dec”' },
  { cmd: '/digest', say: 'What are customers asking?', text: 'What did customers ask about most this week?', lead: 'Top three topics from 86 messages:', items: ['CSV export (31 messages)', 'Dark mode on Android (18)', 'Team billing (12)'], src: 'From the Support inbox' },
  { cmd: '/draft', say: 'Draft the launch note', text: 'Write a launch note for offline mode', lead: 'Here is a first draft:', items: ['“Larkspur now works with no signal. Read, write and check things off anywhere, and it all syncs when you’re back.”'], src: 'Friendly tone, 24 words' },
  { cmd: '/find', say: 'Where did we land on pricing?', text: 'Where did we decide on the new pricing?', lead: 'In “Pricing review” on 18 Nov:', items: ['Team plan moves to $8 per seat', 'Free plan keeps 3 spaces', 'Decision owner: Ana'], src: 'Docs › Finance › Pricing review' },
  { cmd: '/tidy', say: 'Archive stale tasks', text: 'Archive tasks nobody touched in 30 days', lead: 'Found 23 stale tasks and archived 21:', items: ['Kept 2 that are linked to open goals', 'You can undo this for 7 days'], src: 'Across 4 boards' },
  { cmd: '/prep', say: 'Prep me for my 2pm', text: 'Prep me for my 2pm with design', lead: 'Design review, 2:00 PM, 30 min:', items: ['Open: icon set for mobile widgets', 'Decide: dark mode as the default', 'Bring: last week’s usability notes'], src: 'From your calendar and 3 docs' },
  { cmd: '/triage', say: 'Group the open bugs', text: 'Group open bugs by how many people they hit', lead: '27 open bugs, grouped:', items: ['Many people: 4', 'Some people: 9', 'One person: 14'], src: 'Bugs board, updated just now' },
];
const chatLog = $('#chatLog'), chatIn = $('#chatInput'), chatForm = $('#chatForm'), chat = $('#chat');
let runId = 0, userTook = false, resumeT, chatVisible = false;

function addMsg(cls, html) {
  const d = document.createElement('div');
  d.className = 'msg ' + cls;
  d.innerHTML = html;
  chatLog.appendChild(d);
  while (chatLog.children.length > 9) chatLog.firstElementChild.remove();
  chatLog.scrollTop = chatLog.scrollHeight;
  return d;
}
async function runPrompt(p, opt = {}) {
  const id = ++runId, alive = () => id === runId, fast = reduce || opt.instant;
  $$('.typing', chatLog).forEach(n => n.remove());
  if (!opt.asked && !fast) {
    chatIn.value = '';
    for (const ch of `${p.cmd} ${p.text}`) { if (!alive()) return; chatIn.value += ch; await sleep(20); }
    await sleep(240);
  }
  if (!alive()) return;
  chatIn.value = '';
  addMsg('me', opt.asked ? esc(opt.asked) : `<code>${esc(p.cmd)}</code> ${esc(p.text)}`);
  const dots = addMsg('bot typing', '<i></i><i></i><i></i>');
  if (!fast) await sleep(900);
  dots.remove();
  if (!alive()) return;
  const m = addMsg('bot', `<p>${esc(p.lead)}</p><ul></ul><span class="src">${esc(p.src)}</span>`);
  const ul = $('ul', m);
  for (const it of p.items) {
    if (!fast) await sleep(260);
    if (!alive()) return;
    const li = document.createElement('li');
    li.textContent = it;
    ul.appendChild(li);
    chatLog.scrollTop = chatLog.scrollHeight;
  }
}
function takeOver() {
  userTook = true;
  clearTimeout(resumeT);
  resumeT = setTimeout(() => { userTook = false; }, 25000);
}
runPrompt(PROMPTS[0], { instant: true });
(async () => {
  let i = 1;
  for (;;) {
    if (chatVisible && !userTook && !reduce) {
      await runPrompt(PROMPTS[i++ % PROMPTS.length]);
      await sleep(4200);
    } else await sleep(700);
  }
})();
new IntersectionObserver(([e]) => { chatVisible = e.isIntersecting; }, { threshold: 0.4 }).observe(chat);

chatIn.addEventListener('focus', () => { takeOver(); runId++; chatIn.value = ''; });
chatForm.addEventListener('submit', e => {
  e.preventDefault();
  const q = chatIn.value.trim();
  if (!q) return;
  takeOver();
  const low = q.toLowerCase();
  const p = PROMPTS.find(x => low.startsWith(x.cmd)) ||
    PROMPTS.find(x => `${x.text} ${x.say}`.toLowerCase().split(/\s+/).filter(w => w.length > 4).some(w => low.includes(w)));
  if (p) { runPrompt(p, { asked: q }); return; }
  runId++;
  addMsg('me', esc(q));
  addMsg('bot', '<p>I’m a demo, so I only know the saved prompts. Try <code>/standup</code>, <code>/plan</code> or pick one from the prompt library below.</p>');
  chatIn.value = '';
});

/* the prompt library floats as a cloud of grey serif phrases; click one to run it */
{
  const cloud = $('#cloud');
  const SPOTS = [
    [20, 12, 34, 13, 14, -10], [67, 9, 26, 11, -12, 8], [45, 31, 46, 15, 10, 12], [14, 51, 25, 12, 16, 6],
    [77, 44, 31, 14, -14, -8], [50, 63, 28, 10, -10, -12], [24, 82, 37, 16, 12, -6], [73, 86, 25, 12, -8, 10],
  ];
  cloud.innerHTML = PROMPTS.map((p, i) => {
    const [x, y, s, t, dx, dy] = SPOTS[i];
    return `<button type="button" data-cmd="${p.cmd}" style="--x:${x}%;--y:${y}%;--s:${s}px;--t:${t}s;--dx:${dx}px;--dy:${dy}px">${esc(p.say)}<small><code>${p.cmd}</code> · runs in the chat above</small></button>`;
  }).join('');
  cloud.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    takeOver();
    $$('button', cloud).forEach(x => x.classList.toggle('hot', x === b));
    chat.scrollIntoView({ behavior: smooth, block: 'center' });
    runPrompt(PROMPTS.find(p => p.cmd === b.dataset.cmd));
  });
}

/* ---------- II. Docs: a page that writes itself ---------- */
{
  const live = $('#docLive');
  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 }).observe(live);
  const ITEMS = ['Record the demo video', 'Send beta invites', 'Book the launch room'];
  const MENU = [['H', 'Heading'], ['✓', 'Checklist'], ['T', 'Table'], ['L', 'Ask Lark']];
  const waitVisible = async () => { while (!visible) await sleep(400); };
  async function type(el, s, speed = 42) { for (const ch of s) { el.textContent += ch; await sleep(speed); } }
  function line() {
    const d = document.createElement('div');
    d.className = 'doc-line';
    d.innerHTML = '<span class="dl"></span><span class="caret"></span>';
    live.appendChild(d);
    return d;
  }
  async function slash(pick) {
    const l = line();
    await sleep(500);
    $('.dl', l).textContent = '/';
    const menu = document.createElement('div');
    menu.className = 'slash';
    menu.innerHTML = MENU.map(([i, n], k) => `<div class="${k ? '' : 'on'}"><i>${i}</i>${n}</div>`).join('');
    menu.style.top = (l.offsetTop + 32) + 'px';
    live.appendChild(menu);
    for (let k = 1; k <= pick; k++) {
      await sleep(420);
      [...menu.children].forEach((d, j) => d.classList.toggle('on', j === k));
    }
    await sleep(600);
    menu.remove();
    l.remove();
  }
  function finalState() {
    live.innerHTML = ITEMS.map((t, i) => `<div class="check${i < 2 ? ' done' : ''}"><span class="box"></span><span class="txt">${t}</span></div>`).join('') +
      '<div class="lark-note"><span class="avatar">L</span><span>2 of 3 done. Next up: book the launch room before Friday.</span></div>';
  }
  async function loop() {
    for (;;) {
      await waitVisible();
      live.innerHTML = '';
      await slash(1);
      const rows = [];
      for (const t of ITEMS) {
        const r = document.createElement('div');
        r.className = 'check';
        r.innerHTML = '<span class="box"></span><span class="txt"></span><span class="caret"></span>';
        live.appendChild(r);
        await type($('.txt', r), t);
        await sleep(200);
        $('.caret', r).remove();
        rows.push(r);
      }
      for (const r of rows.slice(0, 2)) { await sleep(650); r.classList.add('done'); }
      await sleep(500);
      await slash(3);
      const note = document.createElement('div');
      note.className = 'lark-note';
      note.innerHTML = '<span class="avatar">L</span><span class="nt"></span>';
      live.appendChild(note);
      await type($('.nt', note), '2 of 3 done. Next up: book the launch room before Friday.', 22);
      await sleep(4200);
    }
  }
  if (reduce) finalState(); else loop();
}

/* ---------- III. Tasks: drag and drop board + smart sort ---------- */
{
  const board = $('#board');
  const PR = { 1: 'High', 2: 'Medium', 3: 'Low' };
  const START = [
    ['todo', 'Write launch email', 2, 'MI'], ['todo', 'Update pricing page', 3, 'AN'], ['todo', 'Fix Safari export', 1, 'DV'],
    ['doing', 'Record demo video', 2, 'MI'], ['doing', 'Offline sync tests', 1, 'DV'],
    ['done', 'Widget icon set', 3, 'AN'], ['done', 'Beta invite list', 2, 'MI'],
  ];
  const lists = Object.fromEntries($$('.col', board).map(c => [c.dataset.col, $('.col-list', c)]));
  function render() {
    Object.values(lists).forEach(l => { l.innerHTML = ''; });
    START.forEach(([col, t, p, who]) => {
      lists[col].insertAdjacentHTML('beforeend',
        `<div class="tcard" tabindex="0" data-p="${p}" aria-label="${esc(t)}, ${PR[p]} priority"><div class="title">${esc(t)}</div><div class="meta"><span class="prio p${p}">${PR[p]}</span><span class="who">${who}</span></div></div>`);
    });
    counts();
  }
  function counts() { $$('.col', board).forEach(c => { $('.n', c).textContent = $('.col-list', c).children.length; }); }
  function colName(card) { return $('h4', card.closest('.col')).firstChild.textContent.trim(); }
  function flip(mutate, dur = 450) {
    const cards = $$('.tcard', board);
    const first = new Map(cards.map(c => [c, c.getBoundingClientRect()]));
    mutate();
    cards.forEach(c => {
      const a = first.get(c), b = c.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if ((dx || dy) && !reduce) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: dur, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
    counts();
  }
  $('#sortBtn').addEventListener('click', () => {
    flip(() => Object.values(lists).forEach(l => [...l.children].sort((a, b) => a.dataset.p - b.dataset.p).forEach(c => l.appendChild(c))), 550);
    toast('Lark sorted every column by priority');
  });
  $('#resetBtn').addEventListener('click', () => { render(); toast('Board reset'); });

  let drag = null;
  function startDrag() {
    const { card } = drag;
    const r = card.getBoundingClientRect();
    drag.active = true;
    drag.ph = document.createElement('div');
    drag.ph.className = 'ph';
    drag.ph.style.height = r.height + 'px';
    card.after(drag.ph);
    card.style.width = r.width + 'px';
    card.style.left = r.left + 'px';
    card.style.top = r.top + 'px';
    card.classList.add('drag');
    document.body.appendChild(card);
    counts();
  }
  function onMove(e) {
    if (!drag) return;
    const dist = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy);
    if (!drag.active) {
      if (e.pointerType === 'mouse' && dist > 4) startDrag();
      else if (e.pointerType !== 'mouse' && dist > 10) { endDrag(); return; }
      if (!drag || !drag.active) return;
    }
    const { card } = drag;
    card.style.left = (e.clientX - drag.dx) + 'px';
    card.style.top = (e.clientY - drag.dy) + 'px';
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const list = under && under.closest('.col-list');
    $$('.col', board).forEach(c => c.classList.toggle('over', !!list && c.contains(list)));
    if (!list) return;
    const after = $$('.tcard', list).find(c => e.clientY < c.getBoundingClientRect().top + c.offsetHeight / 2);
    if (after) { if (after.previousElementSibling !== drag.ph) list.insertBefore(drag.ph, after); }
    else if (list.lastElementChild !== drag.ph) list.appendChild(drag.ph);
  }
  function endDrag() {
    if (!drag) return;
    clearTimeout(drag.timer);
    removeEventListener('pointermove', onMove);
    removeEventListener('pointerup', endDrag);
    removeEventListener('pointercancel', endDrag);
    if (drag.active) {
      const { card, ph } = drag;
      const from = card.getBoundingClientRect();
      ph.replaceWith(card);
      card.classList.remove('drag');
      card.removeAttribute('style');
      const to = card.getBoundingClientRect();
      if (!reduce) card.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) rotate(2.5deg)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.7,.2,1)' });
      $$('.col', board).forEach(c => c.classList.remove('over'));
      counts();
      if (drag.fromCol !== card.closest('.col')) toast(`Moved “${$('.title', card).textContent}” to ${colName(card)}`);
    }
    drag = null;
  }
  board.addEventListener('pointerdown', e => {
    const card = e.target.closest('.tcard');
    if (!card || e.button !== 0 || drag) return;
    const r = card.getBoundingClientRect();
    drag = { card, dx: e.clientX - r.left, dy: e.clientY - r.top, sx: e.clientX, sy: e.clientY, active: false, fromCol: card.closest('.col') };
    if (e.pointerType === 'mouse') e.preventDefault();
    else drag.timer = setTimeout(() => { if (drag && !drag.active) { startDrag(); if (navigator.vibrate) navigator.vibrate(10); } }, 280);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', endDrag);
    addEventListener('pointercancel', endDrag);
  });
  document.addEventListener('touchmove', e => { if (drag && drag.active) e.preventDefault(); }, { passive: false });
  board.addEventListener('contextmenu', e => { if (e.target.closest('.tcard')) e.preventDefault(); });
  board.addEventListener('keydown', e => {
    const card = e.target.closest('.tcard');
    if (!card) return;
    const cols = $$('.col-list', board), ci = cols.indexOf(card.parentElement);
    let moved = true;
    if (e.key === 'ArrowRight' && ci < cols.length - 1) flip(() => cols[ci + 1].appendChild(card));
    else if (e.key === 'ArrowLeft' && ci > 0) flip(() => cols[ci - 1].appendChild(card));
    else if (e.key === 'ArrowUp' && card.previousElementSibling) flip(() => card.after(card.previousElementSibling));
    else if (e.key === 'ArrowDown' && card.nextElementSibling) flip(() => card.before(card.nextElementSibling));
    else moved = false;
    if (e.key.startsWith('Arrow')) e.preventDefault();
    if (moved) { card.focus(); toast(`“${$('.title', card).textContent}” is in ${colName(card)}`); }
  });
  render();
}

/* ---------- IV. Insights: SVG chart drawn at real pixel size, KPI cards around it ---------- */
{
  const rnd = seeded(11);
  const DAYS = 180;
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const series = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(today); d.setDate(d.getDate() - (DAYS - 1 - i));
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    return { d, v: Math.max(1, Math.round((weekend ? 5 : 15) + i * 0.05 + (rnd() - 0.5) * 9)) };
  });
  const fig = $('#chartFig'), svg = $('#chart'), tip = $('#tip'), titleEl = $('#chartTitle');
  const fmt = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const WD = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  let range = 30, pts = [], animateNext = true, seen = false;

  function summary() {
    const cur = series.slice(-range), prev = series.slice(-2 * range, -range);
    const sum = a => a.reduce((s, x) => s + x.v, 0);
    const total = sum(cur), ptotal = sum(prev);
    const ch = Math.round(((total - ptotal) / ptotal) * 100);
    const best = cur.reduce((a, b) => (b.v > a.v ? b : a));
    const byWd = Array.from({ length: 7 }, (_, w) => { const xs = cur.filter(x => x.d.getDay() === w); return xs.length ? sum(xs) / xs.length : 0; });
    const topWd = byWd.indexOf(Math.max(...byWd));
    titleEl.textContent = `Your team finished ${Math.abs(ch)}% ${ch >= 0 ? 'more' : 'fewer'} tasks than in the ${range} days before`;
    $('#k1').innerHTML = `<small>Tasks finished</small><b>${total}<i class="${ch >= 0 ? 'up' : 'down'}">${ch >= 0 ? '↗' : '↘'} ${Math.abs(ch)}%</i></b>`;
    $('#k2').innerHTML = `<small>Daily average</small><b>${(total / range).toFixed(1)}<i style="color:var(--muted)">a day</i></b>`;
    $('#k3').innerHTML = `<small>Best day</small><b>${best.v}<i style="color:var(--muted)">${fmt(best.d)}</i></b>`;
    $('#k4').innerHTML = `<small>Busiest weekday</small><b>${WD[topWd]}</b>`;
  }
  function draw() {
    const W = fig.clientWidth, H = fig.clientHeight;
    if (!W || !H) return;
    const m = { t: 24, r: W < 520 ? 14 : 56, b: 34, l: 40 };
    const data = series.slice(-range);
    const max = Math.ceil(Math.max(...data.map(x => x.v)) / 10) * 10;
    const avg = data.reduce((s, x) => s + x.v, 0) / data.length;
    const X = i => m.l + (i * (W - m.l - m.r)) / (data.length - 1);
    const Y = v => m.t + (1 - v / max) * (H - m.t - m.b);
    pts = data.map((x, i) => ({ x: X(i), y: Y(x.v), ...x }));
    const line = 'M' + pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('L');
    const ticks = [0, max / 2, max];
    const nx = W < 520 ? 3 : range === 7 ? 7 : 5;
    const xi = Array.from({ length: nx }, (_, k) => Math.round((k * (data.length - 1)) / (nx - 1)));
    svg.innerHTML = `
      <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4757f0" stop-opacity=".24"/><stop offset="1" stop-color="#4757f0" stop-opacity="0"/></linearGradient></defs>
      ${ticks.map(v => `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${m.l - 10}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${xi.map(i => `<text x="${X(i)}" y="${H - 10}" text-anchor="${i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}">${fmt(data[i].d)}</text>`).join('')}
      <path d="${line}L${X(data.length - 1)},${Y(0)}L${m.l},${Y(0)}Z" fill="url(#ga)" class="area"/>
      <line class="avg" x1="${m.l}" x2="${W - m.r}" y1="${Y(avg)}" y2="${Y(avg)}"/>
      ${W >= 520 ? `<text x="${W - m.r + 8}" y="${Y(avg) + 4}">avg ${avg.toFixed(0)}</text>` : ''}
      <path class="line" d="${line}"/>
      <line class="cross" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}"/>
      <circle class="dot" r="5" cx="-20" cy="-20"/>`;
    if (animateNext && seen && !reduce) {
      animateNext = false;
      const path = $('.line', svg), len = path.getTotalLength();
      path.animate([{ strokeDasharray: `${len}`, strokeDashoffset: len }, { strokeDasharray: `${len}`, strokeDashoffset: 0 }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.2,1)' });
      $('.area', svg).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 200, fill: 'backwards' });
    }
  }
  function hover(e) {
    if (!pts.length) return;
    const r = fig.getBoundingClientRect(), x = e.clientX - r.left;
    let p = pts[0];
    for (const q of pts) if (Math.abs(q.x - x) < Math.abs(p.x - x)) p = q;
    fig.classList.add('hover');
    const cross = $('.cross', svg), dot = $('.dot', svg);
    cross.setAttribute('x1', p.x); cross.setAttribute('x2', p.x);
    dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
    tip.hidden = false;
    tip.innerHTML = `<b>${p.v} tasks</b>${p.d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`;
    const half = tip.offsetWidth / 2 + 6;
    tip.style.left = Math.min(r.width - half, Math.max(half, p.x)) + 'px';
    tip.style.top = Math.max(tip.offsetHeight + 20, p.y) + 'px';
  }
  fig.addEventListener('pointermove', hover);
  fig.addEventListener('pointerdown', hover);
  fig.addEventListener('pointerleave', () => { fig.classList.remove('hover'); tip.hidden = true; });
  $('#rangeSeg').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || +b.dataset.r === range) return;
    range = +b.dataset.r;
    $$('button', b.parentElement).forEach(x => x.setAttribute('aria-selected', String(x === b)));
    animateNext = true;
    summary(); draw();
  });
  $('#rangeSeg').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const bs = $$('button', e.currentTarget), i = bs.indexOf(document.activeElement);
    const n = bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length];
    n.focus(); n.click();
  });
  new ResizeObserver(draw).observe(fig);
  const chartObs = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !seen) { seen = true; animateNext = true; draw(); chartObs.disconnect(); }
  }, { threshold: 0.4 });
  chartObs.observe(fig);
  summary();
}

/* ---------- V. Automations: a token travels the flow ---------- */
{
  const flow = $('#flow'), wires = $('#wires'), nTrig = $('#nTrig'), nLark = $('#nLark');
  const outs = $$('.outs .node', flow), msg = $('#flowMsg'), logEl = $('#flowLog'), runBtn = $('#runFlow');
  const SAMPLES = [
    { m: 'The export button does nothing on Safari.', k: 'bug', out: 'Bug filed on the Bugs board' },
    { m: 'How do I invite a client to one space?', k: 'question', out: 'Lark replied with the guest access guide' },
    { m: 'A weekly email of finished work would be great.', k: 'idea', out: 'Idea added to the Ideas page' },
    { m: 'Widgets show yesterday’s tasks after midnight.', k: 'bug', out: 'Bug filed on the Bugs board' },
    { m: 'Is there a limit on file uploads?', k: 'question', out: 'Lark replied with the storage limits' },
    { m: 'Could boards have a calendar view?', k: 'idea', out: 'Idea added to the Ideas page' },
  ];
  let idx = 0, busy = false, autoRan = false;
  function wire(a, b) {
    const f = flow.getBoundingClientRect(), A = a.getBoundingClientRect(), B = b.getBoundingClientRect();
    if (B.left >= A.right - 2) {
      const x1 = A.right - f.left, y1 = A.top + A.height / 2 - f.top, x2 = B.left - f.left, y2 = B.top + B.height / 2 - f.top, c = (x2 - x1) / 2;
      return `M${x1},${y1} C${x1 + c},${y1} ${x2 - c},${y2} ${x2},${y2}`;
    }
    const x1 = A.left + A.width / 2 - f.left, y1 = A.bottom - f.top, x2 = B.left + B.width / 2 - f.left, y2 = B.top - f.top, c = (y2 - y1) / 2;
    return `M${x1},${y1} C${x1},${y1 + c} ${x2},${y2 - c} ${x2},${y2}`;
  }
  function drawWires() {
    wires.setAttribute('viewBox', `0 0 ${flow.clientWidth} ${flow.clientHeight}`);
    wires.innerHTML = `<path data-w="in" d="${wire(nTrig, nLark)}"/>` +
      outs.map(o => `<path data-w="${o.dataset.kind}" d="${wire(nLark, o)}"/>`).join('') +
      '<circle r="6" cx="-30" cy="-30" opacity="0"/>';
  }
  function travel(path) {
    return new Promise(res => {
      const len = path.getTotalLength(), dur = reduce ? 0 : 750, t0 = performance.now();
      const step = now => {
        const k = dur ? Math.min(1, (now - t0) / dur) : 1;
        const e = k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
        const pt = path.getPointAtLength(e * len), tok = $('circle', wires);
        if (tok) { tok.setAttribute('cx', pt.x); tok.setAttribute('cy', pt.y); tok.setAttribute('opacity', '1'); }
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
  }
  async function run() {
    if (busy) return;
    busy = true; runBtn.disabled = true;
    const s = SAMPLES[idx++ % SAMPLES.length];
    msg.textContent = `“${s.m}”`;
    nTrig.classList.add('hot');
    await sleep(reduce ? 0 : 450);
    await travel($('[data-w="in"]', wires));
    nTrig.classList.remove('hot');
    nLark.classList.add('hot');
    await sleep(reduce ? 0 : 650);
    nLark.classList.remove('hot');
    const path = $(`[data-w="${s.k}"]`, wires), out = outs.find(o => o.dataset.kind === s.k);
    path.classList.add('hot');
    await travel(path);
    out.classList.add('hot');
    const li = document.createElement('li');
    li.innerHTML = `<time>${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</time> `;
    li.append(s.out);
    logEl.appendChild(li);
    while (logEl.children.length > 3) logEl.firstElementChild.remove();
    await sleep(1300);
    out.classList.remove('hot');
    const p2 = $(`[data-w="${s.k}"]`, wires);
    if (p2) p2.classList.remove('hot');
    const tok = $('circle', wires);
    if (tok) tok.setAttribute('opacity', '0');
    busy = false; runBtn.disabled = false;
  }
  runBtn.addEventListener('click', run);
  new ResizeObserver(drawWires).observe(flow);
  const flowObs = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !autoRan) { autoRan = true; setTimeout(run, 600); flowObs.disconnect(); }
  }, { threshold: 0.6 });
  flowObs.observe(flow);
}

/* ---------- VI. Spaces: live theme studio ---------- */
{
  const ACCENTS = [['Larkspur', '#4757f0'], ['Pine', '#1e7f55'], ['Ember', '#d4541f'], ['Plum', '#8a3ffc'], ['Rose', '#d6336c'], ['Ochre', '#b7861a']];
  const app = $('#app'), tokens = $('#tokens'), radius = $('#radius'), radiusOut = $('#radiusOut'), sw = $('#swatches');
  const KEY = 'larkspur-arcadia-theme';
  let st = { accent: '#4757f0', radius: 12, density: 'cozy', mode: 'light' };
  try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* storage blocked: keep defaults */ }
  sw.innerHTML = ACCENTS.map(([n, c]) => `<button class="sw" type="button" style="--c:${c}" data-c="${c}" aria-label="${n}" aria-pressed="false"></button>`).join('');
  function apply() {
    app.style.setProperty('--a', st.accent);
    app.style.setProperty('--rad', st.radius + 'px');
    app.style.setProperty('--pad', st.density === 'compact' ? '6px' : '12px');
    app.dataset.mode = st.mode;
    radius.value = st.radius;
    radiusOut.textContent = st.radius + 'px';
    radius.style.setProperty('--p', (st.radius / 24) * 100 + '%');
    $$('.sw', sw).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === st.accent)));
    $$('#densitySeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === st.density)));
    $$('#modeSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === st.mode)));
    const name = (ACCENTS.find(a => a[1] === st.accent) || ['Custom'])[0];
    tokens.textContent = `/* Design team · ${name} */\n--space-accent: ${st.accent};\n--space-radius: ${st.radius}px;\n--space-row-padding: ${st.density === 'compact' ? 6 : 12}px;\n--space-mode: ${st.mode};`;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* ignore */ }
  }
  sw.addEventListener('click', e => { const b = e.target.closest('.sw'); if (b) { st.accent = b.dataset.c; apply(); } });
  radius.addEventListener('input', () => { st.radius = +radius.value; apply(); });
  $('#densitySeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.density = b.dataset.v; apply(); } });
  $('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.mode = b.dataset.v; apply(); } });
  $('#copyTokens').addEventListener('click', () => copy(tokens.textContent, 'Tokens'));
  apply();
}

/* ---------- VII. Mobile: swipeable phone screens ---------- */
{
  const scr = $('#phScreens'), dots = $('#phDots'), n = scr.children.length;
  dots.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
  const cur = () => Math.round(scr.scrollLeft / scr.clientWidth);
  const go = i => scr.scrollTo({ left: ((i + n) % n) * scr.clientWidth, behavior: smooth });
  scr.addEventListener('scroll', () => { const c = cur(); $$('i', dots).forEach((d, i) => d.classList.toggle('on', i === c)); }, { passive: true });
  $('#phPrev').addEventListener('click', () => go(cur() - 1));
  $('#phNext').addEventListener('click', () => go(cur() + 1));
  scr.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur() - 1); }
  });
}

/* ---------- VIII. Developer: tabs, tiny highlighter, sample run ---------- */
{
  const SNIPS = {
    JavaScript: `import { Larkspur } from "@larkspur/sdk";

const lark = new Larkspur(process.env.LARK_KEY);

// Create a task on the Launch board
const task = await lark.tasks.create({
  board: "launch",
  title: "Record the demo video",
  due: "2026-12-18",
  assignee: "mia"
});`,
    Python: `from larkspur import Larkspur
import os

lark = Larkspur(os.environ["LARK_KEY"])

# Create a task on the Launch board
task = lark.tasks.create(
    board="launch",
    title="Record the demo video",
    due="2026-12-18",
    assignee="mia",
)`,
    cURL: `curl https://api.larkspur.example/v3/tasks \\
  -H "Authorization: Bearer $LARK_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"board": "launch", "title": "Record the demo video",
       "due": "2026-12-18", "assignee": "mia"}'`,
  };
  const RE = /(\/\/.*|#.*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(import|from|const|await|new|return|as)\b|\b(\d+)\b/g;
  function highlight(code) {
    let out = '', last = 0;
    for (const m of code.matchAll(RE)) {
      out += esc(code.slice(last, m.index));
      const cls = m[1] ? 'tk-c' : m[2] ? 'tk-s' : m[3] ? 'tk-k' : 'tk-n';
      out += `<span class="${cls}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    return out + esc(code.slice(last));
  }
  const tabs = $('#codeTabs'), body = $('#codeBody'), out = $('#codeOut'), status = $('#codeStatus'), runBtn = $('#runCode');
  const names = Object.keys(SNIPS);
  let lang = names[0], runN = 0;
  tabs.innerHTML = names.map(n => `<button type="button" role="tab" aria-selected="${n === lang}" data-l="${n}">${n}</button>`).join('');
  function show(l) {
    lang = l;
    $$('button', tabs).forEach(b => { b.setAttribute('aria-selected', String(b.dataset.l === l)); b.tabIndex = b.dataset.l === l ? 0 : -1; });
    body.innerHTML = highlight(SNIPS[l]);
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.l); });
  tabs.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = names.indexOf(lang), nxt = names[(i + (e.key === 'ArrowRight' ? 1 : -1) + names.length) % names.length];
    show(nxt);
    $(`[data-l="${nxt}"]`, tabs).focus();
  });
  $('#copyCode').addEventListener('click', () => copy(SNIPS[lang], 'Code'));
  runBtn.addEventListener('click', async () => {
    const id = ++runN;
    runBtn.disabled = true;
    status.className = 'code-status';
    status.textContent = 'Sending request…';
    out.hidden = true;
    await sleep(reduce ? 0 : 650);
    if (id !== runN) return;
    const ms = 120 + Math.round(Math.random() * 90);
    status.className = 'code-status good';
    status.textContent = `201 Created · ${ms} ms (sample response)`;
    const json = JSON.stringify({
      id: 'task_' + Math.random().toString(36).slice(2, 8),
      board: 'launch', title: 'Record the demo video', status: 'todo',
      due: '2026-12-18', assignee: 'mia', created_at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
    }, null, 2);
    out.hidden = false;
    out.textContent = '';
    if (reduce) out.textContent = json;
    else for (let i = 0; i < json.length; i += 6) { if (id !== runN) return; out.textContent = json.slice(0, i + 6); await sleep(12); }
    runBtn.disabled = false;
  });
  show(lang);
}

/* ---------- Notify form ---------- */
{
  const form = $('#notifyForm'), email = $('#email'), err = $('#emailErr'), ok = $('#notifyOk');
  $('.chips', form).insertAdjacentHTML('beforeend', CHAPTERS.map(c =>
    `<label><input type="checkbox" name="area" value="${c.name}"><span>${c.name}<em>${c.n}</em></span></label>`).join(''));
  email.addEventListener('input', () => { if (email.getAttribute('aria-invalid')) { err.textContent = ''; email.removeAttribute('aria-invalid'); } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      err.textContent = v ? 'That email looks incomplete. Check the part after the @.' : 'Enter your work email first.';
      email.setAttribute('aria-invalid', 'true');
      ok.hidden = true;
      email.focus();
      return;
    }
    err.textContent = '';
    email.removeAttribute('aria-invalid');
    const areas = $$('input[name=area]:checked', form).map(i => i.value);
    const list = areas.length ? (Intl.ListFormat ? new Intl.ListFormat('en', { type: 'conjunction' }).format(areas) : areas.join(', ')) : '';
    ok.hidden = false;
    ok.textContent = `Looks good. In the real product, ${v} would get one email${list ? ` about ${list}` : ''} when the Summer ’26 Edition is live. This demo keeps nothing, so no email will come.`;
  });
}

/* ---------- start ---------- */
setActive(null);
onScroll();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(onScroll);
})();
