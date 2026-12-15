import { readDoc as read } from './yollar.mjs'
import { need } from './alan.mjs'

const str = value => typeof value === 'string' && value.trim() !== ''
const date = v => /^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v
const validURL = value => {
  try {
    const u = new URL(value)
    return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password
  } catch { return false }
}

export function evidenceIndex(raw) {
  const rows = new Map()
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
    rows.set(id,row)
    ids.add(id)
  }
  return {themes,ids,trStores,keys,stores,counts,rows}
}
