// Aggregate inputs only. Fixed horizon, two independent arms, 95% two-sided interval.
import { need } from './alan.mjs'

const z = 1.95996398454
const points = diff => Number((diff*100).toPrecision(14))
const variance = p => p*(1-p)
const rate = p => Number.isFinite(p) && p>0 && p<1
const count = n => Number.isSafeInteger(n) && n>0
const label = s => typeof s==='string' && s.trim() && s.length<=120 && !/[\x00-\x1f]/.test(s)

export function sampleSize(a,b) {
  need(rate(a) && rate(b) && a!==b,'Başlangıç ve hedef farklı ve 0 ile 1 arasında olmalı.')
  const n = Math.ceil(((z*Math.sqrt(2*variance((a+b)/2)) +
    0.84162123357*Math.sqrt(variance(a)+variance(b)))/(b-a))**2)
  need(count(n),'Örneklem hesaplanamıyor.')
  return n
}

function wilson(group) {
  const {n,hits} = group || {}
  need(count(n) && Number.isSafeInteger(hits) && hits>=0 && hits<=n,'Grup ve başarı sayılarını kontrol et.')
  const p = hits/n, d = 1+z*z/n
  const center = (p+z*z/(2*n))/d
  const width = z*Math.sqrt(variance(p)/n+z*z/(4*n*n))/d
  return {p,lower:center-width,upper:center+width}
}

function ab(plan,result) {
  const {baseline,target,available,privacy} = plan
  const required = sampleSize(baseline,target)
  const forecast = {required,expected:points(target-baseline),unit:'yüzde puan'}
  if (privacy!=='ok') return {...forecast,status:'Gizlilik uygunluğu doğrulanmadı. Cihaz veya görev testi kullan.'}
  if (!result) return {...forecast,status:count(available) && available>=2*required ?
    'Planlanan toplam örneklem yeterli.' : 'Yetersiz örneklem. Cihaz veya görev testi kullan.'}
  const a = wilson(result.a), b = wilson(result.b)
  const diff = b.p-a.p
  // Newcombe hybrid score interval for B minus A.
  const low = diff-Math.hypot(b.p-b.lower,a.upper-a.p)
  const high = diff+Math.hypot(b.upper-b.p,a.p-a.lower)
  const stats = {...forecast,n:[result.a.n,result.b.n],observed:points(diff),interval:[low*100,high*100]}
  if (Math.min(...stats.n)<required) return {...stats,status:'Yetersiz örneklem'}
  if (result.complete!==true || result.randomized!==true) return {...stats,status:'Süre veya rastgele atama doğrulanmadı'}
  if (result.guardrails!==true) return {...stats,guardrailFailed:result.guardrails===false,status:'Yan ölçütler geçmedi veya eksik'}
  const increase = target>baseline
  if (low<=0 && high>=0) return {...stats,status:'Belirsiz'}
  const favorable = increase ? low>0 : high<0
  const hit = favorable && Math.abs(diff)+1e-12>=Math.abs(target-baseline)
  return {...stats,hit,status:!favorable?'Ters yönde fark':hit?'Hedef gözlendi':'İyileşme hedefin altında'}
}

function distribution(values,stat) {
  need(Array.isArray(values) && values.length>=2 && values.every(x=>Number.isFinite(x) && x>=0 && x<=Number.MAX_SAFE_INTEGER),
    'Her seri için en az iki geçerli ölçüm gerekli.')
  const sorted = [...values].sort((a,b)=>a-b)
  const n = sorted.length
  const quantile = q => sorted[Math.ceil(q*n)-1]
  const band = stat==='median' ? [quantile(.25),quantile(.75)] : [quantile(.9),quantile(1)]
  return {n,band,median:(sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2,p95:quantile(.95)}
}

export function evaluate(plan,result) {
  need(label(plan?.metric),'Deneyin ana ölçütü eksik.')
  if (plan.type==='ab') return ab(plan,result)
  const {target,unit,device,condition,stat} = plan
  need(plan.type==='measurement' && [device,condition,unit].every(label) &&
    ['median','p95'].includes(stat) && Number.isFinite(target) && target!==0,'Ölçüm planını kontrol et.')
  // Conservative repeatability checks, not statistical confidence intervals.
  const minRepeats = stat==='median' ? 20 : 100
  const forecast = {expected:target,unit,device,stat,minRepeats}
  if (!result) return {...forecast,status:'Ölçüm bekleniyor'}
  const before = distribution(result.before?.values,stat), after = distribution(result.after?.values,stat)
  const stats = {...forecast,before,after}
  if (![result.before,result.after].every(x=>x.condition===condition && x.device===device && x.unit===unit))
    return {...stats,status:'Koşullar farklı'}
  const observed = after[stat]-before[stat]
  if (result.guardrails!==true) return {...stats,observed,status:'Yan ölçütler geçmedi veya eksik'}
  const reasons = []
  if (Math.min(before.n,after.n)<minRepeats) reasons.push('her seride en az '+minRepeats+' tekrar gerekli')
  if (before.band[0]<=after.band[1] && after.band[0]<=before.band[1]) reasons.push('ölçüm aralıkları çakışıyor')
  if (stat==='median' && observed*target>0 && (after.p95-before.p95)*target<0) reasons.push('p95 kötüleşti')
  if (reasons.length) return {...stats,observed,status:'Kararsız • '+reasons.join(', ')}
  const hit = target>0 ? observed>=target : observed<=target
  return {...stats,observed,hit,status:hit?'Hedef gözlendi':'Hedef karşılanmadı'}
}
