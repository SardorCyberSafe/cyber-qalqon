function t(key) {
  return chrome.i18n.getMessage(key) || key;
}

function initI18n() {
  document.getElementById('settingsSubtitle').textContent = t('settings');
  document.getElementById('protectionTitle').textContent = t('protectionLevel');
  document.getElementById('enableProtectionLabel').textContent = t('statusEnabled');
  document.getElementById('enableProtectionDesc').textContent = t('extDescription');
  document.getElementById('blockingLevelLabel').textContent = t('blockingLevel');
  document.getElementById('blockingLevelDesc').textContent = t('levelAggressive');
  document.getElementById('levelAggressiveOption').textContent = t('levelAggressive');
  document.getElementById('levelModerateOption').textContent = t('levelModerate');
  document.getElementById('levelBasicOption').textContent = t('levelBasic');
  document.getElementById('whitelistTitle').textContent = t('whitelist');
  document.getElementById('whitelistInput').placeholder = t('whitelistPlaceholder');
  document.getElementById('addBtnText').textContent = t('addWhitelist');
  document.getElementById('emptyWhitelist').textContent = t('noWhitelisted');
  document.getElementById('statsTitle').textContent = t('blockedTotal');
  document.getElementById('statTotalLabel').textContent = t('blockedTotal');
  document.getElementById('statAdsLabel').textContent = t('blockedAds');
  document.getElementById('statTrackersLabel').textContent = t('blockedTrackers');
  document.getElementById('statPopupsLabel').textContent = t('blockedPopups');
  document.getElementById('statMalwareLabel').textContent = t('blockedMalware');
  document.getElementById('statTodayLabel').textContent = t('blockedToday');
  document.getElementById('resetBtnText').textContent = t('reset');
  document.getElementById('aboutTitle').textContent = t('about');
  document.getElementById('versionLabel').textContent = t('version');
  document.getElementById('developerLabel').textContent = t('developer');
  document.getElementById('viewSourceLink').textContent = t('viewSource');
  document.getElementById('reportBugLink').textContent = t('reportBug');
}

function loadSettings() {
  chrome.storage.sync.get(['enabled', 'language', 'blockingLevel', 'whitelist', 'stats'], (data) => {
    document.getElementById('enableProtection').checked = data.enabled !== false;
    document.getElementById('languageSelect').value = data.language || 'en';
    document.getElementById('blockingLevel').value = data.blockingLevel || 'aggressive';
    renderWhitelist(data.whitelist || []);
    renderStats(data.stats || {
      totalBlocked: 0,
      todayBlocked: 0,
      adsBlocked: 0,
      trackersBlocked: 0,
      popupsBlocked: 0,
      malwareBlocked: 0
    });
  });
}

function renderWhitelist(whitelist) {
  const container = document.getElementById('whitelistContainer');
  const emptyMsg = document.getElementById('emptyWhitelist');

  if (whitelist.length === 0) {
    container.innerHTML = '';
    container.appendChild(emptyMsg);
    emptyMsg.style.display = 'block';
    return;
  }

  container.innerHTML = '';
  whitelist.forEach(domain => {
    const item = document.createElement('div');
    item.className = 'whitelist-item';
    item.innerHTML = `
      <span>${domain}</span>
      <button class="remove-btn" data-domain="${domain}">${t('removeWhitelist')}</button>
    `;
    container.appendChild(item);
  });

  container.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const domain = this.getAttribute('data-domain');
      chrome.runtime.sendMessage({ type: 'REMOVE_WHITELIST', domain }, (response) => {
        if (response && response.success) {
          renderWhitelist(response.whitelist);
        }
      });
    });
  });
}

function renderStats(stats) {
  document.getElementById('statTotal').textContent = formatNumber(stats.totalBlocked);
  document.getElementById('statAds').textContent = formatNumber(stats.adsBlocked);
  document.getElementById('statTrackers').textContent = formatNumber(stats.trackersBlocked);
  document.getElementById('statPopups').textContent = formatNumber(stats.popupsBlocked);
  document.getElementById('statMalware').textContent = formatNumber(stats.malwareBlocked);
  document.getElementById('statToday').textContent = formatNumber(stats.todayBlocked);
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

document.getElementById('enableProtection').addEventListener('change', function() {
  chrome.storage.sync.set({ enabled: this.checked }, () => {
    chrome.runtime.sendMessage({ type: 'TOGGLE_ENABLED' });
  });
});

document.getElementById('blockingLevel').addEventListener('change', function() {
  chrome.storage.sync.set({ blockingLevel: this.value });
});

document.getElementById('languageSelect').addEventListener('change', function() {
  chrome.storage.sync.set({ language: this.value }, () => {
    location.reload();
  });
});

document.getElementById('addWhitelistBtn').addEventListener('click', function() {
  const input = document.getElementById('whitelistInput');
  const domain = input.value.trim().toLowerCase();

  if (!domain) return;

  let cleanDomain = domain.replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/.*$/, '');

  if (!cleanDomain.includes('.')) {
    input.style.borderColor = 'rgba(239, 68, 68, 0.5)';
    setTimeout(() => {
      input.style.borderColor = 'rgba(59, 130, 246, 0.2)';
    }, 2000);
    return;
  }

  chrome.runtime.sendMessage({ type: 'ADD_WHITELIST', domain: cleanDomain }, (response) => {
    if (response && response.success) {
      input.value = '';
      renderWhitelist(response.whitelist);
    }
  });
});

document.getElementById('whitelistInput').addEventListener('keypress', function(e) {
  if (e.key === 'Enter') {
    document.getElementById('addWhitelistBtn').click();
  }
});

document.getElementById('resetStatsBtn').addEventListener('click', function() {
  chrome.runtime.sendMessage({ type: 'RESET_STATS' }, (response) => {
    if (response && response.success) {
      loadSettings();
    }
  });
});

initI18n();
loadSettings();

setInterval(() => {
  chrome.storage.sync.get('stats', (data) => {
    if (data.stats) {
      renderStats(data.stats);
    }
  });
}, 3000);
