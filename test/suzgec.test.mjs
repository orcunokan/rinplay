import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync, readFileSync, existsSync, statSync, renameSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

function fixture(t,{after='',limits={},remove=true,permit=true}={}) {
  const base = realpathSync(tmpdir())
  const root = mkdtempSync(join(base,'rinplay-flow-'))
  t.after(()=>{
    assert.equal(dirname(realpathSync(root)),base)
    rmSync(root,{recursive:true})
  })
  const install = fileURLToPath(new URL('../studio/kur.mjs',import.meta.url))
  assert.equal(spawnSync(process.execPath,[install,root],{windowsHide:true}).status,0)
  const read = file=>readFileSync(join(root,file),'utf8')
  const present = file=>existsSync(join(root,file))
  const write = (file,value)=>{
    mkdirSync(dirname(join(root,file)),{recursive:true})
    writeFileSync(join(root,file),typeof value === 'string' ? value : JSON.stringify(value))
  }
  function run(expected,...args) {
    const result = spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',windowsHide:true})
    assert.equal(result.status,expected,result.stderr+result.stdout)
    return result.stdout+result.stderr
  }
  const cli = 'RinPlay/studio/kontrol.mjs'
  const flow = (action,expected=0,...args)=>run(expected,cli,'--suzgec',action,'v1','R01',...args)
  const check = ['node','tests/check.mjs']
  const apply = (expected=0)=>flow('aktar',expected,'--',...check)
  const area = 'RinPlay/.alan/v1/R01/'
  const docs = 'RinPlay/docs/plan/v1/'
  const candidate = area+'aday/'
  const step = {...limits,id:'R01',type:'change',evidence:'x',action:'x',risk:'x',stop:'x',benefit:'x',test:'x',keep:'x',rollback:'x',
    files:['a.txt','new.txt','same.txt',...(remove ? ['old.txt']:[])],brand:false,blockers:[],command:check,
    remove:remove ? ['old.txt']:[]}
  write('a.txt','original')
  write('old.txt','old')
  write('same.txt','same')
  write('other.txt','unrelated')
  write('tests/check.mjs',"import fs from 'node:fs'\nif (fs.readFileSync('a.txt','utf8')!=='changed'|| !fs.existsSync('new.txt')) process.exit(1)\nif(process.env.RINPLAY_PHASE==='oyun'){"+after+"}\n")
  write(docs+'RAPOR.md','R01')
  write(docs+'PLAN.json',{version:'v1',target:'test',watch:['tests/check.mjs'],blockers:[],steps:[step]})
  const fingerprint = run(2,cli,'--plan','v1','R01').match(/SHA-256 ([a-f0-9]{64})/)[1]
  write(docs+'ONAY-R01.json',{version:'v1',step:'R01',scope:'improvement',date:'2026-01-01',fingerprint,
    message:'RinPlay v1 R01 '+(permit ? 'listedekileri kaldır ve ':'')+'uygula'})
  function prepare() {
    flow('hazirla')
    write(candidate+'a.txt','changed')
    write(candidate+'new.txt','new')
    write(candidate+'extra.txt','unplanned')
  }
  const report = (code=0,id='R01')=>run(code,'RinPlay/studio/rapor.mjs','v1',id)
  return {root,area,docs,candidate,cli,run,flow,apply,prepare,read,write,present,report}
}

test('only tested deltas reach the project, removal is archived and rollback is reversible',t=>{
  const f = fixture(t)
  const file = join(f.root,'same.txt')
  const stamp = statSync(file).ctimeMs
  f.prepare()
  assert.equal(f.read('a.txt'),'original')
  assert.ok(f.present('old.txt') && !f.present(f.candidate+'other.txt'))
  f.apply()
  assert.equal(f.read('a.txt'),'changed')
  assert.equal(f.read('new.txt'),'new')
  assert.equal(statSync(file).ctimeMs,stamp)
  assert.ok(!f.present('extra.txt') && !f.present('old.txt') && !f.present(f.area+'yedek/same.txt'))
  assert.equal(f.read(f.area+'yedek/old.txt'),'old')
  const report = f.report()
  assert.match(report,/iki test de geçti/)
  assert.match(report,/Eklenen 1 · Değişen 1 · Kaldırılan 1/)
  assert.match(report,/aday geçti \([\d.]+ ms\)/)
  assert.match(report,/oyun geçti \([\d.]+ ms\)/)
  assert.match(report,/Kazanç hesaplanmadı/)
  f.flow('geri')
  assert.match(f.report(),/Geri alındı/)
  assert.equal(f.read('a.txt'),'original')
  assert.equal(f.read('old.txt'),'old')
  assert.ok(!f.present('new.txt'))
  f.apply(1)
})

test('failing candidate, missing output, wrong command and stale base never touch game',t=>{
  const f = fixture(t)
  f.flow('hazirla')
  f.apply(1)
  f.write(f.candidate+'new.txt','new')
  assert.match(f.apply(1),/aday testi/)
  f.flow('aktar',1,'--','node','other.mjs')
  f.write('a.txt','owner')
  f.apply(1)
  assert.equal(f.read('a.txt'),'owner')
  assert.ok(!f.present(f.area+'ISLEM.json') && f.present('old.txt'))
})

test('report compares only measurements with the same conditions and discloses missing evidence',t=>{
  const f = fixture(t)
  const before = {value:1180,n:30,condition:'C1',evidence:'K1'}
  const after = {...before,value:940,evidence:'K2'}
  const row = {area:'performance',name:'Bekleme',unit:'ms',goal:'max',target:1000,before,after}
  const path = f.docs+'OLCUM-R01.json'
  f.write(path,{version:'v1',step:'R01',metrics:[
    row,{...row,area:'frontend',before:null},
    {...row,area:'backend',after:{...after,condition:'C2'}},
    {...row,area:'test',goal:'min',target:1050}
  ]})
  const data = f.read(path)
  const report = f.report()
  assert.match(report,/Doğrulanmış aktarım yok/)
  assert.match(report,/1180 .*K1.*940 .*K2.*-240 \| geçti/)
  assert.match(report,/İstemci .*denenmedi.*— \| eksik ölçüm/)
  assert.match(report,/Sunucu .*— \| koşullar farklı/)
  assert.match(report,/Test .*≥ 1050.*-240 \| kaldı/)
  assert.equal(f.read(path),data)
  assert.ok(!f.present(f.area))
  assert.match(f.report(0,'R02'),/Kazanç hesaplanmadı/)
})

test('report refuses unsafe, malformed or mismatched records without leaking their contents',t=>{
  const f = fixture(t)
  const file = f.docs+'OLCUM-R01.json'
  f.report(1,'../R01')
  for (const data of ['private-data',{version:'v1',step:'R02',metrics:[]},
    {version:'v1',step:'R01',metrics:[{name:'private-data|\n'}]}]) {
    f.write(file,data)
    assert.doesNotMatch(f.report(1),/private-data/)
  }
  f.write(f.area+'ISLEM.json',{changes:[],seal:'private-data'})
  assert.doesNotMatch(f.report(1),/private-data/)
})

test('removal requires explicit approval',t=>{
  const f = fixture(t,{permit:false})
  f.flow('hazirla',1)
  assert.equal(f.read('old.txt'),'old')
})
test('an existing candidate is reused, rollback uses the archived original if backup is corrupt',t=>{
  const f = fixture(t)
  f.prepare()
  f.flow('hazirla')
  assert.equal(f.read(f.candidate+'a.txt'),'changed')
  f.apply()
  f.write(f.area+'yedek/a.txt','corrupt')
  f.flow('geri')
  assert.equal(f.read('a.txt'),'original')
  assert.ok(f.present('RinPlay/docs/plan/v1/GERI-R01.json'))
})
test('later user changes block a requested rollback before it can modify anything',t=>{
  const f = fixture(t)
  f.prepare()
  f.apply()
  f.write('a.txt','later')
  f.flow('geri',1)
  assert.equal(f.read('a.txt'),'later')
  assert.equal(f.read('new.txt'),'new')
  assert.ok(!f.present('old.txt'))
})
test('failed post-check restores previous contents automatically',t=>{
  const f = fixture(t,{after:'process.exit(3)'})
  f.prepare()
  assert.match(f.apply(1),/oyun testi/)
  assert.equal(f.read('a.txt'),'original')
  assert.equal(f.read('old.txt'),'old')
  assert.ok(!f.present('new.txt') && f.present(f.area+'GERI.json'))
  const summary = f.run(0,'RinPlay/studio/rehber.mjs','--degerlendir','v1','R01')
  const stats = JSON.parse(summary.split('\n')[0])
  assert.equal(stats.gameFailed,1)
  assert.equal(stats.restored,true)
  assert.equal(stats.passed,0)
  assert.match(f.report(),/Geri alındı\.[\s\S]*oyun kaldı/)
  assert.doesNotMatch(summary,/original|a\.txt|old\.txt/)
})
test('only assess the named step, do not invent success or expose corrupt data',t=>{
  const f = fixture(t)
  const inspect = (code,id='R01')=>f.run(code,'RinPlay/studio/rehber.mjs','--degerlendir','v1',id)
  assert.match(inspect(0),/Deneme kaydı bulunamadı/)
  inspect(1,'../R01')
  f.write(f.area+'GERI.json','private-test-data')
  assert.doesNotMatch(inspect(1),/private-test-data/)
  assert.match(inspect(0,'R02'),/"attempts":0/)
})
test('third-party writes survive rollback, recovery can resume after conflict resolution',t=>{
  const f = fixture(t,{after:"fs.writeFileSync('a.txt','owner');process.exit(4)"})
  f.prepare()
  assert.match(f.apply(1),/Çakışma/)
  assert.equal(f.read('a.txt'),'owner')
  assert.equal(f.read('old.txt'),'old')
  assert.ok(!f.present('new.txt'))
  f.flow('durum',2)
  assert.match(f.report(),/yarım işlem/)
  f.write('a.txt','changed')
  f.flow('kurtar')
  f.flow('durum')
  assert.equal(f.read('a.txt'),'original')
})

test('interrupted operation leaves a recoverable journal and live locks are respected',t=>{
  const f = fixture(t)
  f.prepare()
  f.apply()
  renameSync(join(f.root,f.area+'GECTI.json'),join(f.root,f.area+'fixture.json'))
  const lock = 'RinPlay/.alan/AKTIF.json'
  const info = {v:'v1',id:'R01',action:'aktar',pid:process.pid}
  f.write(lock,info)
  f.flow('kurtar',1)
  f.write(lock,{...info,pid:2147483000})
  f.flow('kurtar')
  assert.equal(f.read('a.txt'),'original')
  assert.ok(!f.present('new.txt'))
})
test('candidate directory links cannot redirect the transfer',t=>{
  const f = fixture(t)
  f.prepare()
  const target = join(f.root,f.area,'aday')
  renameSync(target,join(f.root,f.area,'stored'))
  symlinkSync(f.root,target,process.platform==='win32' ? 'junction' : 'dir')
  f.apply(1)
  assert.equal(f.read('a.txt'),'original')
})
test('focus compares only scoped metadata and reports new and missing files',t=>{
  const f = fixture(t)
  const command = 'RinPlay/studio/odak.mjs'
  f.run(0,command,'kaydet','menu','a.txt','new.txt','old.txt','a.txt')
  f.write('other.txt','different')
  const diff = ()=>JSON.parse(f.run(0,command,'fark','menu'))
  assert.deepEqual(diff(),{tracked:3,changed:0,first:[]})
  f.write('new.txt','new')
  renameSync(join(f.root,'old.txt'),join(f.root,'renamed.txt'))
  assert.deepEqual(diff().first,[['new.txt','yeni'],['old.txt','kayıp']])
  f.run(1,command,'kaydet','menu','../outside')
  assert.equal(diff().changed,2)
  f.run(0,command,'kaydet','menu','a.txt')
  assert.equal(diff().changed,0)
})
test('quick classification stops before reading unrelated subtrees',t=>{
  const f = fixture(t)
  f.write('project.godot','fixture')
  for (let i=0;i<40;i++) f.write('Assets/'+i+'.cs','file')
  const quick = f.run(0,f.cli,'--kisa')
  const full = f.run(0,f.cli,'--envanter')
  assert.equal(JSON.parse(quick).kind,'existing')
  assert.ok(quick.length < full.length / 2)
})

test('approved output limit applies to game tests and default overflow rolls back',t=>{
  for (const limits of [{},{timeoutSeconds:300,outputMiB:2}]) {
    const f=fixture(t,{limits,after:"process.stdout.write('x'.repeat(1200000))"})
    f.prepare()
    f.apply(limits.outputMiB ? 0 : 1)
    assert.equal(f.read('a.txt'),limits.outputMiB ? 'changed':'original')
  }
})
