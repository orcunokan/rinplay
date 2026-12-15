// No chat, network, or write access. Only read the context needed for a first greeting.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { packageRoot, project, portable, release, localFile } from './yollar.mjs'
import { inventory } from './envanter.mjs'

function registration(base, template) {
  try {
    const path = localFile(project,base+'/skills/rinplay/SKILL.md')
    if (!path) return 'eksik'
    if (statSync(path).size > 32768) return 'farklı'
    const text = path => readFileSync(path,'utf8').replace(/\r\n/g,'\n')
    return text(path) === text(localFile(packageRoot,'studio/giris/'+template)) ? 'eşleşiyor' : 'farklı'
  } catch { return 'doğrulanamadı' }
}

// Summarize a single step's evidence. Never inspect game files, backups or test logs.
function assess(version,step) {
  if (!/^v[1-9]\d{0,7}$/.test(version) || !/^R\d{2,4}$/.test(step)) throw Error('Sürüm ve adım gerekli.')
  const base = '.alan/'+version+'/'+step+'/'
  function record(file) {
    const path = localFile(packageRoot,base+file)
    if (!path) return null
    if (statSync(path).size > 16384) throw Error('Beklenmeyen kayıt boyutu.')
    return JSON.parse(readFileSync(path,'utf8'))
  }
  const restored = record('GERI.json')?.status === 'restored'
  const done = !!record('GECTI.json')?.date
  const counts = {attempts:0,candidateFailed:0,gameFailed:0,passed:0,incomplete:0}
  localFile(packageRoot,base+'deneme/.check')
  let names
  try { names = readdirSync(join(packageRoot,base,'deneme'),{withFileTypes:true}) }
  catch (e) {
    if (e.code !== 'ENOENT') throw e
    names = []
  }
  for (const entry of names) {
    if (!entry.isDirectory() || !/^[a-f0-9-]{36}$/.test(entry.name)) continue
    if (++counts.attempts > 50) throw Error('50 deneme sınırı aşıldı. İlgili denemeyi ayrıca incele.')
    const test = phase => {
      const data = record('deneme/'+entry.name+'/TEST-'+phase+'.json')
      return data?.phase === phase ? data.passed : undefined
    }
    const first = test('aday')
    const second = test('oyun')
    if (first === false && second === undefined) counts.candidateFailed++
    else if (first === true && second === false) counts.gameFailed++
    else if (first === true && second === true) counts.passed++
    else counts.incomplete++
  }
  console.log(JSON.stringify({version,step,...counts,done,restored}))
  if (counts.gameFailed) console.log('Aday ve oyun ortamlarının farklarını araştır.')
  else if (counts.incomplete || (done && !counts.passed)) console.log('Eksik veya tutarsız kanıtı incele.')
  else if (counts.candidateFailed > 1) console.log('Adayda tekrarlanan başarısızlıklar aynı nedene mi bağlı?')
  else if (!counts.attempts) console.log('Deneme kaydı bulunamadı. Sonuç çıkarma.')
  return 0
}

function guide() {
  const [arg,...rest] = process.argv.slice(2)
  if (portable && arg === '--degerlendir' && rest.length === 2) return assess(...rest)
  if (!portable || rest.length || ![undefined,'--kontrol'].includes(arg)) {
    throw Error('Oyun klasöründeki RinPlay paketini kullan.')
  }
  if (arg) {
    const codex = registration('.agents','SKILL.md')
    const claude = registration('.claude','claude.md')
    console.log(release+' • Codex '+codex+' • Claude Code '+claude)
    console.log('Yalnız yerel dosyalar kontrol edildi. Oturumdaki keşif ayrıca doğrulanır.')
    return codex === 'eşleşiyor' && claude === 'eşleşiyor' ? 0 : 2
  }
  if (localFile(packageRoot,'.alan/AKTIF.json')) {
    console.log('Etkin veya yarım işlem kaydı var. Önce durumunu doğrula. Öneri • RinPlay durum')
    return 2
  }
  const state = localFile(packageRoot,'docs/STATE.md')
  if (state) {
    console.log('Önce docs/STATE.md içindeki son doğrulamayı ve engelleri oku. Uygun adımı öner. İzin eksikse yalnız durumu bildir.')
    return 0
  }
  console.log(release+' • Mobil oyun ekipleri için yapay zekâ destekli geliştirme ve inceleme sistemi.')
  const {kind} = inventory(project,packageRoot,true)
  console.log({
    empty:'Oyun izi bulunmadı. Fikrini anlatmak için • RinPlay başla',
    existing:'Proje dosyaları bulundu. Değişiklik yapmadan incelemek için • RinPlay incele',
    uncertain:'Klasörün amacı doğrulanamadı. Hedefi netleştirmek için • RinPlay başla'
  }[kind])
  return 0
}
try { process.exitCode = guide() }
catch (e) {
  console.error(e.code || e instanceof SyntaxError ? 'Paket dosyaları okunamadı.' : e.message)
  process.exitCode = 1
}
