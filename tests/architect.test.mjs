import test from 'node:test'
import assert from 'node:assert/strict'
import { start, read, calculate, buyerDraft, report, models, recipes, stacks } from '../public/architect-engine.mjs'

test('worked example, including hours left before missing the margin',()=>{
 const {base,stress,fixed,remaining}=calculate(start())
 assert.equal(base.net,620)
 assert.equal(stress.net,260)
 assert.equal(stress.floor,2200)
 assert.equal(remaining,1.25)
 assert.equal(fixed,180)
 assert.equal(base.total,1680)
 assert.equal(stress.total,600)
})
test('unprofitable client month has no attainable volume',()=>{
 const r=calculate(start('reports','care'))
 assert.equal(r.stress.net,-65)
 assert.equal(r.stress.needed,null)
})
test('volume respects demand, hours, sales and shared stack',()=>{
 const r=calculate({...start(),capacity:17,stack:'managed'})
 assert.equal(r.base.count,0)
 assert.equal(r.base.total,-215)
 assert.equal(calculate({...start(),volume:1}).stress.count,1)
})
test('quarter hours and target ceiling',()=>{
 const p={...start(),rate:61,hours:16.25}
 const r=calculate(p)
 assert.equal(r.base.direct,1213.25)
 assert.equal(r.base.floor,1734)
})
test('reject invalid backups and nonfinite numbers',()=>{
 for(const a of [{fee:0},{hours:-1},{hours:0.1},{target:100},{stack:'constructor'},{model:'toString'},{rate:NaN},{buyer:'\u202e'},{goal:Infinity},{actual:{time:2,paid:50,cash:-1,accepted:true}}])assert.throws(()=>read({...start(),...a}))
 assert.throws(()=>buyerDraft(start('custom')))
})
test('private inputs never travel with the client scope',()=>{
 const p={...start(),notes:'DO_NOT_EXPORT',check:'NEVER_EXPORT',skill:'INTERNAL_ONLY',actual:{time:7,cash:110,paid:500,accepted:false}}
 assert.doesNotMatch(buyerDraft(p),/DO_NOT_EXPORT|NEVER_EXPORT|INTERNAL_ONLY|500|110/)
 assert.match(report(p),/DO_NOT_EXPORT/)
 assert.deepEqual(read(JSON.parse(JSON.stringify(p))),p)
})
test('extra hours never improve contribution and floor preserves the target',()=>{
 for(const m of Object.keys(models))for(const r of Object.keys(recipes))for(const stack of Object.keys(stacks))for(const target of [0,30,95]){
 const {base,stress}=calculate({...start(r,m),stack,target})
 assert.ok(stress.net<=base.net)
 assert.ok(stress.floor*(100-target)>=stress.direct*100)
 assert.ok((stress.floor-1)*(100-target)<stress.direct*100)
 }
})
test('public scope copy follows the customer language contract',()=>{
 const copy=[...Object.values(models).flatMap(m=>[m.action,m.test,m.exclude,m.proof]),...Object.values(stacks).flatMap(s=>[s[0],s[2]]),buyerDraft(start()),report(start())].join('\n')
 assert.doesNotMatch(copy,/\b(queue|swarm|harness|operator|internal tier|environment|coordination)\b/i)
})