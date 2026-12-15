// One explicit target. Never run project code or load the package's state.
import { lstatSync, readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { localFile, packageRoot, portable } from './yollar.mjs'
import { reviewInventory, reviewSource } from './envanter.mjs'

const persistence = /(?:^|[./_-])(?:saves?|saved|backups?|restore|storage|persistence|resume|checkpoint|progress|autosave)(?:[./_-]|$)/i
function persistenceRank(path) {
  if (/\.(?:g|freezed|generated|d|designer)\./i.test(path)) return 3
  if (!reviewSource.test(path) || /(?:^|\/)(?:docs?|adr)\//i.test(path)) return 2
  if (/(?:^|\/)(?:__tests__|tests?|specs?|e2e|androidTest)\/|[._-](?:tests?|spec)\.|Tests?\.[^.]+$/i.test(path)) return 1
  return 0
}

const persistenceGroups = ['implementation','test','document','generated']
function persistenceKind(path) {
  const words = path.replace(/([a-z])([A-Z])/g,'$1_$2')
  return persistence.test(path) || persistence.test(words) ? persistenceGroups[persistenceRank(path)] : null
}

// Keep these samples independent of the general inventory's first 24 documents.
const groups = {
  source: reviewSource,
  rules: /^(?:AGENTS|CLAUDE|CONTRIBUTING)\.md$/i,
  product: /^(?:docs?\/)?(?:PRODUCT[_-](?:SPEC|BRIEF)|GDD|DESIGN|README)\.md$/i,
  decisions: /^(?:docs?\/)?(?:ARCHITECTURE\.md|(?:adr|decisions)\/[^/]+\.md)$/i,
  roadmap: /^(?:docs?\/)?(?:ROADMAP|TODO|BACKLOG|YOL[-_]HAR[Iİ]TASI)\.md$/i,
  locks: /^(?:pubspec\.lock|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|Packages\/packages-lock\.json)$/i,
  entry: /(?:^|\/)(?:main\.(?:dart|[jt]sx?|gd|cpp)|index\.html|App\.[jt]sx?|AppDelegate\.swift|MainActivity\.kt|[^/]+\.(?:tscn|unity))$/i,
  persistence: {classify:persistenceKind},
  performance: /(?:^|[./_-])(?:benchmark[s]?|perf|performance|profiling|jank|fps)(?:[./_-]|$)/i,
  roots: /(?:^|\/)(?:pubspec\.yaml|package\.json|project\.godot|[^/]+\.uproject|ProjectSettings\/ProjectVersion\.txt)$/i
}

function contains(root, path) {
  const part = relative(root, path)
  return !isAbsolute(part) && part !== '..' && !part.startsWith('..' + sep)
}

function target(path) {
  const root = resolve(path)
  if (dirname(root) === root || !lstatSync(root).isDirectory())
    throw Error('Tek bir proje klasörü seç.')
  const canonical = realpathSync.native(root)
  if (canonical === realpathSync.native(homedir()) || contains(packageRoot, canonical) ||
      (contains(canonical, packageRoot) && !(portable && canonical === dirname(packageRoot))) ||
      lstatSync(join(root,'RINPLAY.PAKET'), {throwIfNoEntry:false}))
    throw Error('RinPlay veya üst klasör yerine oyun kökünü seç.')
  return root
}

// Only extract structural signals. Never print commands, project text or dependency values.
function readSmall(root, file, limits) {
  try {
    const path = localFile(root, file)
    if (path && lstatSync(path).size <= 128 * 1024)
      return readFileSync(path, 'utf8').replace(/^\uFEFF/, '')
  } catch { /* A missing, linked or inaccessible file is not evidence of absence. */ }
  limits.push(file + ' içeriği güvenle okunamadı veya 128 KiB sınırını aştı.')
  return ''
}

function technologies(root, evidence, limits) {
  const items = []
  for (const [group, name] of [['unity','Unity'],['godot','Godot'],['unreal','Unreal Engine'],
    ['mobile','Android/iOS proje dosyası'],['web','Web']]) {
    if (evidence[group]) items.push(name + ' (' + evidence[group][0] + ')')
  }
  if (evidence.manifests?.includes('pubspec.yaml')) {
    const pub = readSmall(root,'pubspec.yaml',limits)
    const flutter = /^[ \t]+sdk:[ \t]*['"]?flutter['"]?[ \t]*(?:#.*)?$/m.test(pub)
    items.push((flutter ? 'Flutter / Dart' : 'Dart') + ' (pubspec.yaml)')
  }
  if (evidence.manifests?.includes('package.json')) {
    items.push('JavaScript / TypeScript ekosistemi (package.json)')
    const raw = readSmall(root,'package.json',limits)
    if (raw) {
      try {
        const pkg = JSON.parse(raw)
        if (typeof pkg?.scripts?.test === 'string' && pkg.scripts.test.trim())
          items.push('Test betiği tanımı (package.json → scripts.test)')
      } catch { limits.push('package.json çözümlenemedi.') }
    }
  }
  return items
}

function isOpenItem(line) {
  const item = line.trim().replace(/^(?:[-*+]|\d+[.)])\s+/,'')
  if (/^(?:\[ \]|☐)\s+\S/.test(item)) return true
  return /^(?:open:|todo:?|\*\*(?:open|todo):\*\*|\*\*(?:open|todo)\*\*:?)\s+\S/i.test(item)
}

function openItems(root, files, limits) {
  const refs = []
  for (const file of files) {
    let fence = ''
    const lines = readSmall(root,file,limits).split(/\r?\n/)
    for (const [i,line] of lines.entries()) {
      const marker = line.match(/^\s*(```+|~{3,})/)?.[1]
      if (marker && !fence) fence = marker
      else if (fence && marker?.startsWith(fence)) fence = ''
      else if (!fence && isOpenItem(line)) refs.push(file + ':' + (i+1))
    }
  }
  return refs
}

export function review(path, json = false) {
  const root = target(path)
  const {kind, evidence: e, limits, skipped, git, sensitiveExamples} = reviewInventory(root, groups)
  const candidates = persistenceGroups.flatMap(key => e.persistence?.[key] ?? [])
  const implementation = e.persistence?.implementation?.[0]
  let tech = [], open = [], next = ''
  const checks = []
  const output = ['RinPlay • Salt okunur ön inceleme',
    'Dosya yazılmadı. Proje komutları ve testler çalıştırılmadı.']
  const show = (label, paths, count = 3) => {
    if (!paths?.length) return
    output.push(label + ' • ' + paths.slice(0,count).join(', ') + (paths.length > count ? ' …' : ''))
  }
  const nested = e.roots?.some(f => f.includes('/') && !/^ProjectSettings\/ProjectVersion\.txt$/i.test(f))
  const ambiguous = nested || (e.subprojects && !e.roots)
  show('Atlanan alt projeler',e.subprojects)
  if (ambiguous) {
    show('Olası proje girişleri', e.roots)
    next = 'Önce ana oyun ile alt projeleri ayır. Tek bir oyun kökünü doğrula.'
  } else if (kind !== 'existing') {
    output.push(kind === 'empty' ? 'Klasör boş.' : 'Proje türü doğrulanamadı.')
    next = 'Oyunun kök klasörünü doğrula.'
  } else {
    tech = technologies(root,e,limits)
    open = openItems(root,e.roadmap || [],limits)
    output.push('', 'Bulunan izler', ...tech)
    if (!tech.length) show('Teknoloji doğrulanamadı, örnek dosyalar',e.manifests || e.source)
    if (git.local) output.push('Git işareti bulundu. Dal ve çalışma ağacı kontrol edilmedi.')
    show('Proje kuralları',e.rules)
    show('Ürün ve tasarım',e.product)
    show('Mimari ve kararlar',e.decisions)
    show('Yol haritası',e.roadmap)
    show('Açık görevler (' + open.length + ')',open,24)
    if (e.roadmap && !open.length) limits.push('Açık iş bulunamadı. Biçim tanınmamış olabilir.')
    show('Bağımlılık kilitleri',e.locks)
    show('Giriş ve sahne adayları',e.entry)
    show('Test adayları',e.tests)
    show('Kayıt ve devam adayları',candidates,8)
    show('Performans adayları',e.performance)
    output.push('', 'Doğrulanacak noktalar')
    if (!e.rules && !e.product && !e.decisions)
      checks.push('Ürün hedefi ve geliştirme kuralları bilinen belge adlarından doğrulanamadı.')
    if (open.length) checks.push('Görevlerin hâlâ açık olup olmadığını kod ve testlerle karşılaştır.')
    if (!e.tests) checks.push('Test dosyası örneği bulunamadı. Diğer test konumlarını ve son sonuçları doğrula.')
    if (e.persistence) checks.push(
      'Kesinti sonrası ilerlemeyi ve aynı sonucun iki kez işlenmediğini doğrula.',
      'Aynı kaydı farklı girişlerden açınca ilerleme ve kalan haklar eşleşiyor mu?',
      'Sonuç yazımı kesilirse yeniden açılışta tek sonuç ve tutarlı ilerleme kalıyor mu?')
    checks.push(e.performance ? 'Ölçümlerin cihazını, sürümünü ve koşullarını karşılaştır.' :
      'Performans ölçümü dosya adlarından doğrulanamadı. Varsa cihaz raporunu incele.')
    output.push(...checks)
    next = 'İlk oyuncu eylemini, sonucu ve kesinti sonrası dönüşü izle.'
    if (open.length) next = open[0] + ' satırındaki işin hâlâ açık olup olmadığını doğrula.'
    if (implementation) next = implementation + ' üzerinden kayıttan yeniden açılışa giden yolu izle.'
    else if (e.persistence) next = 'Kayıt ve geri yükleme işlemlerinin kaynak kodundaki yerini doğrula.'
  }
  output.push('Öneri • ' + next)
  const omitted = Object.values(skipped).reduce((sum,n) => sum+n,0)
  const labels = {hidden:'gizli', sensitive:'hassas', generated:'üretilmiş', links:'bağlantı', unreadable:'okunamadı', other:'diğer'}
  if (omitted) output.push('Atlanan öğeler (' + omitted + ') • ' +
    Object.entries(skipped).map(([key,n])=>labels[key]+' '+n).join(', '))
  show('Hassas öğe içeren klasör örnekleri',sensitiveExamples)
  if (limits.length) output.push('', 'İnceleme sınırları', ...limits)
  if (json) console.log(JSON.stringify({
    schemaVersion:1, kind:ambiguous ? 'uncertain' : kind, technologies:tech, git, evidence:e,
    openItems:open, persistence:candidates, recommendation:next, checks, skipped, sensitiveExamples, limits, testsRun:false
  }))
  else console.log(output.join('\n'))
  return kind === 'existing' && !ambiguous ? 0 : 2
}
