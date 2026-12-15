// Offline decision support. The approval path is separate and never writes here.
import { hash, need } from './alan.mjs'
import { readDoc } from './yollar.mjs'
import { readRecord } from './sonuc.mjs'
import { evidenceIndex } from './kanit.mjs'
import { evaluate } from './deney.mjs'

const text = s => typeof s==='string' && !!s.trim() && s.length<=500 && !/[\x00-\x1f]/.test(s)
const valid = v => /^v[1-9]\d{0,7}$/.test(v)
const optionId = id => typeof id==='string' && /^S\d{2,4}$/.test(id)
const scale = n => Number.isInteger(n) && n>=1 && n<=5
const range = r => [r?.low,r?.base,r?.high].every(scale) && r.low<=r.base && r.base<=r.high
const base = v => 'docs/plan/'+v+'/'
const round = x => Number(x.toFixed(4))

function weight(row,negative) {
  if (row.kind!=='test' || !row.ref.startsWith('docs/')) return .4
  if (row.experiment?.type==='ab') {
    const report = evaluate(row.experiment,row.result)
    if (report.hit===false || report.guardrailFailed) negative.push(row.id)
    return report.hit===true ? 1 : .2
  }
  return Number.isSafeInteger(row.repetitions) && row.repetitions>=2 ? .8 : .6
}

function gates(g,matrix) {
  need(g && typeof g.dataLoss==='boolean' && ['payment','crash'].every(k=>g[k]===undefined || typeof g[k]==='boolean'),
    'Kritik risk alanlarını kontrol et.')
  const reasons = []
  for (const key of ['privacy','childSafety','store']) {
    if (g[key]!=='ok' && (key==='privacy' || g[key]!==undefined)) reasons.push(key)
  }
  if (g.compat!=='ok' && !(g.compat==='migration' && text(g.migration))) reasons.push('compat')
  if (matrix!==undefined) {
    need(['server','save'].includes(matrix?.type),'Uyum türünü kontrol et.')
    for (const key of ['oldNew','newOld','newNew','reconnect']) {
      if (matrix[key]!=='pass') reasons.push(key)
    }
  }
  return {blocked:reasons,critical:g.dataLoss || !!g.payment || !!g.crash}
}

function score(option,rows,problem,negative) {
  const {id,name,impact,reach,effort,evidence=[],expected,test,experiment} = option
  need(!Object.hasOwn(option,'confidence') && !Object.hasOwn(option,'score'),'Güven ve puan otomatik hesaplanır.')
  need(range(impact) && range(effort) && scale(reach) && [expected,test].every(text),'Seçenek tahminleri, hedef veya test eksik.')
  need(Array.isArray(evidence) && new Set(evidence).size===evidence.length &&
    evidence.every(k=>typeof k==='string' && /^K[0-9]{1,12}$/.test(k) && rows.has(k)),'Kanıt kimliği geçersiz veya eksik.')
  const records = evidence.map(k=>rows.get(k))
  const confidence = records.reduce((best,r)=>Math.max(best,weight(r,negative)),.2)
  const gate = gates(option.gates,option.compatibility)
  const notes = records.filter(r=>r.ref.startsWith('docs/')).map(r=>hash(readDoc(r.ref.slice(5))))
  const fingerprint = hash(JSON.stringify([problem,option,records,notes]))
  if (experiment!==undefined) evaluate(experiment)
  return {id,name,expected,test,evidence,confidence,effort:effort.base,...gate,fingerprint}
}

export function rank(version) {
  need(valid(version),'Plan sürümü gerekli.')
  const input = readRecord(base(version)+'SECENEK.json',131072)
  need(input?.version===version && text(input.problem) && Array.isArray(input.options) &&
    input.options.length>0 && input.options.length<=50,'SECENEK.json sürümünü ve seçenekleri kontrol et.')
  let rows
  try { rows = evidenceIndex(readDoc('KANIT.jsonl')).rows }
  catch { throw Error('KANIT.jsonl kayıtlarını ve yerel notları kontrol et.') }
  const options = new Map()
  const ranked = [], warnings = [], experiments = new Map()
  for (const option of input.options) {
    need(optionId(option?.id) && !options.has(option.id) && text(option.name),'Seçenek kimliği veya adı geçersiz.')
    options.set(option.id,option)
    if (option.id==='S00') continue
    const negative = []
    const row = score(option,rows,input.problem,negative)
    if (option.experiment?.type==='ab') {
      const report = outcome({version,options,problem:input.problem},row)
      experiments.set(row.id,report)
      if (report.hit===false || report.guardrailFailed) negative.push('DENEY-'+row.id)
    }
    if (negative.length) {
      const reason = 'Olumsuz A/B sonucu • '+negative.join(', ')
      warnings.push(row.id+' • '+reason+' • Yeniden değerlendir.')
      row.blocked.push('ab')
      row.confidence = .2
    }
    const {impact,reach,effort} = option
    const value = (i,e) => i*reach*row.confidence/e
    row.score = value(impact.base,effort.base)
    row.low = value(impact.low,effort.high)
    row.high = value(impact.high,effort.low)
    ranked.push(row)
    if (option.gates.childSafety===undefined || option.gates.store===undefined)
      warnings.push(option.id+' • Çocuk güvenliği veya mağaza değerlendirmesi eksik. Uygulamadan önce doğrula.')
  }
  if (!options.has('S00')) warnings.push('S00 • Olduğu gibi bırak seçeneği eksik.')
  if (ranked.length<2) warnings.push('İkinci bir alternatif değerlendir.')
  const priority = o => o.blocked.length ? 2 : o.critical ? 0 : 1
  const cheaper = (a,b) => a.effort-b.effort || b.score-a.score || (a.id<b.id?-1:a.id===b.id?0:1)
  ranked.sort((a,b)=>priority(a)-priority(b) || b.score-a.score || cheaper(a,b))
  const best = ranked.find(o=>!o.blocked.length)
  const overlap = best ? ranked.filter(o=>priority(o)===priority(best) && o.low<=best.high && o.high>=best.low) : []
  if (overlap.length>1) warnings.push('Belirgin fark yok. Önce düşük emekli seçeneği sına.')
  const first = overlap.sort(cheaper)[0]?.id ?? null
  return {version,problem:input.problem,baseline:options.get('S00')?.name,ranked,first,warnings,options,experiments}
}

export function decisionBinding(version,step) {
  const choice = rank(version)
  const option = choice.options.get(step.option)
  const row = choice.ranked.find(r=>r.id===step.option)
  need(row && !row.blocked.length,'Seçenek elendi veya bulunamadı.')
  if (step.type==='change') {
    need(option.compatibility && option.gates.childSafety==='ok' && option.gates.store==='ok',
      'Değişiklik için dört uyum kontrolü, çocuk güvenliği ve mağaza değerlendirmesi gerekli.')
  }
  return row.fingerprint
}

function outcome(choice,row) {
  const {version,options} = choice
  const plan = options.get(row.id).experiment
  need(plan,'Seçenek için deney planı bulunamadı.')
  const fingerprint = hash(JSON.stringify([version,choice.problem,row.fingerprint]))
  const blocked = [...row.blocked]
  if (plan.type==='ab' && options.get(row.id).gates.childSafety===undefined) blocked.push('childSafety')
  if (blocked.length) return {id:row.id,metric:plan.metric,fingerprint,...evaluate(plan),
    status:'Elendi • '+blocked.join(', ')}
  const data = readRecord(base(version)+'DENEY-'+row.id+'.json',262144)
  if (data) need(data.fingerprint===fingerprint && data.result,'Deney kaydı güncel tahminle eşleşmiyor.')
  return {id:row.id,metric:plan.metric,fingerprint,...evaluate(plan,data?.result)}
}

export function decision(flag,args) {
  const json = args.at(-1)==='--json'
  if (json) args.pop()
  const [version,id] = args
  need(args.length===(flag==='--deney'?2:1) && valid(version),'Kullanım • --puanla v1 | --deney v1 S01 | --defter v1 [--json]')
  const choice = rank(version)
  const {ranked,options,problem,baseline,warnings,first} = choice
  const lines = [version+' • '+problem,'Yalnız karar desteği. Uygulama veya yayın onayı vermez.']
  let report
  if (flag==='--puanla') {
    if (baseline) lines.push('S00 • '+baseline+' (taban)')
    for (const r of ranked) {
      const status = r.blocked.length ? 'elendi • '+r.blocked.join(', ') : r.critical ? 'kritik' : 'aday'
      lines.push(r.id+' '+r.name+' • '+status+' • '+round(r.score)+' ['+round(r.low)+', '+round(r.high)+
        '] • güven '+r.confidence+' • '+(r.evidence.join(', ') || 'varsayım'))
    }
    lines.push(...warnings,first?'İlk sınama • '+first:'Uygun seçenek yok.')
    const selected = ranked.find(r=>r.id===first)
    if (selected) lines.push(selected.expected+' • '+selected.test)
    report = {version,problem,baseline,warnings,first,ranked}
  } else {
    const results = ranked.filter(r=>id ? r.id===id : options.get(r.id).experiment).map(r=>choice.experiments.get(r.id) ?? outcome(choice,r))
    need(!id || results.length===1,'Deney seçeneği bulunamadı.')
    const resolved = results.filter(r=>typeof r.hit==='boolean')
    const hits = resolved.filter(r=>r.hit).length
    for (const r of results) {
      lines.push(r.id+' • '+r.metric+' • '+r.status,'Beklenen '+r.expected+' • gözlenen '+
        (r.observed===undefined?'—':round(r.observed))+' '+r.unit)
      if (r.required) lines.push('Grup başına gereken '+r.required+(r.n?' • A/B '+r.n.join('/'):''))
      if (r.interval) lines.push('%95 aralık • '+r.interval.map(round).join(' … ')+' yüzde puan')
      if (r.device) lines.push(r.device+' • '+r.stat+' • seri başına en az '+r.minRepeats+' tekrar')
      for (const key of ['before','after']) if (r[key]) lines.push((key==='before'?'Önce':'Sonra')+
        ' • n='+r[key].n+' • ortanca '+r[key].median+' • p95 '+r[key].p95+' • aralık '+r[key].band.join(' … '))
      if (id) lines.push('SHA-256 '+r.fingerprint)
    }
    if (!id) lines.push('Hedefi karşılayan '+hits+' / '+resolved.length+' • kararsız veya eksik '+(results.length-resolved.length))
    report = {version,results,hits,resolved:resolved.length}
  }
  console.log(json ? JSON.stringify(report) : lines.join('\n'))
  return 0
}
