import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

function fixture(t) {
  const parent = realpathSync(tmpdir())
  const root = mkdtempSync(join(parent, 'rinplay-plan-'))
  t.after(() => {
    assert.equal(dirname(realpathSync(root)),parent)
    rmSync(root,{recursive:true})
  })
  const installer = fileURLToPath(new URL('../studio/kur.mjs', import.meta.url))
  assert.equal(spawnSync(process.execPath,[installer,root],{windowsHide:true}).status,0)
  const docs = 'RinPlay/docs/'
  const folder = docs + 'plan/v1/'
  function write(name,data) {
    const path = join(root,name)
    mkdirSync(dirname(path),{recursive:true})
    writeFileSync(path,typeof data === 'string' ? data : JSON.stringify(data))
  }
  function run(status,...args) {
    const result = spawnSync(process.execPath,['RinPlay/studio/kontrol.mjs',...args],{
      cwd:root,windowsHide:true,encoding:'utf8'
    })
    assert.equal(result.status,status,result.stderr + result.stdout)
    return result.stdout
  }
  const check = (status,...args) => run(status,'--plan','v1',...args)
  const record = (name,data) => write(folder+name,data)
  const step = {id:'R01',type:'change',evidence:'Test',action:'Test',keep:'Test',benefit:'Test',risk:'Test',
    files:['screen.txt','new.txt'],brand:false,test:'Test',stop:'Test',rollback:'Test',blockers:[]}
  const plan = {version:'v1',target:'Test',watch:['source.txt'],blockers:[],
    steps:[step,{...step,id:'R02',type:'verify',files:[]}]}
  write('source.txt','source')
  write('screen.txt','before')
  record('RAPOR.md','# Test\nR01 ve R02')
  record('PLAN.json',plan)
  function match(id='R01') {
    const output = check(2,id)
    const fingerprint = output.match(/SHA-256 ([0-9a-f]{64})/)[1]
    return {version:'v1',step:id,scope:'improvement',message:'RinPlay v1 ' + id + ' uygula',date:'2026-02-01',fingerprint}
  }
  return {root,docs,check,write,record,plan,step,match,run}
}

test('per-step records are separate, one-use and tied to the exact target set',t => {
  const {check,write,record,match} = fixture(t)
  assert.equal(check(2).match(/SHA-256/g).length,2)
  const a = match()
  record('ONAY-R01.json',a)
  check(0,'R01')
  check(2,'R02')
  record('ONAY-R02.json',a)
  check(1,'R02')
  write('screen.txt','changed')
  check(1,'R01')
  write('screen.txt','before')
  check(0,'R01')
  record('SONUC-R01.json',{})
  check(2,'R01')
})

for (const [name,change] of [
  ['an added file',f=>f.write('new.txt','')],
  ['a watched dependency',f=>f.write('source.txt','different')],
  ['the report',f=>f.record('RAPOR.md','R01 R02 changed')],
  ['the plan',f=>f.record('PLAN.json',{...f.plan,target:'other'})],
  ['a later version',f=>f.write(f.docs+'plan/v2/RAPOR.md','next')]
]) test('stale record fails after ' + name,t=>{
  const f = fixture(t)
  f.record('ONAY-R01.json',f.match())
  change(f)
  f.check(1,'R01')
})

test('prototype records, wrong commands and missing IDs do not match a plan step',t=>{
  const {check,record,match} = fixture(t)
  const a = match()
  for (const bad of [{scope:'prototype'},{version:'v2'},{step:'R02'},{date:'2026-02-30'},
    {message:'v1 R01 uygula'},{message:'RinPlayX v1 R01 uygula'},{message:'RinPlay v1 R010 uygula'},
    {message:'RinPlay karşılaştır v1 R01'},{message:'RinPlay v1 R01 uygulama'},
    {message:'RinPlay v1 R01 uygula?'},{message:'RinPlay v1 v2 R01 uygula'}]) {
    record('ONAY-R01.json',{...a,...bad})
    check(1,'R01')
  }
  record('ONAY-R01.json',{...a,message:' RİNPLAY, v1 r01 adımını onaylıyorum, uygula.'})
  check(0,'R01')
  check(1,'R09')
})

test('brand and step blockers are local, common blockers affect all steps',t=>{
  const {check,plan,step,write,docs,record,match} = fixture(t)
  step.brand = true
  record('PLAN.json',plan)
  assert.doesNotMatch(check(2,'R01'),/SHA-256/)
  record('ONAY-R02.json',match('R02'))
  check(0,'R02')
  const brand = {logoVersion:'1',finalConfirmed:true,guideStatus:'none',guideVersion:null,
    review:{date:'2026-01-01',logoVersion:'1',logoFindings:'Test',guideStatus:'none',guideVersion:null}}
  write(docs+'MARKA.json',brand)
  record('ONAY-R01.json',match())
  check(0,'R01')
  brand.review.logoFindings = 'New'
  write(docs+'MARKA.json',brand)
  check(1,'R01')
  step.blockers = ['Test']
  record('PLAN.json',plan)
  check(2,'R01')
  plan.blockers = ['Test']
  record('PLAN.json',plan)
  check(2,'R02')
})

test('path escape, protected paths, links and invalid arguments are rejected',t=>{
  const {root,step,plan,check,run,record} = fixture(t)
  symlinkSync(join(root,'RinPlay'),join(root,'alias'),'junction')
  for (const path of ['../outside','/outside','C:/outside','alias/AGENTS.md','RinPlay/docs/x','.env','a/../x','*.md']) {
    step.files = [path]
    record('PLAN.json',plan)
    check(1,'R01')
  }
  run(1,'--plan','../v1')
  run(1,'--plan','v1','R01','extra')
  run(1,'--plans')
})

test('new-game prototype checks remain separate from existing-game plans',t=>{
  const {docs,run,write,record,match} = fixture(t)
  record('ONAY-R01.json',match())
  run(2)
  write(docs+'KANIT.jsonl',{id:'K01',kind:'official',subject:'Test',summary:'Test',
    ref:'https://example.org/',seen:'2026-02-01'})
  write(docs+'ANALIZ.md','K01')
  const brief = '# Test v1\n' + Array.from({length:10},(_,i)=>'## '+(i+1)+'. Test\nTest\n').join('')
  write(docs+'BRIF.md',brief)
  const fields = keys => Object.fromEntries(keys.split(' ').map(key=>[key,'Test']))
  write(docs+'KARAR.json',{version:'v1',primaryMarket:'TR',blockers:[],limits:['google apple'],
    ...fields('direction category audience competitors international creatorJoy playerValue fairPrice measurementPlan'),
    delivery:{visualScope:'wireframe',designEvidence:['K01'],
      ...fields('designInput originality firstTest client backend performance sources motionPlan')},
    tests:['parity','edge'].map(goal=>({goal,evidence:['K01'],...fields('need solution target method ifFail')})),markets:[]})
  const fingerprint = run(2).match(/SHA-256 ([0-9a-f]{64})/)[1]
  const a = {version:'v1',date:'2026-02-01',scope:'prototype',message:'RinPlay brif v1 onay, prototipi başlat',fingerprint}
  write(docs+'ONAY.json',{...a,message:'RinPlay brif v1 göster'})
  run(1)
  write(docs+'ONAY.json',a)
  run(0)
  const step = {id:'R01',type:'change',files:['new.txt','smoke.mjs'],command:['node','smoke.mjs'],
    blockers:[],brand:false,...fields('evidence action keep benefit risk test stop rollback')}
  record('PLAN.json',{version:'v1',target:'Test',watch:[],prototype:fingerprint,blockers:[],steps:[step]})
  record('ONAY-R01.json',{...a,scope:'improvement',message:'RinPlay v1 R01 uygula',step:'R01',
    fingerprint:run(2,'--plan','v1').match(/SHA-256 ([0-9a-f]{64})/)[1]})
  run(0,'--suzgec','hazirla','v1','R01')
  write('RinPlay/.alan/v1/R01/aday/new.txt','test')
  write('RinPlay/.alan/v1/R01/aday/smoke.mjs',"import fs from 'node:fs';if(!fs.existsSync('new.txt')) process.exit(1)")
  write(docs+'BRIF.md',brief+'changed')
  run(1)
  run(1,'--suzgec','aktar','v1','R01','--','node','smoke.mjs')
  write(docs+'BRIF.md',brief)
  run(0,'--suzgec','aktar','v1','R01','--','node','smoke.mjs')
  run(0,'--suzgec','geri','v1','R01')
})

test('only validate dependencies for the selected step',t=>{
  const {plan,check,match,record} = fixture(t)
  plan.steps[1].inputs = ['other/missing.txt']
  record('PLAN.json',plan)
  record('ONAY-R01.json',match())
  check(0,'R01')
  check(1,'R02')
})
