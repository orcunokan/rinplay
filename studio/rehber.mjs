// No chat, network, or write access. Only read the context needed for a first greeting.
import { readFileSync, statSync } from 'node:fs'
import { assess } from './sonuc.mjs'
import { packageRoot, project, portable, release, localFile } from './yollar.mjs'
import { inventory, matchesRegistration } from './envanter.mjs'

function registration(base, template) {
  try {
    const path = localFile(project,base+'/skills/rinplay/SKILL.md')
    if (!path) return 'eksik'
    if (statSync(path).size > 32768) return 'farklı'
    const expected = readFileSync(localFile(packageRoot,'studio/giris/'+template))
    return matchesRegistration(readFileSync(path),expected) ? 'eşleşiyor' : 'farklı'
  } catch { return 'doğrulanamadı' }
}

function evaluate(version,step) {
  const {counts,done,restored} = assess(version,step)
  console.log(JSON.stringify({version,step,...counts,done,restored}))
  if (counts.gameFailed) console.log('Aday ve oyun ortamlarının farklarını araştır.')
  else if (counts.incomplete || (done && !counts.passed)) console.log('Eksik veya tutarsız kanıtı incele.')
  else if (counts.candidateFailed > 1) console.log('Adayda tekrarlanan başarısızlıklar aynı nedene mi bağlı?')
  else if (!counts.attempts) console.log('Deneme kaydı bulunamadı. Sonuç çıkarma.')
  return 0
}

function guide() {
  const [arg,...rest] = process.argv.slice(2)
  if (portable && arg === '--degerlendir' && rest.length === 2) return evaluate(...rest)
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
