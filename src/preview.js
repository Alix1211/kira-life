const vaultLaunch=document.createElement('dialog');
vaultLaunch.id='vaultLaunch';
vaultLaunch.innerHTML=`<style>
#vaultLaunch{color:#f8e5b9;background:radial-gradient(ellipse at 70% 0,#284744,#16262b 53%,#101820);border:1px solid #947446;padding:clamp(16px,4vw,34px);box-shadow:0 24px 80px #000b, inset 0 0 0 5px #121d21,inset 0 0 0 6px #977d5150;border-radius:12px;width:min(530px,94vw);box-sizing:border-box;font-family:system-ui;max-height:95dvh;overflow:auto;touch-action:pan-y}
#vaultLaunch::backdrop{background:#081617ee}#vaultLaunch small{color:#b8c5a9;letter-spacing:3px;font-weight:600}#vaultLaunch h2{color:#ffeccc;font:700 28px serif;margin:12px 0}#vaultLaunch p{font:13px/1.65 system-ui;color:#bfd1cb;margin:8px 0 18px}
#vaultLaunch section{display:grid;gap:7px;grid-template-columns:1fr 1fr}
#vaultLaunch button{position:static;color:#ede4cf;font:600 clamp(12px,2.9vw,15px) system-ui;text-align:left;padding:11px 8px;background:#182829;border:1px solid #64817972;border-radius:6px;cursor:pointer;box-shadow:none;width:100%;height:auto;min-width:0;min-height:0;transform:none;touch-action:pan-y}
#vaultLaunch button:hover,#vaultLaunch button:focus{background:#39574f;border-color:#fbcc74}#vaultLaunch em{font:600 12px monospace;color:#e7b975;margin-right:8px}
#vaultLaunch .town{background:#ecbd79;text-align:center;color:#292417;margin-top:14px}
</style><small>키라의 숲속 공방 · 낚시 R01.3</small><h2>숲과 물가 · 던전</h2><p>던전 미리보기 · 불꽃탄 / 서리탄 / 연쇄 번개 · MP 소모 없음 미리보기 진행은 본편과 분리됩니다.<br>스킬 장착에서 검 1개와 마법 1개 선택 · 버튼을 누르면 즉시 발동</p><section></section><button class="town">마을에서 본편 시작하기</button>`;
document.body.append(vaultLaunch);
const vaultMode=await new Promise(resolve=>{
 const fishEntry=document.createElement('button');fishEntry.textContent='은물내 · 낚시 연습';fishEntry.style.gridColumn='1/-1';fishEntry.onclick=()=>{fishPractice=true;resolve('river')};vaultLaunch.querySelector('section').append(fishEntry);
 const homeEntry=document.createElement('button');homeEntry.textContent='키라의 집 · 실내 미리보기';homeEntry.style.cssText='grid-column:1/-1;text-align:center;background:#624433';homeEntry.onclick=()=>resolve('workshop');vaultLaunch.querySelector('section').append(homeEntry);
 for(const id of [...groveIDs,'river','lake']){
  const b=document.createElement('button');b.textContent=fieldPlans[id].label;b.style.background='#285347';b.onclick=()=>resolve(id);vaultLaunch.querySelector('section').append(b);
 }
 for(let i=1;i<=12;i++){
  const btn=document.createElement('button');btn.innerHTML='<em>B'+String(i).padStart(2,'0')+'</em>'+(i===1?'이끼 낀 회랑':deepById.get(deepId(i)).name);
  btn.onclick=()=>resolve(i);vaultLaunch.querySelector('section').append(btn);
 }
 vaultLaunch.querySelector('.town').onclick=()=>resolve(0);
 vaultLaunch.oncancel=e=>e.preventDefault();vaultLaunch.showModal();window.kiraBoot.menu();
});
vaultLaunch.close();vaultLaunch.remove();
if(fishPractice)status.textContent='은물내를 불러오는 중…';else if(vaultMode==='workshop')status.textContent='공방을 불러오는 중…';else if(typeof vaultMode==='string')status.textContent='숲을 불러오는 중…';else if(vaultMode)status.textContent='지하 '+vaultMode+'층을 불러오는 중…';

