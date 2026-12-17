// c:\Users\darks\extension\popup.js

document.addEventListener("DOMContentLoaded", () => {
  const EXPECTED_HASH = "0fea7750f6ef3605a7bb018500012e3b1ecc1f649473aa45a59a35a6074525ea";
  const AUTHOR = "darkstyu";
  const GITHUB_URL = "https://github.com/darkstyu";
  const TELEGRAM_URL = "https://t.me/Pricetings";

  const toggleEnabled = document.getElementById("toggleEnabled");
  const statusPill = document.getElementById("statusPill");
  const statusText = document.getElementById("statusText");
  const maskTags = document.querySelectorAll("[data-mask-tag]");
  const activeLabels = ["Hidden", "Chrome", "Masked"];

  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function restoreCredits(creditsEl) {
    const byEl = creditsEl.querySelector(".credit-by strong");
    const ghEl = creditsEl.querySelector("a.github");
    const tgEl = creditsEl.querySelector("a.telegram");
    if (byEl) byEl.textContent = AUTHOR;
    if (ghEl) ghEl.setAttribute("href", GITHUB_URL);
    if (tgEl) tgEl.setAttribute("href", TELEGRAM_URL);
  }

  async function verifyCredits() {
    const creditsEl = document.querySelector("footer.credits");
    if (!creditsEl) return false;
    const byText = creditsEl.querySelector(".credit-by strong")?.textContent?.trim() || "";
    const ghHref = creditsEl.querySelector("a.github")?.getAttribute("href")?.trim() || "";
    const tgHref = creditsEl.querySelector("a.telegram")?.getAttribute("href")?.trim() || "";
    const digest = await sha256Hex(`${byText}|${ghHref}|${tgHref}`);
    if (digest !== EXPECTED_HASH) {
      restoreCredits(creditsEl);
      chrome.storage.local.set({ enabled: false });
      render(false);
      return false;
    }
    return true;
  }

  function render(enabled) {
    toggleEnabled.checked = enabled;
    statusText.textContent = enabled ? "Active — Brave hidden" : "Paused — Brave exposed";
    statusPill.classList.toggle("off", !enabled);
    maskTags.forEach((tag, idx) => {
      tag.textContent = enabled ? activeLabels[idx] : "Off";
      tag.classList.toggle("off", !enabled);
    });
  }

  verifyCredits().then((ok) => {
    const creditsEl = document.querySelector("footer.credits");
    if (creditsEl) {
      const observer = new MutationObserver(() => {
        verifyCredits();
      });
      observer.observe(creditsEl, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true
      });
    }

    if (!ok) return;
    chrome.storage.local.get(["enabled"], (res) => {
      render(res.enabled !== false);
    });
  });

  toggleEnabled.addEventListener("change", async () => {
    const ok = await verifyCredits();
    if (!ok) return;
    const enabled = toggleEnabled.checked;
    chrome.storage.local.set({ enabled });
    render(enabled);
  });
});
