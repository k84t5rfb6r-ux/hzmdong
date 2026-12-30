// Shared by the CLI and offline installer. Never execute the selected HTML.
const fs=require('node:fs'),path=require('node:path')
function install(html,script){
 if(/id=["']saveMenu["']|HzmSave|mods\/save\.js/.test(html))throw Error('这个文件里已经有存档功能。')
 const end=html.toLowerCase().lastIndexOf('</body>')
 if(end<0)throw Error('没有找到完整的游戏网页。')
 const missing=['syncHouse','fresh','showOverlay','pageArt','fingers','drag','timer','press'].filter(k=>!html.includes(k))
 if(missing.length)throw Error('这个版本需要手动适配。缺少 '+missing.join('、'))
 return html.slice(0,end)+'<script>\n'+script+'\n</scr'+'ipt>\n'+html.slice(end)
}
const script=fs.readFileSync(path.resolve(__dirname,'../mods/save.js'),'utf8')
const [source,target]=process.argv.slice(2)
if(!source||!target)throw Error('Usage: node tools/install-save.cjs input.html new-file.html OR --installer installer.html')
if(source==='--installer'){
 const template=fs.readFileSync(path.join(__dirname,'installer.html'),'utf8')
 const data=template.replace('/*INSTALL*/',()=>install.toString()).replace('/*SOURCE*/',()=>JSON.stringify(script).replace(/</g,'\\u003c'))
 fs.writeFileSync(target,data)
}else fs.writeFileSync(target,install(fs.readFileSync(source,'utf8'),script),{flag:'wx'})
console.log('Created',target)
