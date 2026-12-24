# Verification · 1.0.0

Run `node tests/check.mjs` from the repository root. The runner verifies the manifest and 14 resources, checks JavaScript syntax, and exercises eight keyword cases including exclusion precedence, disabled rules, mixed case and Unicode normalization.

A signed-in Chrome smoke test covered loading the unpacked extension, opening the X home timeline, collapsing and reopening the floating panel, inline keyword tags and reloading counts by clicking 总览. No likes or follows were performed during this check.

Unverified areas include Edge, badge colors, follower-list accuracy, notification delivery, click interception and backup round trips. The extension dashboard and the content script use separate database origins. Test exports against the records shown in the dashboard.

## 1.1.0

Run `node tests/check.mjs` and `node tests/round.mjs`. The second suite exercises time boundaries, deduplication, skipped targets, pending actions, interruptions, failed outcomes and the ten-action cap. A local Chrome fixture verified the shortlist and empty state with synthetic DOM, including duplicates, exclusions, own account and badge types. No real account was used to test engagement.
