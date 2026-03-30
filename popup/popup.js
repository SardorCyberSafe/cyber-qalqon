function t(key) {
  return chrome.i18n.getMessage(key) || key;
}

function initI18n() {
  document.getElementById('popupTitle').textContent = t('popupTitle');
  document.getElementById('popupSubtitle').textContent = t('popupSubtitle');
  document.getElementById('blockedTotalLabel').textContent = t('blockedTotal');
  document.getElementById('blockedTodayLabel').textContent = t('blockedToday');
  document.getElementById('blockedAdsLabel').textContent = t('blockedAds');
  document.getElementById('blockedTrackersLabel').textContent = t('blockedTrackers');
  document.getElementById('blockedPopupsLabel').textContent = t('blockedPopups');
  document.getElementById('blockedMalwareLabel').textContent = t('blockedMalware');
  document.getElementById('settingsLabel').textContent = t('settings');
  document.getElementById('aboutLabel').textContent = t('about');
}

function loadSettings() {
  chrome.storage.sync.get(['enabled', 'language', 'stats'], (data) => {
    const enabled = data.enabled !== false;
    const language = data.language || 'en';
    const stats = data.stats || {
      totalBlocked: 0,
      todayBlocked: 0,
      adsBlocked: 0,
      trackersBlocked: 0,
      popupsBlocked: 0,
      malwareBlocked: 0
    };

    const statusToggle = document.getElementById('statusToggle');
    const statusText = document.getElementById('statusText');
    const protectionLevel = document.getElementById('protectionLevel');
    const languageSelect = document.getElementById('languageSelect');

    statusToggle.checked = enabled;
    statusText.textContent = enabled ? t('statusEnabled') : t('statusDisabled');
    statusText.className = `status-text ${enabled ? '' : 'disabled'}`;
    protectionLevel.textContent = enabled ? t('protectionLevel') : '';
    protectionLevel.style.display = enabled ? 'inline-flex' : 'none';
    languageSelect.value = language;

    document.getElementById('totalBlocked').textContent = formatNumber(stats.totalBlocked);
    document.getElementById('todayBlocked').textContent = formatNumber(stats.todayBlocked);
    document.getElementById('adsBlocked').textContent = formatNumber(stats.adsBlocked);
    document.getElementById('trackersBlocked').textContent = formatNumber(stats.trackersBlocked);
    document.getElementById('popupsBlocked').textContent = formatNumber(stats.popupsBlocked);
    document.getElementById('malwareBlocked').textContent = formatNumber(stats.malwareBlocked);
  });
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

document.getElementById('statusToggle').addEventListener('change', function() {
  chrome.runtime.sendMessage({ type: 'TOGGLE_ENABLED' }, (response) => {
    if (response) {
      const statusText = document.getElementById('statusText');
      const protectionLevel = document.getElementById('protectionLevel');
      statusText.textContent = response.enabled ? t('statusEnabled') : t('statusDisabled');
      statusText.className = `status-text ${response.enabled ? '' : 'disabled'}`;
      protectionLevel.style.display = response.enabled ? 'inline-flex' : 'none';
      protectionLevel.textContent = response.enabled ? t('protectionLevel') : '';
    }
  });
});

document.getElementById('languageSelect').addEventListener('change', function() {
  const newLang = this.value;
  chrome.storage.sync.set({ language: newLang }, () => {
    document.documentElement.lang = newLang;
    chrome.runtime.reload();
  });
});

document.getElementById('settingsBtn').addEventListener('click', function() {
  chrome.runtime.openOptionsPage();
});

document.getElementById('aboutBtn').addEventListener('click', function() {
  chrome.tabs.create({ url: 'https://github.com/yourusername/cyber-qalqon' });
});

initI18n();
loadSettings();

setInterval(() => {
  chrome.storage.sync.get('stats', (data) => {
    if (data.stats) {
      document.getElementById('totalBlocked').textContent = formatNumber(data.stats.totalBlocked);
      document.getElementById('todayBlocked').textContent = formatNumber(data.stats.todayBlocked);
      document.getElementById('adsBlocked').textContent = formatNumber(data.stats.adsBlocked);
      document.getElementById('trackersBlocked').textContent = formatNumber(data.stats.trackersBlocked);
      document.getElementById('popupsBlocked').textContent = formatNumber(data.stats.popupsBlocked);
      document.getElementById('malwareBlocked').textContent = formatNumber(data.stats.malwareBlocked);
    }
  });
}, 2000);
