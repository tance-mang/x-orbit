const $ = id => document.getElementById(id);
async function activeTab(){const [tab]=await chrome.tabs.query({active:true,currentWindow:true});return tab;}
$("open-x").addEventListener("click",async()=>{const tabs=await chrome.tabs.query({url:["https://x.com/*","https://twitter.com/*"]});if(tabs[0])await chrome.tabs.update(tabs[0].id,{active:true});else await chrome.tabs.create({url:"https://x.com/home"});window.close();});
$("toggle-panel").addEventListener("click",async()=>{const tab=await activeTab();if(tab?.id)chrome.tabs.sendMessage(tab.id,{type:"XORBIT_TOGGLE_PANEL",open:true},()=>{if(chrome.runtime.lastError)$("status").textContent="请先打开或刷新 X 页面";else window.close();});});
$("refresh").addEventListener("click",async()=>{const tab=await activeTab();if(tab?.id)chrome.tabs.sendMessage(tab.id,{type:"XORBIT_REFRESH"},()=>{$("status").textContent=chrome.runtime.lastError?"请先打开或刷新 X 页面":"已请求刷新识别";});});
$("dashboard").addEventListener("click",()=>{chrome.runtime.sendMessage({type:"XORBIT_OPEN_DASHBOARD"});window.close();});
