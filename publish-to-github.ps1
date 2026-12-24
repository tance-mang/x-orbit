$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$target = git remote get-url --push origin
if ($LASTEXITCODE -ne 0 -or $target -ne 'https://github.com/tance-mang/x-orbit.git') { throw 'Check origin before pushing.' }
if ((git branch --show-current) -ne 'main') { throw 'Switch to main first.' }
node tests/check.mjs
if ($LASTEXITCODE -ne 0) { throw 'Checks failed.' }
git push origin main
if ($LASTEXITCODE -ne 0) { throw 'Push failed.' }
