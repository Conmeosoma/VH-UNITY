import {readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {parse, TYPE} from '@formatjs/icu-messageformat-parser'

const tokens = /\{\{[^{}\r\n]+\}\}|<\/?[a-zA-Z][^<>\n]*>|\\[nr]|\r\n|\n|\r|%(?:\d+\$)?[-+0-9.]*[sdif]|%%/g
const terms = /\b(?:Unity|Hub|Editor|Asset|Prefab|Scene|Build|Windows|macOS|Linux|Android|iOS|iPadOS|WebGL|WebGPU|Xbox|PlayStation|Nintendo Switch|tvOS|visionOS|LuminOS)\b/g
const sorted = a => [...a].sort()
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b)
function message(s) {
  const opts = {ignoreTag:true}
  // In an ICU branch such as "one {{name}}", the outer braces belong to ICU.
  if (/\{\s*[\w.-]+\s*,\s*(?:select|plural|selectordinal)\s*,/.test(s)) {
    try { return parse(s,opts) } catch { /* mixed ICU and i18next */ }
  }
  return parse(s.replace(/\{\{\s*[\w.-]+\s*\}\}/g,'VAR'),opts)
}
function structure(nodes) {
  return nodes.filter(n => n.type !== TYPE.literal).map(n => {
    if (!n.options) return n
    const options = Object.fromEntries(sorted(Object.keys(n.options)).map(k => [k,structure(n.options[k].value)]))
    return {...n,options}
  })
}

export function issues(source, target) {
  if (typeof source !== 'string' || typeof target !== 'string') return ['kiểu dữ liệu']
  const errors = []
  if (source.trim() && !target.trim()) errors.push('chuỗi rỗng')
  if (/[�⁇\u0000]/.test(target) || target !== target.normalize('NFC')) errors.push('Unicode')
  if (!same(source.match(tokens) ?? [],target.match(tokens) ?? [])) errors.push('biến, thẻ hoặc xuống dòng')
  const retained = target.match(terms) ?? []
  for (const term of source.match(terms) ?? []) {
    const i = retained.indexOf(term)
    if (i < 0) { errors.push('thiếu '+term); break }
    retained.splice(i,1)
  }
  try {
    if (!same(structure(message(source)),structure(message(target)))) errors.push('ICU')
  } catch { errors.push('cú pháp ICU') }
  return errors
}

export function check(en,vi,baseline) {
  const files = dir => sorted(readdirSync(dir).filter(f => f.endsWith('.json')))
  const errors = [], unchanged = [], hashes = {}
  let count = 0
  const read = (dir,f) => {
    const raw = readFileSync(join(dir,f),'utf8')
    const data = JSON.parse(raw)
    if (!data || Array.isArray(data) || typeof data !== 'object') throw Error(f+' sai định dạng')
    // Hub 4.0.4 files are flat dictionaries. JSON.parse alone drops duplicate keys.
    const strings = raw.match(/"(?:\\.|[^"\\])*"/g) ?? []
    if (strings.length > Object.keys(data).length*2) errors.push(f+' có khóa trùng hoặc cấu trúc lồng')
    return data
  }
  const sourceFiles = files(en), targetFiles = files(vi)
  for (const f of new Set([...sourceFiles,...targetFiles])) {
    if (!sourceFiles.includes(f) || !targetFiles.includes(f)) {
      errors.push(f+' khác danh sách tệp')
      continue
    }
    const a = read(en,f), b = read(vi,f)
    hashes[f] = createHash('sha256').update(JSON.stringify(a)).digest('hex')
    if (baseline && hashes[f] !== baseline[f]) errors.push(f+' nguồn tiếng Anh đã đổi')
    for (const k of new Set([...Object.keys(a),...Object.keys(b)])) {
      const id = f+' / '+k
      count++
      if (!Object.hasOwn(a,k) || !Object.hasOwn(b,k)) errors.push(id+' khác khóa')
      else {
        const err = issues(a[k],b[k])
        if (err.length) errors.push(id+' — '+err.join(', '))
        if (a[k] === b[k]) unchanged.push(id)
      }
    }
  }
  if (!count || (baseline && !same(sorted(Object.keys(baseline)),sourceFiles))) errors.push('Sai bộ tệp nguồn')
  return {errors,unchanged,hashes,count}
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [en = '.local/en', vi = 'vi'] = process.argv.slice(2).filter(a => !a.startsWith('--'))
  const result = check(en,vi,
    JSON.parse(readFileSync('source-hashes.json','utf8')))
  const {errors,unchanged,hashes,count} = result
  console.log(Object.keys(hashes).length,'tệp,',count,'khóa,',unchanged.length,'giữ nguyên,',errors.length,'lỗi')
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exitCode = 1
  } else if (process.argv.includes('--report')) {
    writeFileSync('unchanged.txt',unchanged.join('\n')+'\n')
  }
}
