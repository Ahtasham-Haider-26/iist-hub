'use strict';

/* =========================================================
   1. SETTINGS
   ========================================================= */

// This only hides the admin form. Anyone can read it in the source,
// so never reuse a real password here.
const ADMIN_PASSWORD = 'haider@123';

const TYPES = { Notes: 'Notes', PYQ: 'Previous Year Papers', Syllabus: 'Syllabus' };
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

/* =========================================================
   2. YOUR DATA
   link: a Google Drive share link, a direct PDF URL, or a path
   such as "pdfs/unit1.pdf". Use "sample" for a dummy PDF.
   type: "Notes", "PYQ" or "Syllabus".
   Delete the sample entries once you add your own.
   ========================================================= */

const RESOURCES = [
  // PASTE NEW ENTRIES BELOW THIS LINE
  { "title": "Data Structures: Trees and Graphs", "subject": "Data Structures", "branch": "CSE", "semester": 3, "type": "Notes", "link": "sample" },
  { "title": "DBMS End Semester Paper 2025", "subject": "Database Management Systems", "branch": "CSE", "semester": 4, "type": "PYQ", "link": "sample" },
  { "title": "Operating Systems Syllabus", "subject": "Operating Systems", "branch": "CSE", "semester": 4, "type": "Syllabus", "link": "sample" },
  { "title": "Digital Electronics Unit 1", "subject": "Digital Electronics", "branch": "ECE", "semester": 3, "type": "Notes", "link": "sample" },
  { "title": "Signals and Systems Paper 2024", "subject": "Signals and Systems", "branch": "ECE", "semester": 4, "type": "PYQ", "link": "sample" },
  { "title": "Thermodynamics Formula Notes", "subject": "Thermodynamics", "branch": "ME", "semester": 3, "type": "Notes", "link": "sample" },
  { "title": "Structural Analysis Paper 2025", "subject": "Structural Analysis", "branch": "CE", "semester": 5, "type": "PYQ", "link": "sample" },
  { "title": "Engineering Mathematics I Notes", "subject": "Mathematics", "branch": "Common", "semester": 1, "type": "Notes", "link": "sample" },
  {"title":"Gate Syllabus","subject":"Aerospace","branch":"Common","semester":8,"type":"Syllabus","link":"https://drive.google.com/file/d/1t1Ns5k9tx1ck_HK2TC8xDvasIBuUUYFt/view?usp=drive_link"},
];

/* =========================================================
   3. HELPERS
   ========================================================= */

const $ = (id) => document.getElementById(id);

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const storage = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* storage blocked */ } }
};

/** Builds a tiny one-page PDF so the sample entries work without any hosting. */
function makeSamplePdf(title) {
  const clean = title.replace(/[^\x20-\x7E]/g, ' ').replace(/[\\()]/g, '\\$&');
  const stream = `BT /F1 18 Tf 50 780 Td (${clean}) Tj 0 -30 Td /F1 12 Tf (Sample PDF. Replace this entry with your Google Drive link.) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const offset = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => { pdf += `${String(o).padStart(10, '0')} 00000 n \n`; });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
}

/**
 * Turns a link into { preview, download, open }.
 * Returns null if the link cannot be used.
 */
function resolveLink(raw, title = 'Sample') {
  const link = String(raw || '').trim();
  if (!link) return null;

  if (link === 'sample') {
    const url = makeSamplePdf(title);
    return { preview: url, download: url, open: url, isSample: true };
  }

  let url;
  try { url = new URL(link, window.location.href); } catch (e) { return null; }
  const host = url.hostname;

  if (host === 'drive.google.com' || host === 'docs.google.com') {
    if (url.pathname.includes('/folders/')) return null; // folders cannot be previewed

    const match = url.pathname.match(/\/d\/([\w-]{10,})/);
    const id = match ? match[1] : url.searchParams.get('id');
    if (!id || !/^[\w-]{10,}$/.test(id)) return null;

    const key = url.searchParams.get('resourcekey');
    const extra = key ? `resourcekey=${encodeURIComponent(key)}` : '';

    // Native Google Docs / Slides / Sheets
    const native = url.pathname.match(/^\/(document|presentation|spreadsheets)\//);
    if (native) {
      const base = `https://docs.google.com/${native[1]}/d/${id}`;
      const download = native[1] === 'presentation' ? `${base}/export/pdf` : `${base}/export?format=pdf`;
      return { preview: `${base}/preview`, download, open: link };
    }

    return {
      preview: `https://drive.google.com/file/d/${id}/preview${extra ? '?' + extra : ''}`,
      download: `https://drive.google.com/uc?export=download&id=${id}${extra ? '&' + extra : ''}`,
      open: `https://drive.google.com/file/d/${id}/view${extra ? '?' + extra : ''}`
    };
  }

  // Direct PDF file (hosted elsewhere or inside your own repository)
  const sameSite = url.protocol === window.location.protocol && url.host === window.location.host;
  if ((url.protocol === 'https:' || sameSite) && url.pathname.toLowerCase().endsWith('.pdf')) {
    return { preview: url.href, download: url.href, open: url.href, isDirect: true };
  }
  return null;
}

function fillSelect(select, options, allLabel) {
  const current = select.value;
  const all = allLabel ? [['', allLabel]] : [];
  select.innerHTML = all.concat(options)
    .map(([value, label]) => `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`)
    .join('');
  if ([...select.options].some((o) => o.value === current)) select.value = current;
}

const branches = () => [...new Set(RESOURCES.map((r) => r.branch))].sort();

/* =========================================================
   4. FILTERING AND CARDS
   ========================================================= */

const BADGES = {
  Notes: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
  PYQ: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  Syllabus: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
};

function getFiltered() {
  const words = $('search').value.toLowerCase().split(/\s+/).filter(Boolean);
  const branch = $('branchFilter').value;
  const semester = $('semesterFilter').value;
  const type = $('typeFilter').value;

  return RESOURCES
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      const text = `${item.title} ${item.subject}`.toLowerCase();
      return words.every((w) => text.includes(w)) &&
        (!branch || item.branch === branch) &&
        (!semester || String(item.semester) === semester) &&
        (!type || item.type === type);
    });
}

function render() {
  const results = getFiltered();

  $('cards').innerHTML = results.map(({ item, index }) => `
    <article class="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-400 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500">
      <div class="flex items-center justify-between gap-2">
        <span class="rounded-full px-3 py-1 text-xs font-semibold ${BADGES[item.type] || BADGES.Notes}">${escapeHtml(TYPES[item.type] || item.type)}</span>
        <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Sem ${escapeHtml(item.semester)}</span>
      </div>
      <h3 class="mt-3 break-words text-lg font-bold leading-snug">${escapeHtml(item.title)}</h3>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">${escapeHtml(item.subject)} · ${escapeHtml(item.branch)}</p>
      <div class="mt-auto flex gap-2 pt-4">
        <button type="button" data-view="${index}" class="flex-1 rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">View</button>
        <button type="button" data-download="${index}" class="flex-1 rounded-xl border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">Download</button>
      </div>
    </article>`).join('');

  $('emptyState').classList.toggle('hidden', results.length > 0);
  $('resultCount').textContent = `${results.length} of ${RESOURCES.length} files`;
}

/* =========================================================
   5. PDF VIEWER AND DOWNLOAD
   ========================================================= */

let activeBlob = null;

const safeFileName = (title) => title.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() + '.pdf';

function setDownloadAttributes(anchor, links, title) {
  anchor.href = links.download;
  if (links.isSample || links.isDirect) anchor.setAttribute('download', safeFileName(title));
  else anchor.removeAttribute('download');
}

function downloadItem(item) {
  const links = resolveLink(item.link, item.title);
  if (!links) return alert('This link is invalid. Please tell the site admin.');
  const a = document.createElement('a');
  setDownloadAttributes(a, links, item.title);
  a.target = '_blank';
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (links.isSample) setTimeout(() => URL.revokeObjectURL(links.download), 60000);
}

function openViewer(item) {
  const links = resolveLink(item.link, item.title);
  if (!links) return alert('This link is invalid. Please tell the site admin.');

  $('viewerTitle').textContent = item.title;
  setDownloadAttributes($('viewerDownload'), links, item.title);
  $('viewerOpen').href = links.open;

  const body = $('viewerBody');
  body.innerHTML = '';

  // Many phone browsers cannot show a raw PDF inside a page (Drive previews are fine).
  if ((links.isSample || links.isDirect) && navigator.pdfViewerEnabled === false) {
    body.innerHTML = '<p class="p-8 text-center">Your browser cannot preview this file here. Tap <b>Download</b> to open it.</p>';
  } else {
    const frame = document.createElement('iframe');
    frame.src = links.preview;
    frame.title = item.title;
    frame.className = 'h-full w-full border-0';
    frame.allow = 'fullscreen';
    body.appendChild(frame);
  }

  if (links.isSample) activeBlob = links.preview;
  $('viewerModal').showModal();
}

function cleanUpViewer() {
  $('viewerBody').innerHTML = '';
  if (activeBlob) {
    const old = activeBlob;
    activeBlob = null;
    setTimeout(() => URL.revokeObjectURL(old), 60000);
  }
}

/* =========================================================
   6. SECRET ADMIN PANEL
   ========================================================= */

const QUEUE_KEY = 'adminQueue';
let unlocked = false;
let queue = [];
try { queue = JSON.parse(storage.get(QUEUE_KEY)) || []; } catch (e) { queue = []; }
if (!Array.isArray(queue)) queue = [];

function openAdmin() {
  if (document.querySelector('dialog[open]')) return;
  if (unlocked) return showAdminPanel();
  $('loginForm').reset();
  $('loginError').classList.add('hidden');
  $('loginModal').showModal();
  $('password').focus();
}

function showAdminPanel() {
  $('branchList').innerHTML = branches().map((b) => `<option value="${escapeHtml(b)}"></option>`).join('');
  setMessage('');
  updateSnippet();
  $('adminModal').showModal();
}

function setMessage(text, isError = false) {
  const el = $('adminMessage');
  el.textContent = text;
  el.className = `text-sm sm:col-span-2 ${isError ? 'text-red-600' : 'text-emerald-600'}`;
}

function updateSnippet() {
  // Every line ends with a comma so it can sit above the existing entries.
  $('snippet').value = queue.map((entry) => `  ${JSON.stringify(entry)},`).join('\n');
  storage.set(QUEUE_KEY, JSON.stringify(queue));
}

function addEntry(event) {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form));
  const entry = {
    title: data.title.trim(),
    subject: data.subject.trim(),
    branch: data.branch.trim(),
    semester: Number(data.semester),
    type: data.type,
    link: data.link.trim()
  };

  if (!entry.title || !entry.subject || !entry.branch) {
    return setMessage('Title, subject and branch cannot be blank.', true);
  }
  if (entry.link === 'sample' || !resolveLink(entry.link)) {
    return setMessage('Use a Google Drive FILE link (not a folder) or a .pdf link.', true);
  }
  if (queue.concat(RESOURCES).some((r) => r.link === entry.link)) {
    return setMessage('That link has already been added.', true);
  }

  queue.push(entry);
  updateSnippet();
  form.elements.title.value = '';
  form.elements.link.value = '';
  form.elements.title.focus();
  setMessage(`Added. ${queue.length} new ${queue.length === 1 ? 'entry' : 'entries'} in the snippet.`);
}

function testLink() {
  const links = resolveLink($('adminForm').elements.link.value);
  if (!links || links.isSample) return setMessage('That link is not a usable Drive file or PDF link.', true);
  window.open(links.preview, '_blank', 'noopener');
  setMessage('Preview opened. Check it in a private window to confirm others can see it.');
}

async function copySnippet() {
  const box = $('snippet');
  if (!box.value) return setMessage('Nothing to copy yet.', true);
  try {
    await navigator.clipboard.writeText(box.value);
    setMessage('Copied. Paste it into app.js, then upload the file again.');
  } catch (e) {
    box.select();
    const ok = document.execCommand('copy');
    setMessage(ok ? 'Copied.' : 'Press Ctrl+C (or long-press) to copy the selected text.', !ok);
  }
}

/* =========================================================
   7. THEME AND EVENTS
   ========================================================= */

function updateThemeButton() {
  const dark = document.documentElement.classList.contains('dark');
  $('themeToggle').textContent = dark ? '☀️ Light' : '🌙 Dark';
  $('themeToggle').setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
}

function init() {
  const semesterOptions = SEMESTERS.map((s) => [String(s), `Semester ${s}`]);
  const typeOptions = Object.entries(TYPES);

  fillSelect($('branchFilter'), branches().map((b) => [b, b]), 'All branches');
  fillSelect($('semesterFilter'), semesterOptions, 'All semesters');
  fillSelect($('typeFilter'), typeOptions, 'All types');
  fillSelect($('adminSemester'), semesterOptions);
  fillSelect($('adminType'), typeOptions);

  $('search').addEventListener('input', render);
  ['branchFilter', 'semesterFilter', 'typeFilter'].forEach((id) => $(id).addEventListener('change', render));
  $('clearFilters').addEventListener('click', () => {
    ['search', 'branchFilter', 'semesterFilter', 'typeFilter'].forEach((id) => { $(id).value = ''; });
    render();
  });

  $('cards').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.view !== undefined) openViewer(RESOURCES[button.dataset.view]);
    if (button.dataset.download !== undefined) downloadItem(RESOURCES[button.dataset.download]);
  });

  $('themeToggle').addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    storage.set('theme', dark ? 'dark' : 'light');
    updateThemeButton();
  });

  // Close buttons and backdrop clicks
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
  });
  $('viewerModal').addEventListener('click', (event) => {
    if (event.target === $('viewerModal')) $('viewerModal').close();
  });
  $('viewerModal').addEventListener('close', cleanUpViewer);

  // Secret shortcut: Alt + Shift + A
  document.addEventListener('keydown', (event) => {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      openAdmin();
    }
  });

  // Secret gesture for phones: 5 quick taps on the footer text
  let taps = 0;
  let tapTimer;
  $('secretTrigger').addEventListener('click', () => {
    clearTimeout(tapTimer);
    taps += 1;
    if (taps >= 5) { taps = 0; openAdmin(); return; }
    tapTimer = setTimeout(() => { taps = 0; }, 800);
  });

  $('loginForm').addEventListener('submit', (event) => {
    event.preventDefault();
    if ($('password').value !== ADMIN_PASSWORD) {
      $('loginError').classList.remove('hidden');
      return;
    }
    unlocked = true;
    $('loginModal').close();
    showAdminPanel();
  });

  $('adminForm').addEventListener('submit', addEntry);
  $('testLink').addEventListener('click', testLink);
  $('copySnippet').addEventListener('click', copySnippet);
  $('undoLast').addEventListener('click', () => { queue.pop(); updateSnippet(); setMessage('Removed the last entry.'); });
  $('clearQueue').addEventListener('click', () => {
    if (!queue.length || !confirm('Clear all entries in the snippet?')) return;
    queue = [];
    updateSnippet();
    setMessage('Snippet cleared.');
  });

  $('year').textContent = new Date().getFullYear();
  updateThemeButton();
  render();
}

init();
