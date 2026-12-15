// Mirror a project skill's small discovery header and point Claude at its canonical body.
// Only handles the simple two-field format described in UYGULAMA.md.
// The read-only review runs without these optional game-specific skills.
import { existsSync, lstatSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { project as root } from './yollar.mjs'

const [name, flag, ...rest] = process.argv.slice(2)
function ensure(condition, msg) { if (!condition) throw new Error(msg) }
function location(base, create) {
  let dir = root
  for (const part of [base,'skills',name]) {
    dir = join(dir,part)
    if (create && !existsSync(dir)) mkdirSync(dir)
    const info = lstatSync(dir)
    ensure(info.isDirectory() && !info.isSymbolicLink(), 'Klasör veya bağlantı güvenli değil.')
  }
  const file = join(dir,'SKILL.md')
  const info = lstatSync(file,{throwIfNoEntry:false})
  if (info) ensure(info.isFile() && !info.isSymbolicLink(), 'SKILL.md normal bir dosya olmalı.')
  return file
}
function run() {
  ensure(name && name.length < 64 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) && !['synced','rinplay'].includes(name) &&
    (!flag || flag==='--write') && !rest.length, 'Kullanım: node studio/beceri.mjs <ad> [--write]')
  const source = readFileSync(location('.agents',false),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
  const header = source.match(/^---\nname: ([a-z0-9-]+)\ndescription: ([^\n]+)\n---\n([\s\S]+)$/)
  ensure(header && header[1]===name && header[3].trim(), 'Kaynak adı, gövde veya başlık geçersiz.')
  const desc=header[2].trim()
  ensure(/^[A-Za-z]/.test(desc) && !/[:#\t]/.test(desc) && desc.length<=500, 'Tek satırda sade İngilizce açıklama kullan.')
  const pointer = ['---','name: '+name,'description: '+desc,'---','',
    'Read and follow the project-root file .agents/skills/'+name+'/SKILL.md.',''].join('\n')
  const dest=location('.claude',flag==='--write')
  if (existsSync(dest)) {
    ensure(readFileSync(dest,'utf8').replace(/\r\n/g,'\n')===pointer, 'Mevcut Claude becerisi farklı. Üzerine yazılmadı. İçeriğini karşılaştır.')
    console.log('Beceri ve yönlendirme eşleşiyor.')
  } else {
    ensure(flag==='--write','Yönlendirme yok.')
    writeFileSync(dest,pointer,{flag:'wx'})
    console.log('Proje içi Claude yönlendirmesi oluşturuldu.')
  }
}
try { run() } catch (e) {
  console.error(e.code ? 'Beceri dosyası veya klasörü işlenemedi • '+e.code : e.message)
  process.exitCode=1
}
