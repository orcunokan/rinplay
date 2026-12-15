import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync,
  rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const installer = fileURLToPath(new URL('../studio/kur.mjs', import.meta.url))

test('greeting is read-only, short and relevant to the current project', t => {
  const {project,run,add,install} = fixture(t)
  install()
  run('rehber',['--kontrol'],2)
  run('bagla',['--ekle'])
  assert.match(run('rehber',['--kontrol']),/Codex eşleşiyor .*Claude Code eşleşiyor/)
  const before = readdirSync(project,{recursive:true}).sort()
  assert.match(run('rehber'),/RinPlay başla/)
  assert.deepEqual(readdirSync(project,{recursive:true}).sort(),before)
  add('docs/STATE.md','host-only')
  assert.match(run('rehber'),/doğrulanamadı/)
  add('project.godot','test')
  assert.match(run('rehber'),/RinPlay incele/)
  add('RinPlay/docs/STATE.md','internal details')
  const resume = run('rehber')
  assert.match(resume,/STATE.md/)
  assert.doesNotMatch(resume,/internal details|host-only/)
  add('RinPlay/.alan/AKTIF.json','{}')
  assert.match(run('rehber',[],2),/RinPlay durum/)
  add('.agents/skills/rinplay/SKILL.md','edited')
  assert.match(run('rehber',['--kontrol'],2),/farklı/)
})

test('a mixed release never registers skill pointers',t=>{
  const {project,run,add,install} = fixture(t)
  install()
  add('RinPlay/AGENTS.md','# RinPlay 6.1')
  run('bagla',['--ekle'],1)
  assert.deepEqual(readdirSync(project),['RinPlay'])
})

test('Windows shortcut registers the two skills in the host even from another directory',t=>{
  if (process.platform !== 'win32') return t.skip('Windows only')
  const {root,sandbox,run,install} = fixture(t)
  install()
  const cmd = spawnSync(process.env.ComSpec,['/d','/c','call "%RINPLAY_BATCH%"'],{
    cwd:sandbox, windowsHide:true, encoding:'utf8',windowsVerbatimArguments:true,
    env:{...process.env,RINPLAY_TEST:'1',RINPLAY_BATCH:join(root,'BAGLA.cmd')}
  })
  assert.equal(cmd.status,0,cmd.stdout+cmd.stderr)
  run('rehber',['--kontrol'])
  assert.ok(!existsSync(join(sandbox,'.agents')))
})

function fixture(t) {
  const base = realpathSync(tmpdir())
  const sandbox = mkdtempSync(join(base, 'rinplay-install-'))
  t.after(() => {
    assert.equal(dirname(realpathSync(sandbox)), base)
    rmSync(sandbox, {recursive:true})
  })
  const project = join(sandbox, 'Örnek oyun')
  mkdirSync(project)
  const root = join(project, 'RinPlay')
  function add(file, value) {
    const path = join(project, file)
    mkdirSync(dirname(path), {recursive:true})
    writeFileSync(path, value)
  }
  function run(script, args = [], status = 0) {
    // Run outside either root so a mistaken reliance on cwd fails the test.
    const path = script === 'install' ? installer : join(root, 'studio', script + '.mjs')
    const out = spawnSync(process.execPath, [path, ...args], {cwd:sandbox, encoding:'utf8', windowsHide:true})
    assert.ifError(out.error)
    assert.equal(out.status, status, script + ' ' + out.stderr + out.stdout)
    return out.stdout
  }
  const install = (status = 0) => run('install', [project], status)
  return {sandbox, project, root, add, run, install}
}

test('only installs in RinPlay and preserves existing game files, including same names', t => {
  const {project, root, add, install, run} = fixture(t)
  const files = ['AGENTS.md','CLAUDE.md','BASLA.txt','MASTER-PROMPT.txt','studio/kur.mjs',
    'docs/STATE.md','docs/KANIT.jsonl','docs/MARKA.json','Assets/Scene.unity']
  for (const file of files) add(file, 'original-' + file)
  const before = readdirSync(project).sort()
  install()
  assert.deepEqual(readdirSync(project).sort(), [...before, 'RinPlay'].sort())
  assert.ok(existsSync(join(root,'RINPLAY.PAKET')))
  const version = readFileSync(join(root,'VERSION'),'utf8').trim()
  assert.equal(readFileSync(join(root,'RINPLAY.PAKET'),'utf8').trim(),'RinPlay '+version)
  assert.match(readFileSync(join(root,'LICENSE'),'utf8'),/MIT License/)
  assert.equal(readFileSync(join(root,'.gitignore'),'utf8'),'/docs/\n/.alan/\n')
  assert.equal(existsSync(join(root,'docs')), false)
  const scan = JSON.parse(run('kontrol',['--envanter']))
  assert.equal(scan.kind, 'existing')
  assert.deepEqual(scan.evidence.unity, ['Assets/Scene.unity'])
  assert.ok(!JSON.stringify(scan).includes('RinPlay/'))
  run('kontrol', ['--marka'], 2)
  run('kontrol', [], 2)
  add('RinPlay/docs/KANIT.jsonl', 'invalid')
  add('RinPlay/docs/MARKA.json', JSON.stringify({
    logoVersion:'1', finalConfirmed:true, guideStatus:'none', guideVersion:null,
    review:{date:'2026-01-02',logoVersion:'1',logoFindings:'Test',guideStatus:'none',guideVersion:null}
  }))
  run('kontrol', ['--marka'])
  run('kontrol', [], 1)
  install(1)
  for (const file of files) assert.equal(readFileSync(join(project,file),'utf8'), 'original-' + file)
  assert.equal(readFileSync(join(root,'docs/KANIT.jsonl'),'utf8'),'invalid')
})

test('reusing an installed package copies no state, secrets, extra scripts or registrations', t => {
  const {sandbox, add, install, run} = fixture(t)
  install()
  run('bagla',['--ekle'])
  for (const file of ['docs/STATE.md','docs/ONAY.json','.env','studio/custom.mjs']) add('RinPlay/' + file, 'private')
  const second = join(sandbox, 'second')
  mkdirSync(second)
  run('kur', [second])
  assert.deepEqual(readdirSync(second), ['RinPlay'])
  const next = join(second,'RinPlay')
  assert.ok(existsSync(join(next,'AGENTS.md')))
  for (const name of ['docs','.env','studio/custom.mjs']) assert.ok(!existsSync(join(next,name)))
})

test('refuses an unrelated RinPlay directory instead of merging it', t => {
  const {root, add, install} = fixture(t)
  add('RinPlay/AGENTS.md', 'owner')
  install(1)
  assert.deepEqual(readdirSync(root), ['AGENTS.md'])
  assert.equal(readFileSync(join(root,'AGENTS.md'),'utf8'), 'owner')
})

test('registration is opt-in, repeatable and does not turn a fresh project into an existing game', t => {
  const {project, root, install, run} = fixture(t)
  install()
  run('bagla')
  assert.deepEqual(readdirSync(project), ['RinPlay'])
  run('bagla',['--ekle'])
  run('bagla',['--ekle'])
  for (const [base, source] of [['.agents','SKILL.md'],['.claude','claude.md']]) {
    const file = readFileSync(join(project,base,'skills/rinplay/SKILL.md'),'utf8')
    assert.equal(file, readFileSync(join(root,'studio/giris',source),'utf8'))
    assert.match(file, /^---\r?\nname: rinplay\r?\ndescription: [^\r\n]+\r?\n---\r?\n/)
    assert.match(file, /RinPlay\/AGENTS\.md/)
  }
  assert.equal(JSON.parse(run('kontrol',['--envanter'])).kind, 'empty')
})

test('the previous shortcuts remain usable without rewriting the game',t=>{
  const {project,root,add,install,run} = fixture(t)
  install()
  const previous = new Map()
  for (const [base,template] of [['.agents','SKILL.md'],['.claude','claude.md']]) {
    const location = base+'/skills/rinplay/SKILL.md'
    const current = readFileSync(join(root,'studio/giris',template),'utf8')
    const old = current.slice(0,current.indexOf('\n\nİlk incelemede')+1).replace(/\n/g,'\r\n')
    assert.match(old,/RinPlay\/AGENTS.md/)
    add(location,old)
    previous.set(location,old)
  }
  run('rehber',['--kontrol'])
  run('bagla',['--ekle'])
  assert.equal(JSON.parse(run('kontrol',['--envanter'])).kind,'empty')
  for (const [file,old] of previous) assert.equal(readFileSync(join(project,file),'utf8'),old)
  add('.agents/skills/rinplay/SKILL.md',previous.get('.agents/skills/rinplay/SKILL.md')+'custom')
  run('rehber',['--kontrol'],2)
  run('bagla',['--ekle'],1)
  assert.equal(JSON.parse(run('kontrol',['--envanter'])).kind,'uncertain')
})

test('a conflict on the second registration prevents either write', t => {
  const {project, add, install, run} = fixture(t)
  install()
  const existing = '.claude/skills/rinplay/SKILL.md'
  add(existing, 'owner')
  run('bagla',['--ekle'],1)
  assert.equal(readFileSync(join(project,existing),'utf8'), 'owner')
  assert.ok(!existsSync(join(project,'.agents')))
})

test('registration and document checks refuse directory links', t => {
  const {sandbox, project, root, install, run} = fixture(t)
  const other = join(sandbox, 'other')
  mkdirSync(other)
  install()
  symlinkSync(other,join(project,'.agents'),'junction')
  symlinkSync(other,join(root,'docs'),'junction')
  run('bagla',['--ekle'],1)
  run('kontrol',['--marka'],1)
  run('kontrol',[],1)
  assert.deepEqual(readdirSync(other),[])
  assert.ok(!existsSync(join(project,'.claude')))
})

test('game-specific skill uses the host root and never replaces another pointer', t => {
  const {project, root, add, install, run} = fixture(t)
  install()
  add('.agents/skills/turn-test/SKILL.md','---\nname: turn-test\ndescription: Check turn tests\n---\nRun the checks.')
  run('beceri',['turn-test'],1)
  assert.ok(!existsSync(join(project,'.claude')))
  run('beceri',['turn-test','--write'])
  run('beceri',['turn-test'])
  const location = '.claude/skills/turn-test/SKILL.md'
  assert.match(readFileSync(join(project,location),'utf8'),/\.agents\/skills\/turn-test\/SKILL\.md/)
  assert.ok(!existsSync(join(root,'.claude')))
  add(location,'owner')
  run('beceri',['turn-test','--write'],1)
  run('beceri',['rinplay','--write'],1)
  assert.equal(readFileSync(join(project,location),'utf8'),'owner')
})

test('repo check distinguishes the parent repository from the game root', t => {
  const {sandbox, install, run} = fixture(t)
  install()
  const init = spawnSync('git',['init','--quiet'],{cwd:sandbox,windowsHide:true})
  if (init.error?.code === 'ENOENT') return t.skip('Git not installed')
  assert.equal(init.status,0)
  assert.match(run('kontrol',['--repo']),/Üst depo algılandı/)
})

test('repo check uses the game root and keeps remote details private', t => {
  const {project, root, install, run} = fixture(t)
  install()
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')))
  function git(...args) {
    return spawnSync('git', args, {cwd:project, env, windowsHide:true, encoding:'utf8'})
  }
  const init = git('init','--quiet')
  if (init.error?.code === 'ENOENT') return t.skip('Git not installed')
  assert.equal(init.status,0,init.stderr)
  assert.equal(git('remote','add','origin','https://github.com/rinplay-fixture/private-title.git').status,0)
  const result = run('kontrol',['--repo'])
  assert.match(result,/GitHub adresi yerelde tanımlı/)
  assert.doesNotMatch(result,/rinplay-fixture|private-title|https:/)
  assert.equal(JSON.parse(run('kontrol',['--envanter'])).git.local,true)
  assert.ok(!existsSync(join(root,'.git')))
})
