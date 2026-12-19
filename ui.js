const createSetlistPanel = (container, adapter, opts = {}) => {
  const embedded = !!opts.embedded;
  const popout = !!opts.popout;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const MOTION_MS = 220;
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
  root.innerHTML = `
    <div class="pane" data-r="main" hidden>
      <div class="bar">
        <div class="bar-l"><span class="h">セトリ</span><span class="sub" data-r="count">0 曲</span><span class="sub3" data-r="saved"></span></div>
        <div class="bar-r">
          <button class="ib" data-r="popout" aria-label="別ウィンドウで開く" title="別ウィンドウで開く">${SVG.pop}</button>
          <button class="ib" data-r="settings" aria-label="設定" title="設定">${SVG.gear}</button>
          <button class="ib fold" data-r="fold" aria-label="たたむ" title="たたむ" aria-expanded="true">${SVG.up}</button>
          <button class="ib" data-r="closePanel" aria-label="パネルを閉じる" title="パネルを閉じる">${SVG.x}</button>
        </div>
      </div>
      <div class="popped-box" data-r="poppedBox" hidden><span>別のウィンドウで表示しています</span><button data-r="popin">ここに戻す</button></div>
      <div class="body-wrap" data-r="bodyWrap"><div class="body-clip"><div class="body">
        <div class="list" data-r="list"><p class="hint" data-r="hint">「セトリに追加」を押すと、いまの再生位置を記録します</p></div>
        <div class="top">
          <button class="add" data-r="add">
            <span class="add-l">${SVG.plusBig}セトリに追加</span>
            <span class="add-r"><span class="add-sub" data-r="rewind"></span><span class="mono" data-r="now">0:00</span></span>
          </button>
          <p class="msg" data-r="addmsg" hidden></p>
        </div>
        <div class="toast" data-r="toast" hidden><span data-r="toastText"></span><button data-r="undo">元に戻す</button></div>
        <section class="export">
          <div class="exhead"><span>書き出し</span><button data-r="fmt">書式を編集</button></div>
          <pre class="mono" data-r="out"></pre>
          <button class="copy" data-r="copy">${SVG.copy}<span data-r="copyl">コピー</span></button>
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
  let saveTimer = null;
  let pendingSave = null;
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
  const sortRows = () => rows.sort((a, b) => a.t - b.t);

  const applyTheme = (dark) => {
    const t = dark ? 'dark' : 'light';
    if (root.dataset.theme === t) return;
    root.dataset.theme = t;
    chrome.storage.local.set({ theme: t });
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

  const save = () => {
    if (!video) return;
    const key = 'v:' + video.videoId;
    const snap = rows.map(normalizeRow);
    const meta = { title: video.title, date: video.date };
    clearTimeout(saveTimer);
    pendingSave = () => {
      pendingSave = null;
      if (snap.length) chrome.storage.local.set({ [key]: { rows: snap, ...meta, updated: Date.now() } }).then(() => pruneSetlists(settings.keep, key));
      else chrome.storage.local.remove(key);
      $('saved').textContent = '保存済み';
    };
    saveTimer = setTimeout(pendingSave, 300);
  };

  const renderOut = () => {
    $('out').textContent = video ? buildText(settings, rows, video) : '';
    $('count').textContent = rows.filter((r) => r.kind !== 'other').length + ' 曲';
  };

  const renderRewind = () => {
    $('rewind').textContent = settings.rewind > 0 ? `${settings.rewind}秒前` : '';
  };

  const seek = (r) => adapter.seek(r.t);

  const fillHead = (v) => {
    const r = v.row;
    const f = settings.fields;
    v.head.textContent = '';
    const tm = el('button', 'tm mono', fmtTime(r.t));
    tm.title = 'この位置へ移動';
    tm.tabIndex = -1;
    tm.addEventListener('click', (e) => { e.stopPropagation(); seek(r); });
    v.head.append(tm);
    if (r.kind === 'other') {
      const box = el('div', 'other');
      box.append(el('span', 'tag', '曲以外'), el('span', 'other-t', r.title || '内容未入力'));
      v.head.append(box);
      return;
    }
    const parts = [f.title && r.title, f.artist && r.artist, f.note && r.note].filter(Boolean);
    if (f.title && !r.title) {
      v.head.append(el('span', 'warn', '曲名未入力'));
      return;
    }
    if (!parts.length) return;
    const info = el('div', 'info');
    info.append(el('span', 'title', parts[0]));
    if (parts.length > 1) info.append(el('span', 'meta', parts.slice(1).join(' · ')));
    v.head.append(info);
  };

  const input = (cls, label, value, onInput) => {
    const i = el('input', cls);
    i.placeholder = label;
    i.setAttribute('aria-label', label.replace(/（.*$/, ''));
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
    const f = settings.fields;
    v.fields.textContent = '';
    v.seg.hidden = !(f.other || r.kind === 'other');
    v.songBtn.setAttribute('aria-pressed', String(r.kind !== 'other'));
    v.otherBtn.setAttribute('aria-pressed', String(r.kind === 'other'));
    v.gap.checked = r.gapBefore;
    const changed = (patch) => {
      Object.assign(r, patch);
      fillHead(v);
      renderOut();
      save();
    };
    const list = [];
    if (r.kind === 'other') {
      list.push(input('main', '内容（オープニング、告知 など）', r.title, (x) => changed({ title: x })));
    } else {
      if (f.title) list.push(input('main', '曲名', r.title, (x) => changed({ title: x })));
      if (f.artist) list.push(input(list.length ? '' : 'main', 'アーティスト', r.artist, (x) => changed({ artist: x })));
      if (f.note) list.push(input(list.length ? '' : 'main', '補足（Piano Ver.、with ○○ など）', r.note, (x) => changed({ note: x })));
    }
    chain(list);
    v.fields.append(...list);
    v.inputs = list;
  };

  const updateSpacers = () => {
    rows.forEach((r, i) => {
      const v = views.get(r);
      if (!v) return;
      const kind = blankKind(rows, i, settings);
      v.spacer.hidden = !kind;
      v.spacer.classList.toggle('manual', kind === 'manual');
      v.spacerText.textContent = kind === 'auto' ? '空行（自動）' : '空行';
    });
  };

  const reorder = () => {
    sortRows();
    const list = $('list');
    rows.forEach((r) => list.append(views.get(r).el));
    updateSpacers();
  };

  const nudge = (v, d) => {
    v.row.t = Math.max(0, v.row.t + d);
    v.val.textContent = fmtTime(v.row.t);
    fillHead(v);
    reorder();
    renderOut();
    save();
  };

  const hideToast = () => {
    clearTimeout(toastTimer);
    $('toast').hidden = true;
    deleted = null;
  };

  const remove = (v) => {
    const r = v.row;
    rows.splice(rows.indexOf(r), 1);
    if (openRow === r) openRow = null;
    v.el.classList.remove('open');
    v.el.classList.add('collapsed-row');
    v.el.inert = true;
    renderOut();
    save();
    setTimeout(() => {
      v.el.remove();
      views.delete(r);
      updateSpacers();
      $('hint').hidden = rows.length > 0;
    }, motion());
    deleted = r;
    const name = r.title || (r.kind === 'other' ? '' : r.artist) || fmtTime(r.t);
    $('toastText').textContent = `「${name}」を削除しました`;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 5000);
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

    v.spacer = el('div', 'spacer');
    v.spacerText = el('span', null, '空行');
    v.spacer.append(v.spacerText);
    v.spacer.hidden = true;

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
    const minus = iconBtn(SVG.minus, '1秒戻す', '');
    const plus = iconBtn(SVG.plus, '1秒進める', '');
    v.val = el('span', 'val mono', fmtTime(r.t));
    minus.addEventListener('click', () => nudge(v, -1));
    plus.addEventListener('click', () => nudge(v, 1));
    stepper.append(minus, v.val, plus);
    const acts = el('div', 'acts');
    const play = iconBtn(SVG.play, 'ここから再生');
    const del = iconBtn(SVG.trash, '削除');
    const close = iconBtn(SVG.close, '閉じる');
    play.addEventListener('click', () => seek(r));
    del.addEventListener('click', () => remove(v));
    close.addEventListener('click', () => setOpen(null));
    acts.append(play, del, close);
    top.append(stepper, acts);

    const mid = el('div', 'drawer-mid');
    v.seg = el('div', 'seg');
    v.seg.setAttribute('role', 'group');
    v.seg.setAttribute('aria-label', '行の種類');
    v.songBtn = el('button', null, '曲');
    v.otherBtn = el('button', null, '曲以外');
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
    v.songBtn.addEventListener('click', () => setKind('song'));
    v.otherBtn.addEventListener('click', () => setKind('other'));
    v.seg.append(v.songBtn, v.otherBtn);
    const chk = el('label', 'chk');
    v.gap = el('input');
    v.gap.type = 'checkbox';
    v.gap.addEventListener('change', () => {
      r.gapBefore = v.gap.checked;
      updateSpacers();
      renderOut();
      save();
    });
    chk.append(v.gap, document.createTextNode('前に空行'));
    mid.append(v.seg, chk);

    v.fields = el('div', 'fields');
    drawer.append(top, mid, v.fields);
    drawerClip.append(drawer);
    drawerWrap.append(drawerClip);

    inner.append(v.spacer, headWrap, drawerWrap);
    v.el.append(inner);
    v.headWrap = headWrap;
    v.drawerWrap = drawerWrap;
    drawerWrap.inert = true;

    fillHead(v);
    fillFields(v);
    views.set(r, v);
    return v;
  };

  function setOpen(r, o = {}) {
    openRow = r;
    views.forEach((v) => {
      const on = v.row === r;
      v.el.classList.toggle('open', on);
      v.headWrap.inert = on;
      v.drawerWrap.inert = !on;
    });
    if (!r) return;
    const v = views.get(r);
    if (o.focus && v.inputs[0]) v.inputs[0].focus({ preventScroll: true });
    setTimeout(() => {
      const list = $('list');
      const a = v.el.getBoundingClientRect();
      const b = list.getBoundingClientRect();
      const behavior = reduced.matches ? 'auto' : 'smooth';
      if (a.bottom > b.bottom) list.scrollBy({ top: a.bottom - b.bottom, behavior });
      else if (a.top < b.top) list.scrollBy({ top: a.top - b.top, behavior });
    }, motion());
  }

  const renderList = () => {
    const keep = openRow;
    views.forEach((v) => v.el.remove());
    views.clear();
    openRow = null;
    sortRows();
    const list = $('list');
    rows.forEach((r) => list.append(makeRow(r).el));
    $('hint').hidden = rows.length > 0;
    updateSpacers();
    if (keep && views.has(keep)) setOpen(keep);
  };

  const load = async () => {
    hideToast();
    const key = 'v:' + video.videoId;
    const data = (await chrome.storage.local.get(key))[key];
    rows = (data?.rows ?? []).map(normalizeRow);
    openRow = null;
    $('saved').textContent = rows.length ? '保存済み' : '';
    renderList();
    renderOut();
  };

  const tick = async () => {
    const s = await adapter.getState();
    if (!s || !s.videoId) {
      video = null;
      showEmpty('YouTubeの動画ページを開いてください', '開いている場合は、ページを再読み込みしてください');
      return;
    }
    applyTheme(s.dark);
    if (!embedded && !popout && s.popped) {
      video = null;
      showEmpty('セトリは別のウィンドウで表示しています', '');
      return;
    }
    if (!embedded && !popout && s.embedded) {
      video = null;
      showEmpty('セトリは動画ページの右側に表示しています', 'ページ内に表示できないときは、ここに表示します');
      return;
    }
    showMain();
    $('now').textContent = fmtTime(Math.max(0, Math.floor(s.time) - settings.rewind));
    $('add').classList.toggle('ad', !!s.ad);
    if (!video || video.videoId !== s.videoId) {
      video = s;
      await load();
      return;
    }
    const changed = video.title !== s.title || video.date !== s.date;
    video = s;
    if (changed) renderOut();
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

  $('add').addEventListener('click', async () => {
    const s = await adapter.getState();
    if (!s || !s.videoId || !video || s.videoId !== video.videoId) return;
    if (s.ad) {
      flash('広告の再生中は追加できません');
      return;
    }
    insertRow(normalizeRow({ t: Math.floor(s.time) - settings.rewind }), true);
  });

  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('out').textContent);
      $('copyl').textContent = 'コピーしました';
    } catch {
      $('copyl').textContent = 'コピーに失敗しました';
    }
    setTimeout(() => { $('copyl').textContent = 'コピー'; }, 1200);
  });

  $('settings').addEventListener('click', () => adapter.openOptions());
  $('popout').addEventListener('click', () => adapter.popout && adapter.popout());
  $('popin').addEventListener('click', () => adapter.popin && adapter.popin());
  $('closePanel').addEventListener('click', () => adapter.close && adapter.close());

  const setPopped = (p) => {
    root.classList.toggle('popped', p);
    $('poppedBox').hidden = !p;
    $('bodyWrap').hidden = p;
    $('fold').hidden = p || !embedded;
    $('popout').hidden = p || !embedded;
    $('settings').hidden = p;
    $('closePanel').hidden = p || !embedded;
  };
  $('fmt').addEventListener('click', () => adapter.openOptions());

  const setCollapsed = (c) => {
    root.classList.toggle('collapsed', c);
    $('fold').setAttribute('aria-expanded', String(!c));
    $('fold').setAttribute('aria-label', c ? '開く' : 'たたむ');
    $('fold').title = c ? '開く' : 'たたむ';
    $('bodyWrap').inert = c;
  };
  $('fold').addEventListener('click', () => {
    const c = !root.classList.contains('collapsed');
    setCollapsed(c);
    chrome.storage.local.set({ collapsed: c });
  });

  const applySettings = (s) => {
    settings = s;
    renderRewind();
    renderList();
    renderOut();
  };

  const onStorage = (changes, area) => {
    if (area === 'sync' && changes.settings) applySettings(normalizeSettings(changes.settings.newValue));
    if (area === 'local' && video) {
      const c = changes['v:' + video.videoId];
      if (c && c.newValue === undefined && rows.length) load();
    }
  };
  chrome.storage.onChanged.addListener(onStorage);

  chrome.storage.local.get(['theme', 'collapsed'], (v) => {
    if (v.theme) root.dataset.theme = v.theme;
    if (embedded && v.collapsed) setCollapsed(true);
  });
  loadSettings().then(applySettings);
  loop();
  const timer = setInterval(loop, 500);
  window.addEventListener('pagehide', () => { if (pendingSave) { clearTimeout(saveTimer); pendingSave(); } });

  return {
    refresh: () => { video = null; loop(); },
    setPopped,
    destroy: () => {
      clearInterval(timer);
      chrome.storage.onChanged.removeListener(onStorage);
      root.remove();
    }
  };
};
