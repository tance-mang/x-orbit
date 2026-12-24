(() => {
  class PageObserver {
    constructor(onTweets, onUsers) {
      this.onTweets = onTweets;
      this.onUsers = onUsers;
      this.observer = null;
      this.timer = null;
      this.seen = new WeakSet();
      this.userSignatures = new WeakMap();
    }
    start() {
      this.scan();
      this.observer = new MutationObserver(() => {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.scan(), 350);
      });
      this.observer.observe(document.body, { childList: true, subtree: true });
    }
    scan() {
      const settingsPromise = XOrbitStorage.getSettings();
      settingsPromise.then(settings => {
        if (!settings.enabled) return;
        const tweets = [...document.querySelectorAll(XOrbitDetectors.SELECTORS.tweet)].filter(el => !this.seen.has(el));
        tweets.forEach(el => {
          this.seen.add(el);
          const record = XOrbitDetectors.tweetRecord(el, settings);
          if (record.text) this.onTweets(record, el);
        });
        const context = XOrbitDetectors.pageContext();
        const users = [...document.querySelectorAll(`${XOrbitDetectors.SELECTORS.userCell}, ${XOrbitDetectors.SELECTORS.tweet}`)];
        users.forEach(el => {
          const record = XOrbitDetectors.userRecord(el, context);
          if (!record) return;
          const signature = `${record.handle}|${record.displayName}|${record.verified}|${record.following}|${record.pageContext}`;
          if (this.userSignatures.get(el) === signature) return;
          this.userSignatures.set(el, signature);
          this.onUsers(record, el);
        });
      }).catch(error => console.warn("X Orbit scan failed", error));
    }
    stop() { this.observer?.disconnect(); clearTimeout(this.timer); }
  }
  window.XOrbitPageObserver = PageObserver;
})();
