// Day and night light of the towns (js/town3d/r18.js) and of the 3D world map (js/world3d/view.js): blended by the clock; the page owns the lights and passes them in.
export function makeSky(THREE){
const DAYL={exposure:1.32,key:0xffdfb6,power:4.3,dir:[-.62,1.35,.88],sky:0xd6dcea,ground:0xc49f76,ambient:1.52,bounce:.58,fill:.30,fillC:0xc5d5ec,bs:0xc9cbd5,bg:0xc3a986,back:0x343f30};
const NIGHTL={exposure:1.42,key:0xc2b0ff,power:1.26,dir:[.40,1.0,1.2],sky:0xb8a8ed,ground:0x947dae,ambient:1.85,bounce:.62,fill:.29,fillC:0xb8b0ff,bs:0xb5a1df,bg:0xa58aba,back:0x232638};
const cA=new THREE.Color(),cB=new THREE.Color(),mixC=(to,k,key)=>to.copy(cA.setHex(DAYL[key])).lerp(cB.setHex(NIGHTL[key]),k),mixN=(k,key)=>DAYL[key]+(NIGHTL[key]-DAYL[key])*k;
let fill=null,bounce=null;
function sky(k,{S,R,hemi,sun,sunDir}){
 if(!fill){fill=new THREE.DirectionalLight();fill.position.set(18,24,-24);bounce=new THREE.HemisphereLight();S.add(fill,bounce)}
 R.toneMappingExposure=mixN(k,'exposure');mixC(S.background,k,'back');mixC(hemi.color,k,'sky');mixC(hemi.groundColor,k,'ground');hemi.intensity=mixN(k,'ambient');
 mixC(sun.color,k,'key');sun.intensity=mixN(k,'power');sunDir.set(...DAYL.dir.map((d,i)=>d+(NIGHTL.dir[i]-d)*k)).normalize();
 mixC(fill.color,k,'fillC');fill.intensity=mixN(k,'fill');mixC(bounce.color,k,'bs');mixC(bounce.groundColor,k,'bg');bounce.intensity=mixN(k,'bounce');
}
return sky;
}
