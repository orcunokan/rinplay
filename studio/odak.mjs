// Local attention hints only. No project traversal or content reads.
import { statSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { packageRoot, project, localFile } from './yollar.mjs'
import { workspace, get, put, need, gamePath, hash } from './alan.mjs'

function stamp(file) {
  const path = localFile(project,gamePath(file))
  if (!path) return null
  const {size,ino,mtimeNs,ctimeNs} = statSync(path,{bigint:true})
  return [size,ino,mtimeNs,ctimeNs].join(':')
}

function main([action,key,...paths]) {
  need(/^[a-z0-9-]{1,48}$/.test(key || '') && (action === 'kaydet' ? paths.length : action === 'fark' && !paths.length),
    'Kullanım • odak.mjs kaydet <konu> <dosyalar...> veya odak.mjs fark <konu>')
  const file = 'odak/'+key+'.json'
  const record = get(packageRoot,'.alan/'+file)
  if (record) need(record.project === hash(project) && Array.isArray(record.items),'Kayıt başka projeye ait veya geçersiz.')
  if (action === 'kaydet') {
    const items = [...new Set(paths)].map(path => [path,stamp(path)])
    const area = workspace()
    const temp = 'odak/'+randomUUID()+'.tmp'
    put(area,temp,{project:hash(project),items})
    renameSync(join(area,temp),join(area,file))
    console.log('Odak kaydedildi • '+items.length)
    return
  }
  need(record,'Kaydedilmiş kapsam yok. Salt okunur inceleme odak kaydı oluşturmaz.')
  const changed = []
  for (const [path,old] of record.items) {
    const next = stamp(path)
    if (next !== old) changed.push([path,next === null ? 'kayıp' : old === null ? 'yeni' : 'değişim'])
  }
  console.log(JSON.stringify({tracked:record.items.length,changed:changed.length,first:changed.slice(0,20)}))
}
try { main(process.argv.slice(2)) }
catch(e) {
  console.error(e instanceof SyntaxError || e.code ? 'Odak kaydı doğrulanamadı.' : e.message)
  process.exitCode = 1
}
