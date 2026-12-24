import assert from 'node:assert/strict'
import {test} from 'node:test'
import {check,issues} from './check.mjs'
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'

test('Giữ biến, thẻ, xuống dòng và thuật ngữ',()=>{
  const s = '<b>Unity Editor</b>\n{{ searchText }} {0} {name} %s %1$d \\n'
  assert.deepEqual(issues(s,'Mở '+s),[])
  for (const item of ['<b>','\n','{{ searchText }}','{0}','{name}','%s','%1$d','\\n','Editor']) {
    assert.ok(issues(s,s.replace(item,'')).length,item)
  }
  assert.ok(issues(s,s+' %s').length)
})
test('Giữ các nhánh và biến ICU',()=>{
  const nested = '{n, plural, one {{name}} other {# items}}'
  assert.deepEqual(issues(nested,nested.replace('items','mục')),[])
  assert.ok(issues(nested,nested.replace('name','id')).length)
  const s = '{count, plural, one {# file} other {# files for {user}}}'
  assert.deepEqual(issues(s,'{count, plural, one {# tệp} other {# tệp của {user}}}'),[])
  for (const t of [s.replace('user','id'),s.replace('one','two'),s.slice(1),s.replace('#','')]) {
    assert.ok(issues(s,t).length)
  }
})
test('Phát hiện thiếu, thừa khóa và đổi nguồn',t=>{
  const base = mkdtempSync(join(tmpdir(),'vh-unity-'))
  t.after(()=>rmSync(base,{recursive:true,force:true}))
  for(const lang of ['en','vi']){
    mkdirSync(join(base,lang))
    writeFileSync(join(base,lang,'sample.json'),JSON.stringify({[lang]:'Unity'}))
  }
  assert.equal(check(join(base,'en'),join(base,'vi'),{'sample.json':'old'}).errors.length,3)
  writeFileSync(join(base,'vi','sample.json'),'{"en":"Unity","en":"Unity"}')
  assert.equal(check(join(base,'en'),join(base,'vi')).errors.length,1)
})
