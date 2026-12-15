// Apply only tested files from a portable, explicitly approved local step.
import { constants, copyFileSync, mkdirSync, renameSync, unlinkSync,
  openSync, closeSync, fsyncSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { portable, project, packageRoot, localFile } from './yollar.mjs'
import { verifiedChanges } from './sonuc.mjs'
import { checkPlan } from './plan.mjs'
import { hash, need, gamePath, digest, workspace, get, put, folder } from './alan.mjs'

const lock = 'AKTIF.json'
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b)
const valid = (v,id) => /^v[1-9]\d{0,7}$/.test(v) && /^R\d{2,4}$/.test(id)
const resultPath = (v,id) => 'docs/plan/'+v+'/SONUC-'+id+'.json'

function destination(root,file) {
  need(!localFile(root,file),'Hedef dolu. Üzerine yazılmadı.')
  if (file.includes('/')) folder(root,file.slice(0,file.lastIndexOf('/')))
  return join(root,file)
}
function copy(from,to,file,expected) {
  const source = localFile(from,file)
  need(source,'Kaynak dosya bulunamadı.')
  const dest = destination(to,file)
  copyFileSync(source,dest,constants.COPYFILE_EXCL)
  const fd = openSync(dest,'r+')
  try { fsyncSync(fd) } finally { closeSync(fd) }
  need(digest(to,file) === expected,'Kopya doğrulanamadı.')
}
function move(from,to,file,expected) {
  const dest = destination(to,file)
  need(digest(from,file) === expected,'Dosya işlem sırasında değişti.')
  renameSync(join(from,file),dest)
  need(digest(to,file) === expected,'Taşınan dosyayı incele.')
}
function context(v,id,review) {
  let ctx
  const status = checkPlan(v,id,review,value => { ctx = value })
  need(status === 0 && ctx?.step.type === 'change','Güncel değişiklik onayı gerekli.')
  const {step,files,message} = ctx
  const remove = step.remove || []
  need(Array.isArray(step.command) && step.command.length && step.command.every(s=>typeof s === 'string' && s.trim()),
    'Plana izinli test komutunu ekle ve yeniden sun.')
  need(!remove.length || /(?:^|\s)(?:kaldır|sil)(?:\s|[.!,:]|$)/u.test(message.toLocaleLowerCase('tr')),
    'Kaldırma listesi için ayrıca açık onay gerekli.')
  const names = new Map()
  for (const [file,before] of [...ctx.watched,...files]) {
    const key = file.normalize('NFC').toLowerCase()
    need(!names.has(key) || names.get(key) === file,'Çakışan yollar.')
    names.set(key,file)
    need(!remove.includes(file) || before,'Kaldırılacak dosya bulunamadı.')
  }
  return ctx
}

function prepare(area,key,ctx) {
  const existing = get(area,key+'/HAZIR.json')
  if (existing) {
    need(existing.fingerprint === ctx.fingerprint,'Bu adım için farklı bir aday var. Yeni sürüm gerekli.')
    console.log('Mevcut adayı kullan • .alan/'+key+'/aday')
    return
  }
  const dir = destination(area,key)
  mkdirSync(dir)
  const candidate = folder(dir,'aday')
  for (const [file,before] of new Map([...ctx.watched,...ctx.files])) {
    if (before && !ctx.step.remove?.includes(file)) copy(project,candidate,file,before)
  }
  put(dir,'HAZIR.json',{fingerprint:ctx.fingerprint})
  console.log('Yalnız .alan/'+key+'/aday içinde çalış. Oyuna yazılmadı.')
}

function candidateChanges(candidate,ctx) {
  for (const [file,value] of ctx.watched) {
    if (!ctx.step.files.includes(file)) need(digest(candidate,file) === value,'Salt okunur dayanak değişti.')
  }
  const changes = []
  for (const [file,before] of ctx.files) {
    const after = digest(candidate,file)
    need(ctx.step.remove?.includes(file) ? !after : after,'Aday dosya ile kaldırma listesi uyuşmuyor.')
    if (before !== after) changes.push({file,before,after})
  }
  need(changes.length,'Aktarılacak fark yok.')
  return changes
}

function verifyInputs(ctx,changes) {
  const targets = new Set(changes.map(c=>c.file))
  for (const [file,value] of new Map([...ctx.watched,...ctx.files])) {
    if (!targets.has(file)) need(digest(project,file) === value,'Değişmemesi gereken girdi farklı.')
  }
}

function test({command,timeoutSeconds=120,outputMiB=1},cwd,dir,phase) {
  const temp = folder(dir,'gecici/'+phase)
  const [program,...args] = command
  const start = performance.now()
  const result = spawnSync(program === 'node' ? process.execPath : program,args,{
    cwd,windowsHide:true,shell:false,timeout:timeoutSeconds*1000,maxBuffer:outputMiB*1024*1024,
    env:{...process.env,TMP:temp,TEMP:temp,TMPDIR:temp,RINPLAY_PHASE:phase},
    stdio:['ignore','pipe','pipe']
  })
  const durationMs = Math.round((performance.now()-start)*100)/100
  const passed = !result.error && !result.signal && result.status === 0
  put(dir,'TEST-'+phase+'.json',{phase,passed,durationMs,timeoutSeconds,outputMiB,exit:result.status,date:new Date().toISOString()})
  need(passed,phase+' testi geçmedi. Çıkış '+(result.status ?? 'alınamadı'))
}
function logData(dir) {
  return verifiedChanges(get(dir,'ISLEM.json'))
}
function verifyChanges(changes,field) {
  for (const row of changes) need(digest(project,gamePath(row.file)) === row[field],'Hedef beklenenden farklı.')
}

// Never replace a third version. Restore independent files even if one conflicts.
function restore(dir,changes) {
  const backup = folder(dir,'yedek')
  const original = folder(dir,'asil')
  const returned = folder(dir,'iade/'+randomUUID())
  const conflicts = []
  for (const {file,before,after} of changes.slice().reverse()) {
    try {
      const current = digest(project,gamePath(file))
      if (current === before) continue
      const source = before && digest(backup,file) === before ? backup : original
      if (before) need(digest(source,file) === before,'Yedek doğrulanamadı.')
      if (current !== null) {
        need(current === after,'Dış değişiklik.')
        move(project,returned,file,after)
      }
      if (before) copy(source,project,file,before)
    } catch { conflicts.push(file) }
  }
  if (conflicts.length) {
    console.error('Çakışma • '+JSON.stringify(conflicts.slice(0,10)))
    throw Error('Farklı içerik veya eksik yedek. Üzerine yazılmadı. Kurtarma bekliyor.')
  }
  verifyChanges(changes,'before')
  put(dir,'GERI.json',{date:new Date().toISOString(),status:'restored'})
  console.log('Önceki dosya içerikleri doğrulandı. Yedek ve aday saklandı.')
}
function finish(v,id,status) {
  const file = resultPath(v,id)
  const result = get(packageRoot,file)
  if (status === 'restored' && result?.status === 'passed') {
    const rollback = 'docs/plan/'+v+'/GERI-'+id+'.json'
    if (!localFile(packageRoot,rollback)) put(packageRoot,rollback,{status,date:new Date().toISOString()})
  }
  if (!localFile(packageRoot,file)) put(packageRoot,file,{status,date:new Date().toISOString(),
    record:'.alan/'+v+'/'+id})
}

function apply(area,v,id,ctx,review,args) {
  const dir = folder(area,v+'/'+id)
  need(get(dir,'HAZIR.json')?.fingerprint === ctx.fingerprint,'Aday güncel plana ait değil.')
  need(args[0] === '--' && same(args.slice(1),ctx.step.command),'Komutu açıkça ver. Planla birebir eşleşmeli.')
  const candidate = folder(dir,'aday')
  const changes = candidateChanges(candidate,ctx)
  const attempt = folder(dir,'deneme/'+randomUUID())
  test(ctx.step,candidate,attempt,'aday')
  need(same(candidateChanges(candidate,ctx),changes),'Test adayı değiştirdi.')
  const backup = folder(dir,'yedek')
  const original = folder(dir,'asil')
  for (const {file,before} of changes) if (before) {
    if (localFile(backup,file)) need(digest(backup,file) === before,'Önceki yedek doğrulanamadı.')
    else copy(project,backup,file,before)
  }
  need(context(v,id,review).fingerprint === ctx.fingerprint,'Test sırasında plan değişti.')
  const target = hash(project)
  put(dir,'ISLEM.json',{project:target,changes,seal:hash(JSON.stringify([target,changes]))})
  for (const {file,before,after} of changes) {
    if (before) move(project,original,file,before)
    if (after) copy(candidate,project,file,after)
  }
  verifyChanges(changes,'after')
  test(ctx.step,project,attempt,'oyun')
  verifyChanges(changes,'after')
  verifyInputs(ctx,changes)
  put(dir,'GECTI.json',{date:new Date().toISOString(),attempt:attempt.slice(dir.length+1)})
  finish(v,id,'passed')
  console.log('İki test geçti. Aktarılan dosya sayısı '+changes.length)
}

function recover(area,info) {
  const {v,id,action} = info
  need(valid(v,id) && ['hazirla','aktar','geri'].includes(action),'İşlem kimliği geçersiz.')
  if (action === 'hazirla') return
  const dir = folder(area,v+'/'+id)
  if (!localFile(dir,'ISLEM.json')) return
  if (action === 'aktar' && get(dir,'GECTI.json')?.date) {
    verifyChanges(logData(dir),'after')
    finish(v,id,'passed')
    return
  }
  if (!localFile(dir,'GERI.json')) restore(dir,logData(dir))
  finish(v,id,'restored')
}
function busy(pid) {
  need(Number.isSafeInteger(pid) && pid > 0,'İşlem kimliği okunamadı.')
  try { process.kill(pid,0); return true } catch (e) { return e.code !== 'ESRCH' }
}
export function run([action,v,id,...args],review) {
  need(portable,'Süzgeç yalnızca oyundaki taşınabilir pakette çalışır.')
  const pending = get(packageRoot,'.alan/'+lock)
  if (action === 'durum') {
    console.log(pending ? 'Etkin veya yarım işlem var.' : 'Bekleyen aktarım yok.')
    return pending ? 2 : 0
  }
  if (action === 'kurtar') {
    need(pending && !busy(pending.pid),'Yarım işlem yok veya işlem hâlâ çalışıyor.')
    const area = workspace()
    recover(area,pending)
    unlinkSync(localFile(area,lock))
    return 0
  }
  need(!pending,'Önce etkin işlemi ve kurtarma durumunu kontrol et.')
  need(valid(v,id) && ['hazirla','aktar','geri'].includes(action) && (action === 'aktar' || !args.length),
    'Kullanım • --suzgec hazirla|aktar|geri v1 R01')
  const key = v+'/'+id
  const info = {v,id,action,pid:process.pid}
  const ctx = action === 'geri' ? null : context(v,id,review)
  const area = workspace()
  if (action === 'aktar') need(!localFile(area,key+'/ISLEM.json'),'Adım zaten kullanılmış.')
  put(area,lock,info)
  let release = true
  try {
    if (action === 'hazirla') prepare(area,key,ctx)
    if (action === 'geri') {
      const dir = folder(area,key)
      need(localFile(dir,'GECTI.json') && !localFile(dir,'GERI.json'),'Geri alınabilir sürüm yok.')
      const changes = logData(dir)
      verifyChanges(changes,'after')
      release = false
      restore(dir,changes)
      finish(v,id,'restored')
      release = true
    }
    if (action === 'aktar') {
      try { apply(area,v,id,ctx,review,args) }
      catch (e) {
        release = false
        recover(area,info)
        release = true
        throw e
      }
    }
    return 0
  } finally {
    if (release) unlinkSync(localFile(area,lock))
  }
}
