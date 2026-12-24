import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'

const root = process.argv[2] || execFileSync('powershell.exe', [
  '-NoProfile', '-Command', '(Get-AppxPackage UnityTechnologies.UnityHub).InstallLocation'
], { encoding: 'utf8' }).trim()
if (!root) throw Error('Không tìm thấy gói Unity Hub. Hãy truyền đường dẫn thư mục gốc MSIX.')
const app = join(root, 'app')
const locales = join(app, 'assets', 'i18n')
console.log('Gói', root)
console.log('Có resources/app.asar', existsSync(join(app, 'resources', 'app.asar')))
const hashes = new Map(JSON.parse(readFileSync(join(app, 'checksums.json'), 'utf8')))
const blocks = readFileSync(join(root, 'AppxBlockMap.xml'), 'utf8')
const languages = readdirSync(locales, {withFileTypes:true}).filter(d => d.isDirectory()).map(d => d.name)
for (const lang of languages) {
  const files = readdirSync(join(locales, lang)).filter(f => f.endsWith('.json'))
  let matched = 0, listed = 0
  for (const file of files) {
    const path = ['assets','i18n',lang,file].join('/')
    const hash = createHash('sha512').update(readFileSync(join(app, path))).digest('hex')
    if (hash === hashes.get(path)) matched++
    if (blocks.includes('Name="app\\' + path.replaceAll('/', '\\') + '"')) listed++
  }
  console.log(lang, {json: files.length, sha512: matched, blockMap: listed})
  if (!files.length || matched !== files.length || listed !== files.length) process.exitCode = 1
}
const exe = readFileSync(join(app, 'Unity Hub.exe'))
for (const marker of ['deenesfrja_jpko_krpt_brruzh_cnzh_tw',
  'DeutschEnglishEspañolFrançais日本語한국어PortuguêsРусский简体中文繁體中文', 'Tiếng Việt']) {
  console.log(marker, exe.includes(marker) ? 'có trong EXE' : 'không thấy dạng UTF-8')
}
