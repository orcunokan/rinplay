import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleSize, evaluate } from '../studio/deney.mjs'

const plan = {type:'ab',metric:'D1',baseline:.30,target:.33,privacy:'ok',available:8000}
const result = {a:{n:4000,hits:1200},b:{n:4000,hits:1320},complete:true,randomized:true,guardrails:true}

test('two independent groups require a fixed sample and a directional result',()=>{
  assert.equal(sampleSize(.30,.35),1377)
  assert.throws(()=>sampleSize(.3,.3))
  assert.throws(()=>evaluate(plan,{...result,b:{n:40,hits:41}}))
  const report=evaluate(plan,result)
  assert.deepEqual(report.interval.map(Math.round),[1,5])
  assert.equal(report.hit,true)
  assert.equal(evaluate(plan,{...result,b:result.a}).hit,undefined)
  assert.equal(evaluate(plan,{...result,a:result.b,b:result.a}).hit,false)
  assert.equal(evaluate({...plan,baseline:.33,target:.30},{...result,a:result.b,b:result.a}).hit,true)
  for (const key of ['guardrails','complete','randomized'])
    assert.equal(evaluate(plan,{...result,[key]:false}).hit,undefined)
  assert.equal(evaluate({...plan,privacy:null},result).hit,undefined)
  assert.match(evaluate({...plan,available:100}).status,/Yetersiz/)
})

test('measurement series compare only matching conditions and units',()=>{
  const meta={device:'D',condition:'offline',unit:'ms'}
  const p={...meta,type:'measurement',metric:'Start',target:-5,stat:'median'}
  const r={before:{...meta,values:[20,10,40,30]},after:{...meta,values:[15,20,10]},guardrails:true}
  const report=evaluate(p,r)
  assert.deepEqual(report.before,{n:4,median:25,p95:40,band:[10,30]})
  assert.equal(report.hit,undefined)
  assert.equal(evaluate({...p,stat:'p95'},r).observed,-20)
  for (const key of Object.keys(meta)) assert.equal(evaluate({...p,[key]:'other'},r).hit,undefined)
  assert.throws(()=>evaluate(p,{...r,before:{...meta,values:[1]}}))
})

test('small, overlapping and tail-regressing measurements cannot establish success',()=>{
  const meta={device:'D',condition:'offline',unit:'ms'}
  const p={...meta,type:'measurement',metric:'Start',target:-5,stat:'median'}
  const compare=(before,after,stat='median')=>evaluate({...p,stat},{before:{...meta,values:before},after:{...meta,values:after},guardrails:true})
  const repeat=(n,x)=>Array(n).fill(x)
  for (const [a,b] of [
    [[100,101],[90,91]],
    [[60,80,100,110,120],[60,80,90,110,130]],
    [Array.from({length:40},(_,i)=>100+i),Array.from({length:40},(_,i)=>95+i)],
    [repeat(20,100),[...repeat(18,90),130,140]]
  ]) {
    const report=compare(a,b)
    assert.equal(report.hit,undefined)
    assert.match(report.status,/Kararsız/)
  }
  assert.equal(compare(repeat(20,100),repeat(20,90)).hit,true)
  assert.equal(compare(repeat(20,90),repeat(20,100)).hit,false)
  assert.equal(compare(repeat(20,100),repeat(20,90),'p95').hit,undefined)
  assert.equal(compare(repeat(100,100),repeat(100,90),'p95').hit,true)
})
