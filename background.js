const DEFAULT_SETTINGS = {
  enabled: true,
  language: 'en',
  blockingLevel: 'aggressive',
  whitelist: [],
  stats: {
    totalBlocked: 0,
    todayBlocked: 0,
    adsBlocked: 0,
    trackersBlocked: 0,
    popupsBlocked: 0,
    malwareBlocked: 0,
    lastReset: new Date().toDateString()
  }
};

const AD_CATEGORIES = {
  'doubleclick.net': 'ads',
  'googlesyndication.com': 'ads',
  'googleadservices.com': 'ads',
  'popads.net': 'ads',
  'popcash.net': 'ads',
  'propellerads.com': 'ads',
  'adsterra.com': 'ads',
  'revcontent.com': 'ads',
  'taboola.com': 'ads',
  'outbrain.com': 'ads',
  'mgid.com': 'ads',
  'clickadu.com': 'ads',
  'google-analytics.com': 'trackers',
  'facebook.com/tr': 'trackers',
  'hotjar.com': 'trackers',
  'mixpanel.com': 'trackers',
  'amplitude.com': 'trackers',
  'segment.io': 'trackers',
  'analytics.twitter.com': 'trackers',
  'mc.yandex.ru': 'trackers',
  'metrika.yandex.ru': 'trackers',
  'quantserve.com': 'trackers',
  'scorecardresearch.com': 'trackers',
  'criteo.com': 'trackers',
  'facebook.com': 'popups',
  'connect.facebook.net': 'popups'
};

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    await chrome.storage.sync.set(DEFAULT_SETTINGS);
  } else if (details.reason === 'update') {
    const stored = await chrome.storage.sync.get(null);
    const merged = { ...DEFAULT_SETTINGS, ...stored };
    await chrome.storage.sync.set(merged);
  }
  await updateRules();
});

chrome.runtime.onStartup.addListener(async () => {
  await checkDailyReset();
  await updateRules();
});

async function checkDailyReset() {
  const stored = await chrome.storage.sync.get('stats');
  const today = new Date().toDateString();
  if (stored.stats && stored.stats.lastReset !== today) {
    stored.stats.todayBlocked = 0;
    stored.stats.lastReset = today;
    await chrome.storage.sync.set({ stats: stored.stats });
  }
}

async function updateRules() {
  const { enabled, whitelist } = await chrome.storage.sync.get(['enabled', 'whitelist']);

  if (!enabled) {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      disableRulesetIds: ['adware_rules']
    });
    return;
  }

  await chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: ['adware_rules']
  });

  if (whitelist && whitelist.length > 0) {
    const whitelistRules = whitelist.map((domain, index) => ({
      id: 10000 + index,
      priority: 2,
      action: { type: 'allow' },
      condition: {
        urlFilter: `||${domain}`,
        resourceTypes: ['script', 'image', 'xmlhttprequest', 'sub_frame', 'other']
      }
    }));

    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: Array.from({ length: 10000 }, (_, i) => 10000 + i),
      addRules: whitelistRules
    });
  }
}

async function incrementStats(url) {
  const stored = await chrome.storage.sync.get('stats');
  const stats = stored.stats || DEFAULT_SETTINGS.stats;
  const today = new Date().toDateString();

  if (stats.lastReset !== today) {
    stats.todayBlocked = 0;
    stats.lastReset = today;
  }

  stats.totalBlocked++;
  stats.todayBlocked++;

  let category = 'ads';
  for (const [domain, cat] of Object.entries(AD_CATEGORIES)) {
    if (url.includes(domain)) {
      category = cat;
      break;
    }
  }

  switch (category) {
    case 'ads':
      stats.adsBlocked++;
      break;
    case 'trackers':
      stats.trackersBlocked++;
      break;
    case 'popups':
      stats.popupsBlocked++;
      break;
    case 'malware':
      stats.malwareBlocked++;
      break;
  }

  await chrome.storage.sync.set({ stats });
}

chrome.declarativeNetRequest.onRuleMatchedDebug.addListener(async (info) => {
  await incrementStats(info.request.url);
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'GET_SETTINGS':
      chrome.storage.sync.get(null, (settings) => {
        sendResponse(settings);
      });
      return true;

    case 'SET_SETTINGS':
      chrome.storage.sync.set(message.data, () => {
        updateRules();
        sendResponse({ success: true });
      });
      return true;

    case 'TOGGLE_ENABLED':
      chrome.storage.sync.get('enabled', (stored) => {
        const newState = !stored.enabled;
        chrome.storage.sync.set({ enabled: newState }, () => {
          updateRules();
          sendResponse({ enabled: newState });
        });
      });
      return true;

    case 'ADD_WHITELIST':
      chrome.storage.sync.get('whitelist', (stored) => {
        const whitelist = stored.whitelist || [];
        if (!whitelist.includes(message.domain)) {
          whitelist.push(message.domain);
          chrome.storage.sync.set({ whitelist }, () => {
            updateRules();
            sendResponse({ success: true, whitelist });
          });
        } else {
          sendResponse({ success: false, message: 'Already whitelisted' });
        }
      });
      return true;

    case 'REMOVE_WHITELIST':
      chrome.storage.sync.get('whitelist', (stored) => {
        const whitelist = (stored.whitelist || []).filter(d => d !== message.domain);
        chrome.storage.sync.set({ whitelist }, () => {
          updateRules();
          sendResponse({ success: true, whitelist });
        });
      });
      return true;

    case 'GET_STATS':
      chrome.storage.sync.get('stats', (stored) => {
        sendResponse(stored.stats || DEFAULT_SETTINGS.stats);
      });
      return true;

    case 'RESET_STATS':
      chrome.storage.sync.set({ stats: DEFAULT_SETTINGS.stats }, () => {
        sendResponse({ success: true });
      });
      return true;

    case 'DOM_BLOCKED':
      incrementStats(message.url || 'dom-blocked');
      sendResponse({ success: true });
      return true;
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    chrome.storage.sync.get(['enabled', 'whitelist'], (stored) => {
      if (!stored.enabled) return;
      const whitelist = stored.whitelist || [];
      const url = new URL(tab.url);
      if (whitelist.some(d => url.hostname.includes(d))) return;
      chrome.tabs.sendMessage(tabId, { type: 'PAGE_LOADED', url: tab.url }).catch(() => {});
    });
  }
});
