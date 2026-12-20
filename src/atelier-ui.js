// R02: Atelier interface. Preserve R01 dialogue and all existing data-act logic.
const uiR02Art=/*DATA:uiR02Art*/null;
const r02Style=document.createElement('style');
r02Style.textContent=`
:root{--atelier-panel:url("${uiR02Art.panel}");--a-gold:#cfac73;--a-ink:#f5e9d2;--a-muted:#bba8ac;--a-dark:#231925;--a-edge:#9c77565c}
#world-map-button{display:none!important}
#life-window:not(:has(.cg-with-face)),#kira-panel{background:#100c18a8!important;backdrop-filter:blur(3px)!important}
#life-window:not(:has(.cg-with-face)) .life-shell,#kira-panel .kira-window{
 width:min(1360px,96vw)!important;height:92dvh!important;max-height:94dvh!important;box-sizing:border-box!important;
 padding:clamp(22px,4vh,45px) clamp(22px,4vw,65px) clamp(20px,3.8vh,42px)!important;
 border:none!important;border-radius:0!important;background:#291e29 var(--atelier-panel) center/100% 100% no-repeat!important;
 color:var(--a-ink)!important;box-shadow:0 18px 60px #0009!important;overflow:hidden!important}
#life-window:not(:has(.cg-with-face)) header,#kira-panel header{
 background:none!important;border:0!important;border-bottom:1px solid var(--a-edge)!important;min-height:38px!important;margin:0 0 10px!important;
 padding:0 0 9px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;font-size:clamp(19px,2.5vw,30px)!important;color:#f2d9a6!important}
#life-window:not(:has(.cg-with-face)) #life-close,#kira-close{
 width:44px!important;height:40px!important;min-height:40px!important;padding:0!important;background:linear-gradient(#725449,#382631)!important;
 color:#fce7c3!important;border:1px solid #d4b177!important;border-radius:7px!important;font-size:13px!important}
#life-window:not(:has(.cg-with-face)) #life-content{padding:0!important;overflow:auto}
#life-content:has(>.k-root){overflow:hidden!important}
.k-root{gap:clamp(8px,1.5vh,15px)!important;color:var(--a-ink)}
.k-root button,#kira-panel button:not(#kira-close),.r02-filter button,.r02-shop-tabs button{
 background:linear-gradient(#61443e,#342631)!important;border:1px solid #bd996b88!important;color:#f8e8ca!important;border-radius:5px!important;min-height:40px!important;
 box-shadow:inset 0 1px #efd4a025,0 2px 3px #0003;font-size:clamp(12px,1.5vw,16px)!important}
.k-root button:disabled,#kira-panel button:disabled{opacity:.38}
.k-root button.sel,.k-root button.selected,#kira-panel button[aria-selected=true],.r02-filter button[aria-pressed=true],.r02-shop-tabs button[aria-selected=true]{
 background:linear-gradient(#a17b49,#60432d)!important;border-color:#f1cb86!important;color:#fff6e0!important}
.k-tabs{gap:4px!important;border-bottom:1px solid var(--a-edge);padding:0 0 8px!important}
.k-tabs button{height:42px!important;min-width:88px;justify-content:center}
.k-cap{color:#e9c98c!important}
.k-split{grid-template-columns:minmax(0,1.55fr) minmax(240px,1fr)!important;gap:18px!important}
.k-grid{grid-template-columns:repeat(auto-fill,minmax(clamp(52px,7vw,83px),1fr))!important;gap:7px!important;padding:4px!important}
.k-root .k-slot,.k-slot.empty{border:1px solid #86694b80!important;border-radius:4px!important;background:radial-gradient(ellipse at 50% 60%,#4c3543,#211923 75%)!important;box-shadow:inset 0 0 9px #0007!important}
.k-root .k-slot.t2{border-color:#83a778!important}.k-root .k-slot.t3{border-color:#719ad2!important}.k-root .k-slot.t4{border-color:#b58cd5!important}.k-root .k-slot.t5{border-color:#e4be63!important}
.k-root .k-slot.sel{outline:2px solid #f2c779!important;outline-offset:1px;background:radial-gradient(#835d44,#3c2b31)!important}
.k-root .k-slot.empty{opacity:.58}
.k-detail,.k-rmain{background:linear-gradient(135deg,#211923c9,#402b3688)!important;border:1px solid var(--a-edge)!important;border-radius:6px!important;padding:clamp(12px,2vw,22px)!important;gap:12px!important}
.k-dhead{align-items:center!important;gap:14px!important}.k-dhead>.ki{width:clamp(62px,9vw,110px)!important;height:clamp(62px,9vw,110px)!important;background:#1a141e!important;border:1px solid var(--a-edge)!important;border-radius:5px!important}
.k-root h2{font-size:clamp(17px,2vw,25px)!important;color:#f6dca9!important;line-height:1.35}
.k-effect{font-size:clamp(13px,1.6vw,17px)!important;color:#e6d4c9!important;line-height:1.6!important}
.k-chips span{background:#c6a16d17!important;color:#e5c99d!important;border:1px solid #b28f6033;border-radius:4px!important;font-size:12px!important}
.k-actions{border-top:1px solid var(--a-edge);padding-top:12px}
.r02-filter,.r02-shop-tabs{display:flex;gap:5px;align-items:center;flex-wrap:wrap;flex:none}
.r02-filter button{min-height:32px!important;padding:4px 12px!important}
.r02-inventory .k-grid>[hidden]{display:none!important}
.r02-equip{display:grid;grid-template-columns:minmax(140px,31%) 1fr;flex:1;min-height:0;gap:16px}
.r02-hero{position:relative;min-height:0;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;background:radial-gradient(ellipse,#674b5e60,transparent 70%);border-right:1px solid var(--a-edge)}
.r02-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 4px 9px #0007)}
.r02-hero b{z-index:1;background:#221927df;border:1px solid var(--a-edge);padding:6px 22px;color:#f4d29a;font-size:18px}
.k-eqgrid{grid-template-columns:repeat(auto-fit,minmax(76px,1fr))!important;gap:8px!important;align-content:start}
.k-root .k-eq{background:radial-gradient(#4c3442,#211923)!important;border:1px solid #8b6a5277!important;border-radius:5px!important}
.k-root .k-eq.on{border-color:#c3a16c!important}.k-eq small{font-size:12px!important;color:#eddbc0!important}
.r02-trade .k-two{display:block!important;flex:1;min-height:0}
.r02-trade .k-two>section{height:100%;min-height:0;overflow:hidden}
.r02-trade .k-two>section[hidden]{display:none!important}
.r02-trade .k-two>section>h3{display:none}
.r02-trade .k-rows{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));align-content:start;gap:10px!important;padding:3px}
.r02-trade .k-row{display:grid!important;grid-template-columns:56px minmax(0,1fr);grid-template-rows:auto auto auto;align-items:center;gap:5px 9px!important;background:linear-gradient(135deg,#513848a0,#201823cc)!important;border:1px solid var(--a-edge);border-radius:6px!important;padding:10px!important}
.r02-trade .k-row>.ki{grid-row:1/3;width:56px!important;height:56px!important;object-fit:contain}
.r02-trade .k-row>div{grid-column:2;grid-row:1}.r02-trade .k-row b{font-size:14px!important;white-space:normal!important;line-height:1.25}
.r02-trade .k-price{grid-column:2;grid-row:2;color:#f6ce87!important}
.r02-trade .k-row>button{grid-row:3;min-width:0!important;width:100%;padding:4px!important}
.r02-trade .k-gold{margin-left:auto;font-size:18px}
.r02-shop-tabs{border-bottom:1px solid var(--a-edge);padding-bottom:9px}
.r02-shop-tabs button{min-width:100px}
.k-craft{grid-template-columns:minmax(180px,42%) 1fr!important;gap:15px!important}
.k-rmain .k-ract{background:#291e29!important;bottom:-5px!important}
.k-root input,.k-root select{background:#211923!important;border:1px solid var(--a-edge)!important;color:var(--a-ink)!important}
.k-root .k-row:not(.r02-trade .k-row){background:#30242fb0!important;border:1px solid #ac855233!important}
#kira-panel nav{display:flex!important;flex-wrap:wrap;gap:5px!important;padding:0 0 10px!important;border-bottom:1px solid var(--a-edge)}
#kira-panel nav button{padding:5px 15px!important;min-height:40px!important}
#kira-status-pane:not([hidden]){display:grid!important;grid-template-columns:minmax(130px,29%) minmax(0,1fr);gap:20px;flex:1;min-height:0}
#kira-status-pane .r02-status-info{overflow:auto;min-height:0;display:flex;flex-direction:column;gap:12px}
#kira-panel h2.r02-heading{display:block!important;margin:0!important;color:#e9c891;font-size:16px;font-weight:600;letter-spacing:.06em;border-bottom:1px solid var(--a-edge);padding-bottom:7px}
#kira-stat-grid{grid-template-columns:repeat(auto-fit,minmax(78px,1fr))!important;gap:6px!important}
#kira-stat-grid>div{background:#241a26b8!important;border:1px solid var(--a-edge)!important;border-radius:5px!important;min-height:70px}
#kira-stat-grid>div b{color:#f3d397!important;font-size:20px!important}
#kira-skill-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}
#kira-skill-grid>div{background:#241a26b8!important;border:1px solid #b38e6238!important;border-radius:4px!important;padding:6px!important}
#kira-skill-grid progress{accent-color:#d0ac70!important}
#kira-save-pane:not([hidden]){overflow:auto;flex:1}
#kira-menu{background-color:#271c2b!important;border:2px solid #d6b476!important;border-radius:50%!important;overflow:hidden!important;box-shadow:0 2px 8px #0009!important}
#kira-menu.r02-portrait-ready{background-image:var(--r02-hud-kira)!important;background-size:125% auto!important;background-position:center 14%!important}
#kira-hud{left:79px!important;top:12px!important;width:clamp(162px,18vw,245px)!important;padding:7px 11px!important;background:linear-gradient(100deg,#302430f5,#211a25e6)!important;border:1px solid #ccad73!important;border-radius:4px!important;box-shadow:0 3px 10px #0007!important}
#kira-hud .kira-name{font-size:12px!important;height:auto!important;line-height:15px!important;color:#f6dfb0!important;display:flex!important}
#kira-hud .kira-name b{font-size:11px!important}
#kira-hud .kira-bar{grid-template-columns:14px 1fr 54px!important;gap:4px!important}
#kira-hud .kira-bar output{display:block!important;font-size:9px!important;text-align:right;color:#f5dfc1!important}
#kira-hud .kira-bar progress{height:8px!important;border-radius:2px!important}
#kira-hud #kira-fatigue{display:none!important}
#life-bag,#life-journal{border:1px solid #d2ad73!important;background-color:#30222f!important;border-radius:7px!important;box-shadow:0 3px 8px #0007!important}
#nav-box{border:2px solid #d8b87d!important;background:#261b28!important;box-shadow:0 3px 10px #0008!important}
#district,#kira-date,#kira-time,#kira-gold{background:#291e2cdb!important;border-color:#b78d5c85!important;color:#f3dab0!important;border-radius:4px!important}
@media(max-height:520px){#life-window:not(:has(.cg-with-face)) .life-shell,#kira-panel .kira-window{height:97dvh!important;padding:17px 26px!important}#life-window:not(:has(.cg-with-face)) header,#kira-panel header{min-height:32px!important;padding-bottom:4px!important;margin-bottom:5px!important}.k-tabs button{height:34px!important;min-height:34px!important}.k-root button{min-height:34px!important}.k-split{grid-template-columns:minmax(0,1.45fr) minmax(205px,1fr)!important}.k-grid{grid-template-columns:repeat(auto-fill,minmax(53px,1fr))!important}.r02-trade .k-rows{grid-template-columns:repeat(auto-fit,minmax(155px,1fr))}.r02-filter button{min-height:28px!important}.r02-trade .k-row{padding:6px!important}}
`;
document.head.append(r02Style);
// Delete the player-facing world map button; preserve internal quest navigation and minimap.
const r02WorldButton=document.getElementById('world-map-button');if(r02WorldButton){r02WorldButton.onclick=null;r02WorldButton.remove();}
const r02Hero=()=>{const p=document.createElement('div');p.className='r02-hero';const i=document.createElement('img');i.alt='키라';i.src=vnArtPortraits['cg-Kira-normal']||'';p.append(i);const b=document.createElement('b');b.textContent='키라';p.append(b);return p;};
const r02Main=main;main=async function(){const r=await r02Main();const art=vnArtPortraits['cg-Kira-normal'];if(art){document.documentElement.style.setProperty('--r02-hud-kira','url("'+art+'")');$('kira-menu').classList.add('r02-portrait-ready');const h=document.querySelector('#kira-status-pane .r02-hero img');if(h)h.src=art;}return r;};
const r02StatusPane=$('kira-status-pane'),r02StatusInfo=document.createElement('div');r02StatusInfo.className='r02-status-info';
const r02StatGrid=$('kira-stat-grid'),r02SkillGrid=$('kira-skill-grid'),r02SkillHeading=r02StatusPane.querySelector('h2');r02SkillHeading.classList.add('r02-heading');
const r02StatHeading=document.createElement('h2');r02StatHeading.className='r02-heading';r02StatHeading.textContent='캐릭터 능력치';
r02StatusInfo.append(r02StatHeading,r02StatGrid,r02SkillHeading,r02SkillGrid);r02StatusPane.replaceChildren(r02Hero(),r02StatusInfo);
const r02MenuNav=$('kira-panel').querySelector('nav');for(const [label,action] of [['소지품',()=>renderBag('bag')],['장비',()=>renderBag('equipment')],['의뢰',()=>renderJournal()]]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{coreClose();action();};r02MenuNav.insertBefore(b,$('kira-tab-save'));}
let r02Filter='전체',r02BagMode='';
const r02Bag=renderBag;renderBag=function(mode='bag'){
 if(mode!==r02BagMode){r02BagMode=mode;r02Filter='전체';}
 r02Bag(mode);if(lifeView!==mode)return;
 const root=lifeContent.querySelector('.k-root');if(!root)return;root.classList.add('r02-inventory');
 if(mode==='equipment'){const eq=root.querySelector('.k-eqgrid');if(eq){const box=document.createElement('div');box.className='r02-equip';eq.replaceWith(box);box.append(r02Hero(),eq);}return;}
 const bag=mode==='storage'?core.storage:core.inventory,grid=root.querySelector('.k-grid'),split=root.querySelector('.k-split');if(!grid||!split)return;
 const bar=document.createElement('div');bar.className='r02-filter';const cats=['전체',...new Set(bag.map(x=>ITEM_DATA[x.id]?.cat).filter(Boolean))];if(!cats.includes(r02Filter))r02Filter='전체';
 const apply=()=>{for(const b of bar.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.category===r02Filter));for(const el of grid.children){const m=el.dataset.act?.match(/^select:(\d+)$/);el.hidden=r02Filter!=='전체'&&(!m||ITEM_DATA[bag[+m[1]]?.id]?.cat!==r02Filter);}};
 for(const c of cats){const b=document.createElement('button');b.textContent=c;b.dataset.category=c;b.onclick=()=>{r02Filter=c;apply();};bar.append(b);}split.before(bar);apply();
 const detail=root.querySelector('.k-detail');if(detail&&!detail.children.length){const h=document.createElement('h2');h.textContent='소지품';const p=document.createElement('p');p.className='k-effect';p.textContent='아이템을 선택하면 상세 정보가 표시됩니다.';detail.append(h,p);}
};
let r02TradeTab=0,r02TradeNPC=-1;
const r02Shop=renderShop;renderShop=function(n){if(n!==r02TradeNPC||lifeView!=='shop'){r02TradeNPC=n;r02TradeTab=0;}r02Shop(n);if(lifeView!=='shop')return;const root=lifeContent.querySelector('.k-root');if(!root)return;const sections=[...root.querySelectorAll('.k-two>section')],gold=root.querySelector('.k-gold');if(sections.length!==2)return;root.classList.add('r02-trade');const bar=document.createElement('nav');bar.className='r02-shop-tabs';const apply=()=>{sections.forEach((s,i)=>s.hidden=i!==r02TradeTab);bar.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-selected',String(i===r02TradeTab)));};['구입','판매'].forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{r02TradeTab=i;apply();};bar.append(b);});if(gold)bar.append(gold);root.prepend(bar);apply();};
