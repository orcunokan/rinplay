import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

test('benchmark reports both scan outcomes and cleans its own fixture', t => {
  const base = realpathSync(tmpdir())
  const sandbox = mkdtempSync(join(base, 'rinplay-test-'))
  t.after(() => {
    assert.equal(dirname(realpathSync(sandbox)),base)
    rmSync(sandbox,{recursive:true})
  })
  const entry = fileURLToPath(new URL('../tools/benchmark.mjs',import.meta.url))
  const out = spawnSync(process.execPath,[entry],{
    cwd:sandbox, windowsHide:true, encoding:'utf8',
    env:{ ...process.env, TMP:sandbox, TEMP:sandbox, TMPDIR:sandbox }
  })
  assert.ifError(out.error)
  assert.equal(out.status,0,out.stderr)
  assert.deepEqual(readdirSync(sandbox),[])
  assert.ok(!out.stdout.includes(sandbox))
  const { rootMarker, nestedMarker } = JSON.parse(out.stdout)
  assert.equal(rootMarker.quick.kind,'existing')
  assert.equal(nestedMarker.quick.kind,'uncertain')
  for (const scenario of [rootMarker,nestedMarker]) {
    assert.equal(scenario.full.kind,'existing')
    for (const { medianMs, p95Ms, jsonBytes } of Object.values(scenario)) {
      assert.ok(Number.isFinite(medianMs) && medianMs >= 0)
      assert.ok(Number.isFinite(p95Ms) && p95Ms >= medianMs)
      assert.ok(Number.isInteger(jsonBytes) && jsonBytes > 0)
    }
  }
})
