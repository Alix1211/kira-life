const fs=require('node:fs'),assert=require('node:assert/strict'),z=require('node:zlib')
process.chdir(require('node:path').join(__dirname,'..'))
const read=p=>fs.readFileSync(p,'utf8')
const registry=html=>new Map([...html.matchAll(/<script id="([^"]+)" type="application\/octet-stream"([^>]*)>([^<]*)<\/script>/g)].map(([,id,attrs,data])=>[id,{attrs,data}]))
const source=registry(read('src/page.html')),root=registry(read('index.html'))
const web=registry(read('dist/web/index.html')),offline=registry(read('dist/Kira-Play.html'))
const legacy=require('../data/portrait-files.json')
const unique=new Set()
let aliases=0
for(const [id,{attrs}] of source){
 if(Object.hasOwn(legacy,id)){
  for(const r of [root,web,offline])assert(!r.has(id),id)
  continue
 }
 if(id==='asset-room-candle'&&!web.has(id))continue
 const n=attrs.match(/data-n="(\d+)"/)[1]
 const original=fs.readFileSync('assets/'+n+'.bin')
 const resolve=r=>{
  const row=r.get(id),alias=row.attrs.match(/data-alias="([^"]+)"/)?.[1]
  return alias?r.get(alias):row
 }
 if(web.get(id).attrs.includes('data-alias'))aliases++
 const unpack=(r,prefix)=>{
  const {attrs,data}=resolve(r),file=attrs.match(/data-file="([^"]+)"/)?.[1]
  if(r===web)unique.add(file)
  const b=data?Buffer.from(data,'base64'):fs.readFileSync(prefix+file)
  return attrs.includes('data-gzip')?z.gunzipSync(b):b
 }
 const bytes=unpack(web,'dist/web/')
 assert(bytes.equals(unpack(root,''))&&bytes.equals(unpack(offline,'')),id)
 if(id==='asset-r12-pottery'){
  const strip=b=>{const m=JSON.parse(b);for(const i of m.images){delete i.uri;delete i.mimeType}return m}
  assert.deepEqual(strip(bytes),strip(original))
 }else assert(bytes.equals(original),id)
}
console.log('Verified',unique.size,'unique payloads and',aliases,'aliases across three builds')
