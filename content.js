const AD_SELECTORS = [
  'iframe[src*="doubleclick"]',
  'iframe[src*="googlesyndication"]',
  'iframe[src*="googleadservices"]',
  'iframe[src*="popads"]',
  'iframe[src*="popcash"]',
  'iframe[src*="propellerads"]',
  'iframe[src*="adsterra"]',
  'iframe[src*="revcontent"]',
  'iframe[src*="taboola"]',
  'iframe[src*="outbrain"]',
  'iframe[src*="mgid"]',
  'iframe[src*="clickadu"]',
  'div[id*="google_ads"]',
  'div[id*="ad-slot"]',
  'div[id*="ad-banner"]',
  'div[id*="ad-container"]',
  'div[id*="ad-wrapper"]',
  'div[id*="ad-wrapper"]',
  'div[class*="ad-banner"]',
  'div[class*="ad-container"]',
  'div[class*="ad-wrapper"]',
  'div[class*="adsbygoogle"]',
  'div[class*="ad-placement"]',
  'div[class*="sponsored"]',
  'div[class*="advertisement"]',
  'div[data-ad]',
  'div[data-ad-slot]',
  'div[data-google-query-id]',
  'ins.adsbygoogle',
  '[id*="outbrain"]',
  '[id*="taboola"]',
  '[id*="revcontent"]',
  '.ad',
  '.ads',
  '.advertisement',
  '.ad-container',
  '.ad-wrapper',
  '.ad-banner',
  '.ad-slot',
  '.ad-unit',
  '.sponsored-content',
  '.sponsored-post',
  '.promoted-content',
  '.native-ad',
  '[aria-label="advertisement"]',
  '[aria-label="Sponsored"]',
  'a[href*="doubleclick.net/clk"]',
  'a[href*="googleadservices"]',
  'a[href*="click."][href*="ad"]',
  'img[src*="doubleclick"]',
  'img[src*="googleadservices"]',
  'img[src*="pixel."]',
  'img[width="1"][height="1"]',
  'img[width="0"][height="0"]',
  'script[src*="popads"]',
  'script[src*="propellerads"]',
  'script[src*="adsterra"]',
  'script[src*="popcash"]',
  'link[href*="adform"]',
  'link[href*="doubleclick"]',
  'meta[name="advertising"]'
];

const POPUP_PATTERNS = [
  'popup',
  'pop-under',
  'popunder',
  'interstitial',
  'overlay-ad',
  'modal-ad',
  'lightbox-ad'
];

let blockedCount = 0;

function removeAds() {
  AD_SELECTORS.forEach(selector => {
    try {
      document.querySelectorAll(selector).forEach(el => {
        el.remove();
        blockedCount++;
      });
    } catch (e) {}
  });
}

function blockPopups() {
  const originalOpen = window.open;
  window.open = function(url, target, features) {
    if (url && (
      url.includes('doubleclick') ||
      url.includes('googlesyndication') ||
      url.includes('popads') ||
      url.includes('popcash') ||
      url.includes('propellerads') ||
      url.includes('adsterra') ||
      url.includes('clickadu') ||
      url.includes('juicyads') ||
      url.includes('exoclick') ||
      url.includes('trafficjunky')
    )) {
      blockedCount++;
      return null;
    }
    return originalOpen.apply(this, arguments);
  };
}

function blockTracking() {
  if (navigator.sendBeacon) {
    const originalSendBeacon = navigator.sendBeacon;
    navigator.sendBeacon = function(url, data) {
      if (typeof url === 'string' && (
        url.includes('google-analytics') ||
        url.includes('facebook.com/tr') ||
        url.includes('analytics') ||
        url.includes('pixel') ||
        url.includes('tracking') ||
        url.includes('beacon')
      )) {
        blockedCount++;
        return true;
      }
      return originalSendBeacon.apply(this, arguments);
    };
  }
}

function hideOverlays() {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) {
          const style = window.getComputedStyle(node);
          if (
            style.position === 'fixed' &&
            (style.zIndex > 1000000 || style.zIndex === '2147483647') &&
            (style.width === '100%' || style.height === '100%' ||
             parseInt(style.width) >= window.innerWidth * 0.9 ||
             parseInt(style.height) >= window.innerHeight * 0.9)
          ) {
            node.remove();
            blockedCount++;
          }

          POPUP_PATTERNS.forEach(pattern => {
            if (
              (node.className && node.className.toString().toLowerCase().includes(pattern)) ||
              (node.id && node.id.toLowerCase().includes(pattern))
            ) {
              node.remove();
              blockedCount++;
            }
          });
        }
      });
    });
  });

  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true
  });
}

function removeAdStyles() {
  const style = document.createElement('style');
  style.textContent = `
    [class*="ad-banner"],
    [class*="ad-container"],
    [class*="ad-wrapper"],
    [class*="sponsored"],
    [class*="advertisement"],
    [id*="google_ads"],
    [id*="ad-slot"],
    [id*="outbrain"],
    [id*="taboola"],
    ins.adsbygoogle {
      display: none !important;
      visibility: hidden !important;
      height: 0 !important;
      width: 0 !important;
      overflow: hidden !important;
      pointer-events: none !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}

function init() {
  blockPopups();
  blockTracking();
  removeAds();
  removeAdStyles();

  if (document.body) {
    hideOverlays();
  }

  if (blockedCount > 0) {
    chrome.runtime.sendMessage({
      type: 'DOM_BLOCKED',
      url: window.location.href,
      count: blockedCount
    }).catch(() => {});
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PAGE_LOADED') {
    blockedCount = 0;
    setTimeout(removeAds, 500);
    setTimeout(removeAds, 1000);
    setTimeout(removeAds, 2000);
    sendResponse({ success: true });
  }
  return true;
});

const observer = new MutationObserver(() => {
  removeAds();
});

if (document.body) {
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}
