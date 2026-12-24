<p align="center"><img src="docs/orbit.svg" width="100%" alt="X Orbit — Local-first tools for X"></p>

<p align="center">
  <a href="https://github.com/tance-mang/x-orbit/actions/workflows/checks.yml"><img src="https://github.com/tance-mang/x-orbit/actions/workflows/checks.yml/badge.svg" alt="Checks"></a>
  <a href="https://github.com/tance-mang/x-orbit/releases/latest"><img src="https://img.shields.io/github/v/release/tance-mang/x-orbit?color=8064d3" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-334155" alt="MIT"></a>
  <img src="https://img.shields.io/badge/JavaScript-Manifest_V3-6956aa" alt="JavaScript · Manifest V3">
</p>

<p align="center"><strong>简体中文</strong> · <a href="README_EN.md">English</a>　｜　<a href="https://github.com/tance-mang/x-orbit/releases/latest/download/x-orbit.zip">下载扩展 ZIP</a>　·　<a href="PRIVACY.md">隐私说明</a>　·　<a href="https://github.com/tance-mang/x-orbit/issues">反馈问题</a></p>

# X Orbit · Codex Skill 与 X 可视化面板

浏览 X 时，先用关键词找出值得看的蓝 V 帖子。Codex 核对作者和原文，向你展示一条候选。**每次点赞或关注，都等你单独确认后才由 Skill 操作屏幕。**

[查看 Skill](skills/x-orbit/SKILL.md) · [下载 Skill](https://github.com/tance-mang/x-orbit/releases/latest/download/x-orbit-skill.zip) · [下载面板](https://github.com/tance-mang/x-orbit/releases/latest/download/x-orbit.zip)

<img align="right" width="258" alt="模拟数据下的 AI Skill 候选面板" src="docs/panel.png">

## 开始一轮

1. 安装下方的 1.1 版扩展。打开 X 右侧 ✦ → **AI Skill** → 重新筛选。右图使用模拟数据。
2. 准备 Node.js 22+ 和支持电脑操作的 Codex。解压 Skill 包，把内含的 `x-orbit` 文件夹放到 `$CODEX_HOME/skills/`（默认 `~/.codex/skills/`）。新开会话，确认能选中 `$x-orbit`。
3. 在 Codex 输入 **`$x-orbit 开始本轮，先看点赞候选`**。也可以指定「只看关注候选」或「只展示，不点击」。
4. 核对作者、原帖和动作，选择确认、跳过或结束。确认点赞不会授权关注。停止时说 **`$x-orbit 结束本轮`**。

每次动作后至少等待 **5 分钟**，每轮最多 **10 个动作**。点赞按帖子去重，关注按作者去重。跳过不计数，结果不明立即停止。面板按钮只更新候选，进度和确认在 Codex 会话中显示。

<br clear="both">

> **账号风险**　[X 自动化规则](https://help.x.com/en/rules-and-policies/x-automation)禁止自动点赞和网页脚本。屏幕辅助仍有停号风险，逐项确认与冷却时间不保证平台允许。可只使用候选预览。真实账号点击未经实测。

### AI 与数据流

面板用本地规则匹配，Skill 使用你当前会话选择的 OpenAI Codex 模型与电脑操作工具。两者通过屏幕上可见的信息协作，扩展不持有 AI 密钥。运行 Skill 时，屏幕内容和目标信息可能交由 AI 服务处理。详见[隐私说明](PRIVACY.md)。

## 安装可视化面板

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

扩展自身不会点赞、关注、评论或自动翻页。未加载的用户不会出现在观察样本中，不能由此推断谁取关了你。

## 技术栈与 AI 使用

| 组件 | 技术与职责 |
| --- | --- |
| [扩展入口](manifest.json) · [后台](background/service-worker.js) | Manifest V3、Service Worker、Chrome 消息接口，处理设置、通知和面板入口 |
| [页面观察](content/page-observer.js) · [识别器](content/detectors.js) | 原生 JavaScript、MutationObserver 与 DOM 选择器，读取动态加载的帖子和用户卡片 |
| [规则引擎](modules/keyword-engine.js) | Unicode NFKC 规范化、大小写归一、子串匹配、排除词和分类去重 |
| [悬浮面板](content/floating-panel.js) · [管理页](dashboard/index.html) | HTML、CSS、Shadow DOM、原生指针事件，支持拖动与查看记录 |
| [存储](modules/db.js) | IndexedDB 保存观察记录，chrome.storage.local 保存设置和入口位置 |

**开发阶段**使用 OpenAI ChatGPT 辅助需求梳理和初版代码生成，使用 OpenAI Codex 辅助 Chrome 实测、测试脚本、文档与 GitHub 发布。初版的具体模型版本没有可核实记录。

**扩展筛选**由浏览器执行本地规则。扩展没有接入 GPT、Claude、Gemini 或本地大模型，无需提供 AI 密钥，也不调用 X API。关键词匹配无法判断语气或意图。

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
