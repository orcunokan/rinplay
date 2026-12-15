import { createHash } from 'node:crypto'
import { lstatSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { packageRoot, localFile } from './yollar.mjs'

export function need(ok,message) { if (!ok) throw Error(message) }
export const hash = data => createHash('sha256').update(data).digest('hex')
export function gamePath(file) {
  need(typeof file === 'string' && file.length && !/(^|\/)(?:rinplay|\.git|\.env[^/]*|\.ssh|\.aws|\.npmrc|\.netrc|node_modules|\.alan|con|prn|aux|nul|com\d|lpt\d)(?:[./]|$)|(^|[._/ -])(?:secrets?|credentials?|passwords?|id_rsa|service[-_]?account|google-services|googleservice-info)(?:[._/ -]|$)|\.(?:pem|pfx|p12|key|jks|keystore|db|sqlite\d*)$|[~]/i.test(file),
    'Özel, paket içi veya desteklenmeyen yol.')
  return file
}
export function digest(root,file) {
  const path = localFile(root,file)
  if (!path) return null
  need(statSync(path).size <= 64 * 1024 * 1024,'Büyük dosya için ayrı sürüm kontrolü gerekli.')
  return hash(readFileSync(path))
}

// Walk one component at a time, rejecting links and file/directory collisions.
export function folder(root,relative) {
  localFile(root,relative+'/.rinplay-path-check')
  let path = root
  for (const part of relative.split('/')) {
    path = join(path,part)
    if (!lstatSync(path,{throwIfNoEntry:false})) mkdirSync(path)
    const info = lstatSync(path)
    need(info.isDirectory() && !info.isSymbolicLink(),'Klasör güvenli değil.')
  }
  return path
}
// Creates .alan and its Git exclusion. Read-only reviews must never call this helper.
export function workspace() {
  const area = folder(packageRoot,'.alan')
  const ignore = localFile(area,'.gitignore')
  if (!ignore) writeFileSync(join(area,'.gitignore'), '*\n',{flag:'wx'})
  else need(readFileSync(ignore,'utf8').trim() === '*','Yerel çalışma alanının Git dışlamasını kontrol et.')
  return area
}
export function put(root,file,data) {
  need(!localFile(root,file),'Mevcut kayıt korunuyor.')
  if (file.includes('/')) folder(root,file.slice(0,file.lastIndexOf('/')))
  writeFileSync(join(root,file),JSON.stringify(data)+'\n',{flag:'wx',flush:true})
}
export function get(root,file) {
  const path = localFile(root,file)
  return path ? JSON.parse(readFileSync(path,'utf8')) : null
}
