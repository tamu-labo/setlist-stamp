const videoId = () => {
  if (location.pathname === '/watch') return new URLSearchParams(location.search).get('v');
  if (location.pathname.startsWith('/live/')) {
    return document.querySelector('ytd-watch-flexy')?.getAttribute('video-id') || null;
  }
  return null;
};

const meta = (id) => {
  let date = '';
  const ld = document.querySelector('#microformat script[type="application/ld+json"]');
  if (ld && ld.textContent.includes(id)) {
    try {
      const j = JSON.parse(ld.textContent);
      const raw = j.publication?.[0]?.startDate || j.uploadDate || '';
      const d = new Date(raw);
      if (raw && !isNaN(d)) date = `${d.getFullYear()}/${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`;
    } catch {}
  }
  const h1 = document.querySelector('ytd-watch-metadata h1');
  const title = (h1?.textContent || document.title.replace(/^\(\d+\+?\) /, '').replace(/ - YouTube$/, '')).trim();
  return { title, date };
};

let host = null;
let panelApi = null;
let popped = false;
let shownFor = null;
let mountedFor = null;
const hiddenFor = new Set();
const saved = new Map();
let mounting = false;
let showBtn = DEFAULT_SETTINGS.playerButton;
let openIn = DEFAULT_SETTINGS.openIn;
let btn = null;

const state = () => {
  const id = videoId();
  const player = document.querySelector('#movie_player');
  const video = player?.querySelector('video');
  if (!id || !video) return { videoId: null };
  return {
    videoId: id,
    time: video.currentTime,
    ad: player.classList.contains('ad-showing'),
    dark: document.documentElement.hasAttribute('dark'),
    embedded: !!host?.isConnected && !popped,
    popped,
    ...meta(id)
  };
};

const seek = (t) => {
  const video = document.querySelector('#movie_player video');
  if (video) video.currentTime = t;
};

const createHost = () => {
  const el = document.createElement('div');
  el.id = 'sls-host';
  const shadow = el.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent = SLS_CSS;
  shadow.append(style);
  ['keydown', 'keyup', 'keypress'].forEach((t) => shadow.addEventListener(t, (e) => e.stopPropagation()));
  panelApi = createSetlistPanel(shadow, {
    getState: async () => state(),
    seek: async (t) => seek(t),
    openOptions: () => chrome.runtime.sendMessage({ type: 'openOptions' }),
    popout: () => chrome.runtime.sendMessage({ type: 'popout' }),
    popin: () => chrome.runtime.sendMessage({ type: 'popin' }),
    close: () => hide()
  }, { embedded: true });
  chrome.runtime.sendMessage({ type: 'isPopped' }, (v) => {
    if (chrome.runtime.lastError) return;
    popped = !!v;
    panelApi.setPopped(popped);
  });
  return el;
};

const hasSaved = async (id) => {
  if (!saved.has(id)) {
    const key = 'v:' + id;
    const v = (await chrome.storage.local.get(key))[key];
    saved.set(id, !!(v && v.rows && v.rows.length));
  }
  return saved.get(id);
};

const wanted = async (id) => {
  if (openIn === 'side') return false;
  if (shownFor === id || (mountedFor === id && host?.isConnected)) return true;
  if (hiddenFor.has(id)) return false;
  return popped || hasSaved(id);
};

const unmount = () => {
  if (host?.isConnected) host.remove();
};

const ensureMount = async () => {
  if (mounting) return;
  mounting = true;
  try {
    const id = videoId();
    if (!id || !(await wanted(id))) {
      unmount();
      return;
    }
    const target = document.querySelector('ytd-watch-flexy #secondary-inner');
    if (!target) return;
    if (!host) host = createHost();
    if (host.parentElement !== target) target.prepend(host);
    mountedFor = id;
  } finally {
    mounting = false;
  }
};

const hide = () => {
  const id = videoId();
  if (!id) return;
  shownFor = null;
  hiddenFor.add(id);
  unmount();
  ensureButton();
};

const show = async () => {
  const id = videoId();
  if (!id) return;
  shownFor = id;
  hiddenFor.delete(id);
  await ensureMount();
  ensureButton();
};

const toggle = () => {
  if (host?.isConnected) hide();
  else show();
};

const SVG_NS = 'http://www.w3.org/2000/svg';

const createButton = (ref) => {
  const b = document.createElement('button');
  b.className = 'ytp-button sls-ytp-btn';
  b.setAttribute('aria-label', tr('playerBtn'));
  b.title = tr('playerBtn');
  const svg = document.createElementNS(SVG_NS, 'svg');
  const vb = ref?.getAttribute('viewBox') || '0 0 36 36';
  const size = Number(vb.trim().split(/\s+/)[2]) || 36;
  svg.setAttribute('viewBox', vb);
  svg.setAttribute('width', ref?.getAttribute('width') || '100%');
  svg.setAttribute('height', ref?.getAttribute('height') || '100%');
  svg.style.pointerEvents = 'none';
  const g = document.createElementNS(SVG_NS, 'g');
  const k = (size - 24) / 2;
  g.setAttribute('transform', `translate(${k} ${k})`);
  [[6.5, 14], [11, 9], [15.5, 14]].forEach(([y, w], i) => {
    const r = document.createElementNS(SVG_NS, 'rect');
    r.setAttribute('x', '5');
    r.setAttribute('y', String(y));
    r.setAttribute('width', String(w));
    r.setAttribute('height', '2');
    r.setAttribute('rx', '1');
    r.setAttribute('fill', '#fff');
    if (i === 1) r.dataset.mid = '1';
    g.append(r);
  });
  svg.append(g);
  b.append(svg);
  b.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (openIn === 'side') {
      if (document.fullscreenElement) document.exitFullscreen?.();
      chrome.runtime.sendMessage({ type: 'openSide' });
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.();
      show();
    } else {
      toggle();
    }
  });
  return b;
};

const ensureButton = () => {
  const ctl = document.querySelector('#movie_player .ytp-right-controls');
  if (!showBtn || !videoId() || !ctl) {
    if (btn?.isConnected) btn.remove();
    return;
  }
  const gear = ctl.querySelector('.ytp-settings-button');
  if (!btn) btn = createButton(gear?.querySelector('svg'));
  if (!ctl.contains(btn)) {
    if (gear) gear.parentElement.insertBefore(btn, gear);
    else ctl.prepend(btn);
  }
  btn.querySelector('[data-mid]')?.setAttribute('fill', host?.isConnected ? '#3ea6ff' : '#fff');
};

let lang = null;

const applySettings = (s) => {
  showBtn = s.playerButton;
  openIn = s.openIn;
  setLang(s.lang);
  if (lang !== null && lang !== s.lang) {
    try { panelApi?.destroy(); } catch {}
    host?.remove();
    btn?.remove();
    host = null;
    panelApi = null;
    btn = null;
    ensureMount();
  }
  lang = s.lang;
  ensureButton();
};

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.settings) {
    applySettings(normalizeSettings(changes.settings.newValue));
    return;
  }
  if (area !== 'local') return;
  Object.entries(changes).forEach(([k, c]) => {
    if (k.startsWith('v:')) saved.set(k.slice(2), !!(c.newValue && c.newValue.rows && c.newValue.rows.length));
  });
});

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type === 'state') {
    reply(state());
    return;
  }
  if (msg.type === 'seek') {
    seek(msg.t);
    reply({ ok: true });
    return;
  }
  if (msg.type === 'toggle') {
    toggle();
    reply({ ok: true });
    return;
  }
  if (msg.type === 'popped') {
    popped = !!msg.value;
    if (panelApi) {
      panelApi.setPopped(popped);
      if (!popped) panelApi.refresh();
    }
  }
});

const alive = () => !!chrome.runtime?.id;
let timer = null;

const shutdown = () => {
  clearInterval(timer);
  document.removeEventListener('yt-navigate-finish', tick);
  try { panelApi?.destroy(); } catch {}
  btn?.remove();
  host?.remove();
};

const tick = async () => {
  if (!alive()) return shutdown();
  try {
    await ensureMount();
    ensureButton();
  } catch (e) {
    if (alive()) throw e;
    shutdown();
  }
};

whenSettings((s) => {
  applySettings(s);
  document.addEventListener('yt-navigate-finish', tick);
  timer = setInterval(tick, 1000);
  tick();
});
