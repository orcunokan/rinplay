import { lstatSync, readFileSync, realpathSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const packageRoot = realpathSync(fileURLToPath(new URL('../', import.meta.url)))
export const marker = 'RINPLAY.PAKET'
export const version = readFileSync(localFile(packageRoot,'VERSION'),'utf8').trim()
if (!/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(version)) {
  throw Error('VERSION dosyasında geçerli bir sürüm gerekli.')
}
export const release = 'RinPlay '+version
export const portable = !!lstatSync(join(packageRoot, marker), {throwIfNoEntry: false})
export const project = portable ? dirname(packageRoot) : packageRoot
if (portable && (basename(packageRoot) !== 'RinPlay' ||
    readFileSync(localFile(packageRoot,marker),'utf8').trim() !== release)) {
  throw Error('RinPlay paket adı veya sürümü doğrulanamadı.')
}

// Only relative paths to regular files. A missing file is distinct from an empty one.
export function localFile(root, relative) {
  const parts = relative.split('/')
  if (parts.some(p => !p || p === '.' || p === '..' || /[\\:*?"<>|\x00-\x1f]|[. ]$/u.test(p))) {
    throw Error('Güvenli göreli dosya yolu gerekli.')
  }
  let path = root
  for (const [i, part] of parts.entries()) {
    path = join(path, part)
    const info = lstatSync(path, {throwIfNoEntry: false})
    if (!info) return null
    if (info.isSymbolicLink() || (i === parts.length - 1 ? !info.isFile() || info.nlink > 1 : !info.isDirectory())) {
      throw Error('Bağlantı veya beklenmeyen dosya türü. İşlem durdu.')
    }
  }
  return path
}

export function readDoc(name) {
  const path = localFile(packageRoot, 'docs/' + name)
  return path ? readFileSync(path, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim() : ''
}

// Check the recorded command's shape, never its intent or authenticity.
export function referencesCommand(message, version, step) {
  if (typeof message !== 'string' || !/^r[iİ]nplay(?=[\s,:])/iu.test(message.trimStart())) return false
  if (message.includes('?')) return false
  const words = message.normalize('NFC').toLocaleLowerCase('tr').split(/[^\p{L}\p{N}_-]+/u)
  if (!words.includes(version) || words.some(w=>/^v\d+$/.test(w) && w!==version)) return false
  if (!step) return words.some(w=>/^prototip(i|e|le)?$/.test(w)) &&
    words.some(w=>['başlat','başlayalım','geç','geçelim','onay','onaylıyorum'].includes(w))
  return words.includes(step.toLowerCase()) &&
    words.some(w=>['uygula','uygulayın','uygulayalım'].includes(w))
}
