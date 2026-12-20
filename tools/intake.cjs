const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const input=path.resolve(process.argv[2]||'.'),apply=process.argv.includes('--apply')
process.chdir(path.join(__dirname,'..'))
const load=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))
const write=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n')
const file=path.basename(input)
if(file.endsWith('.png')){
 const id=file.slice(0,-4),index='data/portrait-files.json',files=load(index)
 assert(/^cg-[a-zA-Z0-9_-]+$/.test(id)&&Object.hasOwn(files,id),'Unknown portrait ID')
 const b=fs.readFileSync(input)
 assert(b.length<12*1024*1024&&b.subarray(0,8).toString('hex')==='89504e470d0a1a0a'&&b.toString('ascii',12,16)==='IHDR'&&b[25]===6,'Expected RGBA PNG under 12 MiB')
 const w=b.readUInt32BE(16),h=b.readUInt32BE(20)
 assert(w>0&&h>0&&w*h<=16777216)
 console.log(id,w,h,'Review transparency and framing before approval.')
 if(apply){fs.mkdirSync('assets/portraits',{recursive:true});files[id]='assets/portraits/'+file;fs.writeFileSync(files[id],b);write(index,files)}
}else{
 const {table,id,changes}=load(input)
 assert(['quests','personal','hidden','daily'].includes(table)&&typeof id==='string')
 const target='data/'+table+'.json',db=load(target)
 assert(Object.hasOwn(db,id)&&Object.keys(changes).length>0)
 for(const [k,v] of Object.entries(changes)){
  assert(['title','goal','lines','end','text'].includes(k)&&Object.hasOwn(db[id],k))
  const ok=t=>typeof t==='string'&&t.trim()&&t.length<1400&&!/[<>]/.test(t)
  assert(Array.isArray(db[id][k])?Array.isArray(v)&&v.length>0&&v.length<=120&&v.every(ok):ok(v))
  console.log(table,id,k,JSON.stringify(db[id][k]),'=>',JSON.stringify(v));db[id][k]=v
 }
 if(apply)write(target,db)
}
console.log(apply?'Applied locally. Rebuild and review the diff.':'Dry run only.')
