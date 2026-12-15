// Optional project discovery. No changes to existing files, no global settings.
import { lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { matchesRegistration } from './envanter.mjs'
import { localFile, packageRoot, project, portable } from './yollar.mjs'

function prepare(base, source) {
  const content = readFileSync(localFile(packageRoot, 'studio/giris/' + source))
  let dir = project
  const missing = []
  for (const part of [base, 'skills', 'rinplay']) {
    dir = join(dir, part)
    const info = lstatSync(dir, {throwIfNoEntry:false})
    if (!info) missing.push(dir)
    else if (!info.isDirectory() || info.isSymbolicLink()) throw Error('Bağlantı veya klasör çakışması.')
  }
  if (!missing.length) {
    const file = localFile(dir, 'SKILL.md')
    if (!file || readdirSync(dir).length !== 1 || !matchesRegistration(readFileSync(file),content)) {
      throw Error(base + ' içinde başka bir rinplay kaydı var. Dosyaları birleştirme.')
    }
    return null
  }
  return () => {
    for (const path of missing) mkdirSync(path)
    writeFileSync(join(dir, 'SKILL.md'), content, {flag:'wx'})
  }
}
try {
  const args = process.argv.slice(2)
  if (!portable || args.length > 1 || (args.length && args[0] !== '--ekle')) {
    throw Error('Oyun kökünde node RinPlay/studio/bagla.mjs [--ekle] kullan.')
  }
  const entry = localFile(packageRoot,'AGENTS.md')
  if (!entry || readFileSync(entry,'utf8').split(/\r?\n/,1)[0] !== '# RinPlay' ||
      !['RINPLAY.md','studio/rehber.mjs','studio/sonuc.mjs','studio/rapor.mjs','studio/RAPOR.md','studio/GELISIM.md','studio/kontrol.mjs','studio/incele.mjs'].every(name=>localFile(packageRoot,name))) {
    throw Error('RinPlay eksik veya sürümler karışmış. Temiz paketi kontrol et.')
  }
  const jobs = [prepare('.agents','SKILL.md'), prepare('.claude','claude.md')].filter(Boolean)
  if (!jobs.length) console.log('RinPlay bağlantıları zaten eşleşiyor.')
  else if (!args.length) console.log('Önizleme • Eklenecek yerel beceri sayısı ' + jobs.length)
  else {
    for (const create of jobs) create()
    console.log('Kısa komutlar için yerel bağlantılar oluşturuldu.')
  }
  if (args.length || !jobs.length) console.log('Oyun klasöründe yeni bir sohbet aç ve yalnızca RinPlay yaz.')
} catch (e) {
  console.error(e.code ? 'Yerel beceri bağlantısını kontrol et. Dosyaların üzerine yazılmadı.' : e.message)
  process.exitCode = 1
}
