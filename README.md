<p align="center"><img src="docs/orbit.svg" width="100%" alt="X Orbit — Local-first tools for X"></p>

<p align="center">
  <a href="https://github.com/tance-mang/x-orbit/actions/workflows/checks.yml"><img src="https://github.com/tance-mang/x-orbit/actions/workflows/checks.yml/badge.svg" alt="Checks"></a>
  <a href="https://github.com/tance-mang/x-orbit/releases/latest"><img src="https://img.shields.io/github/v/release/tance-mang/x-orbit?color=8064d3" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-334155" alt="MIT"></a>
  <img src="https://img.shields.io/badge/JavaScript-Manifest_V3-6956aa" alt="JavaScript · Manifest V3">
</p>

<p align="center"><strong>简体中文</strong> · <a href="README_EN.md">English</a>　｜　<a href="https://github.com/tance-mang/x-orbit/releases/latest/download/x-orbit.zip">下载扩展 ZIP</a>　·　<a href="PRIVACY.md">隐私说明</a>　·　<a href="https://github.com/tance-mang/x-orbit/issues">反馈问题</a></p>

# X Orbit · X 社交运营助手

在 X（Twitter）时间线上找出你关心的帖子，看看哪些账号与你有过互动。X Orbit 把**中英文关键词、关注关系和手动互动记录**放在页面右侧，浏览时就能查看。

支持 Chrome 和 Edge 加载本地扩展。无需构建、API Key 或额外服务器。界面以中文为主。

## 第一次使用

1. [下载最新安装包](https://github.com/tance-mang/x-orbit/releases/latest/download/x-orbit.zip)，解压到准备长期保留的目录。
2. 在 Chrome 打开 `chrome://extensions/`，在 Edge 打开 `edge://extensions/`。开启开发者模式，点击「加载未打包的扩展程序」或「加载解压缩的扩展」。
3. **选中直接包含 `manifest.json` 的文件夹。** 选择窗口只列出子文件夹时，看到 `assets`、`content` 和 `popup` 并列就可以点「选择文件夹」。
4. 刷新 [X 首页](https://x.com/home)。点击右侧 **✦** 展开面板，拖动入口可以调整位置。安装后请保留解压目录。

> 已经看到帖子标签，统计仍显示 0？等时间线加载后再点一次「总览」。如果入口没有出现，在 X 标签页点击工具栏中的 X Orbit →「显示悬浮面板」。

## 用自己的关键词浏览时间线

打开「完整数据面板」，在关键词设置中按 `关键词|分类` 每行输入一条。比如想找一起做开源项目的人，可以加入下面两行。

```text
寻找贡献者|开源协作
good first issue|开源协作
```

在排除词里单独写入 `广告`，保存后刷新 X。包含 “Good First Issue” 的帖子会命中「开源协作」，同时含有「广告」的帖子会被跳过。自定义规则会补充内置词库，排除词优先。

| 想了解什么 | 在哪里看 | 如何解读 |
| --- | --- | --- |
| 哪些帖子值得回看 | 内容识别 | 按关键词匹配，保留原帖入口。命中「互关」只说明出现相关文字 |
| 哪些人可能已互关 | 粉丝关系 | 浏览关注者和正在关注列表，合并已加载的用户卡片与按钮状态。认证颜色和关系都可能误判 |
| 刚才点过什么 | 记录 | 记录手动点赞、关注等点击。操作是否成功以 X 为准 |
| 什么时候休息 | 设置 | 可设个人提醒间隔，另可开启本地点击拦截。间隔由你决定，无法推算平台限额 |
| 页面出现过哪些限制 | 总览与记录 | 保存匹配到的提示及时间，恢复需自行确认。不会预测解限时间 |

扩展不会自动点赞、关注、评论或翻页。未加载的用户不会出现在观察样本中，不能由此推断谁取关了你。

## 技术栈与 AI 使用

| 组件 | 技术与职责 |
| --- | --- |
| [扩展入口](manifest.json) · [后台](background/service-worker.js) | Manifest V3、Service Worker、Chrome 消息接口，处理设置、通知和面板入口 |
| [页面观察](content/page-observer.js) · [识别器](content/detectors.js) | 原生 JavaScript、MutationObserver 与 DOM 选择器，读取动态加载的帖子和用户卡片 |
| [规则引擎](modules/keyword-engine.js) | Unicode NFKC 规范化、大小写归一、子串匹配、排除词和分类去重 |
| [悬浮面板](content/floating-panel.js) · [管理页](dashboard/index.html) | HTML、CSS、Shadow DOM、原生指针事件，支持拖动与查看记录 |
| [存储](modules/db.js) | IndexedDB 保存观察记录，chrome.storage.local 保存设置和入口位置 |

**开发阶段**使用 OpenAI ChatGPT 辅助需求梳理和初版代码生成，使用 OpenAI Codex 辅助 Chrome 实测、测试脚本、文档与 GitHub 发布。初版的具体模型版本没有可核实记录。

**使用阶段**完全由浏览器执行本地规则。扩展没有接入 GPT、Claude、Gemini 或本地大模型，无需提供 AI 密钥，也不调用 X API。关键词匹配无法判断语气或意图。

## 权限与数据位置

- 站点范围为 `https://x.com/*` 和 `https://twitter.com/*`。使用 `tabs` 定位 X 标签页，`storage` 保存设置，`notifications` 用于可选桌面提醒。
- 页面悬浮面板与扩展管理页分别使用各自来源的 IndexedDB。**两处记录可能不同**。管理页提供 JSON 合并导入、备份和 CSV 导出，操作范围限于该页可访问的数据库。备份前请核对条数。
- 记录可能包含账号、帖子片段、访问地址及时间。请勿把原始备份上传到公开仓库。详见[隐私说明](PRIVACY.md)。

## 开发与贡献

```bash
git clone https://github.com/tance-mang/x-orbit.git
cd x-orbit
node tests/check.mjs
```

检查使用 Node.js 22 或更新版本，无需安装 npm 依赖。修改脚本后，在扩展管理页点击重新加载，再刷新 X。参阅[验证记录](TEST_REPORT.md)和[贡献指南](CONTRIBUTING.md)。

欢迎提交关键词用例和页面识别修复。提 Issue 时请附浏览器版本、界面语言和脱敏复现步骤。

[MIT 许可证](LICENSE) · 独立社区项目，与 X Corp. 无隶属关系。
