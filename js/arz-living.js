/* Arz · 384px source space. The hand, its cover and the upper torso travel
   together. Secondary motion is restricted to the outside of that region. */
(function(root){
 'use strict';
 const base='assets/characters/hero-male/';
 const poses=['idle','village/crouch','village/hips','village/look-left','village/look-right','village/stretch','village/yawn',
 'stance/bow','stance/heavy','stance/long','stance/one-hand-orb','stance/one-hand','stance/orb','stance/tome','stance/unarmed','stance/wand',
 'idle/item-use','idle/weight-shift','cast/cast-1','cast/cast-2','cast/orb-cast','cast/tome-cast','cast/wand-cast','victory/victory-1','victory/victory-2','stance/one-hand-tome','stance/one-hand-shield','stance/dual','idle/look-left','idle/look-right'];
 function supported(index,dir){
   return !!poses[index] && ((index!==28 && index!==29) || !dir.toUpperCase().includes('N'));
 }
 function file(index,dir){
   if(!supported(index,dir))return null;
   const d=dir.toLowerCase(), p=poses[index];
   if(!index)return 'assets/tactics/imported/idle-'+(d==='sw'?'sw-mwfkzn64-62zu':'nw-mwfkzbt2-dmar')+'/frame-01.webp';
   return base+(/-\d$/.test(p)?p.slice(0,-2)+'-'+d+p.slice(-2):p+'-'+d)+'.webp';
 }
 // Each eye is registered on the original art. Closed, obscured and transient faces are skipped.
 const eyes={0:[158,90,179,87],1:[178,198,194,196],2:[183,85,199,83],3:[169,84,0,0],4:[212,80,197,82],
 7:[153,92,171,89],8:[149,115,167,111],9:[151,92,170,89],10:[168,81,187,78],25:[169,81,187,79],26:[168,81,187,78],11:[171,94,191,91],
 12:[165,83,185,80],13:[170,88,187,84],14:[165,94,185,91],15:[166,84,186,81],17:[161,97,179,94],27:[156,85,175,83],28:[161,86,176,85],29:[209,81,190,83]};
 const tops=[[28,143,28,28,28,26,28,32,46,31,21,28,22,27,29,22,28,29,62,75,28,17,28,56,55,21,21,23,30,30],
 [27,163,28,28,28,28,28,42,49,40,27,29,26,25,30,26,24,25,69,76,53,24,53,64,49,24,27,28]];
 const catalog=new Map();
 for(const [b,d] of ['sw','ne'].entries()) poses.forEach((_,id)=>{if(supported(id,d))catalog.set(file(id,d),{id,b})});
 const norm=src=>String(src).split('?')[0].replace(/\.png$/,'.webp');
 const settingsPath='js/arz-living-data.js', prefix='window.ARZ_LIVING_DEFAULTS=';
 const limits={motion:[0,1.35],wind:[0,1.5],dx:[-24,24],dy:[-24,24]};
 function clean(value){
   if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid Arz settings');
   const out={};
   for(const [k,v] of Object.entries(value)){
     if(k==='blink'&&typeof v==='boolean')out[k]=v;
     else if(Object.hasOwn(limits,k)&&Number.isFinite(v)&&v>=limits[k][0]&&v<=limits[k][1])out[k]=v;
     else throw Error('Invalid Arz setting: '+k);
   }
   return out;
 }
 function config(src){return {...root.ARZ_LIVING_DEFAULTS?.[norm(src)]}}
 function parseDefaults(text){
   const raw=text?.trim();
   if(!raw?.startsWith(prefix)||!raw.endsWith(';'))throw Error('สาขานี้ยังไม่รองรับ Arz Living');
   const all=JSON.parse(raw.slice(prefix.length,-1));
   if(!all||Array.isArray(all)||typeof all!=='object')throw Error('Invalid Arz data');
   for(const [path,entry] of Object.entries(all)){
     if(!catalog.has(path))throw Error('Unknown Arz pose');
     clean(entry);
   }
   return all;
 }
 async function refresh(git=root.GitHubPush){
   root.ARZ_LIVING_DEFAULTS=parseDefaults(await git.readText(settingsPath));
 }
 async function save(src,value,git=root.GitHubPush){
   const key=norm(src),data=clean(value);
   if(!catalog.has(key))throw Error('Unknown Arz pose');
   const expected=JSON.stringify(config(key));
   const tag=await git.commit('Arz Living · '+key,async head=>{
     const all=parseDefaults(await head.read(settingsPath));
     if(JSON.stringify(all[key]||{})!==expected)throw Error('มีการแก้ท่านี้ใน Repo แล้ว โหลดหน้าล่าสุดก่อนบันทึก');
     if(JSON.stringify(data)===expected)throw Error('ค่าท่านี้ตรงกับ Repo แล้ว');
     all[key]=data;
     return [{path:settingsPath,content:prefix+JSON.stringify(all,null,2)+';\n'}];
   },()=>{},{now:true});
   if(tag)root.ARZ_LIVING_DEFAULTS={...root.ARZ_LIVING_DEFAULTS,[key]:data};
   return tag;
 }
 const clamp=x=>Math.max(0,Math.min(1,x));
 function sample(src,ms,opts=config(src)){
   const r=catalog.get(norm(src));if(!r||!Number.isFinite(ms))return null;
   const {id,b}=r,t=(ms%8000)*Math.PI/4000, s=Math.sin;
   const level=Math.min(1.35,Math.max(0,opts.motion??1)),wind=Math.min(1.5,Math.max(0,opts.wind??1))*level;
   const battle=id>=7,short=id===1,action=(id>=18&&id<=24)||id===16;
   const breath=s(t*(battle?3:2)-.6)+.13*s(4*t);
   const shift=.85*s(t-.72)+.15*s(3*t-.9),amp=level*(short?.38:action?.46:1);
   const x=(b?-1:1)*shift*amp*(battle?4.1:4.7);
   const y=(shift*shift*1.8-breath*(battle?3.9:3.1))*amp;
   const e=!b&&eyes[id]&&opts.blink!==false?eyes[id]:null;
   let blink=0;
   if(e)for(const at of [1530,4810,5130,7260])blink=Math.max(blink,clamp((102-Math.abs(ms%8000-at))/70));
   return {id,b,x,y,t,wind,blink:blink*Math.min(1,level),eye:e||[0,0,0,0],top:tops[b][id],
     // Uniform upper body displacement extends below all held props.
     waist:short?255:battle?235:207,ankle:short?302:battle?279:286,
     cape:short||id===27?0:id===5?.55:id===2&&b?.32:1,loose:id===0&&!b?level:0};
 }
 const vs='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
 const fs=`precision highp float;
 uniform sampler2D art;
 uniform vec4 move,shape,eye,detail;
 float band(float a,float b,float v){return smoothstep(a,b,v);}
 vec4 lid(vec4 tex,vec2 delta,float w){
   vec2 p=delta/vec2(w,5.6);
   p.y+=(eye.x>eye.z && eye.z>0.?-.17:.17)*p.x;
   float k=1.-band(.72,1.15,length(p));
   vec3 skin=mix(vec3(.825,.55,.39),vec3(1.,.841,.68),band(-1.,.55,p.y));
   float lash=(1.-band(.06,.27,abs(p.y-.12+.24*p.x*p.x)))*(1.-band(.73,1.,abs(p.x)));
   return mix(tex,vec4(mix(skin,vec3(.23,.096,.067),lash),1.),k*detail.x);
 }
 void main(){
   vec2 p=vec2(gl_FragCoord.x,384.-gl_FragCoord.y);
   float t=move.z, back=shape.x;
   float body=1.-band(shape.z,shape.w,p.y);
   vec2 q=p-move.xy*body;
   // Only tips above the crown move. Face and skull translate rigidly.
   float tips=1.-band(2.,25.,q.y-shape.y);
   q.x-=tips*move.w*(1.05*sin(4.*t-.048*q.x)+.42*sin(7.*t-.08*q.x));
   float outside=mix(q.x,384.-q.x,back);
   float cloth=band(228.,268.,outside)*band(163.,265.,q.y)*(1.-band(264.,305.,q.y));
   float gust=(.78+.22*sin(2.*t-.9))*move.w*detail.y;
   float wave=7.*sin(3.*t-.023*q.y)+2.7*sin(5.*t-.033*q.y)+1.5*sin(8.*t-.03*q.y);
   q-=vec2(wave,2.7*sin(4.*t-.035*q.x))*cloth*gust;
   float sleeve=detail.z*(1.-back)*band(134.,192.,q.y)*(1.-band(217.,246.,q.y))*(1.-band(115.,142.,q.x));
   q-=sleeve*vec2(2.2*sin(2.*t-1.3),1.7*sin(2.*t+.36));
   vec4 color=texture2D(art,q/384.);
   if(detail.x>0.){
     color=lid(color,q-eye.xy,eye.z>0.?5.6:7.8);
     if(eye.z>0.)color=lid(color,q-eye.zw,7.8);
   }
   gl_FragColor=color;
 }`;
 function renderer(){
   const c=document.createElement('canvas');c.width=c.height=384;
   const gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,preserveDrawingBuffer:true});
   if(!gl)return null;
   const pr=gl.createProgram();
   for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
     const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
     if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
     gl.attachShader(pr,shader);gl.deleteShader(shader);
   }
   gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
   gl.useProgram(pr);
   const a=gl.getAttribLocation(pr,'a');gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
   const loc=['move','shape','eye','detail'].map(k=>gl.getUniformLocation(pr,k));
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
   let prev,last;
   return (img,r)=>{
     if(gl.isContextLost())return null;
     const stamp=[r.t,r.x,r.y,r.blink,r.wind,r.id,r.b].join('/');
     if(img!==prev||last!==stamp){
       if(img!==prev)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
       uniforms(r).forEach((v,i)=>gl.uniform4fv(loc[i],v));
       gl.drawArrays(gl.TRIANGLES,0,3);prev=img;last=stamp;
     }
     return c;
   };
 }
 const uniforms=r=>[[r.x,r.y,r.t,r.wind],[r.id===0?0:r.b,r.top,r.waist,r.ankle],r.eye,[r.blink,r.cape,r.loose,0]];
 let draw,disabled=false;
 function frame(img,src,time,opts=config(src)){
   if(disabled||!img||img.width!==384||img.height!==384)return null;
   const r=sample(src,Math.floor(time/33)*33,opts);if(!r)return null;
   try{
     if(draw===undefined)draw=renderer();
     const body=draw&&draw(img,r);
     return body?{body,x:r.x/384,y:r.y/384,dx:(opts.dx||0)/384,dy:(opts.dy||0)/384}:null;
   }catch(e){disabled=true;console.warn('Arz idle fallback',e);return null}
 }
 const starts=new WeakMap(), waitPeriod=11800;
 function waitPhase(u,t){return Math.floor((t-starts.get(u))/waitPeriod)%3}
 function shift(u,t){
   if(!starts.has(u)||t<starts.get(u))starts.set(u,t);
   return (t-starts.get(u))%waitPeriod>=9800;
 }
 root.ArzLiving={shift,waitPhase,supported,resetShift:u=>starts.delete(u),file,poses,sample,frame,config,save,refresh,uniforms,vs,fs};
})(globalThis);
