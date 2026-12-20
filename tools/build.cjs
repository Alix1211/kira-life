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

for(const id of ['KI','KS'])js=js.replace('/*'+id+'*/',()=>read('vendor/'+id+'.js'))
let html=read('src/page.html').replace('<!--LIBS-->',()=>read('vendor/importmap.html'))
const {createHash}=require('node:crypto'),{gzipSync,gunzipSync}=require('node:zlib')
const hash=b=>createHash('sha256').update(b).digest('hex')
const packs={},faces={},rooms={}
for(const kind of ['portraits','rooms'])for(let i=1;i<=3;i++){
 const name='vn-'+kind+'-'+i
 const data=json('data/'+name+'.json')
 Object.assign(kind==='portraits'?faces:rooms,data)
 packs[name]=JSON.stringify(data)
}
for(const row of Object.values(people))if(!faces[row.normal]?.startsWith('data:image/webp;base64,'))throw Error('Missing portrait '+row.normal)
const interiors=json('data/interiors.json')
for(const id of Object.keys(interiors))if(rooms[id])delete interiors[id]
js=js.replace(/\/\*DATA:(\w+)\*\/null/g,(_,k)=>JSON.stringify(k==='interiors'?interiors:json('data/'+k+'.json')).replaceAll('<','\\u003c'))
const outDir='dist/web'
const files=new Map(),sources=new Map()
function publish(file,b){
 if(offline)return
 files.set(file,b)
}
const seen=new Map(),skipped=new Set(),included=new Set()
const pattern=/<script id="([^"]+)" type="application\/octet-stream" data-n="(\d+)"><\/script>/g
html=html.replace(pattern,(tag,id,n)=>{
 if(Object.hasOwn(portraits,id)){skipped.add(id);return ''}
 if(!id.startsWith('asset-')||included.has(id))throw Error(id)
 // Only the retired furnishWorkshop references this candle.
 if(id==='asset-room-candle'&&!js.replace(/async function furnishWorkshop\([\s\S]*?(?=async function furnishPub)/,'').includes('room-candle')&&js.match(/furnishWorkshop/g)?.length===1)return ''
 included.add(id)
 const b=fs.readFileSync('assets/'+n+'.bin')
 if(!b.length)throw Error(id)
 const digest=hash(b)
 if(seen.has(digest))return tag.replace('data-n="'+n+'"','data-alias="'+seen.get(digest)+'"')
 seen.set(digest,id)
 let bytes=b
 if(id==='asset-r12-pottery'&&digest==='c1f29bfd824c8b79d6da6b0c5bf20f1904d42a6bab03f94cf3b4231ce2f5246b'){
  bytes=fs.readFileSync('assets/optimized/pottery.bin')
  if(hash(bytes)!=='b42cde096a0d2611a0ef1fbe889fc1984e0e10a04b349f4b1428c68268106d31')throw Error(id)
 }
 const gz=gzipSync(bytes,{level:9}),zip=!(offline&&process.argv.includes("--compat"))&&gz.length<bytes.length*.98
 if(zip&&!gunzipSync(gz).equals(bytes))throw Error(id)
 const payload=zip?gz:bytes,file='assets/packed/'+hash(payload).slice(0,24)+'.bin'
 sources.set(file,bytes===b?'assets/'+n+'.bin':'assets/optimized/pottery.bin')
 publish(file,payload)
 return tag.replace('data-n="'+n+'"',(zip?'data-gzip="1" ':'')+(offline?'':'data-file="'+file+'"')).replace('</script>',(offline?payload.toString('base64'):'')+'</script>')
})
if(skipped.size!==Object.keys(portraits).length||!included.has('asset-kira-home')||html.includes('data-n="'))throw Error('Invalid asset registry')
function embed(id,type,data){
 html=html.replace('</body>',()=>'<script id="'+id+'" type="'+type+'">'+data+'</script></body>')
}
for(const [id,file] of Object.entries(interiors)){
 if(!/^assets\/interiors\/[\w-]+\.png$/.test(file))throw Error(file)
 const bytes=fs.readFileSync(file)
 if(offline)embed('vn-bg-'+id,'application/octet-stream',bytes.toString('base64'))
 else publish(file,bytes)
}
for(const [name,data] of Object.entries(packs)){
 if(offline)embed(name,'application/json',data.replaceAll('<','\\u003c'))
 else publish('data/'+name+'.json',Buffer.from(data))
}

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kira-build-'))
try{const file=path.join(tmp,'game.mjs');fs.writeFileSync(file,js);cp.execFileSync(process.execPath,['--check',file],{stdio:'inherit'})}finally{fs.rmSync(tmp,{recursive:true,force:true})}
html=html.replace('/*GAME*/',()=>js)
if(offline){
 fs.mkdirSync('dist',{recursive:true})
 fs.writeFileSync('dist/Kira-Play.html',html)
}else{
 publish('index.html',Buffer.from(html))
 for(const [file,b] of files){
  const dest=path.join(outDir,file)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,b)
 }
 // Keep a fresh checkout playable even without generated dist files.
 const root=html.replace(/(?:data-gzip="1" )?data-file="(assets\/packed\/[^"]+)"/g,(_,file)=>'data-file="'+sources.get(file)+'"')
 fs.writeFileSync('index.html',root)
}
console.log(offline?'offline':'web',included.size,'ids',seen.size,'unique',skipped.size,'legacy portraits excluded',Buffer.byteLength(html),'HTML bytes')
