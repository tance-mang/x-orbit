const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
let cache = { posts: [], users: [], interactions: [], restrictions: [], logs: [], snapshots: [] };
const titles = { overview:"运营总览", posts:"内容识别", users:"粉丝关系", interactions:"互动记录", restrictions:"账号状态", logs:"系统日志", settings:"设置与备份" };

function escapeHTML(value="") { return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]); }
function date(value) { return value ? new Date(value).toLocaleString() : "—"; }
function empty(text) { return `<div class="empty">${escapeHTML(text)}</div>`; }
function tag(text, cls="") { return `<span class="tag ${cls}">${escapeHTML(text)}</span>`; }
function table(headers, rows) {
  if (!rows.length) return empty("暂无数据。打开 X 并浏览相关页面后，这里会显示本地识别结果。");
  return `<table class="data-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
}
function download(filename, content, type="text/plain;charset=utf-8") {
  const blob = new Blob([content], { type }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href=url; a.download=filename; a.click(); URL.revokeObjectURL(url);
}
function csv(rows, columns) {
  const quote = v => `"${String(v ?? "").replace(/"/g,'""')}"`;
  return "\uFEFF" + [columns.map(c=>quote(c.label)).join(","), ...rows.map(row=>columns.map(c=>quote(c.value(row))).join(","))].join("\r\n");
}
async function refresh() {
  await XOrbitDB.open();
  for (const key of Object.keys(cache)) cache[key] = await XOrbitDB.all(key);
  renderOverview(); renderPosts(); renderUsers(); renderInteractions(); renderRestrictions(); renderLogs();
}
function renderOverview() {
  $("#stat-posts").textContent=cache.posts.length; $("#stat-users").textContent=cache.users.length;
  $("#stat-interactions").textContent=cache.interactions.length; $("#stat-restrictions").textContent=cache.restrictions.length;
  const snapshots=cache.snapshots.sort((a,b)=>b.observedAt-a.observedAt);
  const latest=snapshots[0];
  $("#stat-followers").textContent=latest?.followers==null?"—":latest.followers.toLocaleString();
  $("#stat-following").textContent=latest?.following==null?"—":latest.following.toLocaleString();
  const prior=snapshots.find(s=>s.account===latest?.account&&s.id!==latest?.id);
  $("#stat-growth").textContent=latest?.followers!=null&&prior?.followers!=null?`${latest.followers-prior.followers>0?"+":""}${(latest.followers-prior.followers).toLocaleString()}`:"—";
  const counts={mutual:0,"follows-me":0,"i-follow":0,unknown:0};
  cache.users.forEach(user=>{const relation=user.relationship||"unknown";counts[relation]=(counts[relation]||0)+1;});
  $("#rel-mutual").textContent=counts.mutual; $("#rel-follower").textContent=counts["follows-me"]; $("#rel-following").textContent=counts["i-follow"]; $("#rel-unknown").textContent=counts.unknown;
  const active=cache.restrictions.filter(x=>x.status==="active").sort((a,b)=>b.startedAt-a.startedAt)[0];
  $("#overview-restrictions").outerHTML = active ? `<div id="overview-restrictions" class="empty">${escapeHTML(active.typeLabel)}<br>${escapeHTML(active.message)}<br><small>${date(active.startedAt)} · 仍在观察</small></div>` : `<div id="overview-restrictions" class="empty">暂无明确限制事件。未检测到提示不等于平台保证账号没有限制。</div>`;
  const chartData=cache.snapshots.filter(s=>s.followers!=null).sort((a,b)=>a.observedAt-b.observedAt).slice(-30);
  if(chartData.length<2){$("#growth-chart").className="chart-empty";$("#growth-chart").textContent="至少积累两个不同日期的个人主页快照后，才能绘制粉丝变化曲线。";}
  else {
    const values=chartData.map(s=>s.followers);const min=Math.min(...values),max=Math.max(...values);const span=Math.max(1,max-min);
    const points=values.map((v,i)=>`${20+i*(560/(values.length-1))},${140-((v-min)/span)*110}`).join(" ");
    $("#growth-chart").className="chart-wrap";
    $("#growth-chart").innerHTML=`<svg viewBox="0 0 600 170" role="img" aria-label="粉丝数量变化折线图"><line x1="20" y1="140" x2="580" y2="140" stroke="#393441"/><polyline points="${points}" fill="none" stroke="#b99bff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${points.split(" ").map(p=>{const [x,y]=p.split(",");return `<circle cx="${x}" cy="${y}" r="4" fill="#d7c4ff"/>`;}).join("")}</svg><div class="chart-labels"><span>${date(chartData[0].observedAt)}</span><span>${date(chartData[chartData.length-1].observedAt)}</span></div>`;
  }
  const recent=cache.posts.filter(p=>p.classification?.matched).sort((a,b)=>b.observedAt-a.observedAt).slice(0,6);
  $("#overview-posts").innerHTML=table(["帖子摘要","作者","分类","发现时间"],recent.map(p=>`<tr><td>${escapeHTML((p.text||"").slice(0,130))}${p.url?`<br><a target="_blank" rel="noopener" href="${escapeHTML(p.url)}">打开原帖</a>`:""}</td><td>@${escapeHTML(p.author?.handle||"unknown")}</td><td>${(p.classification?.categories||[]).map(c=>tag(c)).join("")}</td><td>${date(p.observedAt)}</td></tr>`));
}
function renderPosts() {
  const q=($("#post-search")?.value||"").toLowerCase();const cat=$("#post-category")?.value||"";
  const rows=cache.posts.filter(p=>(!q||`${p.text} ${p.author?.handle} ${(p.classification?.terms||[]).join(" ")}`.toLowerCase().includes(q))&&(!cat||(p.classification?.categories||[]).includes(cat))).sort((a,b)=>b.observedAt-a.observedAt);
  $("#posts-table").innerHTML=table(["帖子内容","作者 / 认证","分类 / 命中词","时间"],rows.map(p=>`<tr><td>${escapeHTML((p.text||"").slice(0,240))}${p.url?`<br><a href="${escapeHTML(p.url)}" target="_blank" rel="noopener">打开原帖 ↗</a>`:""}</td><td>@${escapeHTML(p.author?.handle||"unknown")}<br>${p.author?.verified&&p.author.verified!=="unknown"?tag(({blue:"蓝 V",gold:"金 V",gray:"灰 V"})[p.author.verified],p.author.verified):tag("未知认证")}</td><td>${(p.classification?.categories||[]).map(x=>tag(x)).join("")}<div class="muted">${escapeHTML((p.classification?.terms||[]).join("、"))}</div></td><td>${date(p.observedAt)}</td></tr>`));
}
function renderUsers() {
  const q=($("#user-search")?.value||"").toLowerCase();const relation=$("#user-relation")?.value||"";const verified=$("#user-verified")?.value||"";
  const rows=cache.users.filter(u=>(!q||`${u.handle} ${u.displayName}`.toLowerCase().includes(q))&&(!relation||(u.relationship||"unknown")===relation)&&(!verified||u.verified===verified)).sort((a,b)=>b.observedAt-a.observedAt);
  const relationLabel={mutual:"已观察互关","follows-me":"对方关注我","i-follow":"我关注对方",unknown:"关系未知"};
  $("#users-table").innerHTML=table(["用户","认证","关系","首次发现","最近观察","主页"],rows.map(u=>`<tr><td><b>${escapeHTML(u.displayName||u.handle)}</b><br><span class="muted">@${escapeHTML(u.handle)}</span></td><td>${tag(({blue:"蓝 V",gold:"金 V",gray:"灰 V",unknown:"未知"})[u.verified]||"未知",u.verified||"")}</td><td>${tag(relationLabel[u.relationship]||"关系未知")}</td><td>${date(u.firstSeenAt)}</td><td>${date(u.observedAt)}</td><td><a href="${escapeHTML(u.profileUrl||`https://x.com/${u.handle}`)}" target="_blank" rel="noopener">打开主页 ↗</a></td></tr>`));
}
function renderInteractions() {
  const rows=cache.interactions.sort((a,b)=>b.timestamp-a.timestamp).map(i=>`<tr><td>${escapeHTML(i.label)}</td><td>@${escapeHTML(i.handle||"未识别")}</td><td>${date(i.timestamp)}</td><td>${escapeHTML(i.status||"记录用户点击，不代表平台确认成功")}</td><td>${i.targetUrl?`<a href="${escapeHTML(i.targetUrl)}" target="_blank" rel="noopener">打开 ↗</a>`:"—"}</td></tr>`);
  $("#interactions-table").innerHTML=table(["操作","对象","时间","说明","页面"],rows);
}
function renderRestrictions() {
  const rows=cache.restrictions.sort((a,b)=>b.startedAt-a.startedAt).map(r=>`<tr><td>${escapeHTML(r.typeLabel)}</td><td>${escapeHTML(r.type)}</td><td>${date(r.startedAt)}</td><td>${r.recoveryAt?date(r.recoveryAt):"未知 / 未确认"}</td><td>${r.status==="active"?tag("观察中","gold"):tag("已恢复","blue")}</td><td>${escapeHTML(r.message)}${r.status==="active"?`<br><button class="button" data-resolve="${escapeHTML(r.id)}">手动确认已恢复</button>`:""}</td></tr>`);
  $("#restrictions-table").innerHTML=table(["事件","类型","开始时间","实际恢复时间","状态","平台提示 / 操作"],rows);
}
function renderLogs() {
  const q=($("#log-search")?.value||"").toLowerCase();const type=$("#log-type")?.value||"";
  const rows=cache.logs.filter(l=>(!q||`${l.message} ${JSON.stringify(l.extra||{})}`.toLowerCase().includes(q))&&(!type||l.type===type)).sort((a,b)=>b.timestamp-a.timestamp);
  $("#logs-table").innerHTML=table(["时间","类型","事件","详情"],rows.map(l=>`<tr><td>${date(l.timestamp)}</td><td>${tag(l.type)}</td><td>${escapeHTML(l.message)}</td><td class="muted">${escapeHTML(JSON.stringify(l.extra||{}).slice(0,300))}</td></tr>`));
}
function switchView(view) {
  $$(".sidebar nav button").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  $$(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${view}`));
  $("#page-title").textContent=titles[view]||"运营总览";
}

$("#nav").addEventListener("click",e=>{const b=e.target.closest("button[data-view]");if(b)switchView(b.dataset.view);});
document.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)switchView(b.dataset.go);});
$("#refresh").addEventListener("click",refresh);
$("#restrictions-table").addEventListener("click",async e=>{const button=e.target.closest("[data-resolve]");if(!button)return;const event=await XOrbitDB.get("restrictions",button.dataset.resolve);if(!event)return;if(!confirm("确认该限制提示已解除？恢复时间将记录为现在。"))return;event.status="resolved";event.recoveryAt=Date.now();event.lastObservedAt=Date.now();await XOrbitDB.put("restrictions",event);await XOrbitStorage.log("restriction","用户手动确认限制状态已恢复",{id:event.id,type:event.type});await refresh();});
["#post-search","#post-category"].forEach(s=>$(s).addEventListener("input",renderPosts));
["#user-search","#user-relation","#user-verified"].forEach(s=>$(s).addEventListener("input",renderUsers));
["#log-search","#log-type"].forEach(s=>$(s).addEventListener("input",renderLogs));

async function fillSettings() {
  const s=await XOrbitStorage.getSettings();
  $("#reminder-enabled").checked=!!s.reminderEnabled;$("#enforce-intervals").checked=!!s.enforceIntervals;$("#reminder-like").value=s.reminderMinutes.like??15;$("#reminder-follow").value=s.reminderMinutes.follow??15;$("#reminder-back").value=s.reminderMinutes.followBack??15;
  $("#desktop-notifications").checked=!!s.desktopNotifications;$("#show-tags").checked=s.showPostTags!==false;
  const keywords=s.keywords||XOrbitKeywords.DEFAULT_KEYWORDS;
  $("#keywords").value=keywords.map(k=>`${k.term}|${k.category||"自定义"}`).join("\n");$("#excluded").value=(s.excludedKeywords||[]).join("\n");
}
$("#save-settings").addEventListener("click",async()=>{
  const reminderMinutes={like:Math.max(0,Math.min(1440,Number($("#reminder-like").value)||0)),follow:Math.max(0,Math.min(1440,Number($("#reminder-follow").value)||0)),followBack:Math.max(0,Math.min(1440,Number($("#reminder-back").value)||0))};
  await XOrbitStorage.saveSettings({reminderEnabled:$("#reminder-enabled").checked,enforceIntervals:$("#enforce-intervals").checked,reminderMinutes,desktopNotifications:$("#desktop-notifications").checked,showPostTags:$("#show-tags").checked});
  await XOrbitStorage.log("settings","更新了操作提醒设置",{reminderMinutes});alert("设置已保存。已打开的 X 标签页可能需要刷新后应用全部显示设置。");
});
$("#save-keywords").addEventListener("click",async()=>{
  const keywords=$("#keywords").value.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>{const [term,...rest]=line.split("|");return {term:term.trim(),category:(rest.join("|").trim()||"自定义"),enabled:true};}).filter(x=>x.term);
  const excludedKeywords=$("#excluded").value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  await XOrbitStorage.saveSettings({keywords,excludedKeywords});await XOrbitStorage.log("settings","更新了内容识别关键词",{keywordCount:keywords.length});alert("关键词已保存。刷新 X 页面后生效。");
});
$("#export-json").addEventListener("click",async()=>download(`x-orbit-backup-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(await XOrbitDB.exportAll(),null,2),"application/json"));
$("#export-users").addEventListener("click",()=>download("x-orbit-users.csv",csv(cache.users,[{label:"用户名",value:r=>r.handle},{label:"昵称",value:r=>r.displayName},{label:"认证",value:r=>r.verified},{label:"关系",value:r=>r.relationship},{label:"主页",value:r=>r.profileUrl},{label:"首次发现",value:r=>date(r.firstSeenAt)},{label:"最近观察",value:r=>date(r.observedAt)}]),"text/csv;charset=utf-8"));
$("#export-posts").addEventListener("click",()=>download("x-orbit-posts.csv",csv(cache.posts,[{label:"作者",value:r=>r.author?.handle},{label:"正文",value:r=>r.text},{label:"分类",value:r=>(r.classification?.categories||[]).join("| ")},{label:"命中词",value:r=>(r.classification?.terms||[]).join("| ")},{label:"链接",value:r=>r.url},{label:"发现时间",value:r=>date(r.observedAt)}]),"text/csv;charset=utf-8"));
$("#export-interactions").addEventListener("click",()=>download("x-orbit-interactions.csv",csv(cache.interactions,[{label:"操作",value:r=>r.label},{label:"用户名",value:r=>r.handle},{label:"时间",value:r=>date(r.timestamp)},{label:"说明",value:r=>r.status},{label:"页面",value:r=>r.targetUrl}]),"text/csv;charset=utf-8"));
$("#import-json").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{const payload=JSON.parse(await file.text());if(!confirm("导入将把备份记录合并到当前数据中，是否继续？"))return;await XOrbitDB.importAll(payload);await refresh();alert("备份导入完成。");}catch(err){alert(`导入失败：${err.message}`);}finally{e.target.value="";}});
$("#clear-data").addEventListener("click",async()=>{if(!confirm("确定清空所有 X Orbit 本地业务数据吗？此操作无法撤销。建议先导出 JSON 备份。"))return;for(const store of XOrbitDB.stores)await XOrbitDB.clear(store);await refresh();alert("本地数据已清空。");});

fillSettings();refresh().catch(err=>console.error("X Orbit dashboard init error",err));
