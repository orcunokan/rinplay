import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { inventory, reviewInventory } from '../studio/envanter.mjs'

function fixture(t) {
  const base = realpathSync(tmpdir())
  const sandbox = mkdtempSync(join(base, 'rinplay-envanter-'))
  t.after(() => {
    assert.equal(dirname(realpathSync(sandbox)), base)
    rmSync(sandbox, { recursive: true })
  })
  const project = join(sandbox, 'Örnek oyun')
  const packageRoot = join(project, 'RinPlay')
  mkdirSync(packageRoot, { recursive: true })
  function add(file, data = 'fixture') {
    const path = join(project, file)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, data)
  }
  return { sandbox, project, packageRoot, add, scan: () => inventory(project, packageRoot) }
}

test('RinPlay files and isolated, exact skill pointers do not count as a game', t => {
  const { add, scan } = fixture(t)
  add('RinPlay/studio/envanter.mjs')
  add('RinPlay/docs/STATE.md')
  assert.equal(scan().kind, 'empty')
  add('RinPlay/studio/giris/SKILL.md', 'agent')
  add('RinPlay/studio/giris/claude.md', 'claude')
  add('.agents/skills/rinplay/SKILL.md', 'agent')
  add('.claude/skills/rinplay/SKILL.md', 'claude')
  assert.equal(scan().kind, 'empty')
  add('.claude/skills/rinplay/SKILL.md', 'owner')
  assert.equal(scan().kind, 'uncertain')
  add('.claude/skills/rinplay/SKILL.md', 'claude')
  add('.agents/skills/other/SKILL.md')
  assert.equal(scan().kind, 'uncertain')
})

test('independent review keeps game rules and tests separate from an installed package',t=>{
  const {project,add} = fixture(t)
  add('CLAUDE.md')
  add('test/play.test.js')
  add('RinPlay/AGENTS.md')
  add('RinPlay/test/review.test.js')
  add('RinPlay/docs/STATE.md')
  const {evidence} = reviewInventory(project,{roots:/^package\.json$/,rules:/^CLAUDE\.md$/})
  assert.deepEqual(evidence.rules,['CLAUDE.md'])
  assert.deepEqual(evidence.tests,['test/play.test.js'])
  assert.deepEqual(evidence.docs,['CLAUDE.md'])
})

test('source layout ignores only package entries', t => {
  const { packageRoot, add } = fixture(t)
  add('RinPlay/AGENTS.md')
  add('RinPlay/studio/envanter.mjs')
  add('RinPlay/test/envanter.test.mjs')
  add('RinPlay/dist/RinPlay/studio/envanter.mjs')
  assert.equal(inventory(packageRoot, packageRoot).kind, 'empty')
  add('RinPlay/Assets/Play.cs')
  assert.equal(inventory(packageRoot, packageRoot).kind, 'existing')
})

for (const path of ['docs/STATE.md', 'AGENTS.md', '.hidden/project.godot', '.git/HEAD', '.env', 'Library/tmp.unity', 'design/logo.png']) {
  test('a single ambiguous clue cannot trigger a new project: ' + path, t => {
    const { add, scan } = fixture(t)
    add(path)
    assert.equal(scan().kind, 'uncertain')
  })
}

test('recognizes local, parent and nested Git markers without resolving their contents', t => {
  const { add, scan, sandbox } = fixture(t)
  writeFileSync(join(sandbox, '.git'), 'gitdir: dummy')
  assert.equal(scan().kind, 'uncertain')
  add('.git', 'gitdir: unknown')
  add('sub/.git/refs/heads/test')
  assert.deepEqual(scan().git, { local: true, ancestor: true, nested: true })
  assert.deepEqual(scan().evidence, {})
})

test('returns relative candidates and leaves all host files untouched', t => {
  const { project, add, scan } = fixture(t)
  const files = {
    unity: 'ProjectSettings/ProjectVersion.txt',
    unreal: 'Play.uproject',
    godot: 'project.godot',
    mobile: 'mobile/AndroidManifest.xml',
    web: 'client/index.html',
    manifests: 'package.json',
    source: 'Assets/Main.cs',
    backend: 'server/routes.ts',
    client: 'ui/Screen.xaml',
    tests: 'test/game.test.mjs',
    docs: 'docs/STATE.md',
    logos: 'Assets/logo-final.svg',
    guides: 'Marka/kurumsal kimlik.pdf',
    design: 'Assets/theme.json'
  }
  for (const file of Object.values(files)) add(file, 'private body')
  const tree = () => readdirSync(project, { recursive: true }).sort()
  const before = tree()
  const report = scan()
  assert.equal(report.kind, 'existing')
  assert.deepEqual(tree(), before)
  for (const [category, file] of Object.entries(files)) {
    assert.ok(report.evidence[category]?.includes(file), category)
    assert.equal(readFileSync(join(project, file), 'utf8'), 'private body')
  }
  assert.doesNotMatch(JSON.stringify(report), /private body|Örnek oyun/)
})

test('hidden, generated and sensitive trees are skipped, including game-like contents', t => {
  const { add, scan } = fixture(t)
  for (const name of ['.cache', '.env', 'node_modules', 'build', 'Secrets', 'users', 'private', 'tmp', 'uploads']) {
    add(name + '/Leak.cs')
  }
  add('api/credentials.json')
  add('server/secret.pem')
  add('backups/Leak.md')
  const result = scan()
  assert.equal(result.kind, 'uncertain')
  assert.deepEqual(result.evidence, {})
  assert.ok(result.skipped.generated && result.skipped.sensitive && result.skipped.hidden)
  assert.ok(result.limits.length)
})

test('does not follow directory links or accept unrelated roots', t => {
  const { sandbox, project, packageRoot, scan } = fixture(t)
  const outside = join(sandbox, 'outside')
  mkdirSync(outside)
  writeFileSync(join(outside, 'Leak.cs'), 'outside')
  assert.equal(inventory(project, outside).kind, 'uncertain')
  const link = join(project, 'fake')
  symlinkSync(outside, link, 'junction')
  const report = scan()
  assert.equal(report.kind, 'uncertain')
  assert.equal(report.skipped.links, 1)
  assert.deepEqual(report.evidence, {})
  assert.equal(inventory(link, link).kind, 'uncertain')
  assert.equal(inventory(packageRoot, join(packageRoot, 'missing')).kind, 'uncertain')
})

test('reports sample limits and never descends indefinitely', t => {
  const { add, scan } = fixture(t)
  for (let i = 0; i < 30; i++) add('assets/file' + i + '.cs')
  add('nested/'.repeat(33) + 'project.godot')
  const report = scan()
  assert.equal(report.evidence.source.length, 24)
  assert.equal(report.evidence.godot, undefined)
  assert.match(report.limits.join(' '), /32/)
  assert.match(report.limits.join(' '), /24/)
})
