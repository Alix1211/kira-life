const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),os=require('node:os')
process.chdir(path.join(__dirname,'..'))
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r','')
const json=p=>JSON.parse(read(p)),offline=process.argv.includes('--offline')
const portraits=json('data/portrait-files.json'),people=json('data/portraits.json')
for(const row of Object.values(people))for(const id of Object.values(row))if(!portraits[id])throw Error(id)
for(const name of ['quests','personal','hidden']){
 const rows=json('data/'+name+'.json')
 for(const [key,row] of Object.entries(rows))if(!row.title||(row.lines?(!Array.isArray(row.lines)||row.lines.some(l=>typeof l!=='string')):typeof row.text!=='string'))throw Error(key)
}
const ids=json('src/order.json')
let js=ids.map(id=>!offline&&id==='preview'?'const vaultMode=0;':read('src/'+id+'.js')).join('\n')
if(!offline)js=js.replaceAll("'KiraVillage76836'","'KiraAlchemyLife'")
js=js.replace(/\/\*DATA:(\w+)\*\/null/g,(_,k)=>JSON.stringify(json('data/'+k+'.json')).replaceAll('<','\\u003c'))
for(const id of ['KI','KS'])js=js.replace('/*'+id+'*/',()=>read('vendor/'+id+'.js'))
let html=read('src/page.html').replace('<!--LIBS-->',()=>read('vendor/importmap.html'))
let count=0
html=html.replace(/<script id="([^"]+)" type="application\/octet-stream" data-n="(\d+)"><\/script>/g,(tag,id,n)=>{
 const file=portraits[id]||'assets/'+n+'.bin'
 if(!/^assets\/([0-9]+\.bin|portraits\/[\w-]+\.png)$/.test(file)||!fs.statSync(file).size)throw Error(file)
 count++
 return offline?tag.replace('</script>',()=>fs.readFileSync(file).toString('base64')+'</script>'):tag.replace('data-n=', 'data-file="'+file+'" data-n=')
})
if(count!==277)throw Error('asset count '+count)
for(const [id,file] of Object.entries(json('data/interiors.json'))){if(!/^assets\/interiors\/[\w-]+\.png$/.test(file)||!fs.statSync(file).size)throw Error(file);if(offline)html=html.replace('</body>',()=>'<script id="vn-bg-'+id+'" type="application/octet-stream">'+fs.readFileSync(file).toString('base64')+'</script></body>');}
for(const name of ["vn-portraits-1","vn-portraits-2","vn-portraits-3","vn-rooms-1","vn-rooms-2","vn-rooms-3"]){const data=read('data/'+name+'.json');JSON.parse(data);if(offline)html=html.replace('</body>',()=>'<script id="'+name+'" type="application/json">'+data.replaceAll('<','\\u003c')+'</script></body>');}
if(offline)js=js.replace(/async function assetBytes\(el\)\{[^\n]+/,"async function assetBytes(el){const s=el.textContent.trim();return Uint8Array.fromBase64?Uint8Array.fromBase64(s).buffer:Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer}")
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kira-build-'))
try{const file=path.join(tmp,'game.mjs');fs.writeFileSync(file,js);cp.execFileSync(process.execPath,['--check',file],{stdio:'inherit'})}finally{fs.rmSync(tmp,{recursive:true,force:true})}
html=html.replace('/*GAME*/',()=>js)
const out=offline?'dist/Kira-Play.html':'index.html'
if(offline)fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync(out,html)
console.log(out,count,'assets',Object.keys(portraits).length,'portraits')

