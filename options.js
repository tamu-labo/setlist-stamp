const $ = (id) => document.getElementById(id);

const SAMPLE_ROWS = [
  { t: 42, kind: 'other', title: 'オープニング' },
  { t: 185, title: '曲名A', artist: 'アーティストA' },
  { t: 522, title: '曲名B', artist: 'アーティストB', note: 'Piano Ver.' },
  { t: 910, title: '曲名C', note: 'with ゲストA' },
  { t: 1297, title: '' },
  { t: 1695, kind: 'other', title: '告知' },
  { t: 3738, title: '曲名D', artist: 'アーティストC' }
].map(normalizeRow);
const SAMPLE_META = { title: '動画タイトル', date: '2026/12/18' };
const TEXT_FIELDS = ['timeFormat', 'header', 'line', 'other', 'footer'];
const INPUT_ID = { timeFormat: 'tf', header: 'header', line: 'line', other: 'other', footer: 'footer' };

let s = normalizeSettings();
let timer = null;
let lastField = 'line';

chrome.storage.local.get('theme', (v) => {
  document.documentElement.dataset.theme = v.theme
    || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
});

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

$('reset').addEventListener('click', () => {
  if (!confirm('書き出しの書式をすべて初期値に戻しますか？')) return;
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
  b.addEventListener('click', () => {
    s.keep = Number(b.dataset.keep);
    fill();
    save(true);
    pruneSetlists(s.keep).then(renderData);
  });
});

const renderData = async () => {
  const all = await chrome.storage.local.get(null);
  const items = Object.entries(all)
    .filter(([k, v]) => k.startsWith('v:') && v && Array.isArray(v.rows))
    .map(([k, v]) => ({ key: k, id: k.slice(2), ...v }))
    .sort((a, b) => (b.updated || 0) - (a.updated || 0));
  const list = $('dataList');
  list.textContent = '';
  $('dataCount').textContent = s.keep ? `${items.length} / ${s.keep}` : `${items.length} 件`;
  $('clearAll').disabled = items.length === 0;
  if (!items.length) {
    list.append(el('p', 'data-empty', '保存したセトリはありません'));
    return;
  }
  items.forEach((it) => {
    const row = el('div', 'drow');
    const a = el('a', null, it.title || it.id);
    a.href = `https://www.youtube.com/watch?v=${encodeURIComponent(it.id)}`;
    a.target = '_blank';
    a.rel = 'noopener';
    a.title = it.title || it.id;
    const del = el('button', 'ib');
    del.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/></svg>';
    del.setAttribute('aria-label', '削除');
    del.title = '削除';
    del.addEventListener('click', () => {
      if (!confirm(`「${it.title || it.id}」のセトリを削除しますか？`)) return;
      chrome.storage.local.remove(it.key);
    });
    row.append(a, el('span', 'd mono', it.date || ''), el('span', 'n', countLabel(s, it.rows)), del);
    list.append(row);
  });
};

$('clearAll').addEventListener('click', async () => {
  if (!confirm('保存したセトリをすべて削除しますか？元に戻せません。設定は消えません。')) return;
  const all = await chrome.storage.local.get(null);
  const keys = Object.keys(all).filter((k) => k.startsWith('v:'));
  if (keys.length) chrome.storage.local.remove(keys);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && Object.keys(changes).some((k) => k.startsWith('v:'))) renderData();
});

loadSettings().then((v) => {
  s = v;
  fill();
  pruneSetlists(s.keep).then(renderData);
});
