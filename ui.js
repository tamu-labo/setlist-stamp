const createSetlistPanel = (container, adapter, opts = {}) => {
  const embedded = !!opts.embedded;
  const popout = !!opts.popout;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const MOTION_MS = 200;
  const motion = () => (reduced.matches ? 0 : MOTION_MS);

  const SVG = {
    gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    up: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
    plusBig: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    play: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/></svg>',
    close: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
    pop: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="M14 3h7v7M21 3l-9 9"/></svg>',
    x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>'
  };

  const root = document.createElement('div');
  root.className = 'sls-root ' + (embedded ? 'embedded' : 'side');
  const addParts = tr('addLabel').split('{time}');
  root.innerHTML = `
    <div class="pane" data-r="main" hidden>
      <div class="bar">
        <div class="bar-l"><span class="h">Setlist Stamp</span><span class="sub" data-r="count"></span><span class="sub3" data-r="saved"></span></div>
        <div class="bar-r">
          <button class="ib" data-r="popout" aria-label="${tr('popout')}" title="${tr('popout')}">${SVG.pop}</button>
          <button class="ib" data-r="settings" aria-label="${tr('settings')}" title="${tr('settings')}">${SVG.gear}</button>
          <button class="ib fold" data-r="fold" aria-label="${tr('fold')}" title="${tr('fold')}" aria-expanded="true">${SVG.up}</button>
          <button class="ib" data-r="closePanel" aria-label="${tr('closePanel')}" title="${tr('closePanel')}">${SVG.x}</button>
        </div>
      </div>
      <p class="vt" data-r="vt" hidden></p>
      <div class="popped-box" data-r="poppedBox" hidden><span>${tr('poppedHere')}</span><button data-r="popin">${tr('popin')}</button></div>
      <div class="body-wrap" data-r="bodyWrap"><div class="body-clip"><div class="body">
        <div class="list" data-r="list"><p class="hint" data-r="hint">${tr('hint')}</p></div>
        <div class="top">
          <button class="add" data-r="add">
            <span class="add-l">${SVG.plusBig}${addParts[0] ? `<span>${addParts[0]}</span>` : ''}<span class="mono" data-r="now">0:00</span>${addParts[1] ? `<span>${addParts[1]}</span>` : ''}</span>
            <span><span class="add-sub" data-r="rewind"></span></span>
          </button>
          <p class="msg" data-r="addmsg" hidden></p>
        </div>
        <div class="toast" data-r="toast" hidden><span data-r="toastText"></span><button data-r="undo">${tr('undo')}</button></div>
        <section class="export">
          <div class="exhead"><span>${tr('export')}</span><button data-r="fmt">${tr('editFormat')}</button></div>
          <pre class="mono" data-r="out"></pre>
          <button class="copy" data-r="copy">${SVG.copy}<span data-r="copyl">${tr('copy')}</span></button>
        </section>
      </div></div></div>
    </div>
    <div class="empty" data-r="empty" hidden><p data-r="emptyMain"></p><p class="sub3" data-r="emptySub"></p></div>`;
  container.append(root);

  const $ = (name) => root.querySelector(`[data-r="${name}"]`);
  if (!embedded) {
    $('fold').hidden = true;
    $('popout').hidden = true;
    $('closePanel').hidden = true;
  }

  let video = null;
  let rows = [];
  let openRow = null;
  let settings = normalizeSettings();
  let settingsReady = false;
  let saveTimer = null;
  let pendingSave = null;
  let writing = 0;
  const unsaved = new Map();
  const latest = new Map();
  let stored = {};
  let loadedAt = 0;
  let lastSaved = null;
  let pressed = false;
  let untidy = false;
  let rebuilding = false;
  let busy = false;
  let deleted = null;
  let toastTimer = null;
  let msgTimer = null;
  const views = new Map();

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  const iconBtn = (svg, label, cls = 'ib') => {
    const b = el('button', cls);
    b.innerHTML = svg;
    b.setAttribute('aria-label', label);
    b.title = label;
    return b;
  };

  const fmtTime = (t) => formatTime(t, settings.timeFormat);
  const byTime = (a, b) => a.t - b.t;
  const sortRows = () => rows.sort(byTime);

  const applyTheme = (dark) => {
    const t = settings.theme === 'auto' ? (dark ? 'dark' : 'light') : settings.theme;
    if (root.dataset.theme !== t) root.dataset.theme = t;
  };

  const showMain = () => {
    $('main').hidden = false;
    $('empty').hidden = true;
  };

  const showEmpty = (main, sub) => {
    $('main').hidden = true;
    $('empty').hidden = false;
    $('emptyMain').textContent = main;
    $('emptySub').textContent = sub || '';
  };

  const metaNow = () => ({ title: video.title || stored.title || '', date: video.date || stored.date || '' });

  // 保存に失敗したまま別の動画へ移った分。書けるまでやり直す
  const retryUnsaved = async () => {
    if (!unsaved.size || !chrome.runtime?.id) return;
    const items = [...unsaved];
    try {
      const puts = items.filter(([, v]) => v.rows.length);
      const drops = items.filter(([, v]) => !v.rows.length).map(([k]) => k);
      if (puts.length) await chrome.storage.local.set(Object.fromEntries(puts));
      if (drops.length) await chrome.storage.local.remove(drops);
      items.forEach(([k, v]) => { if (unsaved.get(k) === v) unsaved.delete(k); });
    } catch {}
    if (unsaved.size) setTimeout(retryUnsaved, 3000);
  };

  const save = (updated = Date.now()) => {
    if (!video) return;
    const id = video.videoId;
    const key = 'v:' + id;
    const snap = rows.map(normalizeRow).sort(byTime);
    const meta = metaNow();
    clearTimeout(saveTimer);
    const run = async () => {
      pendingSave = null;
      if (!chrome.runtime?.id) return;
      unsaved.delete(key);
      writing += 1;
      let done = false;
      try {
        if (snap.length) await chrome.storage.local.set({ [key]: { rows: snap, ...meta, updated } });
        else await chrome.storage.local.remove(key);
        done = true;
      } catch {}
      writing -= 1;
      if (video?.videoId === id) {
        $('saved').textContent = done && snap.length ? tr('saved') : '';
        if (done) {
          stored = meta;
          lastSaved = { ...meta, updated };
        } else if (latest.get(key) === run) {
          pendingSave = run;
          saveTimer = setTimeout(run, 3000);
        }
      } else if (!done && latest.get(key) === run) {
        unsaved.set(key, { rows: snap, ...meta, updated });
        setTimeout(retryUnsaved, 3000);
      }
      if (done && snap.length && settingsReady) await pruneSetlists(settings.keep, key).catch(() => {});
      pull();
    };
    latest.set(key, run);
    pendingSave = run;
    saveTimer = setTimeout(run, 300);
  };

  const flush = () => {
    if (!pendingSave) return;
    clearTimeout(saveTimer);
    pendingSave();
  };

  const renderOut = () => {
    $('out').textContent = video ? buildText(settings, rows, metaNow()) : '';
    $('count').textContent = countLabel(settings, rows);
  };

  const renderRewind = () => {
    $('rewind').textContent = settings.rewind > 0 ? tr('rewindAgo', { n: settings.rewind }) : '';
  };

  const seek = (r) => adapter.seek(r.t);

  const fillHead = (v) => {
    const r = v.row;
    const f = songFields(settings);
    const no = isSong(r) ? rows.filter(isSong).indexOf(r) + 1 : 0;
    const look = JSON.stringify([normalizeRow(r), no, f, settings.timeFormat]);
    if (v.look === look) return;
    v.look = look;
    v.head.textContent = '';
    const tm = el('button', 'tm mono', fmtTime(r.t));
    tm.title = tr('seekHere');
    tm.tabIndex = -1;
    tm.addEventListener('click', (e) => { e.stopPropagation(); seek(r); });
    v.head.append(tm);
    if (!isSong(r)) {
      v.head.append(el('span', 'other-t', r.title || tr('noContent')));
      return;
    }
    const info = el('div', 'info');
    info.append(el('span', 'no', String(no)));
    const parts = [f.title && r.title, f.artist && r.artist, f.note && r.note].filter(Boolean);
    if (f.title && !r.title) info.append(el('span', 'warn', tr('noTitle')));
    else if (parts.length) {
      info.append(el('span', 'title', parts[0]));
      if (parts.length > 1) info.append(el('span', 'meta', parts.slice(1).join(' · ')));
    }
    v.head.append(info);
  };

  const input = (label, ph, value, onInput) => {
    const i = el('input');
    i.placeholder = tr(ph);
    i.setAttribute('aria-label', tr(label));
    i.value = value;
    i.addEventListener('input', () => onInput(i.value));
    return i;
  };

  const chain = (list) => {
    list.forEach((i, n) => {
      i.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Escape') { e.preventDefault(); setOpen(null); return; }
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (list[n + 1]) list[n + 1].focus();
        else setOpen(null);
      });
    });
  };

  const fillFields = (v) => {
    const r = v.row;
    const f = songFields(settings);
    v.fields.textContent = '';
    v.mid.hidden = !canSwitchKind(settings, r);
    v.songBtn.setAttribute('aria-pressed', String(isSong(r)));
    v.otherBtn.setAttribute('aria-pressed', String(!isSong(r)));
    const changed = (patch) => {
      Object.assign(r, patch);
      fillHead(v);
      renderOut();
      save();
    };
    const list = [];
    if (!isSong(r)) {
      list.push(input('fContent', 'phContent', r.title, (x) => changed({ title: x })));
    } else {
      if (f.title) list.push(input('fTitle', 'fTitle', r.title, (x) => changed({ title: x })));
      if (f.artist) list.push(input('fArtist', 'fArtist', r.artist, (x) => changed({ artist: x })));
      if (f.note) list.push(input('fNote', 'phNote', r.note, (x) => changed({ note: x })));
    }
    chain(list);
    v.fields.append(...list);
    v.inputs = list;
  };

  const updateSpacers = () => {
    rows.forEach((r, i) => {
      const v = views.get(r);
      if (!v) return;
      const gap = blankKind(rows, i, settings);
      v.spacer.hidden = !gap;
      v.spacer.classList.toggle('manual', gap === 'manual');
      v.spacerText.textContent = gap === 'auto' ? tr('blankAuto') : tr('blank');
      v.spacerX.hidden = gap !== 'manual';
      v.gapAdd.hidden = i === 0 || !!gap;
      fillHead(v);
    });
  };

  const activeInput = () => root.getRootNode().activeElement;

  const reveal = (v) => {
    if (!v.el.isConnected) return;
    const list = $('list');
    const a = v.el.getBoundingClientRect();
    const b = list.getBoundingClientRect();
    const behavior = reduced.matches ? 'auto' : 'smooth';
    if (a.bottom > b.bottom) list.scrollBy({ top: a.bottom - b.bottom, behavior });
    else if (a.top < b.top) list.scrollBy({ top: a.top - b.top, behavior });
  };

  // 操作中の行はDOMから外さない（外すとフォーカスや押しかけのクリックが失われる）
  const arrange = () => {
    if (pressed) {
      untidy = true;
      return;
    }
    untidy = false;
    sortRows();
    const els = rows.map((r) => views.get(r).el);
    if (els.some((e, i) => i && !(els[i - 1].compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING))) {
      const at = Math.max(0, els.findIndex((e) => e.contains(activeInput()) || e.classList.contains('open')));
      els.slice(0, at).forEach((e) => els[at].before(e));
      els.slice(at + 1).reduce((prev, e) => { prev.after(e); return e; }, els[at]);
      if (openRow && views.has(openRow)) reveal(views.get(openRow));
    }
    updateSpacers();
  };

  const press = (e) => { if (e.button === 0 && !e.ctrlKey) pressed = true; };
  const release = () => {
    if (!pressed) return;
    pressed = false;
    if (untidy) setTimeout(arrange);
  };
  root.addEventListener('pointerdown', press, true);
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);

  const setTime = (v, t) => {
    v.row.t = Math.max(0, t);
    v.val.value = fmtTime(v.row.t);
    fillHead(v);
    arrange();
    renderOut();
    save();
  };

  const TIME_UNITS = /^(?:(\d+)(?:時間?|小時|시간?|h))?(?:(\d+)(?:分|분|m))?(?:(\d+)(?:秒|초|s)?)?$/i;

  // (3:05) のような書式でも、表示された形のまま数字を直せるようにする
  const shape = (x) => x.normalize('NFKC').trim().replace(/\d+/g, '0');
  const parseTime = (text) => {
    const s = text.normalize('NFKC').trim();
    const u = !/^[\d\s]*$/.test(s) && s.replace(/\s/g, '').match(TIME_UNITS);
    if (u) return Number(u[1] || 0) * 3600 + Number(u[2] || 0) * 60 + Number(u[3] || 0);
    const asShown = /^[^\d]*s[^hm\d]*$/.test(settings.timeFormat) && [5, 65, 3665].some((t) => shape(fmtTime(t)) === shape(s));
    const c = s.replace(/\s*[:.,;、。・/ー-]\s*|\s+/g, ':');
    if (!asShown && !/^\d+(:\d{1,2}){0,2}$/.test(c)) return null;
    const parts = s.match(/\d+/g).map(Number);
    if (parts.slice(1).some((n) => n > 59)) return null;
    return parts.reduce((a, n) => a * 60 + n, 0);
  };

  const timeInput = (v) => {
    const i = el('input', 'val mono');
    i.value = fmtTime(v.row.t);
    i.setAttribute('aria-label', tr('time'));
    i.title = tr('timeTitle');
    i.spellcheck = false;
    const commit = () => {
      if (rebuilding || i.value === fmtTime(v.row.t)) return;
      const t = parseTime(i.value);
      if (t === null) i.value = fmtTime(v.row.t);
      else if (t !== v.row.t) setTime(v, t);
      else i.value = fmtTime(t);
    };
    i.addEventListener('focus', () => i.select());
    i.addEventListener('blur', commit);
    i.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      if (e.key === 'Enter') i.blur();
      if (e.key === 'Escape') {
        i.value = fmtTime(v.row.t);
        i.blur();
      }
    });
    return i;
  };

  const hideToast = () => {
    clearTimeout(toastTimer);
    $('toast').hidden = true;
    deleted = null;
  };

  const remove = (v) => {
    const r = v.row;
    if (!rows.includes(r)) return;
    rows.splice(rows.indexOf(r), 1);
    if (openRow === r) openRow = null;
    v.el.classList.remove('open');
    v.el.classList.add('collapsed-row');
    v.el.inert = true;
    renderOut();
    save();
    setTimeout(() => {
      v.el.remove();
      if (views.get(r) === v) views.delete(r);
      arrange();
      $('hint').hidden = rows.length > 0;
    }, motion());
    deleted = r;
    const name = r.title || (isSong(r) ? r.artist : '') || fmtTime(r.t);
    const [before, after] = tr('deletedRow').split('{name}');
    $('toastText').replaceChildren(el('span', null, before + name), el('span', 'tail', after));
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6000);
  };

  const insertRow = (r, open) => {
    rows.push(r);
    sortRows();
    const v = makeRow(r);
    v.el.classList.add('collapsed-row');
    const next = rows[rows.indexOf(r) + 1];
    $('list').insertBefore(v.el, next ? views.get(next).el : null);
    $('hint').hidden = true;
    updateSpacers();
    renderOut();
    save();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      v.el.classList.remove('collapsed-row');
      if (open) setOpen(r, { focus: true });
    }));
  };

  $('undo').addEventListener('click', () => {
    if (!deleted) return;
    const r = deleted;
    hideToast();
    insertRow(r, false);
  });

  const makeRow = (r) => {
    const v = { row: r };
    v.el = el('div', 'row');
    const inner = el('div', 'row-in');

    const setGap = (on) => {
      r.gapBefore = on;
      updateSpacers();
      renderOut();
      save();
    };
    v.spacer = el('div', 'spacer');
    const spc = el('span', 'sp-c');
    v.spacerText = el('span', null, tr('blank'));
    v.spacerX = iconBtn(SVG.x, tr('blankRemove'));
    v.spacerX.addEventListener('click', (e) => { e.stopPropagation(); setGap(false); });
    spc.append(v.spacerText, v.spacerX);
    v.spacer.append(spc);
    v.spacer.hidden = true;
    v.gapAdd = el('button', 'gap-add');
    v.gapAdd.title = tr('blankAddTitle');
    v.gapAdd.append(el('span', null, tr('blankAdd')));
    v.gapAdd.addEventListener('click', (e) => { e.stopPropagation(); setGap(true); });

    const headWrap = el('div', 'wrap head-wrap');
    const headClip = el('div', 'clip');
    v.head = el('div', 'head');
    v.head.tabIndex = 0;
    v.head.setAttribute('role', 'button');
    v.head.addEventListener('click', () => setOpen(r, { focus: true }));
    v.head.addEventListener('keydown', (e) => {
      if (e.target === v.head && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        setOpen(r, { focus: true });
      }
    });
    headClip.append(v.head);
    headWrap.append(headClip);

    const drawerWrap = el('div', 'wrap drawer-wrap');
    const drawerClip = el('div', 'clip');
    const drawer = el('div', 'drawer');

    const top = el('div', 'drawer-top');
    const stepper = el('div', 'stepper');
    const minus = iconBtn(SVG.minus, tr('minus1'), '');
    const plus = iconBtn(SVG.plus, tr('plus1'), '');
    v.val = timeInput(v);
    minus.addEventListener('click', () => setTime(v, v.row.t - 1));
    plus.addEventListener('click', () => setTime(v, v.row.t + 1));
    stepper.append(minus, v.val, plus);
    const acts = el('div', 'acts');
    const play = el('button', 'play');
    play.innerHTML = SVG.play;
    play.append(el('span', null, tr('playHere')));
    play.title = tr('playHere');
    play.setAttribute('aria-label', tr('playHere'));
    const del = iconBtn(SVG.trash, tr('deleteRow'));
    const close = iconBtn(SVG.close, tr('close'));
    play.addEventListener('click', () => seek(r));
    del.addEventListener('click', () => remove(v));
    close.addEventListener('click', () => setOpen(null));
    acts.append(del, close);
    const left = el('div', 'dt-l');
    left.append(stepper, play);
    top.append(left, acts);

    const mid = el('div', 'drawer-mid');
    const setKind = (kind) => {
      if (r.kind === kind) return;
      r.kind = kind;
      fillFields(v);
      fillHead(v);
      updateSpacers();
      renderOut();
      save();
      if (v.inputs[0]) v.inputs[0].focus();
    };
    v.seg = el('div', 'seg');
    v.seg.setAttribute('role', 'group');
    v.seg.setAttribute('aria-label', tr('rowKind'));
    v.songBtn = el('button', null, tr('song'));
    v.otherBtn = el('button', null, tr('other'));
    v.songBtn.addEventListener('click', () => setKind('song'));
    v.otherBtn.addEventListener('click', () => setKind('other'));
    v.seg.append(v.songBtn, v.otherBtn);
    mid.append(v.seg);
    slideSeg(v.seg);
    v.mid = mid;

    v.fields = el('div', 'fields');
    drawer.append(top, mid, v.fields);
    drawerClip.append(drawer);
    drawerWrap.append(drawerClip);

    inner.append(v.spacer, headWrap, drawerWrap);
    v.el.append(v.gapAdd, inner);
    v.headWrap = headWrap;
    v.drawerWrap = drawerWrap;
    drawerWrap.inert = true;

    fillHead(v);
    fillFields(v);
    views.set(r, v);
    return v;
  };

  const swap = (v, on, instant) => {
    const from = v.el.offsetHeight;
    const out = on ? v.headWrap : v.drawerWrap;
    const inn = on ? v.drawerWrap : v.headWrap;
    const top = out.offsetTop;
    v.el.classList.toggle('open', on);
    v.headWrap.inert = on;
    v.drawerWrap.inert = !on;
    if (instant || reduced.matches) return;
    const to = v.el.offsetHeight;
    const ms = motion();
    const ease = 'cubic-bezier(.2, 0, 0, 1)';
    v.el.animate([{ height: from + 'px', overflow: 'hidden' }, { height: to + 'px', overflow: 'hidden' }], { duration: ms, easing: ease });
    inn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: ease });
    Object.assign(out.style, { display: 'grid', position: 'absolute', top: top + 'px', left: '0', right: '0', pointerEvents: 'none' });
    out.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms * 0.6, easing: 'ease-out', fill: 'forwards' }).finished.then(() => {
      out.getAnimations().forEach((a) => a.cancel());
      out.removeAttribute('style');
    }, () => {});
  };

  function setOpen(r, o = {}) {
    if (r && !views.has(r)) return;
    openRow = r;
    views.forEach((v) => {
      const on = v.row === r;
      if (v.el.classList.contains('open') !== on) swap(v, on, o.instant);
    });
    if (!r) return;
    const v = views.get(r);
    if (o.focus && v.inputs[0]) v.inputs[0].focus({ preventScroll: true });
    setTimeout(() => reveal(v), motion());
  }

  const markFocus = () => {
    const i = activeInput();
    const v = [...views.values()].find((x) => x.el.contains(i));
    if (!v || i.tagName !== 'INPUT') return null;
    return { field: v.inputs.indexOf(i), value: i.value, from: i.selectionStart, to: i.selectionEnd };
  };

  const restoreFocus = (v, mark) => {
    const i = mark.field < 0 ? v.val : v.inputs[mark.field];
    if (!i) return;
    i.focus({ preventScroll: true });
    if (mark.field < 0) i.value = mark.value;
    i.setSelectionRange(mark.from, mark.to);
  };

  const renderList = () => {
    const keep = openRow;
    const mark = markFocus();
    const top = $('list').scrollTop;
    rebuilding = true;
    views.forEach((v) => v.el.remove());
    rebuilding = false;
    views.clear();
    openRow = null;
    sortRows();
    const list = $('list');
    rows.forEach((r) => list.append(makeRow(r).el));
    $('hint').hidden = rows.length > 0;
    updateSpacers();
    if (keep && views.has(keep)) {
      setOpen(keep, { instant: true });
      if (mark) restoreFocus(views.get(keep), mark);
    }
    $('list').scrollTop = top;
  };

  const read = async (id) => {
    const key = 'v:' + id;
    const data = unsaved.get(key) || (await chrome.storage.local.get(key))[key];
    return { rows: (data?.rows ?? []).filter(Boolean).map(normalizeRow).sort(byTime), title: data?.title, date: data?.date };
  };

  const fill = (data) => {
    rows = data.rows;
    stored = { title: data.title, date: data.date };
    $('saved').textContent = rows.length ? tr('saved') : '';
    renderList();
    renderOut();
  };

  // 時間を打ちかけのまま閉じたり動画が変わったりしても、入力した時間を残す
  const settle = () => {
    const i = activeInput();
    if (i?.classList.contains('val') && root.contains(i)) i.blur();
    flush();
  };

  const load = async (s) => {
    settle();
    const data = await read(s.videoId);
    flush();
    hideToast();
    video = s;
    loadedAt = Date.now();
    lastSaved = null;
    openRow = null;
    fill(data);
    $('list').scrollTop = 0;
  };

  // 別のタブ、サイドパネル、ファイルの読み込みなど、このパネルの外で保存された内容に追いつく
  async function pull() {
    if (!video || pendingSave || writing || !chrome.runtime?.id) return;
    const id = video.videoId;
    const data = await read(id).catch(() => null);
    if (!data || video?.videoId !== id || pendingSave || writing) return;
    const flat = (list) => list.map((r) => JSON.stringify(normalizeRow(r)));
    const next = flat(data.rows);
    if (next.join() === flat(rows.slice().sort(byTime)).join()) return;
    const at = openRow && JSON.stringify(normalizeRow(openRow));
    if (deleted && next.includes(JSON.stringify(normalizeRow(deleted)))) hideToast();
    openRow = openRow && (data.rows[next.indexOf(at)] || data.rows.find((r) => r.t === openRow.t) || null);
    fill(data);
  }

  const tick = async () => {
    const s = await adapter.getState();
    if (!s || !s.videoId) {
      settle();
      video = null;
      showEmpty(tr('emptyNoVideo'), tr('emptyNoVideoSub'));
      return;
    }
    applyTheme(s.dark);
    if (!embedded && !popout && s.popped) {
      settle();
      video = null;
      showEmpty(tr('emptyPopped'), '');
      return;
    }
    if (!embedded && !popout && s.embedded) {
      settle();
      video = null;
      showEmpty(tr('emptyInPage'), tr('emptyInPageSub'));
      return;
    }
    showMain();
    if (!embedded) renderVt(s.title);
    $('now').textContent = fmtTime(Math.max(0, Math.floor(s.time) - settings.rewind));
    $('add').classList.toggle('ad', !!s.ad);
    if (!video || video.videoId !== s.videoId) {
      await load(s);
      return;
    }
    const changed = video.title !== s.title || video.date !== s.date;
    video = s;
    if (!changed) return;
    renderOut();
    if (pendingSave) save();
    else if (lastSaved && rows.length && Date.now() - loadedAt < 15000) save(lastSaved.updated);
  };

  const renderVt = (title) => {
    const vt = $('vt');
    if (vt.textContent === title) return;
    vt.textContent = title;
    vt.title = title;
    vt.hidden = !title;
    document.title = title ? `${title} - Setlist Stamp` : 'Setlist Stamp';
  };

  const loop = async () => {
    if (busy) return;
    busy = true;
    try { await tick(); } catch {} finally { busy = false; }
  };

  const flash = (text) => {
    $('addmsg').textContent = text;
    $('addmsg').hidden = false;
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => { $('addmsg').hidden = true; }, 2000);
  };

  $('list').addEventListener('click', (e) => {
    if (openRow && !e.target.closest('.row')) setOpen(null);
  });

  $('add').addEventListener('click', async () => {
    const s = await adapter.getState();
    if (!s || !s.videoId || !video || s.videoId !== video.videoId) return;
    if (s.ad) {
      flash(tr('adBlocked'));
      return;
    }
    insertRow(normalizeRow({ t: Math.floor(s.time) - settings.rewind, kind: newRowKind(settings) }), true);
  });

  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('out').textContent);
      $('copyl').textContent = tr('copied');
    } catch {
      $('copyl').textContent = tr('copyFailed');
    }
    setTimeout(() => { $('copyl').textContent = tr('copy'); }, 1200);
  });

  $('settings').addEventListener('click', () => adapter.openOptions());
  $('popout').addEventListener('click', () => adapter.popout());
  $('popin').addEventListener('click', () => adapter.popin());
  $('closePanel').addEventListener('click', () => adapter.close());

  const setPopped = (p) => {
    $('poppedBox').hidden = !p;
    $('bodyWrap').hidden = p;
    $('fold').hidden = p;
    $('popout').hidden = p;
    $('settings').hidden = p;
    $('closePanel').hidden = p;
  };
  $('fmt').addEventListener('click', () => adapter.openOptions());

  const setCollapsed = (c) => {
    root.classList.toggle('collapsed', c);
    $('fold').setAttribute('aria-expanded', String(!c));
    $('fold').setAttribute('aria-label', tr(c ? 'unfold' : 'fold'));
    $('fold').title = tr(c ? 'unfold' : 'fold');
    $('bodyWrap').inert = c;
  };
  $('fold').addEventListener('click', () => {
    const c = !root.classList.contains('collapsed');
    setCollapsed(c);
    chrome.storage.local.set({ collapsed: c });
  });

  const applySettings = (s) => {
    const same = settingsReady && JSON.stringify({ ...s, keep: 0 }) === JSON.stringify({ ...settings, keep: 0 });
    settings = s;
    settingsReady = true;
    if (same) return;
    root.classList.toggle('compact', s.density === 'compact');
    renderRewind();
    renderList();
    renderOut();
  };

  const onStorage = (changes, area) => {
    if ((area === 'sync' && changes.settings) || (area === 'local' && changes.keep)) whenSettings(applySettings);
    if (area === 'local' && video && changes['v:' + video.videoId]) pull();
  };
  chrome.storage.onChanged.addListener(onStorage);

  chrome.storage.local.get(['collapsed'], (v) => {
    if (embedded && v.collapsed) setCollapsed(true);
  });
  whenSettings(applySettings);
  loop();
  const timer = setInterval(loop, 500);
  window.addEventListener('pagehide', settle);
  window.addEventListener('pageshow', pull);

  return {
    refresh: () => { loop().then(pull); },
    setPopped,
    destroy: () => {
      settle();
      video = null;
      clearInterval(timer);
      window.removeEventListener('pagehide', settle);
      window.removeEventListener('pageshow', pull);
      window.removeEventListener('pointerup', release, true);
      window.removeEventListener('pointercancel', release, true);
      chrome.storage.onChanged.removeListener(onStorage);
      root.remove();
    }
  };
};
