// Copy an allowlist, never a project's records or an entire source tree.
import { constants, copyFileSync, lstatSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { localFile, marker, packageRoot, release } from './yollar.mjs'

const files = ['AGENTS.md','CLAUDE.md','BASLA.txt','MASTER-PROMPT.txt','BAGLA.cmd','RINPLAY.md','VERSION','LICENSE',
  ...['UYGULAMA.md','VERI.md','MEVCUT.md','PLAN.md','beceri.mjs','depo.mjs','kontrol.mjs',
      'yollar.mjs','envanter.mjs','incele.mjs','kanit.mjs','karar.mjs','deney.mjs','plan.mjs','bagla.mjs','kur.mjs','giris/SKILL.md','giris/claude.md',
      'odak.mjs','alan.mjs','suzgec.mjs','SUZGEC.md','RAPOR.md','rapor.mjs','sonuc.mjs','rehber.mjs','GELISIM.md']
    .map(name => 'studio/' + name)]

try {
  const [target, ...rest] = process.argv.slice(2)
  if (!target || rest.length) throw Error('Kullanım • node studio/kur.mjs "oyun klasörü"')
  const folder = resolve(target)
  const info = lstatSync(folder)
  if (!info.isDirectory() || info.isSymbolicLink()) throw Error('Gerçek bir oyun klasörü gerekli.')
  const root = join(realpathSync(folder), 'RinPlay')
  if (lstatSync(root, {throwIfNoEntry:false})) throw Error('RinPlay zaten var. Birleştirme ve üzerine yazma yapılmadı.')
  const jobs = files.map(name => {
    const source = localFile(packageRoot, name)
    if (!source) throw Error('RinPlay kaynağı eksik • ' + name)
    return [source, join(root, name)]
  })
  mkdirSync(root)
  for (const dir of new Set(jobs.map(([,dest]) => dirname(dest)))) {
    if (dir !== root) mkdirSync(dir)
  }
  for (const [source, dest] of jobs) copyFileSync(source, dest, constants.COPYFILE_EXCL)
  writeFileSync(join(root,'.gitignore'), '/docs/\n/.alan/\n', {flag:'wx'})
  writeFileSync(join(root, marker), release+'\n', {flag:'wx'})
  console.log('RinPlay hazır. Windows’ta RinPlay/BAGLA.cmd dosyasını bir kez çalıştır. Yeni sohbete RinPlay yaz.')
} catch (e) {
  console.error(e.code ? 'Kurulum tamamlanamadı. Hedefi denetle. Hiçbir dosyanın üzerine yazılmadı.' : e.message)
  process.exitCode = 1
}
