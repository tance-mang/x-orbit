# Maintainer guide

The canonical repository is [tance-mang/x-orbit](https://github.com/tance-mang/x-orbit). Installation instructions live in [README.md](README.md).

Review `git diff` and stage only intended files. Commit on main after running `node tests/check.mjs`. Use `git push origin main` or the included PowerShell helper to push committed changes. The helper checks the destination and never force pushes.

For a release, match the tag to the manifest version. Bundle manifest.json and the assets, background, content, dashboard, modules, popup, settings and styles directories at ZIP root. Pack skills/x-orbit separately under x-orbit/ as x-orbit-skill.zip. Exclude browser records, source control metadata and development tools. Verify the archive before attaching it as x-orbit.zip.
