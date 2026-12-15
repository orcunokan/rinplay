// Read only local Git metadata. Never print remote names, paths, URLs or error text.
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { project as root } from './yollar.mjs'
function git(...args) {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0' }
  for (const name of ['GIT_DIR','GIT_WORK_TREE','GIT_COMMON_DIR','GIT_INDEX_FILE']) delete env[name]
  const out = spawnSync('git', ['-C', root, ...args], {
    env, encoding: 'utf8', timeout: 5000, windowsHide: true, stdio: ['ignore','pipe','ignore']
  })
  if (out.error?.code === 'ENOENT') return undefined
  return out.status === 0 ? out.stdout.trim() : null
}

function github(value) {
  try {
    const scp = value.match(/^(?:git@)?github\.com:([^/].*)$/i)
    const u = new URL(scp ? 'ssh://github.com/' + scp[1] : value)
    if (!['https:','ssh:'].includes(u.protocol) || !['github.com','ssh.github.com'].includes(u.hostname)) return null
    if (u.search || u.hash || u.password || (u.username && !(u.protocol==='ssh:' && u.username==='git'))) return null
    const parts = u.pathname.replace(/\/$/, '').replace(/\.git$/i,'').split('/').slice(1)
    if (parts.length !== 2 || !parts.every(p=>/^[A-Za-z0-9_.-]+$/.test(p))) return null
    return parts.join('/').toLowerCase()
  } catch { return null }
}

export function repoStatus() {
  const top = git('rev-parse','--show-toplevel')
  if (top === undefined) return 'Git bulunamadı. Yerel durum doğrulanamadı.'
  if (!top) return 'Git kökü doğrulanamadı. Yeni klasör veya erişim sorunu olabilir. Önce dizini doğrula.'
  try {
    // Windows Git and Node can report different case or short/long directory names.
    if (realpathSync.native(top)!==realpathSync.native(root)) return 'Üst depo algılandı. Hedefi netleştirmeden bağlama veya yeni depo başlatma.'
  } catch { return 'Git kökü doğrulanamadı.' }
  const remotes = git('remote')
  if (remotes === '') return 'Uzak depo yok. İlk kod öncesinde GitHub adresini veya özel depo tercihini sor.'
  if (!remotes) return 'Uzak depo bilgisi okunamadı.'
  const targets = new Set()
  for (const name of remotes.split(/\r?\n/)) {
    if (!/^[a-z0-9_][a-z0-9_.\/-]*$/i.test(name)) return 'Uzak adını güvenli biçimde doğrula.'
    for (const flags of [[],['--push']]) {
      const values = git('remote','get-url',...flags,'--all',name)
      if (!values) return 'Uzak hedef okunamadı. Elle kontrol gerekli.'
      for (const url of values.split(/\r?\n/)) {
        const target = github(url)
        if (!target) return 'Standart GitHub hedefi doğrulanamadı. Özel alan adını, hassas adresi veya farklı sunucuyu elle kontrol et.'
        targets.add(target)
      }
    }
  }
  if (targets.size !== 1 || remotes.includes('\n')) return 'Birden çok uzak hedef veya bağlantı var. Doğru GitHub hedefini doğrula.'
  return 'GitHub adresi yerelde tanımlı. Erişim, yazma izni ve yedekleme doğrulanmadı.'
}
