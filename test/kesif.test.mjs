// Optional integration test. Uses an isolated Codex home and only the local skills/list API.
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync,mkdirSync,realpathSync,rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname,join,resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline'
import { once } from 'node:events'

test('Codex discovers the project RinPlay entry without a root AGENTS.md',async t=>{
  const check = spawnSync('codex',['--version'],{windowsHide:true})
  if (check.error?.code === 'ENOENT') return t.skip('Codex CLI unavailable')
  const base = realpathSync(tmpdir())
  const dir = mkdtempSync(join(base,'rinplay-discovery-'))
  const cwd = join(dir,'Test game')
  const home = join(dir,'codex-home')
  mkdirSync(cwd)
  mkdirSync(home)
  t.after(()=>{
    assert.equal(realpathSync(dir),dir)
    assert.equal(dirname(dir),base)
    rmSync(dir,{recursive:true,maxRetries:8,retryDelay:200})
  })
  const installer = fileURLToPath(new URL('../studio/kur.mjs', import.meta.url))
  for(const args of [[installer,cwd],['RinPlay/studio/bagla.mjs','--ekle']]){
    assert.equal(spawnSync(process.execPath,args,{cwd,windowsHide:true}).status,0)
  }
  const child = spawn('codex',['app-server'],{
    cwd,windowsHide:true,env:{...process.env,CODEX_HOME:home},stdio:['pipe','pipe','ignore']
  })
  const closed = once(child,'close')
  const lines = createInterface({input:child.stdout})
  const timer = setTimeout(()=>child.kill(),15000)
  const send = obj => child.stdin.write(JSON.stringify(obj)+'\n')
  try {
    send({method:'initialize',id:1,params:{clientInfo:{name:'rinplay_check',title:'RinPlay check',version:'1.0'}}})
    for await (const line of lines) {
      const msg = JSON.parse(line)
      if(msg.id===1) {
        assert.ok(msg.result)
        send({method:'initialized',params:{}})
        send({method:'skills/list',id:2,params:{cwds:[cwd],forceReload:true}})
      }
      if(msg.id===2) {
        const entry = msg.result?.data?.[0]
        const skill = entry?.skills?.find(s=>s.name==='rinplay')
        assert.ok(skill, 'Project skill not found')
        assert.equal(skill.enabled,true)
        assert.equal(resolve(skill.path),join(cwd,'.agents','skills','rinplay','SKILL.md'))
        return
      }
    }
    assert.fail('No reply from local Codex')
  } finally {
    clearTimeout(timer)
    lines.close()
    child.stdin.end()
    // Allow Codex to release its working directory and database handles on EOF.
    const stop = setTimeout(()=>child.kill(),3000)
    try { await closed } finally { clearTimeout(stop) }
  }
})
