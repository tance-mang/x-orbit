import assert from 'node:assert/strict'
import { readFileSync, statSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { runInNewContext } from 'node:vm'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const read = path => readFileSync(path, 'utf8')
const m = JSON.parse(read('manifest.json'))
assert.equal(m.manifest_version, 3)
const paths = [m.background.service_worker, m.action.default_popup, m.options_page,
  ...Object.values(m.icons), ...m.content_scripts.flatMap(c => [...c.js, ...c.css])]
for (const path of paths) assert.ok(statSync(path).size, path)
const scripts = ['background','content','dashboard','modules','popup','tests']
  .flatMap(dir => readdirSync(dir).filter(f => /\.m?js$/.test(f)).map(f => dir + '/' + f))
for (const path of scripts) execFileSync(process.execPath, ['--check', path])
const ctx = {}
ctx.window = ctx
runInNewContext(read('modules/keyword-engine.js'), ctx)
const { classify } = ctx.XOrbitKeywords
assert.ok(classify('今天互关吗').matched)
assert.ok(classify('Follow for F4F friends').matched)
assert.ok(!classify('今天阳光很好').matched)
assert.ok(!classify('互关 广告', [], ['广告']).matched)
assert.equal(classify('Ｆ４Ｆ').categories[0], '互关')
assert.equal(classify('Open source', [{ term:'open source', category:'OSS' }]).categories[0], 'OSS')
assert.ok(!classify('stargazing', [{ term:'stargazing', enabled:false }]).matched)
assert.ok(!classify('  ').matched)
console.log(paths.length, 'resources,', scripts.length, 'scripts, 8 keyword checks passed')
