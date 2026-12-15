import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync,
  rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const studio = fileURLToPath(new URL('../studio/',import.meta.url))
const source = join(studio,'kontrol.mjs')
function fixture(t) {
  const base = realpathSync(tmpdir())
  const dir = mkdtempSync(join(base,'rinplay-review-'))
  const name = 'Örnek oyun'
  const root = join(dir,name)
  mkdirSync(root)
  t.after(() => {
    assert.equal(dirname(realpathSync(dir)),base)
    rmSync(dir,{recursive:true,maxRetries:3})
  })
  function add(file, content = 'undisclosed') {
    const dest = join(root,file)
    mkdirSync(dirname(dest),{recursive:true})
    writeFileSync(dest,content)
  }
  function run(args = ['--hedef',name,'--incele'],status = 0, entry = source) {
    const r = spawnSync(process.execPath,[entry,...args],{cwd:dir,windowsHide:true,encoding:'utf8'})
    assert.ifError(r.error)
    const text = r.stdout + r.stderr
    assert.equal(r.status,status,text)
    assert.ok(!text.includes(dir))
    assert.doesNotMatch(text,/undisclosed|Örnek oyun/)
    return text
  }
  function snapshot() {
    return readdirSync(dir,{recursive:true,withFileTypes:true})
      .filter(e=>e.isFile()).map(e=>join(e.parentPath,e.name)).sort()
      .map(f=>[f,readFileSync(f,'utf8')])
  }
  return {dir,root,name,add,run,snapshot}
}

test('links workflow, open tasks, tests and persistence without exposing contents or writing files',t=>{
  const {add,run,snapshot} = fixture(t)
  for (let i=0; i<30; i++) add('a'+i+'.md')
  for (const file of ['AGENTS.md','CLAUDE.md','docs/PRODUCT_SPEC.md','docs/adr/01.md',
    'pubspec.lock','lib/main.dart','lib/persistence/store.dart','test/store_test.dart','.git/HEAD']) add(file)
  add('pubspec.yaml','dependencies:\n  flutter:\n    sdk: flutter\n')
  add('docs/ROADMAP.md','# Scope\r\n- [x] old\r\n- [ ] undisclosed\r\n~~~\r\n- [ ] sample\r\n~~~')
  const before = snapshot()
  const result = run()
  assert.deepEqual(snapshot(),before)
  for (const text of ['Flutter / Dart','pubspec.lock','AGENTS.md','CLAUDE.md','docs/PRODUCT_SPEC.md',
    'docs/adr/01.md','(1) • docs/ROADMAP.md:3','lib/main.dart','test/store_test.dart',
    'Kesinti sonrası','Git işareti','testler çalıştırılmadı','24']) assert.ok(result.includes(text),result)
})

test('package test scripts are data, not commands or test results',t=>{
  const {add,run,snapshot} = fixture(t)
  add('package.json',JSON.stringify({scripts:{test:'node undisclosed.cjs'}}))
  add('undisclosed.cjs',"require('fs').writeFileSync('ran','1')")
  add('pnpm-lock.yaml')
  add('benchmark/timing.ts')
  const before = snapshot()
  const result = run()
  assert.deepEqual(snapshot(),before)
  assert.match(result,/scripts.test/)
  assert.match(result,/pnpm-lock.yaml/)
  assert.match(result,/Test dosyası örneği bulunamadı/)
  assert.match(result,/benchmark\/timing.ts/)
  assert.doesNotMatch(result,/geçti/)
})

test('excludes package records, nested repositories, ignored trees, links and private material',t=>{
  const {root,add,run,dir} = fixture(t)
  add('project.godot')
  for (const f of ['RinPlay/studio/main.dart','.env','backup/main.db','build/main.dart',
    'node_modules/main.dart','sub/.git/HEAD','sub/package.json','private/main.dart',
    '.claude/main.dart','test/credentials.json','docs/elsewhere.md']) add(f)
  linkSync(join(root,'docs/elsewhere.md'),join(root,'TODO.md'))
  const outside = join(dir,'outside')
  mkdirSync(outside)
  writeFileSync(join(outside,'ROADMAP.md'),'- [ ] undisclosed')
  symlinkSync(outside,join(root,'doc'),'junction')
  const out = run()
  assert.match(out,/Godot/)
  assert.match(out,/İç içe Git deposu/)
  assert.match(out,/TODO.md içeriği güvenle okunamadı/)
  assert.doesNotMatch(out,/ROADMAP|main.dart|main.db|package.json|credentials|Açık görevler/)
})

test('uses only an explicit review target and refuses links, RinPlay itself and extra actions',t=>{
  const {dir,root,name,run} = fixture(t)
  const link = join(dir,'link')
  symlinkSync(root,link,'junction')
  for (const args of [['--hedef'],['--hedef',name],['--hedef',name,'--incele','--suzgec'],
    ['--hedef',name,'--plan'],['--hedef','','--incele'],['--hedef',link,'--incele'],
    ['--hedef',dirname(studio),'--incele'],['--hedef',studio,'--incele'],
    ['--hedef','missing','--incele']]) run(args,1)
})

test('empty, docs only and mixed roots never imply readiness or combine evidence',t=>{
  const {add,run} = fixture(t)
  assert.match(run(undefined,2),/Klasör boş/)
  add('README.md')
  assert.match(run(undefined,2),/doğrulanamadı/)
  add('one/Game.uproject')
  add('two/project.godot')
  const result = run(undefined,2)
  assert.match(result,/Tek bir oyun kökünü doğrula/)
  assert.doesNotMatch(result,/Bulunan izler/)
})

test('handles non-Flutter Dart, malformed manifests and oversized documents',t=>{
  const {add,run} = fixture(t)
  add('pubspec.yaml','# sdk: flutter\nenvironment:\n  sdk: ^3.0.0')
  add('package.json','{undisclosed')
  add('ROADMAP.md','- [ ] task\n' + 'x'.repeat(131072))
  const result = run()
  assert.match(result,/Dart \(pubspec.yaml\)/)
  assert.match(result,/çözümlenemedi/)
  assert.match(result,/128 KiB/)
  assert.doesNotMatch(result,/Flutter|Açık görevler/)
})

test('a separate tool package does not supply the game tests or mask its root',t=>{
  const {add,run} = fixture(t)
  add('project.godot')
  add('tools/package.json','{}')
  add('tools/test/undisclosed.test.js')
  const result = run()
  assert.match(result,/Godot/)
  assert.match(result,/Atlanan alt projeler • tools/)
  assert.match(result,/Test dosyası örneği bulunamadı/)
})

test('portable review never reads saved state or creates a plan, even inside its own host',t=>{
  const {add,root,run,snapshot} = fixture(t)
  add('ProjectSettings/ProjectVersion.txt')
  run([root],0,join(studio,'kur.mjs'))
  add('RinPlay/docs/STATE.md')
  add('RinPlay/.alan/AKTIF.json')
  const before = snapshot()
  const entry = join(root,'RinPlay/studio/kontrol.mjs')
  const result = run(['--hedef',root,'--incele'],0,entry)
  assert.match(result,/Unity/)
  assert.doesNotMatch(result,/STATE|AKTIF|RinPlay\//)
  assert.deepEqual(snapshot(),before)
})

test('counts Open labels and checkboxes once, excluding examples and completed work',t=>{
  const {add,run,snapshot} = fixture(t)
  add('project.godot')
  add('docs/ROADMAP.md',[
    'Open: undisclosed', '- **Open:** undisclosed', '- [ ] Open: undisclosed',
    '- [x] Open: closed', '~~~md', 'Open: example', '~~~', 'Reopen: ignored',
    'Open:', 'text Open: ignored', '- **Open:**', '* **OPEN**: undisclosed'
  ].join('\r\n'))
  const before = snapshot()
  const out = run()
  assert.match(out,/Açık görevler \(4\)/)
  assert.match(out,/docs\/ROADMAP.md:1, docs\/ROADMAP.md:2, docs\/ROADMAP.md:3/)
  assert.deepEqual(snapshot(),before)
})

test('prefers persistence implementation even beyond the document sample',t=>{
  const {add,run} = fixture(t)
  for (let i=0;i<30;i++) add('docs/adr/'+i+'-persistence.md')
  add('test/persistence_test.dart')
  add('lib/persistence/model.g.dart')
  add('lib/core/persistence/store.dart')
  const out = run()
  assert.match(out,/Kayıt ve devam adayları • lib\/core\/persistence\/store.dart/)
  assert.match(out,/Öneri • lib\/core\/persistence\/store.dart/)
})

test('a decision document alone cannot stand in for a persistence implementation',t=>{
  const {add,run} = fixture(t)
  add('main.gd')
  add('docs/adr/storage.md')
  assert.doesNotMatch(run(),/Öneri • .*\.md/)
})

test('review recognizes executable source names without exposing saves or keys',t=>{
  const {add,run,name,snapshot} = fixture(t)
  const files = ['scripts/save_manager.gd','saves/slot.gd','lib/backup/backup_service.dart',
    'scripts/autosave.gd','scripts/player.gd','lib/user/token_key.ts','Assets/SaveManager.cs']
  for (const file of files) add(file)
  for (const file of ['.env','backup/undisclosed.md','saves/undisclosed.json','userdata/name.dart',
    'save_secret.ts','token.pem','key.jks','backup.db','private/hidden.cs','.claude/rules/undisclosed.md',
    'build/cache.js','.env.dart','key.pem.js','backup/nested/undisclosed.db']) add(file)
  const before = snapshot()
  const out = run()
  assert.match(out,/Atlanan.*hassas/i)
  assert.match(out,/\.claude\/rules/)
  assert.doesNotMatch(out,/\.env|\.pem|\.jks|\.db|save_secret|hidden.cs|name.dart/)
  const report = JSON.parse(run(['--hedef',name,'--incele','--json']))
  for (const file of files) assert.ok(report.evidence.source.includes(file),file)
  for (const file of files.filter(f=>!f.includes('player')&&!f.includes('token')))
    assert.ok(report.persistence.includes(file),file)
  assert.ok(report.skipped.sensitive >= 10 && report.skipped.generated && report.skipped.hidden)
  assert.ok(report.sensitiveExamples.includes('saves/…'))
  assert.equal(report.testsRun,false)
  assert.ok(report.checks.some(s=>s.includes('tek sonuç')))
  assert.doesNotMatch(JSON.stringify(report),/\.env|\.pem|\.jks|\.db|save_secret|hidden.cs|name.dart/)
  assert.deepEqual(snapshot(),before)
})

test('all common task forms have line references and no task text',t=>{
  const {add,run,name}=fixture(t)
  add('project.godot')
  add('ROADMAP.md',['- [ ]','- **Open:**','TODO:','☐','1. [ ]','- [x]','TODOish'].map(s=>s+' undisclosed').join('\n'))
  const refs = [1,2,3,4,5].map(n=>'ROADMAP.md:'+n)
  const out = run()
  for (const ref of refs) assert.ok(out.includes(ref))
  assert.deepEqual(JSON.parse(run(['--hedef',name,'--incele','--json'])).openItems,refs)
  add('ROADMAP.md','- [x] done')
  assert.match(run(),/biçim tanınmamış olabilir/i)
})

test('rank sources, tests, documents and generated code in that order',t=>{
  const {add,run,name}=fixture(t)
  const ordered=['lib/storage/store.dart','test/storage_test.dart','docs/storage.md','storage.g.dart']
  for (const file of ordered) add(file)
  const report=JSON.parse(run(['--hedef',name,'--incele','--json']))
  assert.deepEqual(report.persistence,ordered)
  assert.ok(report.recommendation.startsWith(ordered[0]))
})

test('rules links and skipped filenames do not leak in JSON',t=>{
  const {add,run,name,root,dir}=fixture(t)
  add('project.godot')
  add('private/hidden.dart')
  symlinkSync(dir,join(root,'.claude'),'junction')
  const args=['--hedef',name,'--incele','--json']
  const report=JSON.parse(run(args))
  assert.equal(report.skipped.links,1)
  assert.doesNotMatch(JSON.stringify(report),/\.claude|hidden.dart/)
  run([...args,'--suzgec'],1)
})

test('scale suffixes on iOS images do not hide other sensitive names',t=>{
  const {add,run,name}=fixture(t)
  add('project.godot')
  for (const file of ['Icon-60@2x.png','Icon@3x~ipad.png','Icon@1x.jpg',
    'secret@2x.png','person@example.com@2x.png','Icon@2x.db','Icon@2x.png/a.gd']) add(file)
  const report=JSON.parse(run(['--hedef',name,'--incele','--json']))
  assert.equal(report.skipped.sensitive,4)
})
