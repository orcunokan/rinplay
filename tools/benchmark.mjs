// Exercises the real inventory function on one disposable synthetic project.
import { mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { release, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { performance } from 'node:perf_hooks'
import { inventory } from '../studio/envanter.mjs'

const warmups = 5
const repetitions = 31

function compare(project, packageRoot) {
  const times = { full: [], quick: [] }
  const results = {}
  for (let round = -warmups; round < repetitions; round++) {
    const order = round % 2 ? ['quick', 'full'] : ['full', 'quick']
    for (const mode of order) {
      const start = performance.now()
      const report = inventory(project, packageRoot, mode === 'quick')
      const elapsed = performance.now() - start
      if (round < 0) continue
      times[mode].push(elapsed)
      const jsonBytes = Buffer.byteLength(JSON.stringify(report))
      const first = results[mode] ??= { kind: report.kind, jsonBytes }
      if (first.kind !== report.kind || first.jsonBytes !== jsonBytes || report.skipped?.unreadable) {
        throw Error('Tarama tutarsız veya erişim eksik. Ölçümü tekrarla.')
      }
    }
  }
  for (const [mode, samples] of Object.entries(times)) {
    samples.sort((a,b) => a - b)
    const percentile = p => Number(samples[Math.ceil(p * samples.length) - 1].toFixed(3))
    results[mode].medianMs = percentile(0.5)
    results[mode].p95Ms = percentile(0.95)
  }
  return results
}

function benchmark() {
  const base = realpathSync(tmpdir())
  const project = mkdtempSync(join(base, 'rinplay-benchmark-'))
  try {
    const packageRoot = join(project, 'RinPlay')
    mkdirSync(packageRoot)
    for (let i = 0; i < 10; i++) {
      const page = join(project, 'ui', 'page' + i)
      mkdirSync(page, {recursive:true})
      for (let j = 0; j < 100; j++) {
        writeFileSync(join(page, 'asset' + String(j).padStart(3, '0') + '.png'), '', {flag:'wx'})
      }
    }
    const nested = join(project, 'ui', 'page0', 'logic')
    mkdirSync(nested)
    const marker = join(project, 'project.godot')
    writeFileSync(marker, '', {flag:'wx'})
    const rootMarker = compare(project, packageRoot)
    // Breadth-first traversal now encounters the same marker after the quick scan's limit.
    renameSync(marker, join(nested, 'project.godot'))
    const nestedMarker = compare(project, packageRoot)
    return {
      environment: { node: process.version, platform: process.platform, os: release(), arch: process.arch },
      warmups, repetitions, rootMarker, nestedMarker
    }
  } finally {
    if (realpathSync(project) !== project || dirname(project) !== base) throw Error('Geçici dizin değişti.')
    rmSync(project, {recursive:true, maxRetries:3})
  }
}

console.log(JSON.stringify(benchmark(), null, 2))
