const fs=require('node:fs'),assert=require('node:assert/strict');
const j=JSON.parse(fs.readFileSync('data/items.json','utf8'));
const roots={"2":["P01"],"3":["P03","P05"],"5":["P09"],"10":["P22"],"17":["P55","P56"],"20":["P59"],"22":["P62"],"24":["P63"],"26":["P79"],"44":["P116"]};
let recipes=0,dependencies=0;
for(const i of Object.values(j))if(i.inp){recipes++;assert(i.v*i.out>=Object.entries(i.inp).reduce((n,[k,v])=>n+j[k].v*v,0),i.id);}
for(const [m,ids] of Object.entries(roots)){const seen=new Set();function walk(id){if(seen.has(id))return;seen.add(id);const i=j[id];assert(i,id);if(!i.inp)return;dependencies++;assert(i.gate<=+m,'M'+m+' '+id);Object.keys(i.inp).forEach(walk);}ids.forEach(walk);}
console.log({recipes,dependencies,scope:'price and story recipe dependency checks; not continuous play'});
