// Experimental daily-balance policy. Not loaded by the game.
const TASKS={
 gather:{name:'채집',target:6},wood:{name:'벌목',target:3},mine:{name:'채광',target:3},
 farm:{name:'농업',target:2},fish:{name:'낚시',target:2},hunt:{name:'수렵',target:2},
 alchemy:{name:'연금술 제작',target:2},craft:{name:'가공·제작',target:3},
 sword:{name:'검술 전투',target:4},magic:{name:'마법 전투',target:3},order:{name:'주문 납품',target:1}
};
const SHOP=[
 {id:'bait',item:'P15',n:5,price:4,limit:1,need:'fish'},
 {id:'water',item:'A02',n:6,price:4,limit:1,need:'gather'},
 {id:'herbs',item:'A01',n:6,price:5,limit:1,need:'alchemy'},
 {id:'clay',item:'A05',n:4,price:5,limit:1,need:'craft'},
 {id:'potion',item:'P09',n:2,price:6,limit:1,need:'sword'},
 {id:'tea',item:'P133',n:2,price:6,limit:1,need:'craft'}
];
function fresh(){return {v:1,balance:0,lastDate:'',attendance:0,history:[],day:null};}
const clone=x=>JSON.parse(JSON.stringify(x));
function assertDayKey(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||new Date(s+'T00:00:00Z').toISOString().slice(0,10)!==s)throw Error('invalid date');}
function openDay(state,date,available){
 assertDayKey(date);if(state.lastDate&&date<state.lastDate)return {ok:false,reason:'clock rollback'};
 if(state.lastDate===date)return {ok:true,day:state.day};
 if(state.day){state.history.push({date:state.day.date,activity:{...state.day.activity},assigned:state.day.tasks.map(t=>t.k)});state.history=state.history.slice(-7);}
 const kinds=[...new Set(available)].filter(k=>TASKS[k]);
 const score=k=>state.history.reduce((a,d)=>a+Math.min(2,(d.activity[k]||0)/TASKS[k].target),0);
 const exposure=k=>state.history.reduce((a,d)=>a+(d.assigned?.includes(k)?1:0),0);
 // Prefer neglected activities, but prevent yesterday's assignments from generating a permanent favorite.
 const pool=kinds.filter(k=>exposure(k)<3),eligible=pool.length>=Math.min(3,kinds.length)?pool:kinds;
 const weak=[...eligible].sort((a,b)=>score(a)-score(b)||exposure(a)-exposure(b)||a.localeCompare(b));
 const chosen=weak.slice(0,Math.min(2,eligible.length));
 const familiar=[...eligible].filter(k=>!chosen.includes(k)).sort((a,b)=>score(b)-score(a)||exposure(a)-exposure(b)||a.localeCompare(b));
 if(familiar.length)chosen.push(familiar[0]);
 state.lastDate=date;state.day={date,attendance:false,allClaimed:false,tasks:chosen.map(k=>({k,n:0,target:TASKS[k].target,claimed:false})),activity:{},usedEvents:[],purchases:{},rerolled:false};
 return {ok:true,day:state.day};
}
function attendance(state){const d=state.day;if(!d||d.attendance)return 0;d.attendance=true;state.attendance++;const amount=2+(state.attendance%7===0?5:0);state.balance+=amount;return amount;}
function record(state,key,eventId,n=1){
 const d=state.day;if(!d||!TASKS[key]||typeof eventId!=='string'||!eventId||d.usedEvents.includes(eventId)||!Number.isInteger(n)||n<1)return false;
 d.usedEvents.push(eventId);d.activity[key]=(d.activity[key]||0)+n;
 const task=d.tasks.find(t=>t.k===key);if(task)task.n=Math.min(task.target,task.n+n);return true;
}
function claim(state,key){const t=state.day?.tasks.find(t=>t.k===key);if(!t||t.claimed||t.n<t.target)return 0;t.claimed=true;state.balance+=2;return 2}
function claimAll(state){const d=state.day;if(!d||d.allClaimed||d.tasks.length!==3||!d.tasks.every(t=>t.claimed))return 0;d.allClaimed=true;state.balance+=2;return 2}
function reroll(state,key,available){const d=state.day,t=d?.tasks.find(x=>x.k===key);if(!t||d.rerolled||t.claimed)return false;const options=available.filter(k=>TASKS[k]&&!d.tasks.some(x=>x.k===k));if(!options.length)return false;const k=options[0];Object.assign(t,{k,target:TASKS[k].target,n:Math.min(TASKS[k].target,d.activity[k]||0),claimed:false});d.rerolled=true;return true;}
function buy(state,id,available,grant){const d=state.day,row=SHOP.find(x=>x.id===id);if(!d||!row||!available.includes(row.need)||state.balance<row.price||(d.purchases[id]||0)>=row.limit)return false;if(!grant(row.item,row.n))return false;state.balance-=row.price;d.purchases[id]=(d.purchases[id]||0)+1;return true}
function scenario(days,complete){
 const s=fresh(),all=Object.keys(TASKS),counts={};
 for(let i=0;i<days;i++){const date=new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);openDay(s,date,all);attendance(s);
  if(complete){for(const t of s.day.tasks){counts[t.k]=(counts[t.k]||0)+1;for(let k=0;k<t.target;k++)record(s,t.k,date+':'+t.k+':'+k);claim(s,t.k);}claimAll(s);}
 }return {balance:s.balance,attendance:s.attendance,assigned:counts}
}
function test(){
 const a=fresh(),available=['gather','alchemy','craft'];openDay(a,'2027-01-01',available);
 const check=(v,m)=>{if(!v)throw Error(m)};
 check(a.day.tasks.length===3&&a.day.tasks.every(t=>available.includes(t.k)),'locked task assigned');
 check(attendance(a)===2&&attendance(a)===0,'duplicate attendance');
 const t=a.day.tasks[0];record(a,t.k,'1',t.target);check(!record(a,t.k,'1',t.target),'duplicate event');check(claim(a,t.k)===2&&claim(a,t.k)===0,'duplicate claim');
 const b=a.balance;check(!buy(a,'water',available,()=>false)&&a.balance===b,'full inventory charge');check(buy(a,'water',available,()=>true)&&a.balance===b-4,'valid buy');
 check(!buy(a,'water',available,()=>true),'daily limit');
 openDay(a,'2027-01-01',available);check(a.day.attendance,'same date reset');
 check(!openDay(a,'2026-12-31',available).ok,'clock rollback');
 openDay(a,'2027-01-03',available);check(attendance(a)===2,'missed day penalty');
 const daily=scenario(30,true),login=scenario(30,false);
 check(daily.balance===320&&login.balance===80,'30 day totals');
 return {tests:'PASS',daily,login,note:'Policy scenario, not integrated game telemetry; all tasks completed assumes player chooses them.'}
}
module.exports={TASKS,SHOP,fresh,openDay,attendance,record,claim,claimAll,reroll,buy,test};
if(require.main===module)console.log(JSON.stringify(test(),null,2));
