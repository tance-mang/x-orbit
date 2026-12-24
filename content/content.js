(async () => {
  if (window.__X_ORBIT_INITIALIZED__) return;
  window.__X_ORBIT_INITIALIZED__ = true;

  let settings = await XOrbitStorage.getSettings();
  if (!settings.enabled) return;
  const { lastActionTimes = {} } = await chrome.storage.local.get("lastActionTimes");
  const recentInteraction = new Map(Object.entries(lastActionTimes).map(([key, value]) => [key, Number(value)]));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.settings?.newValue) settings = { ...settings, ...changes.settings.newValue };
  });

  const panel = new XOrbitPanel();
  if (settings.panelVisible) panel.open();
  const seenRestriction = new Set();

  function addTag(element, label, kind = "") {
    if (!settings.showPostTags || element.querySelector(":scope > .x-orbit-inline-tag")) return;
    const tag = document.createElement("span");
    tag.className = `x-orbit-inline-tag ${kind}`;
    tag.textContent = label;
    tag.style.cssText = "display:inline-flex;align-items:center;margin:5px 5px 0 0;padding:2px 7px;border:1px solid #69538d;border-radius:99px;background:#2b2340;color:#d6c4ff;font:11px/1.5 system-ui,sans-serif;vertical-align:middle";
    element.appendChild(tag);
  }

  async function onTweet(record, element) {
    if (record.classification.matched) {
      await XOrbitDB.put("posts", record);
      if (settings.showPostTags) {
        const labels = record.classification.categories.slice(0, 2).join(" · ");
        addTag(element, `Orbit · ${labels}`);
        if (record.author?.verified === "blue") addTag(element, "蓝 V", "blue");
        else if (record.author?.verified === "gold") addTag(element, "金 V", "gold");
      }
    }
  }

  async function onUser(record, element) {
    const existing = await XOrbitDB.get("users", record.id);
    const merged = { ...(existing || {}), ...record, firstSeenAt: existing?.firstSeenAt || Date.now() };
    if (record.pageContext === "followers") merged.followsMeObserved = true;
    if (record.pageContext === "following") merged.iFollowObserved = true;
    if (record.following === "following") merged.iFollowObserved = true;
    if (record.following === "not-following" && record.pageContext === "followers") merged.iFollowObserved = false;
    merged.relationship = merged.followsMeObserved && merged.iFollowObserved ? "mutual" : merged.followsMeObserved ? "follows-me" : merged.iFollowObserved ? "i-follow" : "unknown";
    await XOrbitDB.put("users", merged);
  }

  const observer = new XOrbitPageObserver(onTweet, onUser);
  observer.start();
  window.addEventListener("x-orbit-refresh", () => { observer.scan(); panel.load(); captureOwnProfileSnapshot(); });
  captureOwnProfileSnapshot();
  setInterval(captureOwnProfileSnapshot, 7000);


  function parseCompactCount(text) {
    const value = String(text || "").replace(/,/g, "").trim();
    const match = value.match(/([0-9]+(?:\.[0-9]+)?)\s*([KMB万亿]?)/i);
    if (!match) return null;
    const number = Number(match[1]);
    const unit = match[2].toLowerCase();
    const multiplier = ({ k:1000, m:1000000, b:1000000000, "万":10000, "亿":100000000 })[unit] || 1;
    return Math.round(number * multiplier);
  }

  async function captureOwnProfileSnapshot() {
    const ownHandle = XOrbitDetectors.currentHandle();
    const routeHandle = location.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/?$/)?.[1];
    if (!ownHandle || !routeHandle || ownHandle.toLowerCase() !== routeHandle.toLowerCase()) return;
    const followerLink = [...document.querySelectorAll('a[href*="/followers"]')].find(a => a.getAttribute("href")?.toLowerCase().includes(`/${ownHandle.toLowerCase()}/followers`));
    const followingLink = [...document.querySelectorAll('a[href*="/following"]')].find(a => a.getAttribute("href")?.toLowerCase().includes(`/${ownHandle.toLowerCase()}/following`));
    const followers = parseCompactCount(followerLink?.innerText || followerLink?.getAttribute("aria-label"));
    const following = parseCompactCount(followingLink?.innerText || followingLink?.getAttribute("aria-label"));
    if (followers === null && following === null) return;
    const day = new Date().toISOString().slice(0,10);
    const snapshot = { id:`account:${ownHandle.toLowerCase()}:${day}`, account:ownHandle, followers, following, observedAt:Date.now(), sourceUrl:location.href, source:"visible profile page" };
    await XOrbitDB.put("snapshots", snapshot);
  }

  function detectManualInteraction(event) {
    const target = event.target instanceof Element ? event.target : null;
    const button = target?.closest('button,[role="button"]');
    if (!button) return;
    const testid = button.getAttribute("data-testid") || "";
    const label = `${button.innerText || ""} ${button.getAttribute("aria-label") || ""}`.toLowerCase();
    let type = null;
    if (testid === "unlike" || /unlike|取消喜欢|取消点赞/.test(label)) type = "unlike";
    else if (testid === "unfollow" || /unfollow|取消关注/.test(label)) type = "unfollow";
    else if (testid === "like" || /(^|\s)like(\s|$)|点赞|喜欢/.test(label)) type = "like";
    else if (testid === "follow" || /(^|\s)follow(\s|$)|关注/.test(label) && !/following|unfollow|已关注|取消关注/.test(label)) type = "follow";
    if (!type) return;
    const tweet = button.closest('[data-testid="tweet"]');
    const userRoot = button.closest('[data-testid="UserCell"]') || tweet || button.parentElement;
    const user = userRoot ? XOrbitDetectors.userRecord(userRoot, XOrbitDetectors.pageContext()) : null;
    const settingKey = type === "like" || type === "unlike" ? "like" : type === "follow" && XOrbitDetectors.pageContext() === "followers" ? "followBack" : "follow";
    const minutes = Number(settings.reminderMinutes?.[settingKey] || 0);
    const lastActionAt = recentInteraction.get(settingKey) || 0;
    if (settings.enforceIntervals && minutes > 0 && lastActionAt && Date.now() - lastActionAt < minutes * 60000) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const remaining = Math.ceil((minutes * 60000 - (Date.now() - lastActionAt)) / 60000);
      const blocked = { id:crypto.randomUUID(), type:"interval-block", label:"本地间隔保护拦截", handle:user?.handle||"", targetUrl:user?.profileUrl||location.href, timestamp:Date.now(), status:`按用户设置的 ${minutes} 分钟间隔拦截；约 ${remaining} 分钟后可再次评估` };
      XOrbitDB.add("interactions", blocked);
      XOrbitStorage.log("interaction", "本地间隔保护拦截了一次过早点击", { type, handle:blocked.handle, minutes, remaining });
      panel.toast(`已按你的设置拦截本次点击。还需等待约 ${remaining} 分钟。`);
      return;
    }
    const entry = {
      id: crypto.randomUUID(),
      type,
      label: ({ like: "手动点赞点击", unlike: "手动取消点赞点击", follow: "手动关注点击", unfollow: "手动取消关注点击" })[type],
      handle: user?.handle || "",
      targetUrl: user?.profileUrl || location.href,
      timestamp: Date.now(),
      status: "记录了用户在 X 原生页面的点击，不代表平台已确认成功"
    };
    XOrbitDB.add("interactions", entry).then(async () => {
      if (settings.reminderEnabled && minutes > 0) {
        const last = recentInteraction.get(settingKey) || 0;
        if (last && Date.now() - last < minutes * 60000) {
          const remaining = Math.ceil((minutes * 60000 - (Date.now() - last)) / 60000);
          panel.toast(`已记录点击。距离上次同类操作不足 ${minutes} 分钟，建议休息；约 ${remaining} 分钟后再评估。`);
        } else {
          panel.toast(`已记录点击。休息提醒间隔：${minutes} 分钟。`);
        }
        recentInteraction.set(settingKey, Date.now());
        await chrome.storage.local.set({ lastActionTimes: Object.fromEntries(recentInteraction) });
      }
      await XOrbitStorage.log("interaction", entry.label, { type, handle: entry.handle });
    }).catch(error => console.warn("X Orbit interaction record failed", error));
  }
  document.addEventListener("click", detectManualInteraction, true);

  async function scanRestrictions() {
    const nodes = [...document.querySelectorAll('[role="alert"], [data-testid="toast"], [role="dialog"]')];
    for (const node of nodes) {
      const message = (node.innerText || "").trim().slice(0, 500);
      if (!message) continue;
      const lower = message.toLowerCase();
      let type = null, typeLabel = "";
      if (/unable to follow|can't follow|cannot follow|无法关注|暂时无法关注/.test(lower)) { type="follow"; typeLabel="关注操作受限提示"; }
      else if (/unable to like|can't like|cannot like|无法点赞|暂时无法点赞/.test(lower)) { type="like"; typeLabel="点赞操作受限提示"; }
      else if (/temporarily limited|temporarily blocked|account is locked|try again later|暂时受限|账号已锁定|操作过于频繁/.test(lower)) { type="general"; typeLabel="平台限制或安全提示"; }
      else if (/verify your identity|confirm your identity|安全验证|验证你的身份/.test(lower)) { type="verification"; typeLabel="平台要求安全验证"; }
      if (!type) continue;
      const signature = `${type}:${message}`;
      if (seenRestriction.has(signature)) continue;
      seenRestriction.add(signature);
      const existing = (await XOrbitDB.all("restrictions")).find(item => item.status === "active" && item.type === type && item.message === message);
      if (existing) {
        existing.lastObservedAt = Date.now();
        await XOrbitDB.put("restrictions", existing);
        continue;
      }
      const event = { id: crypto.randomUUID(), type, typeLabel, message, startedAt: Date.now(), lastObservedAt: Date.now(), status: "active", sourceUrl: location.href, recoveryAt: null };
      XOrbitDB.add("restrictions", event).then(async () => {
        await XOrbitStorage.log("restriction", typeLabel, { message, type });
        panel.toast(`${typeLabel}：已记录。请暂停相关操作并查看 X 官方提示。`);
        if (settings.desktopNotifications) chrome.runtime.sendMessage({ type: "XORBIT_NOTIFY", title: "X Orbit 账号状态提醒", body: `${typeLabel}。请检查 X 页面提示。` });
        panel.load();
      });
    }
  }
  const restrictionObserver = new MutationObserver(() => scanRestrictions());
  restrictionObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  setInterval(scanRestrictions, 5000);

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "XORBIT_TOGGLE_PANEL") { panel.toggle(message.open ?? true); sendResponse({ ok: true }); }
    if (message?.type === "XORBIT_REFRESH") { observer.scan(); panel.load(); sendResponse({ ok: true }); }
    if (message?.type === "XORBIT_GET_PAGE_STATUS") { sendResponse({ ok: true, page: location.href, context: XOrbitDetectors.pageContext() }); }
    return true;
  });

  await XOrbitStorage.log("startup", "X Orbit 已在当前 X 页面启动", { url: location.href });
  panel.load();
})();
