// Produce a byte-stable, uncompressed ZIP of the installer allowlist only.
// Entries are small UTF-8 text files. The fixed ZIP date is 1980-01-01.
import { crc32 } from 'node:zlib'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { dirname, join, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdtempSync, realpathSync, rmSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { version, packageRoot, localFile } from '../studio/yollar.mjs'
import { folder } from '../studio/alan.mjs'

function buildZip(root) {
  const files = readdirSync(root,{recursive:true,withFileTypes:true})
    .filter(entry=>!entry.isDirectory())
    .map(entry=>join(entry.parentPath,entry.name).slice(root.length+1).split(sep).join('/')).sort()
  const local = [], directory = []
  let offset = 0
  for (const file of files) {
    const name = Buffer.from('RinPlay/'+file)
    const text = readFileSync(localFile(root,file),'utf8').replace(/\r\n?/g,'\n')
    const data = Buffer.from(file.endsWith('.cmd') ? text.replace(/\n/g,'\r\n') : text)
    const head = Buffer.alloc(30)
    head.writeUInt32LE(0x04034b50)
    head.writeUInt16LE(20,4)
    head.writeUInt16LE(0x800,6)
    head.writeUInt16LE(33,12)
    head.writeUInt32LE(crc32(data),14)
    head.writeUInt32LE(data.length,18)
    head.writeUInt32LE(data.length,22)
    head.writeUInt16LE(name.length,26)
    const index = Buffer.alloc(46)
    index.writeUInt32LE(0x02014b50)
    index.writeUInt16LE(20,4)
    head.copy(index,6,4)
    index.writeUInt32LE(offset,42)
    local.push(head,name,data)
    directory.push(index,name)
    offset += head.length + name.length + data.length
  }
  const table = Buffer.concat(directory)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(files.length,8)
  end.writeUInt16LE(files.length,10)
  end.writeUInt32LE(table.length,12)
  end.writeUInt32LE(offset,16)
  return Buffer.concat([...local,table,end])
}

function save(name,data) {
  const path = localFile(packageRoot,'dist/'+name)
  if (path) {
    if (!readFileSync(path).equals(data)) throw Error('Farklı içerikli çıktı korunuyor. Temiz bir dizin kullan • '+name)
    return
  }
  writeFileSync(join(packageRoot,'dist',name),data,{flag:'wx'})
}

const base = realpathSync(tmpdir())
const stage = mkdtempSync(join(base,'rinplay-release-'))
try {
  execFileSync(process.execPath,['studio/kur.mjs',stage],{cwd:packageRoot,windowsHide:true})
  const zip = buildZip(join(stage,'RinPlay'))
  const name = 'RinPlay-'+version+'.zip'
  const sum = createHash('sha256').update(zip).digest('hex')+'  '+name+'\n'
  folder(packageRoot,'dist')
  save(name,zip)
  save(name+'.sha256',Buffer.from(sum))
  process.stdout.write(sum)
} finally {
  if (realpathSync(stage)!==stage || dirname(stage)!==base) throw Error('Geçici dizin değişti.')
  rmSync(stage,{recursive:true,maxRetries:3})
}
