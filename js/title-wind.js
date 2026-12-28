/* Agrenor · sunset title. All coordinates use the original 1600 x 900 stage.
   One WebGL context per menu lifetime. Never owns game navigation or save state. */
'use strict';
window.createTitleWind=function(canvas,bitmaps,settings){
 const props=Object.keys(bitmaps), capture=false;
const pi=Math.PI,tau=pi*2, {sin,cos,abs,exp,pow,sqrt}=Math,clamp=n=>Math.max(0,Math.min(n,1)),mix=(a,b,u)=>a+(b-a)*u;
const ss=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}, gauss=x=>exp(-x*x);
let seed=741,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:capture,powerPreference:'low-power'});
 if(!gl)return null;
 function program(vs,fs){
  let p=gl.createProgram();
  for(let [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;\n'+src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(p,s)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p;
 }
 const textures={};
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 for(const key of props){
  const tex=gl.createTexture();textures[key]=tex;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmaps[key]);
  for(const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,side,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
 }
 const picture=program(`
 layout(location=0) in vec2 uv;
 layout(location=1) in vec4 rig;
 uniform vec4 box;
 uniform float tick,wind;
 uniform int layer;
 uniform vec3 curls[32];
 out vec2 st;out float shade;out vec2 screen;
 void main(){
   st=uv;vec2 v=uv;shade=1.;float z=0.;
   float x=v.x,y=v.y,t=tick, gust=wind;
   if(layer==1){
     // Two independent anchored fabric trains, plus the ponytail and Mip's tail.
     float w=rig.x;
     int id=int(rig.y+.5);
     float along=clamp(rig.z,0.,.999)*7.;
     int a=int(along);
     vec3 bend=mix(curls[8*id+a],curls[8*id+a+1],fract(along));
     float phase=along*1.32-y*10.-t*5.75;
     float fold=sin(phase)*.64+sin(phase*.53-t*1.3)*.36;
     v+=w*(bend.xy+vec2(.003*fold,.005*fold));
     z=w*(bend.z+fold*8.);
     shade+=w*(.085*cos(phase)+.045*sin(.7*phase));
     // Wind moving across the edge of the ledge.
     float grass=rig.w;
     v.x+=grass*(.004*gust+.005*sin(t*3.8-x*24.)+.002*sin(t*7.+x*53.));
     v.y+=grass*.002*sin(t*3.2-x*38.);
   }else if(layer==2){
     float k=pow(1.-x,1.2)*.73+y*y*.88;
     float a=t*1.69+x*5.;
     v.y+=k*(.033*sin(a)+.013*sin(t*3.6-6.*x+3.*y)+.007*gust);
     v.x+=k*(.017*cos(t*1.8+3.*y)+.011*sin(t*3.-7.*y));
     float leaf=smoothstep(.04,.4,y);
     v+=leaf*.0045*vec2(sin(8.*t+47.*x+18.*y),cos(6.*t+38.*y-23.*x));
     shade+=leaf*.06*sin(4.*t-17.*x+5.*y);
   }else if(layer==3){
     float depth=1.-smoothstep(.1,1.,y);
     float d=sin(3.7*t-21.*x)+.41*sin(6.2*t-51.*x+3.*y);
     v+=depth*vec2(.012*gust+.015*d,.009*d);
     shade+=depth*.09*d;
   }
   vec2 p=box.xy+v*box.zw;
   vec2 center=box.xy+.5*box.zw;
   p=center+(p-center)*(1750./(1750.-z));
   screen=p/vec2(1600.,900.);
   gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1.,1.),0,1);
 }`,`
 uniform sampler2D img;uniform float opacity,tick;uniform int layer;
 in vec2 st;in float shade;in vec2 screen;out vec4 frag;
 void main(){
  vec4 c=texture(img,st);
  if(layer==0){
    vec2 p=st;
    float zone=(1.-smoothstep(.0,.045,abs(p.x-.58)))*smoothstep(.45,.59,p.y)*(1.-smoothstep(.77,.88,p.y));
    float ripple=sin(723.*p.y+tick*3.+sin(p.x*133.+tick*1.75)*1.7)+sin(355.*p.y-2.*tick+sin(p.x*86.));
    c.rgb+=vec3(1.,.76,.44)*zone*.165*ripple*smoothstep(.57,.83,c.r);
    float l=length((screen-vec2(.245,.51))*vec2(1.72,1.));
    float shadow=1.-smoothstep(.13,.58,l);
    c.rgb=mix(c.rgb,vec3(.008,.044,.103),shadow*.81);
    c.rgb*=.72+.28*smoothstep(0.,.46,screen.x);
  }else if(layer==4){
    c*=smoothstep(0.,.14,st.x)*(1.-smoothstep(.8,1.,st.x));
  }else if(layer==5){
    vec2 d=(screen-.5)*vec2(1.6,1.);
    float vignette=smoothstep(.48,.98,length(d))*.55+.7*smoothstep(.855,1.03,screen.y);
    c=vec4(.004,.018,.045,1.)*min(.94,vignette);
  }else if(layer==6){
    vec2 d=(screen-vec2(.52,.5))*vec2(1.35,1.);
    float k=exp(-dot(d,d)*8.);
    c=vec4(mix(vec3(.004,.013,.043),vec3(.053,.147,.234),k),1.);
  }
  if(layer==7||layer==8){
    float r=smoothstep(.83,2.55,tick)*.86-.09;
    float reveal=1.-smoothstep(r,r+.09,abs(st.x-.76));
    float wave=tick<4.? (tick-1.8)*.94 : mod(tick-7.9,7.)*.57-.16;
    float a=(st.x+.14*(.5-st.y)-wave);
    float gleam=exp(-a*a*560.)+.35*exp(-a*a*64.);
    if(layer==7)c.rgb=c.rgb*1.46+vec3(1.,.88,.53)*c.a*gleam;
    else c.rgb=vec3(0.);
    c*=reveal;
  }
  if(layer==3){
    float trim=1.-smoothstep(.49,.95,c.b/max(.002,c.a));
    c*=trim*smoothstep(.0,.06,st.x)*(1.-smoothstep(.94,1.,st.x));
  }
  frag=vec4(c.rgb*shade,c.a)*opacity;
 }`);
 const pu=Object.fromEntries(['box','tick','layer','opacity','wind','curls[0]'].map(k=>[k,gl.getUniformLocation(picture,k)]));
 // Rig follows the original 1536x1024 drawing, coordinates below are in half-resolution reference space.
 function weights(u,v){
   const x=u*768,y=v*512;
   const A=ss(486,705,x)*ss(76,115,y)*ss(285,248,y)*ss(484,554,x-.22*(y-158));
   const B=ss(281,445,x)*ss(157,206,y)*ss(345,285,y)*ss(282,341,x-.1*(y-208))*ss(466,452,x);
   const C=ss(317,405,x)*ss(72,109,y)*ss(208,181,y)*ss(466,426,x);
   const D=ss(242,284,x)*ss(385,357,y)*ss(300,330,y)*ss(301,274,x);
   const grass=ss(365,322,y-(768-x)*.12)*ss(234,283,y)*ss(539,590,x)+ss(250,167,x)*ss(451,405,y)*ss(313,403,y);
   const a=Math.max(A,B,C,D),n=a===C?2:a===D?3:a===A?0:1;
   return [a,n,clamp([(x-498)/207,(x-310)/144,(x-329)/104,(x-240)/42][n]),grass]
 }
 function grid(w,h,custom=false){
  const v=[],idx=[],vao=gl.createVertexArray();gl.bindVertexArray(vao);
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    let u=i/w,r=j/h;v.push(u,r,...(custom?weights(u,r):[0,0,0,0]));
    if(j<h&&i<w){let a=i+j*(w+1);idx.push(a,a+1,a+w+1,a+w+1,a+1,a+w+2)}
  }
  function set(slot,n,off){gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,n,gl.FLOAT,false,24,off)}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);set(0,2,0);set(1,4,8);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
  return {vao,n:idx.length}
 }
 const simple=grid(1,1),hill=grid(174,116,true),twig=grid(70,42),blades=grid(156,34);
 const cloth=new Float32Array(96),velocity=new Float32Array(96);
 let stepTime=-2;
 function simulate(when){
  if(when<stepTime||when-stepTime>3){stepTime=when-2;cloth.fill(0);velocity.fill(0)}
  const dt=1/60;
  while(stepTime+dt<=when){
    stepTime+=dt;
    for(let id=0;id<4;id++)for(let n=1;n<=7;n++){
      let phase=stepTime*(id===3?2.65:id===2?5.3:4.2)-n*.81+id*1.15;
      const gust=.72+.26*sin(stepTime*1.64-id*.2)+.13*sin(2.83*stepTime-n*.43);
      const J=(id*8+n)*3,f=n/7,force=gust*(sin(phase)+.44*sin(.64*phase-stepTime*1.6)+.22*sin(phase*1.62+.35));
      const goal=[.009*f*cos(phase*.73),(.045*force-.013*gust)*f,20*f*sin(phase+.73)];
      for(let h=0;h<3;h++){
       let a=J+h,d=goal[h]-cloth[a],link=cloth[a-3]-cloth[a];
       velocity[a]+=dt*(d*96+link*38-velocity[a]*12);
       cloth[a]+=dt*velocity[a];
      }
    }
  }
 }
 gl.enable(gl.BLEND);
 function plate(key,layer,left,top,w,h,opacity=1){
  if(opacity<.001)return;
  const m=layer===1?hill:layer===2?twig:layer===3?blades:simple;
  gl.useProgram(picture);gl.bindVertexArray(m.vao);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.bindTexture(gl.TEXTURE_2D,textures[key]);gl.uniform4f(pu.box,left,top,w,h);gl.uniform1i(pu.layer,layer);
  gl.uniform1f(pu.opacity,opacity);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)
 }
 const sparks=program(`
 layout(location=0) in vec4 box;
 layout(location=1) in vec4 rgba;
 layout(location=2) in vec2 info;
 out vec2 uv;out vec4 tint; flat out int style;
 void main(){
   uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
   float a=info.x,b=cos(a),s=sin(a);
   vec2 pos=box.xy+mat2(b,s,-s,b)*(box.zw*uv);
   gl_Position=vec4(pos/vec2(800.,-450.)+vec2(-1.,1.),0.,1.);
   tint=rgba;style=int(info.y);
 }`,`
 in vec2 uv;in vec4 tint;flat in int style;out vec4 frag;
 void main(){
   float d=length(uv),m=max(0.,1.-d);
   vec3 rgb=tint.rgb;
   if(style==0)m=m*m*m;
   if(style==1)m=pow(max(0.,1.-abs(uv.x*uv.y)*14.-d),2.);
   if(style==2)m=1.-smoothstep(.28,1.,d);
   if(style==3)m=1.-smoothstep(0.,max(fwidth(d)*1.2,.004),abs(d-.977));
   if(style==4){
     float y=uv.y+.27*(1.-uv.x*uv.x);
     m=1.-smoothstep(.79,1.,abs(y)*1.45+uv.x*uv.x);
     rgb*=y>0.?.68:1.;
   }
   frag=vec4(rgb,1.)*(tint.a*m);
 }`);
 const quad=gl.createVertexArray(),buf=gl.createBuffer(),data=new Float32Array(30000);
 gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:4,gl.FLOAT,false,40,16*i);gl.vertexAttribDivisor(i,1)}
 let n=0;
 function dot(x,y,w,h,col,a,kind=0,angle=0){
  if(a<.001||w<=0||h<=0)return;
  data.set([x,y,w,h,...col,a,angle,kind],n);n+=10
 }
 function flush(add=true){
  if(!n)return;
  gl.useProgram(sparks);gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,n);gl.blendFunc(gl.ONE,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n/10); n=0
 }
 const gold=[1,.65,.24],light=[1,.91,.67],blue=[.23,.76,1],ice=[.67,.94,1],copper=[.93,.43,.085];
 const seeds=Array.from({length:400},()=>Array.from({length:6},rand));
 return function draw(time,px,py,Q){
  let {u,lx,ly,w,h,intro,wx,wy}=Q;
  const T=settings.ambient?time:7, V=settings.spark?1:0;
  const gust=.84+.53*sin(T*1.64)+.37*sin(2.83*T-.7);
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.useProgram(picture);gl.uniform1f(pu.tick,time<6?time:T);gl.uniform1f(pu.wind, gust);simulate(T);gl.uniform3fv(pu['curls[0]'],cloth);
  const cam=1-u,dx=wx,dy=wy;
  if(intro<1){
    const z=1.035+.095*cam,ox=800-800*z+dx*5,oy=450-450*z+dy*4;
    const sx=ox+932*z,sy=oy+350*z;
    plate('realm',0,ox,oy,1600*z,900*z);
    for(let i=-1;i<=1;i++){
     let a=(T*10.8+142)%1650+1650*i;
     plate('cirrus',4,a-240+12*dx,-101+dy*6,1460,460,.76);
     plate('cirrus',4,((T*5.9+490)%1650)+1650*i,51+dy*6,720,235,.61)
    }
    const flare=gauss((time-4.17)/.51)*V;
    dot(sx,sy,475,440,gold,.19+.035*sin(T*1.75)+flare*.63);
    dot(sx,sy,505,19,light,.17+flare*.72);
    dot(sx,sy,145,145,light,.19+flare);
    for(let j=0;j<7;j++){
     let ph=T*.07+.23*j,rx=cos(ph),ry=sin(ph);
     dot(sx+115*rx,sy+115*ry,240,7+j*3,light,(.03+flare*.17)*V,0,ph)
    }
    dot(915+dx*8+sin(T*.24)*69,529,478,52,light,.09);
    dot(1240+cos(T*.21)*87,508,350,52,ice,.1);
    flush();
    let scale=1+.27*cam;
    plate('overlook',1,841+dx*17,400+dy*10-170*cam,795*scale,530*scale);
    plate('branch',2,822+dx*26-186*cam,-30+dy*14-60*cam,849*scale,566*scale);
    plate('meadow',3,-132+dx*34,599+dy*18+111*cam,1120,373);
    plate('meadow',3,830+dx*37,644+dy*22+123*cam,1000,333);
    plate('realm',5,0,0,1600,900);
    for(let i=0;i<17;i++){
      let [a,b,c,d,e,f]=seeds[i],p=(a+T*(.042+b*.032))%1;
      let ang=T*(1.62+e)+b*6, s=4.5+9.4*c;
      let xx=535+d*980+p*670+68*sin(ang*.57)+dx*30, yy=-32+p*972+45*sin(ang*.85);
      dot(xx,yy,s,s*(.12+.49*abs(sin(ang*1.5))),e>.6?gold:copper,.9*ss(0,.09,p)*ss(1,.86,p),4,.48+sin(ang)*.92)
    }flush(false);
    for(let i=0;i<126;i++){
      let [a,b,c,d,e,f]=seeds[i],p=(b+T*(.031+.056*d))%1,xx=(a*1780+T*(17+d*22)+31*cos(T*1.56+f*6))%1780-90+dx*24,
      yy=935-p*(295+e*516)+sin(T*1.6+13*f)*19+dy*10;
      let alpha=sin(p*pi)*(.52+.39*cos(T*3.5+40*c))*V*ss(525,765,xx),s=.85+d*d*2.25;
      dot(xx,yy,s*7,s*7,c>.27?gold:blue,.52*alpha);
      dot(xx,yy,s,s,c>.27?light:ice,1.5*alpha,2);
      if(i%5===0)dot(xx,yy,s*4,s*6,light,alpha,1,.2)
    }
    flush();
  }
  plate('realm',6,0,0,1600,900,intro);
  const starX=lx+.76*w,starY=ly+.478*h;
  if(time<5.75){
    const c=ss(.6,1.68,time),cx=mix(800,starX,c),cy=mix(450,starY,c);
    const wake=ss(0,.68,time)*ss(3.56,2.04,time);
    for(let i=0;i<350;i++){
      const [a,b,d,e,f,g]=seeds[i],p=(b+time*.029)%1,ph=6.28*d+time*.056;
      const r=115+900*p,xx=800+cos(ph)*r,yy=450+.71*sin(ph)*r;
      let alpha=intro*ss(0,.45,time)*(.6+.36*sin(time*2.2+e*65))*V;
      dot(xx,yy,.65+f*1.55,.65+f*1.55,g>.75?gold:ice,alpha,2);
      if(i%13===0)dot(xx,yy,6,11,ice,alpha,1)
    }
    for(let j=0;j<3;j++){
     let radius=(j===0?201:j===1?215:270)*(.42+.58*ss(0,1.52,time)+.09*time);
     dot(cx,cy,radius,radius,j===1?blue:gold,.49*wake,3);
     if(j===1)continue;
     for(let i=0;i<72;i++){
      const p=tau*i/72+time*(j===0?.21:-.15),r=.977*radius;
      dot(cx+r*cos(p),cy+r*sin(p),i%9===0?15:i%3===0?7:3,1.1,light,wake*.85,2,p);
      if(i%9===0)dot(cx+r*cos(p),cy+r*sin(p),12,20,gold,wake,1,p)
     }
    }
    for(let i=0;i<175;i++){
      let [a,b,d,e,f,g]=seeds[i],p=clamp((time-.54*b)/1.28),ang=tau*a+3.4*p,r=(1-p)*(267+565*d);
      const intensity=sin(pi*p),xx=cx+r*cos(ang),yy=cy+r*sin(ang)*.72;
      dot(xx,yy,4+12*g,1.6, e>.51?ice:gold,intensity,2,ang-Math.atan((1-p)*3.4));
      dot(xx,yy,12,12,blue,intensity*.7)
    }
    dot(cx,cy,352,352,blue,.4*wake);
    flush()
  }
  plate('logo',8,lx,ly+3,w,h,.9);plate('logo',7,lx,ly,w,h);
  let c=ss(.6,1.68,time),cx=mix(800,starX,c),cy=mix(450,starY,c);
  let pulse=ss(.05,.95,time)*ss(2.65,1.19,time),burst=gauss((time-1.42)/.21);
  const a=(.54+.25*sin(T*2.7))*V*ss(1.4,2,time);
  dot(cx,cy,105+200*pulse,105+200*pulse,blue,a*.56+pulse*.92);
  dot(cx,cy,135+620*pulse,5+9*pulse,ice,a*.73+pulse+burst);
  dot(cx,cy,32+178*pulse,43+215*pulse,ice,a+2*pulse,1);
  dot(cx,cy,90+90*pulse,90+90*pulse,light,pulse+burst*1.65);
  dot(cx,cy,560,450,blue,burst*.59);
  if(time>1.33&&time<3.2){
    let p=(time-1.33)/1.87;
    for(let j=0;j<125;j++){
     let [a,b,d,e,f]=seeds[j],r=(1-pow(1-p,3))*(74+640*b);
     let xx=cx+cos(a*tau)*r,yy=cy+sin(a*tau)*r*.72;
     dot(xx,yy,1+18*pow(1-p,4),1+e,d>.4?ice:gold,1-p,2,a*tau)
    }
  }
  flush()
 }
};
