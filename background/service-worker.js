const DEFAULTS = {
  enabled: true,
  panelVisible: true,
  theme: "dark",
  language: "zh-CN",
  reminderMinutes: { like: 15, follow: 15, followBack: 15 },
  reminderEnabled: true,
  desktopNotifications: false,
  showPostTags: true,
  showVerified: true,
  showRelationship: true,
  autoCleanDays: 180
};

chrome.runtime.onInstalled.addListener(async () => {
  const current = await chrome.storage.local.get("settings");
  await chrome.storage.local.set({ settings: { ...DEFAULTS, ...(current.settings || {}) } });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "XORBIT_OPEN_DASHBOARD") {
    chrome.tabs.create({ url: chrome.runtime.getURL("dashboard/index.html") });
    sendResponse({ ok: true });
    return true;
  }
  if (message?.type === "XORBIT_NOTIFY" && message.title && message.body) {
    chrome.notifications.create({
      type: "basic",
      iconUrl: chrome.runtime.getURL("assets/icons/icon128.png"),
      title: message.title,
      message: message.body
    });
    sendResponse({ ok: true });
    return true;
  }
  if (message?.type === "XORBIT_GET_SETTINGS") {
    chrome.storage.local.get("settings").then(({ settings }) => sendResponse({ settings: { ...DEFAULTS, ...(settings || {}) } }));
    return true;
  }
});
