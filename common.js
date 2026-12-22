const OLD_LINE = '{no}. {time} {title}[ / {artist}]';

const KEEP_OPTIONS = [5, 10, 20, 0];

const DEFAULT_SETTINGS = {
  rewind: 2,
  keep: 10,
  fields: { song: true, title: true, artist: true, note: true, other: true },
  timeFormat: '[h:]m:ss',
  header: '',
  line: '{no}. {time} {title}[ / {artist}][ ({note})]',
  other: '{time} {title}',
  pad: false,
  footer: '',
  blank: { afterHeader: true, beforeOther: true, beforeFooter: false },
  playerButton: true,
  openIn: 'page',
  lang: 'auto',
  theme: 'auto',
  density: 'normal'
};

const pad2 = (n) => String(n).padStart(2, '0');

const TIME_TOKEN = /hh|h|mm|m|ss|s/g;

const formatTime = (sec, fmt) => {
  const total = Math.max(0, Math.floor(sec));
  const H = Math.floor(total / 3600);
  const M = Math.floor((total % 3600) / 60);
  const S = total % 60;
  const val = { h: H, m: M, s: S };
  let f = String(fmt || '').trim();
  if (!/[hms]/.test(f)) f = DEFAULT_SETTINGS.timeFormat;
  f = f.replace(/\[([^\]]*)\]/g, (all, inner) => {
    const toks = inner.match(TIME_TOKEN) || [];
    return toks.some((t) => val[t[0]] > 0) ? inner : '';
  });
  const hasH = /h/.test(f);
  const mins = hasH ? M : Math.floor(total / 60);
  let hourShown = false;
  return f.replace(TIME_TOKEN, (t) => {
    if (t === 'hh') { hourShown = true; return pad2(H); }
    if (t === 'h') { hourShown = true; return String(H); }
    if (t === 'mm') return pad2(mins);
    if (t === 'm') return hourShown ? pad2(mins) : String(mins);
    if (t === 'ss') return pad2(S);
    return String(S);
  });
};

const fillTemplate = (str, v) => str
  .replace(/\[([^\]]*)\]/g, (all, inner) => {
    const keys = [...inner.matchAll(/\{(\w+)\}/g)].map((k) => k[1]);
    return keys.some((k) => !v[k]) ? '' : inner;
  })
  .replace(/\{(\w+)\}/g, (all, k) => (k in v ? String(v[k]) : all));

const normalizeRow = (r) => ({
  t: Math.max(0, Math.floor(Number(r.t) || 0)),
  kind: r.kind === 'other' ? 'other' : 'song',
  title: r.title || '',
  artist: r.artist || '',
  note: r.note || '',
  gapBefore: !!r.gapBefore
});

const isSong = (r) => r.kind !== 'other';

const songFields = (s) => {
  const f = s.fields;
  return { title: f.song && f.title, artist: f.song && f.artist, note: f.song && f.note };
};

const countLabel = (s, rows) => (s.fields.song ? tr('count_songs', { n: rows.filter(isSong).length }) : tr('count_items', { n: rows.length }));

const newRowKind = (s) => (s.fields.song ? 'song' : 'other');

const canSwitchKind = (s, r) => (s.fields.song && s.fields.other) || !s.fields[isSong(r) ? 'song' : 'other'];

const blankKind = (sorted, i, s) => {
  const r = sorted[i];
  if (r.gapBefore) return 'manual';
  if (s.blank.beforeOther && !isSong(r) && i > 0) return 'auto';
  return null;
};

const buildText = (s, rows, meta) => {
  const f = songFields(s);
  const sorted = rows.slice().sort((a, b) => a.t - b.t);
  const base = {
    video: meta.title || '',
    date: meta.date || '',
    count: String(sorted.filter(isSong).length)
  };
  const out = [];
  const last = () => out[out.length - 1];
  if (s.header.trim()) {
    out.push(fillTemplate(s.header, base));
    if (s.blank.afterHeader && sorted.length) out.push('');
  }
  let n = 0;
  sorted.forEach((r, i) => {
    if (blankKind(sorted, i, s) && out.length && last() !== '') out.push('');
    const time = formatTime(r.t, s.timeFormat);
    if (!isSong(r)) {
      out.push(fillTemplate(s.other, { ...base, time, title: r.title || tr('outContent') }).trimEnd());
      return;
    }
    n += 1;
    out.push(fillTemplate(s.line, {
      ...base,
      no: s.pad ? pad2(n) : String(n),
      time,
      title: f.title ? (r.title || tr('outTitle')) : '',
      artist: f.artist ? r.artist : '',
      note: f.note ? r.note : ''
    }).trimEnd());
  });
  if (s.footer.trim()) {
    if (s.blank.beforeFooter && out.length && last() !== '') out.push('');
    out.push(fillTemplate(s.footer, base));
  }
  return out.join('\n');
};

const normalizeSettings = (v = {}) => {
  const s = { ...DEFAULT_SETTINGS, ...v };
  s.fields = { ...DEFAULT_SETTINGS.fields, ...(v.fields || {}) };
  s.blank = { ...DEFAULT_SETTINGS.blank, ...(v.blank || {}) };
  if (!s.fields.song && !s.fields.other) s.fields.song = true;
  if (s.line === OLD_LINE) s.line = DEFAULT_SETTINGS.line;
  s.rewind = Math.min(10, Math.max(0, Number(s.rewind) || 0));
  if (s.openIn !== 'side') s.openIn = 'page';
  if (s.lang !== 'auto' && !I18N[s.lang]) s.lang = 'auto';
  if (s.theme !== 'dark' && s.theme !== 'light') s.theme = 'auto';
  if (s.density !== 'compact') s.density = 'normal';
  if (!KEEP_OPTIONS.includes(s.keep)) s.keep = DEFAULT_SETTINGS.keep;
  if (typeof s.timeFormat !== 'string' || !/[hms]/.test(s.timeFormat)) s.timeFormat = DEFAULT_SETTINGS.timeFormat;
  return s;
};

const loadSettings = () => new Promise((resolve) => {
  chrome.storage.sync.get({ settings: {} }, (v) => resolve(normalizeSettings(v.settings)));
});

const pruneSetlists = async (keep, protectKey) => {
  if (!keep) return;
  const all = await chrome.storage.local.get(null);
  const items = Object.entries(all)
    .filter(([k, v]) => k.startsWith('v:') && v && Array.isArray(v.rows))
    .sort((a, b) => (b[1].updated || 0) - (a[1].updated || 0));
  const kept = new Set(items.slice(0, keep).map(([k]) => k));
  if (protectKey) kept.add(protectKey);
  const drop = items.map(([k]) => k).filter((k) => !kept.has(k));
  if (drop.length) await chrome.storage.local.remove(drop);
};

const slideSeg = (seg) => {
  if (seg.dataset.slide) return;
  seg.dataset.slide = '1';
  const ind = document.createElement('span');
  ind.className = 'seg-ind';
  seg.prepend(ind);
  let shown = false;
  const place = () => {
    const b = seg.querySelector('button[aria-pressed="true"]');
    const br = b?.getBoundingClientRect();
    if (!br?.width) {
      ind.style.opacity = '0';
      shown = false;
      return;
    }
    if (!shown) seg.classList.remove('seg-anim');
    ind.style.opacity = '1';
    ind.style.width = `${br.width}px`;
    ind.style.transform = `translateX(${br.left - seg.getBoundingClientRect().left - seg.clientLeft}px)`;
    if (!shown) {
      shown = true;
      ind.getBoundingClientRect();
      requestAnimationFrame(() => seg.classList.add('seg-anim'));
    }
  };
  new MutationObserver(place).observe(seg, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  new ResizeObserver(place).observe(seg);
  place();
};
