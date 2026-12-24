import {readFileSync,writeFileSync} from 'node:fs'
const labels = {}
for (const [lang,path] of Object.entries({en:'.local/en',vi:'vi'})) {
  const source = JSON.parse(readFileSync(path+'/preferences.json','utf8'))
  labels[lang] = Object.fromEntries(Object.entries(source).filter(([k]) =>
    k.startsWith('APPEARANCE') || ['SETTINGS','LICENSE_MANAGEMENT','PROJECTS','EDITOR','TEMPLATES',
    'NOTIFICATIONS','SECURITY_PRIVACY','ADVANCED','ABOUT','NEW_USER_ONBOARDING','HIDE_GET_SET_UP_PAGE'].includes(k)))
}
const data = JSON.stringify(labels).replaceAll('<','\\u003c')
writeFileSync('preview.html',`<!doctype html>
<html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>VH Unity · Xem thử giao diện</title>
<style>
*{box-sizing:border-box}body{background:#101010;color:#eee;font:14px/1.5 "Segoe UI",sans-serif;margin:4vw auto;width:min(94%,960px)}
header,article,aside{padding:22px}header{border-bottom:1px solid #393939;font-size:23px;font-weight:600}
main{display:grid;grid-template-columns:224px minmax(0,1fr)}section{border:1px solid #444;border-radius:9px;background:#1b1b1b}
aside{border-right:1px solid #393939;padding:16px 9px}aside div{padding:7px 10px;margin:3px 0;border-radius:5px}
.active{background:#343434}h2{font-size:15px;margin:0 0 6px}p{color:#c2c2c2;margin:5px 0 12px}
label{display:block;padding:4px 0}hr{border:0;border-top:1px solid #333;margin:20px 0}
select{font:inherit;background:#222;color:#fff;border:1px solid #777;padding:6px;width:min(100%,266px);border-radius:5px}
select:focus{outline:2px solid #4199ef}input{accent-color:#449aff;margin:0 8px 0 0}
@media(max-width:680px){main{display:block}aside{display:none}article{padding:16px}}
</style>
<p>VH UNITY · Bản xem thử ngoại tuyến · Không thay đổi Unity Hub</p>
<section><header data-k="SETTINGS"></header><main><aside></aside><article>
<h2 data-k="APPEARANCE_COLOR_THEME"></h2><p data-k="APPEARANCE_COLOR_THEME_DESCRIPTION"></p>
<label><input type="radio" disabled><span data-k="APPEARANCE_COLOR_THEME_LIGHT"></span></label>
<label><input type="radio" checked disabled><span data-k="APPEARANCE_COLOR_THEME_DARK"></span></label>
<label><input type="radio" disabled><span data-k="APPEARANCE_COLOR_THEME_SYSTEM"></span></label><hr>
<h2 data-k="APPEARANCE_MENU_BAR_TRAY_WINDOWS"></h2><p data-k="APPEARANCE_MENU_BAR_DESCRIPTION"></p>
<label><input type="checkbox" disabled><span data-k="APPEARANCE_MENU_BAR_CLOSING_THE_HUB"></span></label>
<label><input type="checkbox" disabled><span data-k="APPEARANCE_MENU_BAR_UNITY_EDITOR_OPENS"></span></label><hr>
<h2 id="language" data-k="APPEARANCE_LANGUAGE_TITLE"></h2><p data-k="APPEARANCE_LANGUAGE_DESC"></p>
<select aria-labelledby="language"><option value="en">English</option><option value="vi" selected>Tiếng Việt</option></select>
<hr><h2 data-k="NEW_USER_ONBOARDING"></h2>
<label><input type="checkbox" disabled><span data-k="HIDE_GET_SET_UP_PAGE"></span></label>
</article></main></section>
<script>
const labels=${data}
const select=document.querySelector('select')
for(const k of ['LICENSE_MANAGEMENT','PROJECTS','EDITOR','TEMPLATES','APPEARANCE','NOTIFICATIONS','SECURITY_PRIVACY','ADVANCED','ABOUT']){
  const item=document.createElement('div')
  item.dataset.k=k
  if(k==='APPEARANCE') item.className='active'
  document.querySelector('aside').append(item)
}
function render(){
  const t=labels[select.value]
  document.documentElement.lang=select.value
  for(const el of document.querySelectorAll('[data-k]')){
    el.textContent=t[el.dataset.k].replace('{{menuBar}}',t.APPEARANCE_MENU_BAR_TRAY_WINDOWS)
    if(el.tagName==='H2') el.textContent=el.textContent[0].toUpperCase()+el.textContent.slice(1)
  }
}
select.onchange=render
render()
</script></html>`)
