import {execFileSync} from 'node:child_process'
import {mkdirSync, readFileSync, writeFileSync, readdirSync, lstatSync, existsSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const action = process.argv[2]
if (!['backup','restore'].includes(action)) throw Error('node snapshot.mjs backup | restore')
if (!existsSync('.local')) mkdirSync('.local')
if (lstatSync('.local').isSymbolicLink()) throw Error('Không dùng thư mục liên kết')
const src = action === 'restore' ? '.local/en' : join(execFileSync('powershell.exe',
  ['-NoProfile','-Command','(Get-AppxPackage UnityTechnologies.UnityHub).InstallLocation'],
  {encoding:'utf8'}).trim(),'app','assets','i18n','en')
const hashes = JSON.parse(readFileSync('source-hashes.json','utf8'))
const files = readdirSync(src).filter(f=>f.endsWith('.json')).map(f=>{
  const bytes = readFileSync(join(src,f))
  const hash = createHash('sha256').update(JSON.stringify(JSON.parse(bytes))).digest('hex')
  return {f,bytes,changed: hash !== hashes[f]}
})
if (!files.length) throw Error('Không tìm thấy nguồn')
const changed = files.some(x=>x.changed) || files.length !== Object.keys(hashes).length
if (action === 'restore' && changed) throw Error('Bản sao không khớp nguồn 4.0.4')
const stamp = new Date().toISOString().replace(/[:.]/g,'-')
const dest = action === 'restore' ? '.local/restored-en-'+stamp :
  changed || existsSync('.local/en') ? '.local/en-'+stamp : '.local/en'
mkdirSync(dest)
for (const {f,bytes} of files) {
  const path = join(dest,f)
  writeFileSync(path,bytes,{flag:'wx'})
  if (!bytes.equals(readFileSync(path))) throw Error(path)
}
console.log(dest,files.length,'tệp',changed?'— nguồn đã thay đổi, cần đối chiếu lại':'— khớp nguồn')
