const fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict')
const input=fs.readFileSync('assets/277.bin')
const model=JSON.parse(input)
async function run(){
 for(const image of model.images){
  const png=Buffer.from(image.uri.split(',')[1],'base64')
  const webp=await sharp(png).webp({lossless:true,effort:6}).toBuffer()
  const decode=b=>sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const a=await decode(png),b=await decode(webp)
  assert.deepEqual(a.info,b.info)
  assert(a.data.equals(b.data),'Texture pixels changed')
  console.log(a.info.width,a.info.height,png.length,webp.length)
  if(webp.length<png.length){
   image.uri='data:image/webp;base64,'+webp.toString('base64')
   if(image.mimeType)image.mimeType='image/webp'
  }
 }
 fs.mkdirSync('assets/optimized',{recursive:true})
 fs.writeFileSync('assets/optimized/pottery.bin',JSON.stringify(model))
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
