'use strict';

/* =========================================================
   1. DATA ACCESS (Phase 2: change only these functions)
   ========================================================= */

async function getCatalog() {
  return CATALOG;
}

async function getResources({ program, branch, semester } = {}) {
  return RESOURCES.filter((r) =>
    (!program || r.program === program) &&
    (!branch || r.branch === branch || r.branch === 'Common') &&
    (!semester || r.semester === semester));
}

async function getSubjects(programId, branchId, semester) {
  const catalog = await getCatalog();
  const program = catalog[programId];
  const listed = SUBJECTS[programId]?.[branchId]?.[semester] || [];
  const items = await getResources({ program: program.code, branch: program.branches[branchId].name, semester });
  const subjects = new Map();
  // Subjects that have files but aren't listed are added too, so no upload gets hidden
  [...listed, ...items.map((r) => r.subject)].forEach((name) => {
    const slug = slugify(name);
    if (!subjects.has(slug)) subjects.set(slug, { name, slug, files: 0 });
  });
  items.forEach((r) => subjects.get(slugify(r.subject)).files++);
  return [...subjects.values()];
}

async function getFolderLink(program, branch, semester) {
  return BULK_FOLDERS[`${program} - ${branch} - Sem ${semester}`] || null;
}

/* =========================================================
   2. HELPERS
   ========================================================= */

const $ = (id) => document.getElementById(id);

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

const slugify = (text) => String(text).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const CONTRIBUTE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSf0wd3WBlP9x0lXOk2wLVLZjZxzsCm6AI2GwGd1OitwuL7xyg/viewform?usp=dialog'; // your Google Form link goes between the quotes

const ICONS = {
  ug: '🎓', pg: '🔬', aerospace: '🚀', avionics: '📡', 'dual-degree': '🔗',
  aerodynamics: '✈️', 'thermal-propulsion': '🔥', 'control-systems': '🎛️', 'ml-computing': '🧠'
};

const PREVIEWS = {
  ug: 'Aerospace • Avionics • Dual Degree',
  pg: 'Aerodynamics • Thermal • Control • ML'
};

const countLabel = (n) => `${n} resource${n === 1 ? '' : 's'}`;

const badge = (text) => `<span class="rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">${escapeHtml(text)}</span>`;

const linkCard = (href, title, icon, badges) => `
  <a href="${href}" class="group block rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-500 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-500">
    <span class="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-xl font-bold dark:bg-zinc-800" aria-hidden="true">${escapeHtml(icon)}</span>
    <span class="block text-lg font-bold">${escapeHtml(title)}</span>
    <span class="mt-3 flex flex-wrap gap-2">${badges.map(badge).join('')}</span>
  </a>`;

function fileUrls(link) {
  if (!/^https:\/\//.test(link)) return null;
  const match = link.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]+)/);
  if (!match) return { preview: link, download: link };
  return {
    preview: `https://drive.google.com/file/d/${match[1]}/preview`,
    download: `https://drive.google.com/uc?export=download&id=${match[1]}`
  };
}

function resourceCard(r) {
  const urls = fileUrls(r.driveLink);
  const actions = urls
    ? `<a href="${escapeHtml(urls.preview)}" target="_blank" rel="noopener" class="flex-1 rounded-lg border border-slate-300 py-2 text-center dark:border-zinc-700">Preview</a>
       <a href="${escapeHtml(urls.download)}" target="_blank" rel="noopener" class="flex-1 rounded-lg bg-indigo-600 py-2 text-center text-white hover:bg-indigo-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300">Download</a>`
    : '<span class="flex-1 rounded-lg border border-dashed border-slate-300 py-2 text-center text-slate-500 dark:border-zinc-700">Sample entry, no file yet</span>';
  return `
    <article class="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div class="mb-3 flex flex-wrap gap-2">${r.type === 'Test' ? '<span class="rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">Test</span>' : badge(r.type)}<span class="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">${escapeHtml(r.year || 'Year N/A')}</span></div>
      <h3 class="font-bold">${escapeHtml(r.title)}</h3>
      <p class="mb-4 mt-1 text-sm text-slate-600 dark:text-zinc-400">${escapeHtml(r.subject)} · ${escapeHtml(r.program)} · ${escapeHtml(r.branch)}  · Sem ${escapeHtml(r.semester)}</p>
      <div class="mt-auto flex gap-2 text-sm font-medium">${actions}</div>
    </article>`;
}

const page = (title, cards) => `
  <h1 class="mb-5 text-2xl font-extrabold sm:text-3xl">${escapeHtml(title)}</h1>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">${cards}</div>`;

/* =========================================================
   3. ROUTER
   ========================================================= */

/** "#/ug/avionics/3" -> validated route, or null if the address is wrong. */
function parseRoute(hash, catalog) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts.length > 4) return null;
  const [programId, branchId, semesterText, subjectSlug] = parts;
  const route = { programId, branchId };

  if (!programId) return route;
  if (!own(catalog, programId)) return null;
  route.program = catalog[programId];

  if (!branchId) return route;
  if (!own(route.program.branches, branchId)) return null;
  route.branch = route.program.branches[branchId];

  if (!semesterText) return route;
  const semester = Number(semesterText);
  if (!/^\d+$/.test(semesterText) || semester < 1 || semester > route.branch.semesters) return null;
  route.semester = semester;
  route.subjectSlug = subjectSlug;
  return route;
}

function renderBreadcrumbs(route) {
  const crumbs = [['Home', '#/']];
  if (route?.program) crumbs.push([route.program.code, `#/${route.programId}`]);
  if (route?.branch) crumbs.push([route.branch.name, `#/${route.programId}/${route.branchId}`]);
  if (route?.semester) crumbs.push([`Semester ${route.semester}`, `#/${route.programId}/${route.branchId}/${route.semester}`]);
  if (route?.subject) crumbs.push([route.subject.name, `#/${route.programId}/${route.branchId}/${route.semester}/${route.subject.slug}`]);
  if (route?.extra) crumbs.push([route.extra, `#/${route.extraId}`]);

  $('breadcrumbs').innerHTML = `<ol class="flex flex-wrap items-center gap-2">${crumbs.map(([label, href], i) => {
    const last = i === crumbs.length - 1;
    const item = last
      ? `<span aria-current="page" class="font-semibold">${escapeHtml(label)}</span>`
      : `<a href="${href}" class="text-indigo-600 hover:underline dark:text-zinc-100">${escapeHtml(label)}</a>`;
    return `<li class="flex items-center gap-2">${item}${last ? '' : '<span aria-hidden="true">&gt;</span>'}</li>`;
  }).join('')}</ol>`;
}

/* =========================================================
   4. PAGES (basic for now; Days 2 and 3 replace these)
   ========================================================= */

async function homePage(catalog) {
  const latest = (await getResources())
    .slice()
    .sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || ''))
    .slice(0, 3);

  const programs = Object.entries(catalog).map(([id, p]) => `
    <a href="#/${id}" class="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-500 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-500">
      <span class="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-indigo-50 text-2xl dark:bg-zinc-800" aria-hidden="true">${ICONS[id]}</span>
      <span class="block text-xl font-bold">${escapeHtml(p.name)}</span>
      <span class="mt-1 block text-sm text-slate-600 dark:text-zinc-400">${escapeHtml(PREVIEWS[id])}</span>
      <span class="mt-4 block text-sm font-semibold text-indigo-600 transition group-hover:translate-x-1 dark:text-zinc-100">Explore Branches →</span>
    </a>`).join('');

  return `
    <section class="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white px-5 py-10 text-center dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-900 sm:px-10">
      ${badge('IIST Student Resource Portal')}
      <h1 class="mx-auto mt-4 max-w-2xl text-3xl font-extrabold sm:text-4xl">All Your Notes, PYQs &amp; Syllabus in One Place</h1>
      <p class="mt-3 text-slate-600 dark:text-zinc-400">Find study material for every IIST program, branch and semester.</p>
      <input id="globalSearch" type="search" autocomplete="off" aria-label="Search all resources" placeholder="Search subject, title, branch or type..." class="mx-auto mt-6 block w-full max-w-xl rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:ring-zinc-400">
    </section>

    <div id="searchResults" class="mt-6 hidden"></div>

    <div id="homeRest">
      <div class="mt-6 grid gap-4 sm:grid-cols-2">${programs}</div>

      <h2 class="mb-4 mt-10 text-xl font-bold">Recently Added Resources</h2>
      <div class="grid gap-4 md:grid-cols-3">${latest.map(resourceCard).join('')}</div>

      <section id="about" class="mt-10 scroll-mt-20 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 class="mb-5 text-xl font-bold">About IIST Study Hub</h2>
        <div class="grid gap-6 md:grid-cols-2">
          <div>
            <h3 class="font-semibold">Why This Portal Exists</h3>
            <p class="mt-2 text-sm leading-6 text-slate-600 dark:text-zinc-400">Built for students of the Indian Institute of Space Science and Technology (IIST) to easily access organized lecture notes, Mid-Sem and End-Sem previous year papers, and syllabi across UG and PG programs, without digging through scattered Drive links or WhatsApp groups.</p>
          </div>
          <div>
            <h3 class="font-semibold">How Students Can Help</h3>
            <p class="mb-4 mt-2 text-sm leading-6 text-slate-600 dark:text-zinc-400">Batchmates and seniors, share your notes and papers so the archive grows every semester.</p>
            <a href="#/contribute" data-contribute class="inline-block rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300">Contribute Notes</a>
          </div>
        </div>
      </section>
    </div>`;
}

function contributePage() {
  return `
    <section class="max-w-2xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h1 class="text-2xl font-extrabold">Contribute Notes</h1>
      <p class="mt-3 text-slate-600 dark:text-zinc-400">Send your PDF to the person who maintains this portal, with these details:</p>
      <ul class="mt-3 list-disc pl-5 text-sm leading-7">
        <li>Program, branch and semester</li>
        <li>Subject and title</li>
        <li>Type: Notes, Mid-Sem PYQ, End-Sem PYQ, Test or Syllabus</li>
        <li>Exam year, for question papers</li>
      </ul>
    </section>`;
}

async function programPage({ programId, program }) {
  const cards = await Promise.all(Object.entries(program.branches).map(async ([id, b]) => {
    const items = await getResources({ program: program.code, branch: b.name });
    const count = items.filter((r) => r.semester <= b.semesters).length;
    return linkCard(`#/${programId}/${id}`, b.label, ICONS[id] || '📘', [`${b.semesters} semesters`, countLabel(count)]);
  }));
  return page(`${program.name} branches`, cards.join(''));
}

async function branchPage({ programId, branchId, program, branch }) {
  const items = await getResources({ program: program.code, branch: branch.name });
  const cards = Array.from({ length: branch.semesters }, (_, i) => {
    const count = items.filter((r) => r.semester === i + 1).length;
    return linkCard(`#/${programId}/${branchId}/${i + 1}`, `Semester ${i + 1}`, `S${i + 1}`, [countLabel(count)]);
  }).join('');
  return page(branch.label, cards);
}

const contributeButton = '<a href="#/contribute" data-contribute class="mt-4 inline-block rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Contribute Notes</a>';

const emptyState = (message) => `
  <div class="rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
    <p class="text-slate-600 dark:text-slate-400">${escapeHtml(message)}</p>
    ${contributeButton}
  </div>`;

async function semesterPage({ programId, branchId, branch, semester }) {
  const subjects = await getSubjects(programId, branchId, semester);
  const rows = subjects.map((s) => `
    <li>
      <a href="#/${programId}/${branchId}/${semester}/${s.slug}" class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <span class="flex-1 font-bold">${escapeHtml(s.name)}</span>
        <span>${badge(s.files ? `${s.files} File${s.files === 1 ? '' : 's'}` : 'Coming Soon')}</span>
        <span class="text-sm font-semibold text-indigo-600 dark:text-indigo-400">View Materials →</span>
      </a>
    </li>`).join('');

  return `
    <h1 class="mb-5 text-2xl font-extrabold sm:text-3xl">${escapeHtml(branch.label)}: Semester ${semester}</h1>
    ${rows ? `<ul class="space-y-3">${rows}</ul>` : emptyState('No subjects listed for this semester yet.')}`;
}

const TYPE_TABS = [['All', 'All'], ['Notes', 'Notes'], ['Mid-Sem', 'Mid-Sem PYQ'], ['End-Sem', 'End-Sem PYQ'], ['Test', 'Test'], ['Syllabus', 'Syllabus']];

async function subjectPage({ program, branch, semester, subject }) {
  const items = (await getResources({ program: program.code, branch: branch.name, semester }))
    .filter((r) => slugify(r.subject) === subject.slug)
    .sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
  const folder = await getFolderLink(program.code, branch.name, semester);

  const tabs = TYPE_TABS.map(([label, type]) => `<button type="button" data-filter="${type}" aria-pressed="${type === 'All'}" class="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium aria-pressed:border-indigo-600 aria-pressed:bg-indigo-600 aria-pressed:text-white dark:border-slate-700">${label}</button>`).join('');

  const folderButton = folder && /^https:\/\//.test(folder)
    ? `<a href="${escapeHtml(folder)}" target="_blank" rel="noopener" class="rounded-xl border border-indigo-600 px-4 py-2 text-center text-sm font-semibold text-indigo-600 dark:text-indigo-400">📁 Semester ${semester} Drive Folder</a>`
    : '<span class="rounded-xl border border-dashed border-slate-300 px-4 py-2 text-center text-sm text-slate-500 dark:border-slate-700">📁 Drive folder not added yet</span>';

  const cards = items.map((r) => `
    <div class="grid" data-item data-type="${escapeHtml(r.type)}" data-text="${escapeHtml(`${r.title} ${r.type} ${r.year || ''}`.toLowerCase())}">${resourceCard(r)}</div>`).join('');

  return `
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-extrabold sm:text-3xl">${escapeHtml(subject.name)}</h1>
      <button type="button" data-share class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-zinc-700 dark:hover:bg-zinc-800">🔗 Share</button>
    </div>
    <div class="mb-4 flex flex-col gap-3 sm:flex-row">
      <input id="subjectSearch" type="search" autocomplete="off" aria-label="Search this subject" placeholder="Search title, type or year..." class="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950">
      ${folderButton}
    </div>
    <div class="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by type">${tabs}</div>
    ${items.length
      ? `<div class="grid gap-4 md:grid-cols-3">${cards}</div><p id="noMatch" class="hidden text-slate-500">No files match this filter.</p>`
      : emptyState('Coming soon. No files for this subject yet.')}`;
}

function applySubjectFilters() {
  const type = document.querySelector('[data-filter][aria-pressed="true"]').dataset.filter;
  const words = $('subjectSearch').value.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  document.querySelectorAll('[data-item]').forEach((item) => {
    const match = (type === 'All' || item.dataset.type === type) && words.every((word) => item.dataset.text.includes(word));
    item.classList.toggle('hidden', !match);
    if (match) shown++;
  });
  $('noMatch')?.classList.toggle('hidden', shown > 0);
}

const notFoundPage = () =>
  '<h1 class="text-2xl font-bold">Page not found</h1><a href="#/" class="mt-3 inline-block text-indigo-600 underline dark:text-zinc-100">Go to Home</a>';

let renderId = 0;

async function renderRoute() {
  const id = ++renderId;
  const catalog = await getCatalog();
  const section = window.location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  let route;
  let html;

  if (section === 'about') {
    route = { extra: 'About', extraId: 'about' };
    html = await homePage(catalog);
  } else if (section === 'contribute') {
    route = { extra: 'Contribute', extraId: 'contribute' };
    html = contributePage();
  } else {
    route = parseRoute(window.location.hash, catalog);
    if (route?.subjectSlug) {
      const subjects = await getSubjects(route.programId, route.branchId, route.semester);
      route.subject = subjects.find((s) => s.slug === route.subjectSlug);
      if (!route.subject) route = null;
    }
    if (!route) html = notFoundPage();
    else if (route.subject) html = await subjectPage(route);
    else if (route.semester) html = await semesterPage(route);
    else if (route.branch) html = await branchPage(route);
    else if (route.program) html = await programPage(route);
    else html = await homePage(catalog);
  }

  if (id !== renderId) return; // a newer navigation already started
  renderBreadcrumbs(route);
  $('view').innerHTML = html;
  applyContributeLinks();
  setActiveNav(section.split('/')[0] || 'home');
  if (section === 'about') $('about').scrollIntoView();
  else window.scrollTo(0, 0);
}

/* =========================================================
   5. THEME AND START
   ========================================================= */

function updateThemeButton() {
  const dark = document.documentElement.classList.contains('dark');
  $('themeToggle').textContent = dark ? '☀️ Light' : '🌙 Dark';
  $('themeToggle').setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
}

$('themeToggle').addEventListener('click', () => {
  const dark = document.documentElement.classList.toggle('dark');
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) { /* storage blocked */ }
  updateThemeButton();
});

function setActiveNav(key) {
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === key) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function applyContributeLinks() {
  if (!CONTRIBUTE_FORM_URL) return;
  document.querySelectorAll('[data-contribute]').forEach((link) => {
    link.href = CONTRIBUTE_FORM_URL;
    link.target = '_blank';
    link.rel = 'noopener';
  });
}

const desktop = window.matchMedia('(min-width: 1024px)');

function syncToggle() {
  const open = desktop.matches
    ? !document.documentElement.classList.contains('sidebar-collapsed')
    : !$('sidebar').classList.contains('-translate-x-full');
  $('menuToggle').setAttribute('aria-expanded', String(open));
}

function setMenu(open) {
  $('sidebar').classList.toggle('-translate-x-full', !open);
  $('sidebar').classList.toggle('invisible', !open);
  $('overlay').classList.toggle('hidden', !open);
  syncToggle();
}

$('menuToggle').addEventListener('click', () => {
  if (desktop.matches) {
    const collapsed = document.documentElement.classList.toggle('sidebar-collapsed');
    try { localStorage.setItem('sidebar', collapsed ? 'collapsed' : 'expanded'); } catch (e) { /* storage blocked */ }
    syncToggle();
  } else {
    setMenu(true);
    $('menuClose').focus();
  }
});
$('menuClose').addEventListener('click', () => { setMenu(false); $('menuToggle').focus(); });
desktop.addEventListener('change', () => setMenu(false));
syncToggle();

$('overlay').addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

$('sidebar').addEventListener('click', (e) => {
  const link = e.target.closest('a');
  if (!link) return;
  setMenu(false);
  // Same hash means no hashchange event, so scroll to About by hand
  if (link.getAttribute('href') === '#/about' && window.location.hash === '#/about') {
    e.preventDefault();
    renderRoute();
  }
});

$('view').addEventListener('click', async (e) => {
  const button = e.target.closest('[data-share]');
  if (!button) return;
  const url = window.location.href;
  const title = `${button.previousElementSibling.textContent} | IIST Study Hub`;
  try {
    if (navigator.share) {
      await navigator.share({ title, url });
    } else {
      await navigator.clipboard.writeText(url);
      button.textContent = '✅ Link copied';
    }
  } catch (err) {
    if (err.name !== 'AbortError') window.prompt('Copy this link:', url);
  }
});

$('view').addEventListener('click', (e) => {
  const tab = e.target.closest('[data-filter]');
  if (!tab) return;
  document.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === tab)));
  applySubjectFilters();
});

$('view').addEventListener('input', (e) => {
  if (e.target.id === 'subjectSearch') applySubjectFilters();
});

let searchId = 0;

$('view').addEventListener('input', async (e) => {
  if (e.target.id !== 'globalSearch') return;
  const id = ++searchId;
  const words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
  const all = await getResources();
  if (id !== searchId || !$('searchResults')) return;

  const matches = all.filter((r) => {
    const text = `${r.title} ${r.subject} ${r.type} ${r.program} ${r.branch} sem ${r.semester} ${r.year || ''}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  $('searchResults').classList.toggle('hidden', !words.length);
  $('homeRest').classList.toggle('hidden', words.length > 0);
  $('searchResults').innerHTML = !words.length ? '' : `
    <p class="mb-3 text-sm text-slate-500">${countLabel(matches.length)} found</p>
    <div class="grid gap-4 md:grid-cols-3">${matches.map(resourceCard).join('')}</div>`;
});

const adminForm = $('adminForm');
const field = (name) => adminForm.elements.namedItem(name);

async function fillBranches() {
  const catalog = await getCatalog();
  const program = Object.values(catalog).find((p) => p.code === field('program').value);
  const names = [...Object.values(program.branches).map((b) => b.name), 'Common'];
  field('branch').innerHTML = names.map((n) => `<option>${escapeHtml(n)}</option>`).join('');
  field('semester').max = Math.max(...Object.values(program.branches).map((b) => b.semesters));
}

$('adminOpen').addEventListener('click', async () => {
  const catalog = await getCatalog();
  setMenu(false);
  adminForm.reset();
  $('adminOutput').value = '';
  $('adminCopy').textContent = 'Copy';
  field('program').innerHTML = Object.values(catalog).map((p) => `<option>${escapeHtml(p.code)}</option>`).join('');
  await fillBranches();
  $('adminModal').showModal();
});

$('adminClose').addEventListener('click', () => $('adminModal').close());
field('program').addEventListener('change', fillBranches);

adminForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const quote = (s) => `'${String(s).trim().replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const value = (name) => field(name).value;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  $('adminOutput').value = `  { program: ${quote(value('program'))}, branch: ${quote(value('branch'))}, semester: ${Number(value('semester'))}, subject: ${quote(value('subject'))}, title: ${quote(value('title'))}, type: ${quote(value('type'))}, year: ${value('year') ? quote(value('year')) : null}, driveLink: ${quote(value('driveLink'))}, addedAt: ${quote(today)} },`;
  $('adminCopy').textContent = 'Copy';
});

$('adminCopy').addEventListener('click', async () => {
  if (!$('adminOutput').value) return;
  try {
    await navigator.clipboard.writeText($('adminOutput').value);
    $('adminCopy').textContent = 'Copied!';
  } catch (err) {
    $('adminOutput').select();
    $('adminCopy').textContent = 'Press Ctrl+C';
  }
});

window.addEventListener('hashchange', renderRoute);
$('year').textContent = new Date().getFullYear();
updateThemeButton();
renderRoute();
