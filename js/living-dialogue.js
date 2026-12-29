/* Only independent painted sprites can move. A still is always available underneath.
   Coordinates and pivots are in the illustration's 960 × 540 registration frame. */
(function(root){
  'use strict';
  const dir='assets/scenes/dialogue/living/';
  const rooms={home:'home',forge:'forge',inn:'inn',guild:'guild',healer:'healer',shop:'shop',temple:'temple',square:'market'};
  // [sprite, x, y, width, height, pivotX, pivotY, peak degrees, period in seconds]
  const layers={
    'fernvale-square':[['fernvale-square-branch',689,-47,301,201,972,-27,2.35,7.4]],
    'forest-stream':[['forest-stream-branch',-40,-39,376,188,-10,-15,2.1,6.7]],
    'willowshore-old-pier':[['willowshore-old-pier-branch',644,-49,358,239,980,-29,2.8,8.1]]
  };
  const plates={};
  function profile(src){
    const file=String(src||'').split(/[?#]/)[0];
    const id=Object.keys(root.DialogueBackdrops?.IMG||{}).find(k=>root.DialogueBackdrops.IMG[k]===file);
    if(!id)return null;
    const still=rooms[id]?dir+'fv-'+rooms[id]+'.webp':file;
    const parts=layers[id]||[];
    const back=plates[id]?dir+plates[id]+'.webp':null;
    const files=parts.map(p=>dir+p[0]+'.webp');
    return {id,still,parts,back,files,images:[still,...(back?[back]:[]),...files]};
  }
  function background(src){
    const still=profile(src)?.still;
    return (still && still!==src?'url("'+still+'"),':'')+'url("'+src+'")';
  }
  let generation=0,active=null;
  function stop(){
    ++generation;
    if(!active)return;
    active.motion.removeEventListener('change',stop);
    for(const a of active.animations)a.cancel();
    active.frame.remove();
    active=null;
  }
  async function show(host,src){
    stop();
    const config=profile(src),ticket=generation;
    if(!host||!config?.parts.length||host.closest('.cs-semi'))return;
    const motion=root.matchMedia('(prefers-reduced-motion: reduce)');
    if(motion.matches||!root.CSS?.supports('width','1cqw')||!root.Element.prototype.animate)return;
    const frame=document.createElement('div'),stage=document.createElement('div');
    frame.className='cs-layers';
    frame.setAttribute('aria-hidden','true');
    frame.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;container-type:size';
    stage.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max(100cqw,177.777778cqh);aspect-ratio:16/9';
    frame.append(stage);
    const img=(path,rect)=>{
      const el=new Image();el.alt='';el.draggable=false;
      const [x,y,w,h]=rect;
      el.style.cssText='position:absolute;max-width:none;left:'+x/9.6+'%;top:'+y/5.4+'%;width:'+w/9.6+'%;height:'+h/5.4+'%';
      el.src=path;stage.append(el);return el;
    };
    if(config.back)img(config.back,[0,0,960,540]).className='cs-plate';
    const sprites=config.parts.map((part,j)=>img(config.files[j],part.slice(1,5)));
    // Never expose a hole or duplicate a painted object while its layers are loading.
    try{await Promise.all(Array.from(stage.children,el=>el.decode()))}catch{return}
    if(ticket!==generation||motion.matches||!host.isConnected)return;
    const animations=sprites.map((el,j)=>{
      const [name,x,y,w,h,px,py,angle,period]=config.parts[j];
      el.dataset.layer=name;
      el.style.transformOrigin=(px-x)/w*100+'% '+(py-y)/h*100+'%';
      const frames=[0,.84,-.35,.45,-1,0].map(v=>({transform:'rotate('+v*angle+'deg)',easing:'ease-in-out'}));
      return el.animate(frames,{duration:period*1000,iterations:Infinity});
    });
    active={frame,motion,animations};
    motion.addEventListener('change',stop);
    host.append(frame);
  }
  root.LivingDialogue={profile,show,stop,background};
})(typeof window==='undefined'?globalThis:window);
