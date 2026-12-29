const style = document.createElement('style');
style.textContent = SLS_CSS;
document.head.append(style);

const fixedTab = Number(new URLSearchParams(location.search).get('tab')) || null;
let tabId = fixedTab;

const send = (msg) => new Promise((resolve) => {
  if (tabId == null) return resolve(null);
  chrome.tabs.sendMessage(tabId, msg, (res) => {
    if (chrome.runtime.lastError) return resolve(null);
    resolve(res || null);
  });
});

const start = (settings) => {
  setLang(settings.lang);
  document.documentElement.lang = LANG.replace('_', '-');
  const panel = createSetlistPanel(document.body, {
    getState: () => send({ type: 'state' }),
    seek: (t) => send({ type: 'seek', t }),
    openOptions: () => chrome.runtime.openOptionsPage()
  }, { embedded: false, popout: !!fixedTab });

  if (fixedTab) {
    chrome.tabs.onUpdated.addListener((id, info) => {
      if (id === tabId && info.url) panel.refresh();
    });
  } else {
    const refreshTab = async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const id = tab?.id ?? null;
      if (id === tabId) return;
      tabId = id;
      panel.refresh();
    };
    chrome.tabs.onActivated.addListener(refreshTab);
    chrome.tabs.onUpdated.addListener((id, info) => {
      if (id === tabId && info.url) panel.refresh();
    });
    refreshTab();
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.settings && normalizeSettings(changes.settings.newValue).lang !== settings.lang) location.reload();
  });
};

whenSettings(start);
