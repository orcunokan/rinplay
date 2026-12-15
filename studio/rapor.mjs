// Read one step's records only. No test execution, game reads or file writes.
import { packageRoot, localFile, portable } from './yollar.mjs'
import { need } from './alan.mjs'
import { assess, readRecord, verifiedChanges } from './sonuc.mjs'

const areas = new Map([
  ['frontend','İstemci ve arayüz'],['backend','Sunucu ve veri'],
  ['performance','Performans'],['test','Test']
])
const number = x => Number.isFinite(x) && Math.abs(x) <= Number.MAX_SAFE_INTEGER
const label = (x,re) => typeof x === 'string' && re.test(x)
const id = x => label(x,/^[A-Za-z0-9][A-Za-z0-9-]{0,31}$/)
const sample = x => x === null || (number(x?.value) && Number.isSafeInteger(x.n) && x.n > 0 &&
  id(x.condition) && id(x.evidence))
const show = x => x ? x.value+' (n='+x.n+', '+x.condition+', '+x.evidence+')' : 'denenmedi'

function measurement(row) {
  const {area,name,unit,goal,target,before,after} = row
  need(areas.has(area) && label(name,/^[\p{L}\p{N}][\p{L}\p{N} ()-]{0,63}$/u) &&
    label(unit,/^[\p{L}\p{N}%/]{1,12}$/u) && ['min','max'].includes(goal) &&
    number(target) && sample(before) && sample(after),'Ölçüm biçimini kontrol et.')
  const max = goal === 'max'
  let diff = '—', status = 'eksik ölçüm'
  if (before && after) {
    if (before.condition !== after.condition) status = 'koşullar farklı'
    else {
      diff = Number((after.value-before.value).toPrecision(12))
      status = (max ? after.value <= target : after.value >= target) ? 'geçti' : 'kaldı'
    }
  }
  return '| '+[areas.get(area),name+' ('+unit+')',(max?'≤ ':'≥ ')+target,show(before),show(after),diff,status].join(' | ')+' |'
}

function report(version,step) {
  const {counts,done,restored,matched,results} = assess(version,step)
  const journal = readRecord('.alan/'+version+'/'+step+'/ISLEM.json',1024*1024)
  const changes = journal && verifiedChanges(journal)
  const active = localFile(packageRoot,'.alan/AKTIF.json')
  let status = 'Doğrulanmış aktarım yok.'
  if (active) status = 'Etkin veya yarım işlem var. Önce durumu doğrula.'
  else if (restored && changes?.length) status = 'Geri alındı. Sonraki ölçümler geri alınan değişikliğe aittir.'
  else if (done && matched && changes?.length) status = 'Aktarım kaydında iki test de geçti.'
  else if (journal || restored || done) status = 'İşlem kanıtları eksik veya tutarsız.'
  const out = ['## '+version+' '+step+' • '+status,'',
    'Deneme sayısı '+counts.attempts+' · Adayda kalan '+counts.candidateFailed+
    ' · Oyunda kalan '+counts.gameFailed+' · İki testi geçen '+counts.passed+' · Eksik '+counts.incomplete]
  if (changes) {
    const added = changes.filter(c=>c.before===null).length
    const removed = changes.filter(c=>c.after===null).length
    out.push('','İşlem kapsamı · Eklenen '+added+' · Değişen '+(changes.length-added-removed)+' · Kaldırılan '+removed)
  }
  for (const r of results) {
    const duration = number(r.durationMs) && r.durationMs >= 0 ? ' ('+r.durationMs+' ms)' : ''
    out.push('','Test süreci • '+r.phase+' '+(r.passed?'geçti':'kaldı')+duration)
  }
  out.push('','Test süreleri oyun performansını ölçmez. Rapor geçmiş kayıtları gösterir.')
  const data = readRecord('docs/plan/'+version+'/OLCUM-'+step+'.json',65536)
  if (!data) return out.concat('','Önce/sonra ölçümü yok. Kazanç hesaplanmadı.')
  need(data.version===version && data.step===step && Array.isArray(data.metrics) &&
    data.metrics.length>0 && data.metrics.length<=32,'Ölçüm dosyasını kontrol et.')
  return out.concat('','| Alan | Ölçüt | Hedef | Önce | Sonra | Fark | Ölçüt sonucu |',
    '| --- | --- | --- | --- | --- | --- | --- |',...data.metrics.map(measurement))
}

try {
  const args = process.argv.slice(2)
  need(portable && args.length===2,'Oyun paketinde sürüm ve adım gerekli.')
  console.log(report(...args).join('\n'))
} catch {
  console.error('Rapor okunamadı. Paket, plan sürümü, adım ve kayıtları doğrula. Örnek • node studio/rapor.mjs v1 R01')
  process.exitCode = 1
}
