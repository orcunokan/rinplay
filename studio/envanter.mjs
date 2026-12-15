// Local metadata only, except for comparing the two optional RinPlay skill files.
import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'

const sourceFiles = new Set(['AGENTS.md', 'CLAUDE.md', 'BASLA.txt', 'MASTER-PROMPT.txt', 'RINPLAY.md', 'BAGLA.cmd', 'studio', 'test', 'dist', 'tools', 'ornekler', 'VERSION', 'LICENSE'])
const generated = /^(node_modules|vendor|build|dist|out|obj|bin|target|library|cache|temp|tmp|logs|pods|deriveddata|binaries|intermediate|saved|generated|venv|__pycache__|coverage)$/i
const sensitive = /[\x00-\x1f@]|(?:^|[._ -])(?:env|secrets?|credentials?|passwords?|passwd|tokens?|keys?|private|users?|userdata|uploads|dumps?|backups?|saves?|keystore|id_rsa|certs?|certificates?|service[-_]?account|google-services|GoogleService-Info)(?:[._ -]|$)|\.(?:pem|pfx|p12|jks|cer|mobileprovision|sqlite\d*|db)$/i
// Only the external review may descend into these modules, and only for source names.
const moduleWord = /(^|[._ -])(?:saves?|backups?|users?|keys?|tokens?)(?=[._ -]|$)/gi
const protectedFile = /\.(?:pem|key|pfx|p12|jks|cer|mobileprovision|sqlite\d*|db|keystore)(?:\.|$)/i
export const reviewSource = /\.(?:dart|[cm]?[jt]sx?|gd|cs|cpp|c|lua|swift|kt|java|py|go|rs|php|rb)$/i
const signals = {
  unity: /(?:^|\/)ProjectSettings\/(?:ProjectVersion\.txt|ProjectSettings\.asset)$|\.(?:unity|asmdef)$/i,
  godot: /(?:^|\/)project\.godot$|\.(?:tscn|gd|gdextension)$/i,
  unreal: /\.(?:uproject|uplugin|umap)$/i,
  mobile: /(?:^|\/)(?:AndroidManifest\.xml|build\.gradle(?:\.kts)?|project\.pbxproj|Info\.plist)$/i,
  web: /(?:^|\/)(?:index\.html|(?:vite|next|nuxt|webpack)\.config\.\w+)$|\.(?:tsx|jsx|vue|svelte)$/i,
  manifests: /(?:^|\/)(?:package\.json|pubspec\.yaml|Cargo\.toml|go\.mod|pyproject\.toml|requirements\.txt|composer\.json|pom\.xml|CMakeLists\.txt)$|\.(?:csproj|sln)$/i,
  source: /\.(?:cs|cpp|c|lua|js|mjs|cjs|ts|dart|swift|kt|java|py|go|rs|php|rb)$/i,
  backend: /(?:^|\/)(?:api|server|backend|functions|migrations?|supabase|database)(?:\/|\.)|\.(?:sql|proto|graphql|prisma)$/i,
  client: /(?:^|\/)(?:client|frontend|screens?|views?|components?|ui|hud)(?:\/|\.)|\.(?:uxml|uss|storyboard|xib|css)$/i,
  tests: /(?:^|\/)(?:__tests__|tests?|specs?|e2e|androidTest)\/|[._-](?:test|spec)\.|Tests?\.(?:cs|kt|java|swift)$/i,
  docs: /\.(?:md|mdx|rst|txt|pdf)$/i,
  logos: /(?:logo|wordmark|app[-_ ]?icon|launcher|amblem|simge).*\.(?:svg|png|jpe?g|webp|pdf|ico|ai|eps|psd|xml)$/i,
  guides: /(?:brand|style[-_ ]?guide|identity|kurumsal|kimlik|k[ıi]lavuz|marka).*\.(?:md|txt|pdf|fig|docx?|pptx?|png|jpe?g)$/i,
  design: /(?:^|\/)(?:theme|styles?|tokens?|colors?|palette|design[-_ ]?system|typography)(?:[.\/_-]|$)|\.(?:fig|sketch)$/i
}
const projectSignals = new Set(['unity', 'godot', 'unreal', 'mobile', 'web', 'manifests', 'source'])

// The 0.1.0 shortcuts point to the same AGENTS.md and lack only the final review note.
export function matchesRegistration(actual, template) {
  const text = value => value.toString().replace(/\r\n/g,'\n')
  const installed = text(actual)
  const expected = text(template)
  return installed === expected || installed + '\nİlk incelemede yalnız sohbette yanıt ver. Kayıt açma veya uygulama onayı isteme.\n' === expected
}

// Only an exact, isolated pointer can be ignored. Never traverse another hidden tree.
function isRegistration(project, packageRoot, dir) {
  const template = dir === '.agents' ? 'SKILL.md' : 'claude.md'
  function file(root, parts, exclusive) {
    for (const part of parts) {
      if (exclusive) {
        const names = readdirSync(root)
        if (names.length !== 1 || names[0] !== part) return
      }
      root = join(root, part)
      const info = lstatSync(root)
      if (info.isSymbolicLink()) return
      if (info.isFile() && info.nlink === 1 && part === parts.at(-1) && info.size > 0 && info.size <= 32768)
        return readFileSync(root)
      if (!info.isDirectory()) return
    }
  }
  try {
    const expected = file(packageRoot, ['studio', 'giris', template], false)
    const actual = file(join(project, dir), ['skills', 'rinplay', 'SKILL.md'], true)
    return Boolean(expected && actual && matchesRegistration(actual,expected))
  } catch { return false }
}

export function inventory(project, packageRoot, quick = false) {
  return scan(project, packageRoot, quick)
}

// Independent reviews never borrow the host project's registrations or Git ancestry.
export function reviewInventory(project, groups) {
  return scan(project, null, false, groups)
}

function scan(project, packageRoot, quick, groups) {
  const external = groups !== undefined
  const patterns = Object.entries(external ? {...signals, ...groups} : signals)
  const evidence = {}
  const sourceOnly = new Set()
  const sensitiveExamples = new Set()
  const skipped = { hidden: 0, sensitive: 0, generated: 0, links: 0, unreadable: 0, other: 0 }
  const git = { local: false, ancestor: false, nested: false }
  const limits = new Set()
  const result = kind => ({ kind, evidence, git, skipped, limits: [...limits],
    ...(external ? {sensitiveExamples:[...sensitiveExamples]} : {}) })
  let sameRoot
  try {
    if (!isAbsolute(project) || (!external && !isAbsolute(packageRoot))) throw new Error()
    project = resolve(project)
    if (dirname(project) === project) throw new Error()
    if (!external) {
      packageRoot = resolve(packageRoot)
      sameRoot = relative(project, packageRoot) === ''
      if (!sameRoot && relative(project, dirname(packageRoot)) !== '') throw new Error()
    }
    const ancestors = []
    for (let dir = project; dir !== dirname(dir); dir = dirname(dir)) ancestors.push(dir)
    for (const dir of ancestors.reverse()) if (!lstatSync(dir).isDirectory()) throw new Error()
    if (!external && !lstatSync(packageRoot).isDirectory()) throw new Error()
  } catch {
    if (external) throw Error('İnceleme için bağlantı içermeyen bir proje klasörü seç.')
    limits.add('Oyun ve RinPlay klasörlerinin sınırları doğrulanamadı.')
    return result('uncertain')
  }
  // Even a working tree without tracked files may belong to an existing repository.
  for (let parent = dirname(project); !external; parent = dirname(parent)) {
    try {
      if (lstatSync(join(parent, '.git'), { throwIfNoEntry: false })) {
        git.ancestor = true
        break
      }
    } catch { skipped.unreadable++ }
    if (dirname(parent) === parent) break
  }

  let occupied = false, found = false, remaining = quick ? 500 : 60000
  const queue = ['']
  for (const folder of queue) {
    let entries
    try {
      entries = readdirSync(join(project, folder), { withFileTypes: true })
    } catch { skipped.unreadable++; continue }
    const truncated = entries.length > remaining
    if (truncated) {
      limits.add(quick ? 'Hızlı tarama sınırı.' : '60.000 öğe sınırı. Kalan yollar incelenmedi.')
      entries = entries.slice(0, remaining)
    }
    remaining -= entries.length
    if (external && folder) {
      if (truncated) break
      if (entries.some(e => e.name.toLowerCase() === '.git')) {
        git.nested = true
        limits.add('İç içe Git deposu atlandı. Gerekirse ayrı hedef seç.')
        continue
      }
      if (entries.some(e => e.isFile() && groups.roots.test(e.name))) {
        limits.add('Alt proje dosyaları atlandı. Gerekirse ayrı hedef seç.')
        if (sourceOnly.has(folder)) continue
        const samples = evidence.subprojects ??= []
        if (samples.length < 24) samples.push(folder)
        continue
      }
    }
    const restricted = sourceOnly.has(folder)
    for (const entry of entries) {
      const name = entry.name
      const path = folder ? folder + '/' + name : name
      if (external && entry.isDirectory() && /^rinplay$/i.test(name)) {
        skipped.other++
        limits.add('RinPlay klasörü atlandı.')
        continue
      }
      if (!external && !folder && (sameRoot ? sourceFiles.has(name) : relative(join(project, name), packageRoot) === '')) continue
      if (!external && !folder && entry.isDirectory() && (name === '.agents' || name === '.claude') &&
          isRegistration(project, packageRoot, name)) continue
      occupied = true
      if (name.toLowerCase() === '.git') {
        git[folder ? 'nested' : 'local'] = true
        continue
      }
      if (entry.isSymbolicLink()) { skipped.links++; continue }
      if (external && !folder && name === '.claude' && entry.isDirectory()) {
        try {
          const rules = lstatSync(join(project,name,'rules'),{throwIfNoEntry:false})
          if (rules?.isDirectory()) (evidence.rules ??= []).push('.claude/rules')
          if (rules?.isSymbolicLink()) skipped.links++
        } catch { skipped.unreadable++ }
      }
      const checkedName = entry.isFile() && name.includes('@')
        ? name.replace(/@[123]x(?:~iphone|~ipad)?(?=\.(?:png|jpe?g|webp|heic)$)/i,'') : name
      const flagged = sensitive.test(checkedName)
      if (external && (restricted || flagged || protectedFile.test(name))) {
        if (protectedFile.test(name) || sensitive.test(name.replace(moduleWord,'$1module')) ||
            (!entry.isDirectory() && !reviewSource.test(name))) {
          skipped.sensitive++
          // Show the type of omission without revealing a player's name or a secret path.
          if (sensitiveExamples.size < 3) {
            const module = path.match(/(?:^|\/)(saves?|backups?|tokens?|keys?|users?)\//i)?.[1]
            if (module) sensitiveExamples.add(module + '/…')
          }
          continue
        }
        if (entry.isDirectory()) sourceOnly.add(path)
      } else if (flagged) { skipped.sensitive++; continue }
      if (name.startsWith('.')) { skipped.hidden++; continue }
      if (entry.isDirectory()) {
        if (generated.test(name)) { skipped.generated++; continue }
        if (path.split('/').length > 32) limits.add('32 klasör derinliği aşıldı.')
        else queue.push(path)
        continue
      }
      if (!entry.isFile()) { skipped.other++; continue }
      for (const [group, pattern] of patterns) {
        const category = pattern.classify?.(path)
        if (pattern.classify ? !category : !pattern.test(path)) continue
        if (projectSignals.has(group)) found = true
        if (quick) {
          if (found) return {kind:'existing', first:path, partial:true}
          continue
        }
        const bucket = category ? (evidence[group] ??= {}) : evidence
        const files = bucket[category || group] ??= []
        if (files.length < 24) files.push(path)
        else limits.add(group + ' için ilk 24 eşleşme gösteriliyor.')
      }
    }
    if (truncated) break
  }
  if (!external && Object.values(skipped).some(Boolean)) limits.add('Atlanan öğeler incelenmedi. Sayılar skipped alanında.')
  return result(found ? 'existing' : occupied || git.ancestor || limits.size ? 'uncertain' : 'empty')
}
