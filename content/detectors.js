(() => {
  const SELECTORS = {
    tweet: '[data-testid="tweet"]',
    userName: '[data-testid="User-Name"]',
    userCell: '[data-testid="UserCell"]'
  };

  function verifiedType(root) {
    if (!root) return "unknown";
    const labels = [...root.querySelectorAll('[aria-label], [data-testid]')].map(el => `${el.getAttribute("aria-label") || ""} ${el.getAttribute("data-testid") || ""}`).join(" ").toLowerCase();
    if (/gold|business|金色|gold verified/.test(labels)) return "gold";
    if (/government|gray|grey|政府|灰色/.test(labels)) return "gray";
    if (/verified|verified_badge|icon-verified|认证|已认证/.test(labels)) return "blue";
    return "unknown";
  }

  function getHandle(root) {
    const links = [...root.querySelectorAll('a[href^="/"]')];
    for (const link of links) {
      const href = link.getAttribute("href") || "";
      const match = href.match(/^\/([A-Za-z0-9_]{1,15})(?:\/|$)/);
      if (match && !["home", "explore", "notifications", "messages", "i", "settings", "search", "compose", "hashtag"].includes(match[1].toLowerCase())) return match[1];
    }
    return "";
  }

  function buttonState(root) {
    const buttons = [...root.querySelectorAll('button,[role="button"]')];
    const labels = buttons.map(button => `${button.innerText || ""} ${button.getAttribute("aria-label") || ""} ${button.getAttribute("data-testid") || ""}`).join(" | ").toLowerCase();
    if (/following|unfollow|正在关注|取消关注/.test(labels)) return "following";
    if (/follow|关注/.test(labels)) return "not-following";
    return "unknown";
  }

  function userRecord(root, pageContext = "unknown") {
    const handle = getHandle(root);
    if (!handle) return null;
    const nameNode = root.querySelector(SELECTORS.userName) || root.querySelector('[dir="auto"]');
    const displayName = (nameNode?.innerText || "").split("\n")[0].trim();
    const avatar = root.querySelector('img[src*="profile_images"]')?.src || "";
    return {
      id: `@${handle.toLowerCase()}`,
      handle,
      displayName,
      avatar,
      verified: verifiedType(root),
      following: buttonState(root),
      pageContext,
      profileUrl: `https://x.com/${handle}`,
      observedAt: Date.now()
    };
  }

  function currentHandle() {
    const profileLink = document.querySelector('[data-testid="AppTabBar_Profile_Link"]');
    const href = profileLink?.getAttribute("href") || "";
    const match = href.match(/^\/([A-Za-z0-9_]{1,15})/);
    return match?.[1] || "";
  }

  function pageContext() {
    const path = location.pathname.toLowerCase();
    if (path.endsWith("/followers") || path.endsWith("/verified_followers")) return "followers";
    if (path.endsWith("/following")) return "following";
    if (path === "/home") return "home";
    return "other";
  }

  function tweetRecord(tweet, settings) {
    const text = tweet.querySelector('[data-testid="tweetText"]')?.innerText || "";
    const author = userRecord(tweet, "tweet");
    const time = tweet.querySelector("time");
    const link = time?.closest("a")?.href || "";
    const classification = XOrbitKeywords.classify(text, settings.keywords || [], settings.excludedKeywords || []);
    return {
      id: link || `${author?.id || "unknown"}:${text.slice(0, 80)}`,
      text: text.slice(0, 1200),
      author,
      url: link,
      classification,
      observedAt: Date.now(),
      liked: !!tweet.querySelector('[data-testid="unlike"]'),
      context: pageContext()
    };
  }

  window.XOrbitDetectors = { SELECTORS, verifiedType, getHandle, buttonState, userRecord, currentHandle, pageContext, tweetRecord };
})();
