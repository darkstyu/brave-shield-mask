<div align="center">
  <img src="logo.jpg" alt="Brave Shield Mask Logo" width="96" height="96" />
  <h1>Brave Shield Mask</h1>
  <p><strong>Hide Brave browser fingerprints without disabling your adblocker.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Manifest-V3-22c55e?style=for-the-badge" alt="Manifest V3" />
    <img src="https://img.shields.io/badge/Browser-Brave%20%2F%20Chromium-0ea5e9?style=for-the-badge" alt="Brave / Chromium" />
    <img src="https://img.shields.io/badge/Status-Undetectable-4ade80?style=for-the-badge" alt="Undetectable" />
  </p>
</div>

---

## Why Brave Shield Mask?

Many websites block access when they detect **Brave** or an active **adblocker**—forcing you to turn off privacy protections. **Brave Shield Mask** masks Brave-specific browser signals at both the JavaScript and HTTP header layers so sites treat your browser like standard Google Chrome while your adblocker stays **on**.

## Features

- **Zero-Crash `navigator.brave` Masking** — Safely removes or hides `navigator.brave` and `'brave' in navigator` at `document_start` across all frames.
- **`userAgentData` Normalization** — Replaces `"Brave"` with `"Google Chrome"` in `navigator.userAgentData.brands`, `getHighEntropyValues()`, and `toJSON()`.
- **HTTP `Sec-CH-UA` Header Spoofing** — Uses `declarativeNetRequest` session rules to rewrite the `Sec-CH-UA` header sent to servers.
- **Native `toString()` Stealth** — Wrapped getters and methods return `[native code]` when inspected.
- **One-Click Toggle & Clean UI** — Enable or pause masking anytime from the extension popup.

## Installation (Brave / Chrome)

1. Download or clone this repository:
   ```bash
   git clone https://github.com/darkstyu/brave-shield-mask.git
   ```
2. Open `brave://extensions` (or `chrome://extensions`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the `brave-shield-mask` folder.

## Credits

Crafted by **darkstyu**

- **GitHub:** [https://github.com/darkstyu](https://github.com/darkstyu)
- **Telegram:** [https://t.me/Pricetings](https://t.me/Pricetings)
