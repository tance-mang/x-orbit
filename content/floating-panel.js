(() => {
  const css = `
    :host{all:initial;color-scheme:dark;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    *{box-sizing:border-box}
    .launcher{position:fixed;right:18px;top:42%;z-index:2147483646;width:46px;height:46px;border:1px solid #58477d;border-radius:16px;background:linear-gradient(145deg,#29213b,#17151f);color:#d8c7ff;box-shadow:0 8px 30px #0008;display:grid;place-items:center;cursor:pointer;font-size:22px;font-weight:800}
    .panel{position:fixed;right:18px;top:12%;bottom:12%;z-index:2147483647;width:370px;max-width:calc(100vw - 28px);background:#111116;border:1px solid #37323f;border-radius:18px;box-shadow:0 18px 70px #000b;color:#eeeaf5;display:none;overflow:hidden;font-size:13px}
    .panel.open{display:flex;flex-direction:column}
    .header{padding:15px 16px;background:linear-gradient(110deg,#211b2e,#17151d);display:flex;align-items:center;gap:10px;border-bottom:1px solid #302b38;cursor:move;user-select:none}
    .logo{width:34px;height:34px;border-radius:12px;background:#382b50;color:#cdb8ff;display:grid;place-items:center;font-size:19px;font-weight:800}
    .brand{font-size:15px;font-weight:750;letter-spacing:.2px}.sub{font-size:11px;color:#a9a0b7;margin-top:2px}
    .spacer{flex:1}.iconbtn{border:0;background:transparent;color:#bcb4c9;cursor:pointer;font-size:17px;padding:5px;border-radius:8px}.iconbtn:hover{background:#ffffff12}
    .nav{display:flex;gap:2px;padding:9px 6px;border-bottom:1px solid #302b38;overflow-x:auto}
    .nav button{white-space:nowrap;border:1px solid transparent;background:transparent;color:#aaa2b5;padding:7px 5px;border-radius:9px;font-size:12px;cursor:pointer}
    .nav button.active{background:#30263f;border-color:#51416d;color:#e0d3ff}
    .body{padding:13px;overflow:auto;flex:1}.view{display:none}.view.active{display:block}
    .metrics{display:grid;grid-template-columns:1fr 1fr;gap:8px}.metric{background:#1c1b22;border:1px solid #302d37;border-radius:12px;padding:11px}.metric small{color:#a59caf;display:block;margin-bottom:5px}.metric strong{font-size:22px;color:#d2c1ff;font-weight:700}
    .section-title{font-size:12px;font-weight:700;color:#cfc5dd;margin:16px 0 8px}.muted{color:#928b9b}.note{padding:10px 11px;border:1px solid #38313f;background:#1a1820;border-radius:11px;color:#bcb4c8;line-height:1.55}
    .item{padding:10px 0;border-bottom:1px solid #292630}.item:last-child{border-bottom:0}.item-title{font-weight:650;color:#eee8f5;line-height:1.45}.item-meta{color:#968ea1;font-size:11px;margin-top:5px;line-height:1.5}.tag{display:inline-block;margin:5px 4px 0 0;padding:3px 7px;border-radius:99px;background:#30263f;color:#d2bdff;font-size:10px}.tag.blue{background:#172b45;color:#9dc8ff}.tag.gold{background:#40321b;color:#f0d28c}.tag.gray{background:#303039;color:#c3c3cc}
    .actions{display:flex;gap:7px;margin-top:8px;flex-wrap:wrap}.btn{border:1px solid #4a4058;background:#27222f;color:#e0d5f0;border-radius:8px;padding:6px 9px;font-size:11px;cursor:pointer}.btn.primary{background:#554078;border-color:#71569e;color:#fff}.btn:hover{filter:brightness(1.15)}
    .row{display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid #292630}.row label{flex:1;color:#d8d1e0}.row input,.row select{accent-color:#a78bfa;background:#211f27;border:1px solid #46404d;color:#eee;border-radius:7px;padding:6px;max-width:112px}
    .footer{padding:9px 13px;border-top:1px solid #302b38;color:#8f8798;font-size:10px;display:flex;justify-content:space-between}
    .empty{padding:22px 8px;text-align:center;color:#958da0;line-height:1.6}.danger{border-color:#6c393e;background:#2a1a1d;color:#ffb6b6}
    @media(max-width:520px){.panel{right:8px;top:8%;bottom:8%;width:calc(100vw - 16px)}.launcher{right:10px}}
  `;

  class XOrbitPanel {
    constructor() {
      this.host = document.createElement("div");
      this.host.id = "x-orbit-host";
      this.shadow = this.host.attachShadow({ mode: "open" });
      this.posts = [];
      this.users = [];
      this.activeTab = "overview";
      this.settings = {};
      this.renderShell();
      document.documentElement.appendChild(this.host);
      this.bind();
      XOrbitSkill.mount(this.shadow);
      this.load();
    }
    renderShell() {
      this.shadow.innerHTML = `<style>${css}</style>
        <button class="launcher" title="打开 X Orbit" aria-label="打开 X Orbit">✦</button>
        <section class="panel" aria-label="X Orbit 运营助手">
          <header class="header"><div class="logo">✦</div><div><div class="brand">X Orbit</div><div class="sub">本地社交运营助手</div></div><div class="spacer"></div><button class="iconbtn minimize" title="收起">—</button><button class="iconbtn close" title="隐藏">×</button></header>
          <nav class="nav"><button data-tab="overview" class="active">总览</button><button data-tab="skill">AI Skill</button><button data-tab="posts">内容识别</button><button data-tab="users">粉丝关系</button><button data-tab="activity">记录</button><button data-tab="settings">设置</button></nav>
          <main class="body">
            <section class="view active" data-view="overview"><div class="metrics"><div class="metric"><small>已识别帖子</small><strong id="post-count">0</strong></div><div class="metric"><small>已观察用户</small><strong id="user-count">0</strong></div><div class="metric"><small>本地互动记录</small><strong id="interaction-count">0</strong></div><div class="metric"><small>限制事件</small><strong id="restriction-count">0</strong></div></div><div class="section-title">当前页面</div><div class="note" id="page-info">正在读取当前页面……</div><div class="section-title">最近账号状态</div><div id="restriction-summary" class="note">尚未记录明确的平台限制提示。</div><div class="section-title">快速入口</div><div class="actions"><button class="btn primary" data-open-dashboard>打开完整数据面板</button><button class="btn" data-refresh>刷新识别</button></div></section>
            <section class="view" data-view="skill">
              <div class="note" style="background:linear-gradient(115deg,#29204c,#191927);line-height:1.7">
                <b style="color:#dccaff">✦  Codex · 逐项确认</b><br>
                在 Codex 输入 <b>$x-orbit 开始本轮</b><br>
                关键词 × 蓝 V · 每 5 分钟 1 次 · 每轮最多 10 次<br>
                <small>名单仅供核对。请在 Codex 确认每次点赞或关注。使用屏幕操作存在账号风险。</small>
              </div>
              <div class="row"><strong data-summary style="flex:1" role="status"></strong><button class="btn primary" data-rescan>重新筛选</button></div>
              <div data-list style="overflow-wrap:anywhere"></div>
            </section>
            <section class="view" data-view="posts"><div class="note">仅整理当前页面已加载并可见的帖子。关键词命中不代表对方一定愿意互关，请查看原文后自行判断。</div><div id="post-list"></div></section>
            <section class="view" data-view="users"><div class="note">粉丝/关注关系只根据实际观察到的列表和页面状态判断。部分加载的数据不会被误判为完整名单。</div><div id="user-list"></div></section>
            <section class="view" data-view="activity"><div class="section-title">最近互动记录</div><div id="activity-list"></div><div class="section-title">限制事件</div><div id="restriction-list"></div></section>
            <section class="view" data-view="settings"><div class="note">间隔默认用于休息提醒；开启“强制执行自定义间隔”后，会按你设置的分钟数拦截过早的本地点击。这不是平台安全阈值，也不能保证避免限制。扩展不会自动点赞、关注或回关。</div><div class="section-title">操作休息提醒（分钟）</div><div class="row"><label>点赞后提醒</label><input type="number" min="0" max="1440" data-reminder="like"></div><div class="row"><label>关注后提醒</label><input type="number" min="0" max="1440" data-reminder="follow"></div><div class="row"><label>回关后提醒</label><input type="number" min="0" max="1440" data-reminder="followBack"></div><div class="row"><label>启用休息提醒</label><input type="checkbox" data-setting="reminderEnabled"></div><div class="row"><label>强制执行自定义间隔（拦截过早点击）</label><input type="checkbox" data-setting="enforceIntervals"></div><div class="row"><label>帖子旁显示识别标签</label><input type="checkbox" data-setting="showPostTags"></div><div class="row"><label>桌面异常通知</label><input type="checkbox" data-setting="desktopNotifications"></div><div class="actions"><button class="btn primary" data-save-settings>保存设置</button><button class="btn" data-open-dashboard>完整设置</button></div></section>
          </main><footer class="footer"><span>面板记录保存在本机</span><span>Skill 在 Codex 中运行</span></footer>
        </section>`;
    }
    bind() {
      const $ = selector => this.shadow.querySelector(selector);
      this.makeLauncherDraggable($(".launcher"));
      $(".close").addEventListener("click", () => this.toggle(false));
      $(".minimize").addEventListener("click", () => this.toggle(false));
      this.shadow.querySelectorAll("[data-tab]").forEach(button => button.addEventListener("click", () => this.switchTab(button.dataset.tab)));
      this.shadow.querySelectorAll("[data-open-dashboard]").forEach(button => button.addEventListener("click", () => chrome.runtime.sendMessage({ type: "XORBIT_OPEN_DASHBOARD" })));
      $("[data-refresh]").addEventListener("click", () => window.dispatchEvent(new CustomEvent("x-orbit-refresh")));
      $("[data-save-settings]").addEventListener("click", () => this.saveSettings());
      this.makeDraggable($(".header"), $(".panel"));
    }
    async makeLauncherDraggable(launcher) {
      const { floatingPosition } = await chrome.storage.local.get("floatingPosition");
      if (floatingPosition && Number.isFinite(floatingPosition.left) && Number.isFinite(floatingPosition.top)) {
        launcher.style.left = `${floatingPosition.left}px`;
        launcher.style.top = `${floatingPosition.top}px`;
        launcher.style.right = "auto";
      }
      let start = null;
      let moved = false;
      launcher.addEventListener("pointerdown", event => {
        const rect = launcher.getBoundingClientRect();
        start = { x:event.clientX, y:event.clientY, left:rect.left, top:rect.top };
        moved = false;
        launcher.setPointerCapture(event.pointerId);
      });
      launcher.addEventListener("pointermove", event => {
        if (!start) return;
        const dx = event.clientX - start.x, dy = event.clientY - start.y;
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
        if (!moved) return;
        const left = Math.max(4, Math.min(window.innerWidth - launcher.offsetWidth - 4, start.left + dx));
        const top = Math.max(4, Math.min(window.innerHeight - launcher.offsetHeight - 4, start.top + dy));
        launcher.style.left = `${left}px`; launcher.style.top = `${top}px`; launcher.style.right = "auto";
      });
      launcher.addEventListener("pointerup", async () => {
        if (moved) {
          const rect = launcher.getBoundingClientRect();
          await chrome.storage.local.set({ floatingPosition: { left: rect.left, top: rect.top } });
        }
        start = null;
      });
      launcher.addEventListener("click", event => {
        if (moved) { event.preventDefault(); event.stopPropagation(); moved = false; return; }
        this.toggle(true);
      });
    }
    makeDraggable(handle, panel) {
      let start = null;
      handle.addEventListener("pointerdown", event => {
        if (event.target.closest("button")) return;
        const rect = panel.getBoundingClientRect();
        start = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top };
        handle.setPointerCapture(event.pointerId);
      });
      handle.addEventListener("pointermove", event => {
        if (!start) return;
        const left = Math.max(8, Math.min(window.innerWidth - panel.offsetWidth - 8, start.left + event.clientX - start.x));
        const top = Math.max(8, Math.min(window.innerHeight - panel.offsetHeight - 8, start.top + event.clientY - start.y));
        panel.style.left = `${left}px`; panel.style.top = `${top}px`; panel.style.right = "auto"; panel.style.bottom = "auto";
      });
      handle.addEventListener("pointerup", () => { start = null; });
    }
    toggle(open) { this.shadow.querySelector(".panel").classList.toggle("open", open); }
    switchTab(tab) {
      this.activeTab = tab;
      this.shadow.querySelectorAll("[data-tab]").forEach(el => el.classList.toggle("active", el.dataset.tab === tab));
      this.shadow.querySelectorAll("[data-view]").forEach(el => el.classList.toggle("active", el.dataset.view === tab));
      if (["posts","users","activity","overview"].includes(tab)) this.load();
      if (tab === "settings") this.fillSettings();
    }
    async load() {
      const [posts, users, interactions, restrictions] = await Promise.all([
        XOrbitDB.all("posts"), XOrbitDB.all("users"), XOrbitDB.all("interactions"), XOrbitDB.all("restrictions")
      ]);
      this.posts = posts.sort((a,b) => b.observedAt - a.observedAt).slice(0, 30);
      this.users = users.sort((a,b) => b.observedAt - a.observedAt).slice(0, 30);
      this.setText("#post-count", posts.length); this.setText("#user-count", users.length);
      this.setText("#interaction-count", interactions.length); this.setText("#restriction-count", restrictions.length);
      this.renderPosts(); this.renderUsers(); this.renderActivity(interactions, restrictions);
      this.setText("#page-info", `${location.hostname}${location.pathname} · 页面类型：${XOrbitDetectors.pageContext()} · 本地扫描当前可见内容`);
      const active = restrictions.filter(item => item.status === "active").sort((a,b) => b.startedAt-a.startedAt)[0];
      this.setText("#restriction-summary", active ? `${active.typeLabel} · 开始于 ${new Date(active.startedAt).toLocaleString()} · 已观察 ${this.duration(Date.now()-active.startedAt)}。请按平台提示处理。` : "尚未记录明确的平台限制提示。注意：未检测到提示不等于平台保证账号没有限制。");
      if (this.activeTab === "settings") await this.fillSettings();
    }
    setText(selector, value) { const node = this.shadow.querySelector(selector); if (node) node.textContent = String(value); }
    duration(ms) { const m=Math.floor(ms/60000); if(m<60)return `${m} 分钟`; const h=Math.floor(m/60); return `${h} 小时 ${m%60} 分钟`; }
    renderPosts() {
      const box = this.shadow.querySelector("#post-list"); box.replaceChildren();
      if (!this.posts.length) { box.innerHTML = '<div class="empty">暂未发现关键词匹配的帖子。<br>向下浏览 X，扩展会识别新加载的内容。</div>'; return; }
      this.posts.filter(p => p.classification?.matched).forEach(post => {
        const item = document.createElement("article"); item.className = "item";
        const title = document.createElement("div"); title.className = "item-title"; title.textContent = post.text.slice(0, 220);
        const meta = document.createElement("div"); meta.className = "item-meta"; meta.textContent = `${post.author?.displayName || "未知用户"} · @${post.author?.handle || "unknown"} · ${new Date(post.observedAt).toLocaleString()}`;
        item.append(title, meta);
        (post.classification.categories || []).forEach(tag => { const t=document.createElement("span");t.className="tag";t.textContent=tag;item.append(t); });
        if(post.author?.verified && post.author.verified !== "unknown"){const t=document.createElement("span");t.className=`tag ${post.author.verified}`;t.textContent=({blue:"蓝 V",gold:"金 V",gray:"灰 V"})[post.author.verified];item.append(t);}
        const actions=document.createElement("div");actions.className="actions";
        if(post.url){const a=document.createElement("a");a.className="btn";a.textContent="打开原帖";a.href=post.url;a.target="_blank";a.rel="noopener noreferrer";actions.append(a);}
        if(post.author?.profileUrl){const a=document.createElement("a");a.className="btn";a.textContent="查看用户";a.href=post.author.profileUrl;a.target="_blank";a.rel="noopener noreferrer";actions.append(a);}
        item.append(actions);box.append(item);
      });
      if (!box.children.length) box.innerHTML = '<div class="empty">已扫描帖子，但没有匹配当前关键词的内容。</div>';
    }
    renderUsers() {
      const box=this.shadow.querySelector("#user-list");box.replaceChildren();
      if(!this.users.length){box.innerHTML='<div class="empty">当前页面尚未观察到用户资料。<br>可打开 X 的关注者或正在关注页面，再滚动加载列表。</div>';return;}
      this.users.forEach(user=>{
        const item=document.createElement("article");item.className="item";
        const title=document.createElement("div");title.className="item-title";title.textContent=`${user.displayName||user.handle} · @${user.handle}`;
        const relationLabel=({mutual:"已观察互关","follows-me":"对方关注我","i-follow":"我关注对方",unknown:"关系未知"})[user.relationship||"unknown"]||"关系未知";
        const meta=document.createElement("div");meta.className="item-meta";meta.textContent=`${relationLabel} · 页面：${user.pageContext} · 关注状态：${({following:"我已关注", "not-following":"我未关注",unknown:"未知"})[user.following]||"未知"}`;
        item.append(title,meta);
        if(user.verified!=="unknown"){const t=document.createElement("span");t.className=`tag ${user.verified}`;t.textContent=({blue:"蓝 V",gold:"金 V",gray:"灰 V"})[user.verified];item.append(t);}
        const a=document.createElement("a");a.className="btn";a.textContent="打开主页";a.href=user.profileUrl;a.target="_blank";a.rel="noopener noreferrer";const actions=document.createElement("div");actions.className="actions";actions.append(a);item.append(actions);box.append(item);
      });
    }
    renderActivity(interactions, restrictions) {
      const act=this.shadow.querySelector("#activity-list");act.replaceChildren();
      interactions.sort((a,b)=>b.timestamp-a.timestamp).slice(0,15).forEach(entry=>{const item=document.createElement("div");item.className="item";const t=document.createElement("div");t.className="item-title";t.textContent=entry.label;const m=document.createElement("div");m.className="item-meta";m.textContent=`${new Date(entry.timestamp).toLocaleString()} · ${entry.status||"已记录用户点击"}`;item.append(t,m);act.append(item);});
      if(!act.children.length)act.innerHTML='<div class="empty">暂无互动记录。扩展只记录你在 X 原生页面上亲自进行的操作。</div>';
      const res=this.shadow.querySelector("#restriction-list");res.replaceChildren();
      restrictions.sort((a,b)=>b.startedAt-a.startedAt).slice(0,10).forEach(entry=>{const item=document.createElement("div");item.className="item";const t=document.createElement("div");t.className="item-title";t.textContent=entry.typeLabel;const m=document.createElement("div");m.className="item-meta";m.textContent=`${new Date(entry.startedAt).toLocaleString()} · ${entry.status==="active"?"处理中":"已恢复"} · ${entry.message}`;item.append(t,m);res.append(item);});
      if(!res.children.length)res.innerHTML='<div class="empty">尚无明确限制事件记录。</div>';
    }
    async fillSettings() {
      this.settings=await XOrbitStorage.getSettings();
      this.shadow.querySelectorAll("[data-reminder]").forEach(input=>input.value=this.settings.reminderMinutes[input.dataset.reminder] ?? 15);
      this.shadow.querySelectorAll("[data-setting]").forEach(input=>input.checked=!!this.settings[input.dataset.setting]);
    }
    async saveSettings() {
      const reminderMinutes={};this.shadow.querySelectorAll("[data-reminder]").forEach(input=>reminderMinutes[input.dataset.reminder]=Math.max(0,Math.min(1440,Number(input.value)||0)));
      const patch={reminderMinutes};this.shadow.querySelectorAll("[data-setting]").forEach(input=>patch[input.dataset.setting]=input.checked);
      await XOrbitStorage.saveSettings(patch);await XOrbitStorage.log("settings","更新了悬浮面板设置",patch);this.toast("设置已保存");
    }
    toast(message) { const node=document.createElement("div");node.textContent=message;node.style.cssText="position:absolute;bottom:42px;left:50%;transform:translateX(-50%);background:#493667;color:white;padding:8px 12px;border-radius:9px;z-index:5";this.shadow.querySelector(".panel").append(node);setTimeout(()=>node.remove(),1800); }
    open() { this.toggle(true); }
  }
  window.XOrbitPanel = XOrbitPanel;
})();
