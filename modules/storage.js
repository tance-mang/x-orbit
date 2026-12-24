(() => {
  const DEFAULT_SETTINGS = {
    enabled: true,
    panelVisible: true,
    theme: "dark",
    language: "zh-CN",
    reminderMinutes: { like: 15, follow: 15, followBack: 15 },
    reminderEnabled: true,
    enforceIntervals: false,
    desktopNotifications: false,
    showPostTags: true,
    showVerified: true,
    showRelationship: true,
    autoCleanDays: 180,
    keywords: null,
    excludedKeywords: []
  };

  async function getSettings() {
    const { settings = {} } = await chrome.storage.local.get("settings");
    return { ...DEFAULT_SETTINGS, ...settings, reminderMinutes: { ...DEFAULT_SETTINGS.reminderMinutes, ...(settings.reminderMinutes || {}) } };
  }
  async function saveSettings(patch) {
    const current = await getSettings();
    const next = { ...current, ...patch, reminderMinutes: { ...current.reminderMinutes, ...(patch.reminderMinutes || {}) } };
    await chrome.storage.local.set({ settings: next });
    return next;
  }
  async function log(type, message, extra = {}) {
    const item = { id: crypto.randomUUID(), type, message, extra, timestamp: Date.now() };
    try { await XOrbitDB.add("logs", item); } catch (error) { console.warn("X Orbit log error", error); }
    return item;
  }
  window.XOrbitStorage = { DEFAULT_SETTINGS, getSettings, saveSettings, log };
})();
