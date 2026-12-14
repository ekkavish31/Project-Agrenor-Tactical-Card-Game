/* Local (u,v,h) = glTF (X,-Z,Y). Transform query points into building space. */
function buildingPhysics(site,{x=0,y=0,yaw=0,scale=1,radius=.29}={}){
 if(!(scale>0&&radius>0)) throw RangeError('Positive scale and radius required')
 const cs=Math.cos(yaw),sn=Math.sin(yaw),r=radius/scale
 const local=(u,v)=>[((u-x)*cs+(v-y)*sn)/scale,((v-y)*cs-(u-x)*sn)/scale]
 const world=(u,v)=>[x+scale*(u*cs-v*sn),y+scale*(v*cs+u*sn)]
 const clamp=(u,a,b)=>Math.max(a,Math.min(u,b))
 function contact(u,v,b){
   const dx=u-b.x,dy=v-b.y
   let a=dx,c=dy,R=r+(b.r||0)
   if(b.w){
     a-=clamp(dx,-b.w/2,b.w/2);c-=clamp(dy,-b.d/2,b.d/2)
     if(!a&&!c){
       const sx=b.w/2-Math.abs(dx),sy=b.d/2-Math.abs(dy)
       return sx<sy?[(dx>=0?1:-1)*(sx+r),0]:[0,(dy>=0?1:-1)*(sy+r)]
     }
   }
   const h=Math.hypot(a,c)
   if(h>=R-1e-7)return null
   if(!h)return [R,0]
   return [a*(R/h-1),c*(R/h-1)]
 }
 function state(x,y){
   const [u,v]=local(x,y)
   let z=0
   for(const f of site.floors)if(Math.abs(u-f.x)<=f.w/2&&Math.abs(v-f.y)<=f.d/2)z=Math.max(f.z,z)
   const door=site.doors.find(b=>Math.hypot(u-b.x,v-b.y)<b.r&&(u-b.x)*b.nx+(v-b.y)*b.ny>-.4751)
   return {x,y,z:z*scale,door:door?.role||'',blocked:site.blocks.find(b=>contact(u,v,b))?.role||''}
 }
 function move(p,dx,dy){
   let [u,v]=local(p.x,p.y),hit=''
   let n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/Math.min(.06*scale,radius*.33)))
   const du=(dx*cs+dy*sn)/scale/n,dv=(dy*cs-dx*sn)/scale/n
   for(let i=0;i<n;i++){
     const old=[u,v];u+=du;v+=dv
     for(let j=0;j<6;j++){
       let changed=false
       for(const b of site.blocks){
         const q=contact(u,v,b)
         if(q){u+=q[0];v+=q[1];hit=b.role;changed=true}
       }
       if(!changed)break
     }
     if(site.blocks.some(b=>contact(u,v,b))){[u,v]=old;break}
   }
   return {...state(...world(u,v)),hit}
 }
 return {state,move,local,world}
}
if(typeof module!=='undefined')module.exports=buildingPhysics
