import assert from 'node:assert/strict'
import {step} from '../skills/x-orbit/scripts/round.mjs'
const url = i => 'https://x.com/demo/status/' + i
let s = step({},['start'],0)
const reserve = (action,id,t) => step(s,['reserve',action,url(id)],t)
s = step(s,['skip','like',url(77)],0)
assert.throws(()=>reserve('like',77,0))
s = reserve('like',1,0)
assert.throws(()=> reserve('like',2,360000))
assert.throws(()=>step(s,['finish','follow',url(1),'observed'],1))
s = step(s,['finish','like',url(1),'observed'],1)
assert.throws(()=>reserve('follow',1,300000))
assert.throws(()=>reserve('like',1,300001))
s = reserve('follow',1,300001)
s = step(s,['finish','follow',url(1),'observed'],300002)
assert.throws(()=>reserve('follow',2,700000))
for(let i=2;i<10;i++){
  s=reserve('like',i,i*310000)
  s=step(s,['finish','like',url(i),'observed'],i*310000+1)
}
assert.equal(s.log.length,10)
assert.equal(s.active,false)
assert.throws(()=>reserve('like',11,4000000))
s=step(s,['start'],2900000)
assert.throws(()=>reserve('like',11,2900000))
s=reserve('like',11,4000000)
assert.equal(step(s,['stop'],4000010).log[0].outcome,'unknown')
assert.equal(step(s,['finish','like',url(11),'failed'],4000010).active,false)
console.log('Round checks passed')
