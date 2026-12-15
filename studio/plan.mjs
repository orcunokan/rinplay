// Read-only preflight for one explicitly selected, local improvement step.
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { project, packageRoot, localFile, readDoc, referencesCommand } from './yollar.mjs'
import { decisionBinding } from './karar.mjs'
import { digest, gamePath } from './alan.mjs'

const text = x => typeof x === 'string' && !!x.trim()
const list = x => Array.isArray(x) && x.every(text) && new Set(x).size === x.length
const validVersion = v => /^v[1-9]\d{0,7}$/.test(v)
const hash = data => createHash('sha256').update(data).digest('hex')
function check(ok, why) { if (!ok) throw Error(why) }


export function checkPlan(version, id, brandReview, approved) {
  check(validVersion(version) && (id === undefined || /^R[0-9]{2,4}$/.test(id)),
    'Kullanım • --plan v1 [R01]')
  const base = 'plan/' + version + '/'
  const report = readDoc(base + 'RAPOR.md')
  const raw = readDoc(base + 'PLAN.json')
  if (!report || !raw) {
    console.log('PLAN • Kayıtlı rapor veya plan bulunamadı. İlk inceleme sohbette kalır.')
    return 2
  }
  const versions = readdirSync(join(packageRoot,'docs','plan')).filter(validVersion)
  check(!versions.some(v => Number(v.slice(1)) > Number(version.slice(1))), 'Daha yeni inceleme var. Güncel planı kullan.')
  const plan = JSON.parse(raw)
  check(plan.version === version && text(plan.target) && list(plan.watch) &&
    list(plan.blockers) && Array.isArray(plan.steps), 'Plan sürümü, hedef, dayanaklar veya adımlar geçersiz.')
  if (plan.prototype !== undefined) {
    const approval = JSON.parse(readDoc('ONAY.json') || 'null')
    check(/^[a-f0-9]{64}$/.test(plan.prototype) && approval?.fingerprint === plan.prototype &&
      plan.steps.length === 1 && !plan.watch.length,'İlk aktarım, onaylı prototiple eşleşmiyor.')
    const result = spawnSync(process.execPath,['studio/kontrol.mjs'],{cwd:packageRoot,windowsHide:true,stdio:'ignore'})
    check(result.status === 0,'Prototip brifi veya onayı değişti.')
  }
  const ids = new Set()
  const reportIds = new Set(report.split(/[^\p{L}\p{N}_-]+/u))
  for (const step of plan.steps) {
    check(/^R[0-9]{2,4}$/.test(step.id) && !ids.has(step.id) &&
      reportIds.has(step.id), 'Her adımın benzersiz kimliği raporda bulunmalı.')
    ids.add(step.id)
    check(['evidence','action','keep','benefit','risk','test','stop','rollback'].every(key => text(step[key])) &&
      list(step.files) && list(step.blockers) && typeof step.brand === 'boolean' &&
      ['verify','change'].includes(step.type) && (step.type === 'verify' || step.files.length),
      'Eksik adım • ' + step.id)
    for (const [key,max] of [['timeoutSeconds',1800],['outputMiB',16]]) {
      const value = step[key]
      check(value===undefined || (Number.isInteger(value) && value>=1 && value<=max),
        key+' için 1–'+max+' arası tam sayı gerekli.')
    }
    check(step.remove === undefined || (list(step.remove) && step.type === 'change' &&
      step.remove.every(file => step.files.includes(file))), 'Kaldırma listesi adım kapsamına uymuyor.')
    check(list(step.inputs ?? []) && (plan.prototype ? !step.inputs?.length && !step.remove?.length :
      plan.watch.length || step.inputs?.length),'Adımın dayanaklarını kontrol et.')
  }
  if (id) check(ids.has(id), 'Bu adım planda yok.')
  if (plan.blockers.length || !plan.steps.length) {
    console.log('UYGULAMA YOK • Ortak engel var veya değişiklik gerekmiyor.')
    return 2
  }
  // Share reads within this preflight only. Never rely on the attention index for approval.
  const inputs = new Map()
  function snapshot(file) {
    if (!inputs.has(file)) inputs.set(file,digest(project,gamePath(file)))
    return [file,inputs.get(file)]
  }
  for (const step of plan.steps) {
    if (id && id !== step.id) continue
    const prefix = version + ' • ' + step.id
    const record = name => base + name + '-' + step.id + '.json'
    if (localFile(packageRoot,'docs/' + record('SONUC'))) {
      console.log(prefix + ' • Kapalı adım. Yeniden kullanılamaz.')
      continue
    }
    if (step.blockers.length) {
      console.log(prefix + ' • Engelli adım.')
      continue
    }
    const brand = step.brand ? brandReview() : null
    if (step.brand && !brand) continue
    const watched = [...new Set([...plan.watch,...(step.inputs || [])])].map(snapshot)
    check(watched.every(([,digest]) => digest), 'Dayanak dosyası eksik. Planı güncelle.')
    const files = step.files.map(snapshot)
    if (plan.prototype) check(files.every(([,value])=>value === null),'İlk aktarım mevcut dosya değiştiremez.')
    const inputsForApproval = [project,report,plan,step.id,watched,files,brand]
    if (step.option!==undefined) inputsForApproval.push(decisionBinding(version,step))
    const fingerprint = hash(JSON.stringify(inputsForApproval))
    if (!approved) console.log(prefix + ' • SHA-256 ' + fingerprint)
    if (!id) continue
    const approval = readDoc(record('ONAY'))
    if (!approval) {
      console.log('ONAY BEKLENİYOR • Yalnızca bu adımı ve risklerini sun.')
      return 2
    }
    const a = JSON.parse(approval)
    check(a.scope === 'improvement' && a.version === version && a.step === id &&
      a.fingerprint === fingerprint && referencesCommand(a.message,version,id) && /^\d{4}-\d\d-\d\d$/.test(a.date) &&
      Number.isFinite(Date.parse(a.date)) && new Date(a.date).toISOString().slice(0,10) === a.date,
      'Onay, adım veya dosya durumu eşleşmiyor. Yeniden incele.')
    if (approved) approved({step, fingerprint, watched, files, message:a.message})
    else console.log(prefix + ' • Kayıt eşleşti. Gerçek kullanıcı onayını ve çalışma ağacını ayrıca doğrula.')
    return 0
  }
  return 2
}
