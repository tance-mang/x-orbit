import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { pathToFileURL } from 'node:url'

export function step(state, [command, action, target, outcome], now) {
  const s = structuredClone(state)
  const wait = Math.max(0, Math.ceil(((s.last ?? -300000) + 300000 - now) / 1000))
  if (command === 'status') return {...s, waitSeconds:wait}
  if (command === 'start') {
    if (s.active || s.pending) throw Error('Finish the previous round first')
    return {active:true, skipped:[], last:s.last, log:[], started:now}
  }
  if (!s.active) throw Error('Start a round explicitly')
  if (command === 'stop') {
    if (s.pending) {
      s.log.push({...s.pending, outcome:'unknown'})
      s.last = now
      delete s.pending
    }
    s.active = false
    return s
  }
  if (!['like','follow'].includes(action)) throw Error('Invalid action')
  const m = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{1,22})$/.exec(target)
  if (!m) throw Error('Use a canonical original post URL')
  const key = action + '/' + (action === 'like' ? m[2] : m[1].toLowerCase())
  if (command === 'skip') {
    if (s.pending) throw Error('Resolve pending first')
    if (!s.skipped.includes(key)) s.skipped.push(key)
  } else if (command === 'reserve') {
    if (s.pending || s.skipped.includes(key) || wait || s.log.length >= 10 || s.log.some(e => e.key === key))
      throw Error('Blocked: pending, cooldown, limit or duplicate. Check status.')
    s.pending = {key, target, at:now}
    s.last = now
  } else if (command === 'finish') {
    if (s.pending?.key !== key || s.pending.target !== target ||
        !['observed','unknown','failed'].includes(outcome)) throw Error('Mismatch')
    s.log.push({...s.pending, outcome})
    delete s.pending
    s.last = now
    if (s.log.length >= 10 || outcome !== 'observed') s.active = false
  } else throw Error('Unknown command')
  return s
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(),'.local','state'), 'x-orbit-skill')
  fs.mkdirSync(dir,{recursive:true,mode:0o700})
  const file = path.join(dir,'round.json')
  const lock = fs.openSync(file+'.lock','wx',0o600)
  try {
    const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,'utf8')) : {active:false,log:[]}
    const next = step(old,process.argv.slice(2),Date.now())
    if (process.argv[2] !== 'status') {
      fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
      fs.renameSync(file+'.tmp',file)
    }
    console.log(JSON.stringify(next))
  } finally {
    fs.closeSync(lock)
    fs.unlinkSync(file+'.lock')
  }
}
