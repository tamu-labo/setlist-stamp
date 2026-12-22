const $ = (id) => document.getElementById(id);

const sampleRows = () => [
  { t: 42, kind: 'other', title: tr('sOpening') },
  { t: 185, title: tr('sSongA'), artist: tr('sArtistA') },
  { t: 522, title: tr('sSongB'), artist: tr('sArtistB'), note: 'Piano Ver.' },
  { t: 910, title: tr('sSongC'), note: tr('sGuest') },
  { t: 1297, title: '' },
  { t: 1695, kind: 'other', title: tr('sAnnounce') },
  { t: 3738, title: tr('sSongD'), artist: tr('sArtistC') }
].map(normalizeRow);
let SAMPLE_ROWS = [];
let SAMPLE_META = {};
const TEXT_FIELDS = ['timeFormat', 'header', 'line', 'other', 'footer'];
const INPUT_ID = { timeFormat: 'tf', header: 'header', line: 'line', other: 'other', footer: 'footer' };

let s = normalizeSettings();
let timer = null;
let lastField = 'line';

const prefersLight = matchMedia('(prefers-color-scheme: light)');
const applyPageTheme = () => {
  document.documentElement.dataset.theme = s.theme === 'auto' ? (prefersLight.matches ? 'light' : 'dark') : s.theme;
};
prefersLight.addEventListener('change', applyPageTheme);

let mdlDone = null;
const ask = ({ title, body = '', ok, save = false }) => new Promise((resolve) => {
  $('mdlTitle').textContent = title;
  $('mdlBody').textContent = body;
  $('mdlBody').hidden = !body;
  $('mdlOk').textContent = ok;
  $('mdlSave').hidden = !save;
  mdlDone = resolve;
  $('mdl').showModal();
  $('mdlCancel').focus();
});
const closeAsk = (v) => {
  if (!mdlDone) return;
  const done = mdlDone;
  mdlDone = null;
  if ($('mdl').open) $('mdl').close();
  done(v);
};
$('mdlOk').addEventListener('click', () => closeAsk(true));
$('mdlCancel').addEventListener('click', () => closeAsk(false));
$('mdl').addEventListener('close', () => closeAsk(false));
$('mdl').addEventListener('click', (e) => { if (e.target === $('mdl')) closeAsk(false); });
$('mdlSave').addEventListener('click', () => exportAll());

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

const d = DEFAULT_SETTINGS;
const isChanged = (key) => {
  if (key === 'line') return s.line !== d.line || s.pad !== d.pad;
  if (key === 'blank') return Object.keys(d.blank).some((k) => s.blank[k] !== d.blank[k]);
  return s[key] !== d[key];
};
const resetKey = (key) => {
  if (key === 'line') { s.line = d.line; s.pad = d.pad; }
  else if (key === 'blank') s.blank = { ...d.blank };
  else s[key] = d[key];
};

const render = () => {
  $('preview').textContent = buildText(s, SAMPLE_ROWS, SAMPLE_META);
  $('tfEx').textContent = `→ ${formatTime(185, s.timeFormat)} / ${formatTime(3738, s.timeFormat)}`;
};

const fill = () => {
  TEXT_FIELDS.forEach((k) => { $(INPUT_ID[k]).value = s[k]; });
  $('rw').textContent = String(s.rewind);
  $('pad1').setAttribute('aria-pressed', String(!s.pad));
  $('pad2').setAttribute('aria-pressed', String(s.pad));
  const f = s.fields;
  document.querySelectorAll('[data-field]').forEach((b) => {
    const k = b.dataset.field;
    b.setAttribute('aria-checked', String(!!f[k]));
    b.disabled = !!b.closest('.child') && !f.song;
  });
  document.querySelectorAll('.srow.child').forEach((r) => r.classList.toggle('off', !f.song));
  $('playerBtn').setAttribute('aria-checked', String(!!s.playerButton));
  $('openPage').setAttribute('aria-pressed', String(s.openIn === 'page'));
  $('openSide').setAttribute('aria-pressed', String(s.openIn === 'side'));
  $('densNormal').setAttribute('aria-pressed', String(s.density === 'normal'));
  $('densCompact').setAttribute('aria-pressed', String(s.density === 'compact'));
  document.querySelectorAll('[data-blank]').forEach((c) => { c.checked = !!s.blank[c.dataset.blank]; });
  document.querySelectorAll('[data-keep]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.keep) === s.keep)));
  document.querySelectorAll('[data-reset]').forEach((b) => { b.hidden = !isChanged(b.dataset.reset); });
  render();
};

const save = (now) => {
  clearTimeout(timer);
  if (now) chrome.storage.sync.set({ settings: s });
  else timer = setTimeout(() => chrome.storage.sync.set({ settings: s }), 400);
};

const syncResets = () => {
  document.querySelectorAll('[data-reset]').forEach((b) => { b.hidden = !isChanged(b.dataset.reset); });
};

TEXT_FIELDS.forEach((k) => {
  const input = $(INPUT_ID[k]);
  input.addEventListener('input', () => {
    s[k] = input.value;
    render();
    syncResets();
    save();
  });
  if (k === 'line' || k === 'other') input.addEventListener('focus', () => { lastField = k; });
});

$('tf').addEventListener('blur', () => {
  if (!/[hms]/.test(s.timeFormat)) {
    s.timeFormat = DEFAULT_SETTINGS.timeFormat;
    fill();
    save(true);
  }
});

document.querySelectorAll('[data-tf]').forEach((b) => {
  b.addEventListener('click', () => {
    s.timeFormat = b.dataset.tf;
    fill();
    save(true);
  });
});

const setRewind = (d) => {
  s.rewind = Math.min(10, Math.max(0, s.rewind + d));
  fill();
  save();
};
$('rwMinus').addEventListener('click', () => setRewind(-1));
$('rwPlus').addEventListener('click', () => setRewind(1));

$('pad1').addEventListener('click', () => { s.pad = false; fill(); save(true); });
$('pad2').addEventListener('click', () => { s.pad = true; fill(); save(true); });

let fieldsMsgTimer = null;
document.querySelectorAll('[data-field]').forEach((b) => {
  b.addEventListener('click', () => {
    const k = b.dataset.field;
    const f = s.fields;
    if ((k === 'song' && f.song && !f.other) || (k === 'other' && f.other && !f.song)) {
      $('fieldsMsg').hidden = false;
      clearTimeout(fieldsMsgTimer);
      fieldsMsgTimer = setTimeout(() => { $('fieldsMsg').hidden = true; }, 4000);
      return;
    }
    $('fieldsMsg').hidden = true;
    s.fields = { ...f, [k]: !f[k] };
    fill();
    save(true);
    renderData();
  });
});

$('openPage').addEventListener('click', () => { s.openIn = 'page'; fill(); save(true); });
$('openSide').addEventListener('click', () => { s.openIn = 'side'; fill(); save(true); });
$('densNormal').addEventListener('click', () => { s.density = 'normal'; fill(); save(true); });
$('densCompact').addEventListener('click', () => { s.density = 'compact'; fill(); save(true); });

$('playerBtn').addEventListener('click', () => {
  s.playerButton = !s.playerButton;
  fill();
  save(true);
});

document.querySelectorAll('[data-blank]').forEach((c) => {
  c.addEventListener('change', () => {
    s.blank = { ...s.blank, [c.dataset.blank]: c.checked };
    render();
    syncResets();
    save(true);
  });
});

document.querySelectorAll('[data-ins]').forEach((b) => {
  b.addEventListener('click', () => {
    const field = $(INPUT_ID[lastField]);
    const text = b.dataset.ins;
    const a = field.selectionStart ?? field.value.length;
    const z = field.selectionEnd ?? a;
    field.setRangeText(text, a, z, 'end');
    if (text === '[]') field.setSelectionRange(a + 1, a + 1);
    field.focus();
    s[lastField] = field.value;
    render();
    syncResets();
    save();
  });
});

$('reset').addEventListener('click', async () => {
  if (!(await ask({ title: tr('confirmReset'), ok: tr('okReset') }))) return;
  ['timeFormat', 'header', 'line', 'other', 'footer', 'blank'].forEach(resetKey);
  fill();
  save(true);
});

document.querySelectorAll('[data-reset]').forEach((b) => {
  b.addEventListener('click', () => {
    resetKey(b.dataset.reset);
    fill();
    save(true);
  });
});

document.querySelectorAll('[data-keep]').forEach((b) => {
  b.addEventListener('click', async () => {
    const keep = Number(b.dataset.keep);
    if (keep === s.keep) return;
    const count = Object.keys(await savedSetlists()).length;
    if (keep && count > keep && !(await ask({ title: tr('keepTitle', { keep }), body: tr('keepBody', { n: count - keep }), ok: tr('okKeep', { keep }), save: true }))) return;
    s.keep = keep;
    fill();
    save(true);
    pruneSetlists(s.keep).then(renderData);
  });
});

const recordCount = (rows) => {
  const songs = rows.filter(isSong).length;
  const others = rows.length - songs;
  const parts = [];
  if (songs) parts.push(tr('count_songs', { n: songs }));
  if (others) parts.push(tr('cntOther', { n: others }));
  return parts.join(tr('cntSep'));
};
const norm = (v) => String(v).normalize('NFKC').toLowerCase();
const markMore = () => {
  const l = $('dataList');
  l.classList.toggle('more', l.scrollTop + l.clientHeight < l.scrollHeight - 2);
};
let dataSeq = 0;

const renderData = async () => {
  const seq = ++dataSeq;
  const all = await chrome.storage.local.get(null);
  if (seq !== dataSeq) return;
  const q = norm($('dataSearch').value.trim());
  const items = Object.entries(all)
    .filter(([k, v]) => k.startsWith('v:') && v && Array.isArray(v.rows))
    .map(([k, v]) => ({ key: k, id: k.slice(2), ...v }))
    .sort((a, b) => (b.updated || 0) - (a.updated || 0));
  const list = $('dataList');
  list.textContent = '';
  const shown = q ? items.filter((it) => norm(`${it.title || ''} ${it.date || ''} ${it.id}`).includes(q)) : items;
  $('dataCount').textContent = q
    ? tr('matchCount', { n: shown.length, total: items.length })
    : s.keep ? `${items.length} / ${s.keep}` : tr('count_items', { n: items.length });
  $('clearAll').disabled = items.length === 0;
  $('exportBtn').disabled = items.length === 0;
  $('dataCols').hidden = shown.length === 0;
  if (!shown.length) {
    list.append(el('p', 'data-empty', tr(items.length ? 'noMatch' : 'noData')));
    markMore();
    return;
  }
  shown.forEach((it) => {
    const row = el('div', 'drow');
    const a = el('a', null, it.title || it.id);
    a.href = `https://www.youtube.com/watch?v=${encodeURIComponent(it.id)}`;
    a.target = '_blank';
    a.rel = 'noopener';
    a.title = it.title || it.id;
    const del = el('button', 'ib');
    del.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/></svg>';
    del.setAttribute('aria-label', tr('deleteSetlist'));
    del.title = tr('deleteSetlist');
    del.addEventListener('click', async () => {
      if (!(await ask({ title: tr('confirmDel', { name: it.title || it.id }), ok: tr('okDelete') }))) return;
      chrome.storage.local.remove(it.key);
    });
    row.append(a, el('span', 'd mono', it.date || ''), el('span', 'n', recordCount(it.rows)), del);
    list.append(row);
  });
  markMore();
};

$('dataSearch').addEventListener('input', renderData);
$('dataList').addEventListener('scroll', markMore, { passive: true });
window.addEventListener('resize', markMore);

const showDataMsg = (text, warn) => {
  const m = $('dataMsg');
  m.textContent = text;
  m.classList.toggle('warn', !!warn);
  m.hidden = false;
};

const savedSetlists = async () => {
  const all = await chrome.storage.local.get(null);
  return Object.fromEntries(Object.entries(all).filter(([k, v]) => k.startsWith('v:') && v && Array.isArray(v.rows)));
};

const exportAll = async () => {
  const saved = await savedSetlists();
  const setlists = Object.fromEntries(Object.entries(saved).map(([k, v]) => [k.slice(2), v]));
  const data = { app: 'setlist-stamp', format: 1, exported: new Date().toISOString(), setlists };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const d = new Date();
  const a = document.createElement('a');
  a.href = url;
  a.download = `setlist-stamp-${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$('exportBtn').addEventListener('click', exportAll);

$('importBtn').addEventListener('click', () => $('importFile').click());

$('importFile').addEventListener('change', async () => {
  const file = $('importFile').files[0];
  $('importFile').value = '';
  if (!file) return;
  let list;
  try {
    const data = JSON.parse(await file.text());
    if (data?.app !== 'setlist-stamp' || !data.setlists || typeof data.setlists !== 'object') throw new Error();
    list = Object.entries(data.setlists)
      .filter(([id, v]) => /^[\w-]{6,20}$/.test(id) && v && Array.isArray(v.rows) && v.rows.length)
      .map(([id, v]) => [id, {
        title: String(v.title || ''),
        date: String(v.date || ''),
        updated: Number(v.updated) || Date.now(),
        rows: v.rows.map(normalizeRow)
      }]);
  } catch {
    showDataMsg(tr('importBad'), true);
    return;
  }
  const saved = await savedSetlists();
  const put = {};
  let added = 0;
  let updated = 0;
  let same = 0;
  list.forEach(([id, v]) => {
    const cur = saved['v:' + id];
    if (!cur) { put['v:' + id] = v; added++; }
    else if (v.updated > (cur.updated || 0)) { put['v:' + id] = v; updated++; }
    else same++;
  });
  const total = Object.keys(saved).length + added;
  if (s.keep && total > s.keep && !(await ask({ title: tr('importOverTitle', { keep: s.keep }), body: tr('keepBody', { n: total - s.keep }), ok: tr('okImport'), save: true }))) return;
  if (Object.keys(put).length) await chrome.storage.local.set(put);
  await pruneSetlists(s.keep);
  showDataMsg(tr('importDone', { a: added, u: updated, s: same }));
  renderData();
});

$('clearAll').addEventListener('click', async () => {
  if (!(await ask({ title: tr('clearTitle'), body: tr('clearBody'), ok: tr('okClear'), save: true }))) return;
  const all = await chrome.storage.local.get(null);
  const keys = Object.keys(all).filter((k) => k.startsWith('v:'));
  if (keys.length) chrome.storage.local.remove(keys);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && Object.keys(changes).some((k) => k.startsWith('v:'))) renderData();
});

$('ver').textContent = chrome.runtime.getManifest?.().version ? `v${chrome.runtime.getManifest().version}` : '';

const themeBtns = document.querySelectorAll('[data-theme-v]');
const markTheme = () => themeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeV === s.theme)));
themeBtns.forEach((b) => b.addEventListener('click', () => {
  s.theme = b.dataset.themeV;
  markTheme();
  applyPageTheme();
  save(true);
}));

const langSel = $('lang');
[['auto', tr('langAuto')], ...Object.entries(LANG_NAMES)].forEach(([v, name]) => langSel.append(new Option(name, v)));
langSel.addEventListener('change', async () => {
  s.lang = langSel.value;
  clearTimeout(timer);
  await chrome.storage.sync.set({ settings: s });
  location.reload();
});

loadSettings().then((v) => {
  s = v;
  setLang(s.lang);
  document.documentElement.lang = LANG.replace('_', '-');
  applyI18n();
  langSel.options[0].text = tr('langAuto');
  langSel.value = s.lang;
  markTheme();
  applyPageTheme();
  SAMPLE_ROWS = sampleRows();
  SAMPLE_META = { title: tr('sVideo'), date: '2026/12/18' };
  fill();
  document.querySelectorAll('.seg').forEach(slideSeg);
  pruneSetlists(s.keep).then(renderData);
});
