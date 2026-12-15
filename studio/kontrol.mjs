// Optional offline consistency check. No network access or file writes.
import { repoStatus } from './depo.mjs'
import { project, packageRoot, readDoc as read, referencesCommand } from './yollar.mjs'
import { checkPlan } from './plan.mjs'
import { createHash } from 'node:crypto'

const fail = message => { throw new Error(message) }
const need = (test, message) => { if (!test) fail(message) }
const str = value => typeof value === 'string' && value.trim() !== ''
const date = v => /^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v
const num = x => Number.isFinite(x) && x >= 0
const validURL = value => {
  try {
    const u = new URL(value)
    return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password
  } catch { return false }
}
// A recorded review is a prerequisite for color work, not proof of visual quality.
function brandReview() {
  const raw = read('MARKA.json')
  const b = raw ? JSON.parse(raw) : null
  const r = b?.review
  let reason
  if (!str(b?.logoVersion) || b.finalConfirmed !== true) reason = 'Son logo ve kullanıcı teyidi gerekli.'
  else if (!['provided','none'].includes(b.guideStatus)) reason = 'Kurumsal kimlik kılavuzu durumu bekleniyor.'
  else if (b.guideStatus === 'provided' ? !str(b.guideVersion) : b.guideVersion != null)
    reason = 'Kılavuz sürümü eksik veya durumla çelişiyor.'
  else if (!r || !date(r.date) || !str(r.logoFindings)) reason = 'Logo incelemesi tamamlanmadı.'
  else if (r.logoVersion !== b.logoVersion || r.guideStatus !== b.guideStatus || r.guideVersion !== b.guideVersion)
    reason = 'Logo veya kılavuz değişti. İncelemeyi yenile.'
  else if (b.guideStatus === 'provided' && !str(r.guideFindings)) reason = 'Kılavuz incelemesi eksik.'
  if (reason) {
    console.log('RENK ÇALIŞMASI BEKLİYOR • ' + reason)
    return null
  }
  console.log('MARKA • Son sürümle eşleşen inceleme kaydı var. Görseli ve kullanım kurallarını ayrıca doğrula.')
  return b
}
async function main() {
  if (process.argv[2] === '--suzgec') {
    const { run } = await import('./suzgec.mjs')
    return run(process.argv.slice(3),brandReview)
  }
  if (process.argv[2] === '--hedef') {
    const [target, action, ...rest] = process.argv.slice(3)
    const json = rest.length === 1 && rest[0] === '--json'
    need(target?.trim() && !target.startsWith('-') && action === '--incele' && (!rest.length || json),
      'Kullanım • node studio/kontrol.mjs --hedef "../Oyun" --incele [--json]')
    const { review } = await import('./incele.mjs')
    return review(target,json)
  }
  const [flag, version, step, ...extra] = process.argv.slice(2)
  if (flag === '--plan' && !extra.length) return checkPlan(version, step, brandReview)
  need(version === undefined && [undefined,'--envanter','--kisa','--repo','--marka'].includes(flag), 'Geçersiz seçenek veya parametre.')
  if (flag === '--envanter' || flag === '--kisa') {
    const { inventory } = await import('./envanter.mjs')
    const quick = flag === '--kisa'
    console.log(JSON.stringify(inventory(project,packageRoot,quick),null,quick ? 0 : 2))
    return 0
  }
  if (flag === '--marka') return brandReview() ? 0 : 2
  console.log('GIT • ' + repoStatus())
  if (flag === '--repo') return 0
  const raw = read('KANIT.jsonl')
  if (!raw) {
    console.log('KEŞİF • Henüz kanıt yok. İlk görüşme veya araştırma bekleniyor. Geliştirme onayı yok.')
    return 2
  }
  const themes = new Map()
  const ids = new Set(), trStores = new Set(), keys = new Set(), stores = new Set(), counts = new Map()
  for (const [i,line] of raw.split('\n').entries()) {
    if (!line.trim()) continue
    const row = JSON.parse(line), id = row.id, label = 'KANIT satır ' + (i+1)
    need(str(id) && !ids.has(id), label + ' • eksik veya yinelenen kimlik')
    need(['review','listing','community','video','test','official','research','owner'].includes(row.kind), id + ' • kaynak türü')
    need([row.subject,row.summary,row.ref].every(str) && date(row.seen), id + ' • konu, özet, referans veya erişim tarihi')
    need(row.date == null || (date(row.date) && row.date <= row.seen), id + ' • yayın tarihi')
    need(validURL(row.ref) || (/^docs\/[a-z0-9_-]+\.md$/i.test(row.ref) && !!read(row.ref.slice(5))), id + ' • açık bağlantı veya yerel not bulunamadı')
    if (row.kind === 'owner') {
      need(row.ref.startsWith('docs/') && ['screenshot','recording','explanation'].includes(row.medium), id + ' • kullanıcı katkısı için anonim yerel not ve kaynak biçimi gerekli')
    }
    if (row.kind === 'review') {
      need(['google','apple'].includes(row.store) && str(row.locator), id + ' • mağaza veya anonim konum eksik')
      need(row.stars == null || (Number.isInteger(row.stars) && row.stars >= 1 && row.stars <= 5), id + ' • yıldız aralığı')
      const key = JSON.stringify([row.subject,row.store,row.locator].map(v=>v.trim().toLowerCase()))
      need(!keys.has(key), id + ' • aynı yorum konumu tekrarlanmış')
      keys.add(key)
      stores.add(row.store)
      if (row.market === 'TR') trStores.add(row.store)
      const group = [row.subject, row.store, row.market || '?'].join(' / ')
      if (!counts.has(group)) counts.set(group, [0,0,0,0])
      const band = row.stars == null ? 3 : row.stars < 3 ? 0 : row.stars === 3 ? 1 : 2
      counts.get(group)[band]++
      need(row.themes == null || (Array.isArray(row.themes) && row.themes.every(str)), id + ' • tema listesi')
      for (const theme of new Set((row.themes || []).map(v=>v.trim().toLocaleLowerCase('tr')))) {
        const k = group + ' • ' + theme
        themes.set(k, (themes.get(k) || 0) + 1)
      }
    }
    ids.add(id)
  }
  console.log('Kayıt ' + ids.size + ' • Mağaza yorumu ' + keys.size)
  for (const [name,n] of counts) console.log('  ' + name + ' • 1–2 / 3 / 4–5 / bilinmiyor • ' + n.join(' / '))
  if (themes.size) console.log('TEMALAR • Örneklem içinde benzersiz yorum sayısı. Bir yorum birden çok temaya girebilir.')
  for (const [topic,n] of [...themes].sort((a,b)=>b[1]-a[1])) console.log('  ' + topic + ' • ' + n)
  const missing = ['google','apple'].filter(s=>!stores.has(s))
  for (const s of missing) console.log('VERİ BOŞLUĞU • ' + s + ' yorumu yok.')
  const trMissing = [...stores].filter(s=>!trStores.has(s))
  for (const s of trMissing) console.log('TÜRKİYE VERİ BOŞLUĞU • ' + s + ' için TR vitrininden yorum yok.')
  const analysis = read('ANALIZ.md'), brief = read('BRIF.md'), json = read('KARAR.json')
  if (!analysis || !brief || !json) {
    console.log('ARAŞTIRMA • ANALIZ.md, BRIF.md veya KARAR.json eksik. Onay aşamasına gelinmedi.')
    return 2
  }
  const sections = [...brief.matchAll(/^## (\d+)\. [^\n]+$/gm)]
  need(sections.length === 10 && sections.every((m,i)=>Number(m[1])===i+1 &&
    brief.slice(m.index+m[0].length,sections[i+1]?.index ?? brief.length).trim().length>0), 'BRIF.md • 1–10 arası dolu ve sıralı bölümler gerekli')
  const d = JSON.parse(json)
  need(/^v[1-9]\d*$/.test(d.version) && str(d.direction), 'Karar sürümü veya seçilen yön eksik')
  need(brief.split('\n')[0].split(/\s+/).includes(d.version), 'Karar sürümü ve brif başlığı eşleşmiyor')
  need(Array.isArray(d.blockers) && d.blockers.every(str) && Array.isArray(d.limits) && d.limits.every(str), 'blockers ve limits metin dizileri olmalı')
  for (const s of missing) need(d.limits.some(v=>v.toLowerCase().includes(s)), 'Eksik mağazayı, etkisini ve telafi planını limits içinde belirt • ' + s)
  for (const s of trMissing) need(d.limits.some(v=>v.includes('TR') && v.toLowerCase().includes(s)), 'TR vitrinindeki eksikliği ve etkisini limits içinde belirt • ' + s)
  need(d.primaryMarket==='TR' && str(d.international), 'Türkiye ana pazar olmalı ve dış pazar incelemesi gerekli')
  need([d.category,d.audience,d.competitors].every(str), 'Kategori, hedef kitle veya rakip değerlendirmesi eksik')
  need([d.creatorJoy,d.playerValue,d.fairPrice].every(str), 'Kişisel keyif, oyuncu faydası veya adil fiyat planı eksik')
  for (const l of d.limits) console.log('SINIR • ' + l)
  const delivery = d.delivery
  need(delivery && [delivery.designInput,delivery.originality,delivery.firstTest].every(str), 'Tasarım tercihi, özgünlük veya ilk görsel test planı eksik')
  need([delivery.client,delivery.backend,delivery.performance,delivery.sources].every(str), 'İstemci, sunucu kararı, performans planı veya kaynak incelemesi eksik')
  need(['brand','wireframe'].includes(delivery.visualScope), 'Görsel kapsam eksik')
  need(str(delivery.motionPlan), 'Hareket ve sade alternatif planı eksik')
  const brand = delivery.visualScope === 'brand' ? brandReview() : null
  if (delivery.visualScope === 'brand' && !brand) return 2
  if (delivery.visualScope === 'wireframe') console.log('YALNIZ RENKSİZ KROKİ • Renk ve marka uygulaması kapsam dışı.')
  const referenced = new Set(analysis.split(/[^\p{L}\p{N}_-]+/u))
  need(Array.isArray(delivery.designEvidence) && delivery.designEvidence.length > 0 &&
    delivery.designEvidence.every(id=>ids.has(id) && referenced.has(id)), 'Tasarım araştırması için geçerli kanıt kimlikleri gerekli')
  need(Array.isArray(d.tests) && ['parity','edge'].every(goal=>d.tests.some(t=>t.goal===goal)), 'Eşdeğer kalite ve fark için ayrı testler gerekli')
  for (const t of d.tests) {
    need(['parity','edge'].includes(t.goal) && [t.need,t.solution,t.target,t.method,t.ifFail].every(str), 'Eksik deney tanımı')
    need(Array.isArray(t.evidence) && t.evidence.length && t.evidence.every(id=>ids.has(id) && referenced.has(id)), 'Test için ANALIZ.md ve KANIT.jsonl içinde ortak kanıt kimliği gerekli')
  }
  need(Array.isArray(d.markets), 'markets dizisi gerekli')
  if (!d.markets.length) {
    need(str(d.measurementPlan), 'Sayısal veri yoksa maliyet ve gelir ölçüm planı gerekli')
    console.log('TİCARİ VERİ EKSİK • Kârlılık hesaplanmadı.')
  }
  const markets = new Set()
  for (const m of d.markets) {
    need([m.country,m.platform,m.currency,m.horizon,m.basis].every(str), 'Pazar, platform, para birimi, dönem veya tahmin dayanağı eksik')
    need(/^[A-Z]{2}$/.test(m.country) && (m.country !== 'TR' || m.currency === 'TRY'), 'İki harfli ülke kodu ve Türkiye için TRY gerekli')
    need(m.offer == null || str(m.offer), 'Teklif etiketi boş olamaz')
    const key = JSON.stringify([m.country,m.platform,m.currency,m.horizon,m.offer??''])
    need(!markets.has(key), 'Aynı pazar iki kez girilmiş')
    markets.add(key)
    for (const k of ['low','base','high']) {
      const x=m[k]
      need(x && [x.fixed,x.storeNet,x.adNet,x.variable,x.paidShare,x.cpi].every(num) && x.paidShare<=1, 'Geçersiz senaryo • '+k)
      const contribution = x.storeNet+x.adNet-x.variable-x.paidShare*x.cpi
      const ratio = x.fixed/contribution
      const volume = contribution>1e-10 ? Math.ceil(ratio-Number.EPSILON*Math.abs(ratio)*4) : null
      console.log([m.country,m.platform,m.offer,m.horizon,k].filter(Boolean).join(' / ') + ' • katkı ' + contribution.toFixed(6) + ' ' + m.currency + ' • başabaş ' + (volume===null?'yok, ölçekleme önerilmez':volume+' kurulum'))
    }
  }
  if (d.blockers.length) {
    console.log('ENGEL • ' + d.blockers.join(' | '))
    return 2
  }
  // Keep evolving research separate. Approval binds the displayed brief and its decision record.
  const fingerprint = createHash('sha256').update(JSON.stringify([brief,d,brand])).digest('hex')
  console.log('Brif ' + d.version + ' • SHA-256 ' + fingerprint)
  const approval = read('ONAY.json')
  if (!approval) {
    console.log('ONAY BEKLENİYOR • Öneriyi ve veri sınırlarını kullanıcıya sun. Üretime geçme.')
    return 2
  }
  const a = JSON.parse(approval)
  need(a.version===d.version && a.fingerprint===fingerprint && a.scope==='prototype' && date(a.date) && referencesCommand(a.message,d.version), 'Onay kaydı eksik, geçersiz veya güncel brifle eşleşmiyor.')
  console.log('KAYIT EŞLEŞTİ • Yalnız onaylı prototip kapsamı. Kullanıcı onayını, verilerin doğruluğunu ve yeni kanıtların etkisini ayrıca kontrol et.')
  return 0
}
try { process.exitCode = await main() }
catch (err) {
  const reason = err instanceof SyntaxError ? 'JSON biçimini kontrol et.' : err.code ? 'Yerel işlem hatası • '+err.code+' '+(err.syscall || '') : err.message
  console.error('KONTROL DURDU • ' + reason)
  process.exitCode = 1
}
