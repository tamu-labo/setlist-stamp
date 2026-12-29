const applyOpenIn = (v) => {
  const side = v?.openIn === 'side';
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: side }).catch(() => {});
};
chrome.storage.sync.get({ settings: {} }).then((v) => applyOpenIn(v.settings), () => {});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.settings) applyOpenIn(changes.settings.newValue);
});

chrome.action.onClicked.addListener((tab) => {
  if (!tab.id || !tab.url || !/^https:\/\/www\.youtube\.com\//.test(tab.url)) return;
  chrome.tabs.sendMessage(tab.id, { type: 'toggle' }).catch(() => {});
});

const getPops = async () => (await chrome.storage.session.get('pops')).pops || {};
const setPops = (pops) => chrome.storage.session.set({ pops });

const notify = (tabId, value) => {
  chrome.tabs.sendMessage(tabId, { type: 'popped', value }).catch(() => {});
};

const openWindow = async (tabId) => {
  const pops = await getPops();
  if (pops[tabId]) {
    try {
      await chrome.windows.update(pops[tabId], { focused: true });
      return;
    } catch {}
  }
  const win = await chrome.windows.create({
    url: `panel.html?tab=${tabId}`,
    type: 'popup',
    width: 420,
    height: 780
  });
  await setPops({ ...(await getPops()), [tabId]: win.id });
  notify(tabId, true);
};

const opening = new Set();
const popout = async (tabId) => {
  if (opening.has(tabId)) return;
  opening.add(tabId);
  try { await openWindow(tabId); } finally { opening.delete(tabId); }
};

const popin = async (tabId) => {
  const pops = await getPops();
  if (!pops[tabId]) {
    notify(tabId, false);
    return;
  }
  try {
    await chrome.windows.remove(pops[tabId]);
  } catch {
    delete pops[tabId];
    await setPops(pops);
    notify(tabId, false);
  }
};

chrome.windows.onRemoved.addListener(async (windowId) => {
  const pops = await getPops();
  const entry = Object.entries(pops).find(([, w]) => w === windowId);
  if (!entry) return;
  delete pops[entry[0]];
  await setPops(pops);
  notify(Number(entry[0]), false);
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const pops = await getPops();
  if (!pops[tabId]) return;
  const w = pops[tabId];
  delete pops[tabId];
  await setPops(pops);
  try { await chrome.windows.remove(w); } catch {}
});

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const tabId = sender.tab?.id;
  if (msg.type === 'openOptions') chrome.runtime.openOptionsPage();
  if (msg.type === 'openSide' && sender.tab) chrome.sidePanel.open({ windowId: sender.tab.windowId }).catch(() => {});
  if (msg.type === 'popout' && tabId != null) popout(tabId);
  if (msg.type === 'popin' && tabId != null) popin(tabId);
  if (msg.type === 'isPopped' && tabId != null) {
    getPops().then((pops) => reply(!!pops[tabId]));
    return true;
  }
});
