<p align="center"><img src="docs/orbit.svg" width="100%" alt="X Orbit — Local-first tools for X"></p>

<p align="center">
  <a href="https://github.com/tance-mang/x-orbit/actions/workflows/checks.yml"><img src="https://github.com/tance-mang/x-orbit/actions/workflows/checks.yml/badge.svg" alt="Checks"></a>
  <a href="https://github.com/tance-mang/x-orbit/releases/latest"><img src="https://img.shields.io/github/v/release/tance-mang/x-orbit?color=8064d3" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-334155" alt="MIT"></a>
  <img src="https://img.shields.io/badge/JavaScript-Manifest_V3-6956aa" alt="JavaScript · Manifest V3">
</p>

<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong>　｜　<a href="https://github.com/tance-mang/x-orbit/releases/latest/download/x-orbit.zip">Download ZIP</a> · <a href="PRIVACY.md">Privacy</a> · <a href="https://github.com/tance-mang/x-orbit/issues">Issues</a></p>

# X Orbit · A Codex skill with a visual panel for X

Shortlist posts by keyword and possible blue badge. Codex checks the original post on screen and shows one proposed action. Each like or follow requires separate, explicit confirmation. The panel uses Chinese labels.

[Skill source](skills/x-orbit/SKILL.md) · [Download skill](https://github.com/tance-mang/x-orbit/releases/latest/download/x-orbit-skill.zip) · [Panel preview with sample data](docs/panel.png)

## Start a review

1. Install the 1.1 panel below. Select **✦ → AI Skill → 重新筛选** on X.
2. Use Node.js 22+ and a Codex environment with computer control. Extract the skill's x-orbit directory to `$CODEX_HOME/skills/` or `~/.codex/skills/`. Start a fresh session.
3. Ask `$x-orbit Start a round and show me a like candidate`. Inspect the author, URL and proposed action. Confirm once, skip or stop. Preview-only is available.
4. Wait at least five minutes between actions. The round ends at ten actions or on an uncertain result. Likes deduplicate by post and follows by author. No unattended loop runs.

[X rules](https://help.x.com/en/rules-and-policies/x-automation) prohibit automated likes and website scripting. Screen assistance carries suspension risk. No live engagement was tested.

The optional skill uses your selected Codex model and computer tools. Screen data may be processed by the AI service. See [privacy details](PRIVACY.md).

## Install in Chrome or Edge

1. [Download the extension ZIP](https://github.com/tance-mang/x-orbit/releases/latest/download/x-orbit.zip) and extract it to a permanent folder.
2. Open `chrome://extensions/` or `edge://extensions/`, enable Developer mode and select **Load unpacked**.
3. Choose the directory containing `manifest.json`. The folder picker may only show directories such as `assets`, `content` and `popup`.
4. Refresh [X Home](https://x.com/home). Click **✦** to open the panel. Drag the launcher to reposition it. Click **总览** after the feed loads to update counts.

## Try a rule

In the dashboard keyword editor, add `good first issue|Open source` on a new line. Add `sponsored` to the separate exclusion list. Save and reload X. Posts containing “Good First Issue” will match unless excluded. Custom rules extend the built-in list.

| Panel | What you can review |
| --- | --- |
| 内容识别 | Matching posts and links to originals |
| 粉丝关系 | Accounts seen on loaded pages, inferred follow states and possible verification badges |
| 记录 | Manual clicks and notices observed on the page |
| 设置 | Personal break reminders and optional local click blocking |

Observations are partial. Missing entries cannot establish an unfollow. Clicks do not prove server acceptance. Badge colors and relationships can be misclassified. Only the skill assists with individual user-confirmed actions.

## Under the hood

Vanilla JavaScript, HTML and CSS run as a Manifest V3 extension. A [MutationObserver](content/page-observer.js) detects updated content. The [classifier](modules/keyword-engine.js) normalizes Unicode and case, checks exclusions and groups substring matches. The [panel](content/floating-panel.js) uses Shadow DOM. A service worker handles messages and optional notifications. No build step is needed.

**AI disclosure.** OpenAI ChatGPT assisted with planning and initial code generation. OpenAI Codex assisted with Chrome testing, checks, documentation and publication. The original model version was not recorded. Panel classification uses local rules, with no AI model, API key, analytics backend or X API calls.

## Storage and permissions

The extension runs on x.com and twitter.com. It requests tabs for navigation, storage for settings and notifications for optional alerts. IndexedDB is origin-scoped. The on-page panel and extension dashboard may show different records. JSON import and backup, CSV export and clearing apply only to the dashboard database. Check counts before relying on a backup. Read the [privacy notice](PRIVACY.md).

## Contribute

Run `node tests/check.mjs` with Node.js 22+ to verify resources, syntax and keyword behavior. Reload the extension and refresh X after editing. See [test coverage](TEST_REPORT.md) and [contribution guidelines](CONTRIBUTING.md).

[MIT](LICENSE) · Independent project, unaffiliated with X Corp.
