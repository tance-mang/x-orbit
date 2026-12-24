# Privacy notice · 隐私说明

X Orbit processes rendered content on x.com and twitter.com. Records may include post excerpts, handles, avatar URLs, profile counts, timestamps, interaction clicks, page URLs and text from matching alerts or dialogs. Treat these records as sensitive. The extension has no analytics service, model endpoint or remote database.

Page scripts use the page origin's IndexedDB. The extension dashboard uses extension-origin IndexedDB. Site scripts on the same origin may access page records. Switching X accounts in the same browser profile may mix observations. Settings and launcher position use chrome.storage.local.

Dashboard exports, imports and deletion affect dashboard records only. Clearing X site data can remove page records and sign you out. Exported files remain on disk until you remove them. Never attach raw records to public issues.

记录可能包括帖子、账号、互动、页面网址与提示文字。同一浏览器内切换 X 账号可能混合记录。同源网页脚本可能访问网页端的 IndexedDB。管理页导出、导入及清空功能只作用于管理页数据库。清除 X 网站数据可能同时清除网页端记录并退出登录。请妥善保管导出的文件。

## Optional Codex Skill

During Skill use, visible account information, post excerpts and screenshots can be processed by your AI provider. The helper stores links, action keys, timestamps and outcomes in %LOCALAPPDATA%/x-orbit-skill/round.json or ~/.local/state/x-orbit-skill/round.json. Starting a new round replaces prior entries and keeps the last action time. Codex history is separate. Never publish the state file.

使用 Skill 时，屏幕上的账号和帖子可能由 AI 服务处理。本轮记录保存在浏览器外的本机文件中。开启新轮次会替换上一轮记录，并保留冷却时间。扩展清空数据不会删除 Skill 记录或 Codex 会话。
