import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { packageRoot, localFile, project } from './yollar.mjs'
import { hash, need } from './alan.mjs'

export function readRecord(file,limit=16384) {
  const path = localFile(packageRoot,file)
  if (!path) return null
  need(statSync(path).size <= limit,'Beklenmeyen kayıt boyutu.')
  const data = JSON.parse(readFileSync(path,'utf8'))
  need(data && typeof data === 'object' && !Array.isArray(data),'Kayıt biçimini kontrol et.')
  return data
}

export function verifiedChanges(data) {
  need(data?.project === hash(project) && Array.isArray(data.changes) &&
    data.seal === hash(JSON.stringify([data.project,data.changes])),'İşlem kaydı doğrulanamadı.')
  return data.changes
}

// Summarize a single step's evidence. Never inspect game files, backups or test logs.
export function assess(version,step) {
  if (!/^v[1-9]\d{0,7}$/.test(version) || !/^R\d{2,4}$/.test(step)) throw Error('Sürüm ve adım gerekli.')
  const base = '.alan/'+version+'/'+step+'/'
  const record = file => readRecord(base+file)
  const restored = record('GERI.json')?.status === 'restored'
  const receipt = record('GECTI.json')
  const done = !!receipt?.date
  const passedAttempts = new Set()
  const results = []
  const counts = {attempts:0,candidateFailed:0,gameFailed:0,passed:0,incomplete:0}
  localFile(packageRoot,base+'deneme/.check')
  let names
  try { names = readdirSync(join(packageRoot,base,'deneme'),{withFileTypes:true}) }
  catch (e) {
    if (e.code !== 'ENOENT') throw e
    names = []
  }
  for (const entry of names) {
    if (!entry.isDirectory() || !/^[a-f0-9-]{36}$/.test(entry.name)) continue
    if (++counts.attempts > 50) throw Error('50 deneme sınırı aşıldı. İlgili denemeyi ayrıca incele.')
    const test = phase => {
      const data = record('deneme/'+entry.name+'/TEST-'+phase+'.json')
      if (data?.phase !== phase || typeof data.passed !== 'boolean') return
      results.push({id:entry.name,phase,passed:data.passed,durationMs:data.durationMs})
      return data.passed
    }
    const first = test('aday')
    const second = test('oyun')
    if (first === false && second === undefined) counts.candidateFailed++
    else if (first === true && second === false) counts.gameFailed++
    else if (first === true && second === true) {
      counts.passed++
      passedAttempts.add(entry.name)
    }
    else counts.incomplete++
  }
  const attempt = receipt?.attempt?.split?.(/[\\/]/)
  const matched = attempt?.length === 2 && attempt[0] === 'deneme' && passedAttempts.has(attempt[1])
  return {counts,done,restored,matched,results:results.filter(r=>done ? matched && r.id===attempt[1] : counts.attempts===1)}
}
