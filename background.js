// c:\Users\darks\extension\background.js

const DEFAULT_STATE = {
  enabled: true
};

const SEC_CH_UA_RULE_ID = 1;

function buildChromeSecChUa() {
  const brands = navigator.userAgentData?.brands;
  if (Array.isArray(brands) && brands.length > 0) {
    return brands
      .map((b) => {
        const brand = b.brand === "Brave" ? "Google Chrome" : b.brand;
        return `"${brand}";v="${b.version}"`;
      })
      .join(", ");
  }
  const match = navigator.userAgent.match(/Chrome\/(\d+)/);
  const major = match ? match[1] : "131";
  return `"Not A(Brand";v="8", "Chromium";v="${major}", "Google Chrome";v="${major}"`;
}

async function syncHeaderRule(enabled) {
  try {
    if (enabled) {
      const secChUa = buildChromeSecChUa();
      await chrome.declarativeNetRequest.updateSessionRules({
        removeRuleIds: [SEC_CH_UA_RULE_ID],
        addRules: [
          {
            id: SEC_CH_UA_RULE_ID,
            priority: 1,
            action: {
              type: "modifyHeaders",
              requestHeaders: [
                {
                  header: "Sec-CH-UA",
                  operation: "set",
                  value: secChUa
                }
              ]
            },
            condition: {
              urlFilter: "*",
              resourceTypes: ["main_frame", "sub_frame", "xmlhttprequest", "script"]
            }
          }
        ]
      });
    } else {
      await chrome.declarativeNetRequest.updateSessionRules({
        removeRuleIds: [SEC_CH_UA_RULE_ID]
      });
    }
  } catch {
    // Ignore if rule update fails in restricted contexts.
  }
}

function updateBadge(enabled) {
  chrome.action.setBadgeText({ text: enabled ? "ON" : "OFF" }).catch(() => {});
  chrome.action
    .setBadgeBackgroundColor({ color: enabled ? "#16a34a" : "#6b7280" })
    .catch(() => {});
}

chrome.runtime.onInstalled.addListener(async () => {
  const res = await chrome.storage.local.get(["enabled"]);
  const enabled = res.enabled !== false;
  if (res.enabled === undefined) {
    await chrome.storage.local.set(DEFAULT_STATE);
  }
  await syncHeaderRule(enabled);
  updateBadge(enabled);
});

chrome.storage.local.get(["enabled"], (res) => {
  const enabled = res.enabled !== false;
  syncHeaderRule(enabled);
  updateBadge(enabled);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.enabled) {
    const enabled = changes.enabled.newValue !== false;
    syncHeaderRule(enabled);
    updateBadge(enabled);
  }
});
