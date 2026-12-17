// c:\Users\darks\extension\content.js

(() => {
  const FLAG_KEY = "__bsm_enabled";

  function syncFlag(enabled) {
    try {
      window.localStorage.setItem(FLAG_KEY, enabled ? "1" : "0");
    } catch {
      // Ignore sandboxed/opaque origin storage errors.
    }
  }

  chrome.storage.local.get(["enabled"], (res) => {
    syncFlag(res.enabled !== false);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.enabled) {
      syncFlag(changes.enabled.newValue !== false);
    }
  });
})();
