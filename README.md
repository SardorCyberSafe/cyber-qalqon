# Cyber Qalqon

> Aggressive adware, ad, and tracker blocker for Chrome & Firefox

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Manifest](https://img.shields.io/badge/manifest-V3-orange)

## Features

- **Aggressive Blocking** - Blocks ads, trackers, pop-ups, and malware domains
- **Real-time Protection** - Monitors and blocks threats as you browse
- **Multi-language Support** - Uzbek, English, and Russian
- **Custom Whitelist** - Add trusted sites to bypass blocking
- **Statistics Dashboard** - Track blocked threats in real-time
- **Dark Mode UI** - Professional blue/white theme

## Blocking Categories

| Category | Description | Examples |
|----------|-------------|----------|
| Ads | Advertising networks | Google Ads, Facebook Ads, Taboola |
| Trackers | Analytics & tracking | Google Analytics, Hotjar, Mixpanel |
| Pop-ups | Pop-up windows | PopAds, PopCash, PropellerAds |
| Malware | Malicious domains | Known adware sources |

## Installation

### Chrome

1. Clone this repository
2. Open `chrome://extensions/`
3. Enable **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the `cyber-qalqon` folder

### Firefox

1. Clone this repository
2. Copy `firefox/manifest.json` to the root folder (replace existing)
3. Open `about:debugging`
4. Click **This Firefox**
5. Click **Load Temporary Add-on**
6. Select `manifest.json`

## Tech Stack

- **Manifest V3** - Latest extension manifest format
- **declarativeNetRequest API** - Network request blocking
- **chrome.i18n API** - Internationalization
- **chrome.storage API** - Settings persistence
- **Content Scripts** - DOM-level ad detection
- **Service Workers** - Background processing

## Project Structure

```
cyber-qalqon/
├── manifest.json              # Chrome manifest
├── background.js              # Service worker
├── content.js                 # Content script
├── content.css                # Content styles
├── popup/
│   ├── popup.html             # Popup UI
│   ├── popup.js               # Popup logic
│   └── popup.css              # Popup styles
├── options/
│   ├── options.html           # Settings page
│   ├── options.js             # Settings logic
│   └── options.css            # Settings styles
├── rules/
│   └── rules.json             # Blocking rules (100+)
├── icons/
│   └── icon.svg               # Extension icon
├── _locales/
│   ├── en/messages.json       # English
│   ├── uz/messages.json       # Uzbek
│   └── ru/messages.json       # Russian
├── firefox/
│   └── manifest.json          # Firefox manifest
├── README.md
├── LICENSE
└── .gitignore
```

## Screenshots

### Popup
![Popup Screenshot](screenshots/popup.png)

### Options Page
![Options Screenshot](screenshots/options.png)

## Internationalization

The extension supports 3 languages:
- **English** (en) - Default
- **O'zbekcha** (uz) - Uzbek
- **Русский** (ru) - Russian

Users can switch languages from the popup or options page.

## Configuration

### Blocking Levels

- **Aggressive** - Blocks all ads, trackers, pop-ups, and malware
- **Moderate** - Blocks ads and trackers only
- **Basic** - Blocks known adware only

### Whitelist

Add trusted domains to bypass blocking:
1. Open Options page
2. Enter domain (e.g., `example.com`)
3. Click "Add to Whitelist"

## Development

### Testing

1. Load the extension in Chrome/Firefox
2. Visit websites with ads
3. Check the popup for blocked counts
4. Verify console logs for blocked requests

### Debugging

- **Service Worker**: Click "Inspect views: service worker" on extensions page
- **Content Script**: Open DevTools on any page
- **Popup**: Right-click extension icon, click "Inspect popup"

## API Reference

### Message Types

| Type | Direction | Description |
|------|-----------|-------------|
| `GET_SETTINGS` | Popup → Background | Get all settings |
| `SET_SETTINGS` | Popup → Background | Update settings |
| `TOGGLE_ENABLED` | Popup → Background | Toggle protection |
| `ADD_WHITELIST` | Options → Background | Add domain to whitelist |
| `REMOVE_WHITELIST` | Options → Background | Remove domain from whitelist |
| `GET_STATS` | Popup → Background | Get blocking statistics |
| `RESET_STATS` | Options → Background | Reset all statistics |
| `DOM_BLOCKED` | Content → Background | Report DOM-level block |

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

**Cyber Qalqon Team**

- GitHub: [@yourusername](https://github.com/yourusername)

## Acknowledgments

- Chrome Extensions documentation
- Firefox WebExtensions documentation
- Open-source ad blocking community

---

Made with care for a cleaner web experience
