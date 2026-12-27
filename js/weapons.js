// v15: 9 craftable weapons (+ shield). Recipes join the forge list; images: assets/sword.webp, assets/hammer.webp, assets/weapons/<kind>.webp
// (placeholder icons until the generated art arrives — ids weapon-<kind> in Asset Studio)
(function(){
const ADD={
 knife:{name:'มีดสั้น',kind:'knife',level:1,cost:{iron:1,coal:1,wood:1},sell:22,xp:15},
 spear:{name:'หอก',kind:'spear',level:1,cost:{iron:2,coal:1,wood:2},sell:34,xp:20},
 bow:{name:'ธนู',kind:'bow',level:2,cost:{iron:1,wood:3},sell:40,xp:25},
 staff:{name:'ไม้เท้าเวท',kind:'staff',level:2,cost:{iron:1,coal:1,wood:3},sell:38,xp:25},
 axe:{name:'ขวาน',kind:'axe',level:2,cost:{iron:3,coal:1,wood:2},sell:46,xp:28},
 rapier:{name:'เรเปียร์',kind:'rapier',level:3,cost:{iron:3,coal:2},sell:60,xp:32},
 tome:{name:'คัมภีร์แสง',kind:'tome',level:3,cost:{iron:1,coal:2,wood:2},sell:55,xp:32}};
if(typeof RECIPES!=='undefined')for(let [k,r] of Object.entries(ADD))RECIPES[k]||=r;
// The recipe identifies the heirloom; generic knives keep their own art. Accept a kind or an inventory item / { kind, recipe }.
// v98.1645 · a recipe with art:1 has its own picture assets/weapons/<recipe>.webp: looked for once, used as soon as the file exists, the kind's picture until then.
const OWN={};
function own(id,dir){if(OWN[id]===undefined){OWN[id]='';const im=new Image(),src=dir+id+'.webp';im.onload=()=>{OWN[id]=src;document.querySelectorAll('[data-own="'+id+'"]').forEach(e=>{if(e.tagName==='IMG')e.src=src;else e.innerHTML='<img src="'+src+'" alt="" style="width:100%;border-radius:8px">'})};im.src=src}return OWN[id]}
function ownArt(id){return id&&typeof RECIPES!=='undefined'&&RECIPES[id]?.art?own(id,'assets/weapons/'):''}
// armour, trinkets and off-hand pieces: assets/cards/item/<recipe>.webp when that picture exists, '' = the emoji
/* v98.1673 · the emoji of a piece without its own picture · an off-hand piece shows the picture it has in the battle (assets/tactics/shield.webp · orb.webp) until assets/cards/item/<recipe>.webp exists */
window.gearIcon=id=>{const r=typeof RECIPES!=='undefined'&&RECIPES[id]||{};return r.kind==='armor'?'🛡':r.kind==='offhand'?'<img src="assets/tactics/'+(r.art?id:r.hold==='orb'?'orb':'shield')+'.webp" alt="" style="height:1.4em;width:auto;vertical-align:middle">':'💍'};
window.gearImg=id=>{const r=typeof RECIPES!=='undefined'&&RECIPES[id];return r&&(r.kind==='armor'||r.kind==='trinket'||r.kind==='offhand')?own(id,'assets/cards/item/'):''};
window.weaponImg=value=>{const o=typeof value==='object'&&value,mine=o?ownArt(value.recipe):'';if(mine)return mine;const k=o?(value.kind==='knife'&&value.recipe==='oldKnife'?'oldKnife':value.kind):value;return k==='sword'||k==='hammer'?'assets/'+k+'.webp':'assets/weapons/'+(k||'sword')+'.webp'};
window.weaponName=x=>!x?'':(typeof RECIPES!=='undefined'&&RECIPES[x.recipe||x.kind]?.name)||{sword:'ดาบเหล็ก',hammer:'ค้อนเหล็ก'}[x.kind]||x.kind;
})();
