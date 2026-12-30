/* Only independent painted sprites can move. A still is always available underneath.
   Coordinates and pivots are in the illustration's 960 × 540 registration frame. */
(function(root){
  'use strict';
  const dir='assets/scenes/dialogue/living/';
  const rooms={home:'home',forge:'forge',inn:'inn',guild:'guild',healer:'healer',shop:'shop',temple:'temple',square:'market'};
  // [sprite, x, y, width, height, pivotX, pivotY, peak degrees, period in seconds]
  const layers={
    'red-cloth':[
      ['parts/red-cloth-1',90,142,92,142,140,153,1.55,6.2],
      ['parts/red-cloth-2',180,159,58,106,209,165,2.05,5.7],
      ['parts/red-cloth-3',238,166,72,120,274,172,1.86,6.8],
      ['parts/red-cloth-4',309,168,55,101,337,173,2.12,5.9],
      ['parts/red-cloth-5',362,161,61,102,390,168,1.88,6.4],
      ['parts/red-cloth-6',421,151,44,92,441,159,2.03,5.5]
    ],
    'moon-shrine':[
      ['parts/moon-shrine-1',132,104,56,90,160,106,3.05,8.3],
      ['parts/moon-shrine-2',306,151,39,97,326,157,2.3,6.1],
      ['parts/moon-shrine-3',864,150,41,104,884,157,2.66,6.8]
    ],
    'wall':[
      ['parts/wall-1',140,103,42,92,160,105,3.75,6.7]
    ],
    'inn':[
      ['parts/inn-1',219,31,85,94,261,34,1.52,7.1],
      ['parts/inn-2',403,0,156,130,480,4,1.27,8.6],
      ['parts/inn-3',675,31,85,94,718,34,1.7,7.9]
    ],
    'temple':[
      ['parts/temple-1',456,5,51,95,481,7,1.63,8.8]
    ],
    'fernvale-square':[['fernvale-square-branch',689,-47,301,201,972,-27,2.35,7.4]],
    'forest-stream':[['forest-stream-branch',-40,-39,376,188,-10,-15,2.1,6.7]],
    'willowshore-old-pier':[['willowshore-old-pier-branch',644,-49,358,239,980,-29,2.8,8.1]]
  };
  // Stationary, transparent restorations cover just the original hanging objects.
  const plates={'red-cloth':'courtyard/base','moon-shrine':'parts/moon-shrine-back','wall':'parts/wall-back','inn':'parts/inn-back','temple':'parts/temple-back'};
  function profile(src){
    const file=String(src||'').split(/[?#]/)[0];
    const id=Object.keys(root.DialogueBackdrops?.IMG||{}).find(k=>root.DialogueBackdrops.IMG[k]===file);
    if(!id)return null;
    const rural=root.RuralPaintings?.[id];
    const still=rural?.hasStill?dir+id+'/still.webp':rooms[id]?dir+'fv-'+rooms[id]+'.webp':file;
    const parts=layers[id]||[];
    const back=rural?dir+id+'/base.webp':plates[id]?dir+plates[id]+'.webp':null;
    const files=parts.map(p=>dir+p[0]+'.webp');
    const atlas=rural?dir+id+'/garden.webp':id==='red-cloth'?dir+'courtyard/garden.webp':null;
    return {id,still,parts,back,files,atlas,images:[still,...(back?[back]:[]),...files,...(atlas?[atlas]:[])]};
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
    active.garden?.cancel();
    active.frame.remove();
    active=null;
  }
  async function show(host,src){
    stop();
    const config=profile(src),ticket=generation;
    if(!host||(!config?.parts.length&&!config?.atlas)||host.closest('.cs-semi'))return;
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
    const plate=config.back?img(config.back,[0,0,960,540]):null;
    if(plate)plate.className='cs-plate';
    const atlas=config.atlas?new Image():null;
    if(atlas)atlas.src=config.atlas;
    const sprites=config.parts.map((part,j)=>img(config.files[j],part.slice(1,5)));
    // Never expose a hole or duplicate a painted object while its layers are loading.
    try{
      const images=Array.from(stage.children);
      if(atlas)images.push(atlas);
      await Promise.all(images.map(el=>el.decode()));
    }catch{return}
    if(ticket!==generation||motion.matches||!host.isConnected)return;
    let garden=null;
    if(atlas){
      if(!root.CourtyardArt)return;
      try{garden=root.CourtyardArt.prepare(plate,atlas,config.id)}catch{return}
      plate.after(garden.canvas);
    }
    const animations=sprites.map((el,j)=>{
      const [name,x,y,w,h,px,py,angle,period]=config.parts[j];
      el.dataset.layer=name;
      el.style.transformOrigin=(px-x)/w*100+'% '+(py-y)/h*100+'%';
      const frames=[0,.84,-.35,.45,-1,0].map(v=>({transform:'rotate('+v*angle+'deg)',easing:'ease-in-out'}));
      return el.animate(frames,{duration:period*1000,iterations:Infinity});
    });
    active={frame,motion,animations,garden};
    motion.addEventListener('change',stop);
    host.append(frame);
    garden?.start();
  }
  root.LivingDialogue={profile,show,stop,background};
})(typeof window==='undefined'?globalThis:window);
