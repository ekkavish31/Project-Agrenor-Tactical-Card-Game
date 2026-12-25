// The photograph of the 3D world map: the towns' warm miniature tones (js/town3d/clay.js makeLens) with a far lighter blur · 24 Dec 2026.
// The town's lens looks up to 94 dots for every dot of the screen; this one looks up 12, from smaller copies of the picture.
export function makeLens(THREE, R) {
  const u = { src: { value: null }, depth: { value: null }, px: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 100 }, at: { value: 20 }, front: { value: 9 }, soft: { value: 6 }, night: { value: 0 } };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthFunc: THREE.AlwaysDepth, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D src,depth;uniform vec2 px;uniform float near,far,at,front,soft,night;
     float dist(vec2 q){float z=texture2D(depth,q).r;return near*far/(far-z*(far-near));}
     float coc(float d){float m=d-at;return soft*(m<0.?smoothstep(front,front+5.,-m):1.-exp(-max(m-4.,0.)*.05));}
     void main(){float raw=texture2D(depth,v).r,z=dist(v),me=coc(z);vec3 c=min(texture2D(src,v).rgb,vec3(4.));
      if(soft>.3){vec3 sum=c*1.4;float n=1.4,turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
       for(int i=0;i<11;i++){float a=float(i)*2.39996+turn,r=sqrt((float(i)+.5)/11.)*max(me,soft*.45);vec2 q=v+vec2(cos(a),sin(a))*r*px;float dq=dist(q),k=coc(dq);if(dq>z)k=min(k,me);float w=smoothstep(r-1.5,r+.5,k);if(w>0.){sum+=min(textureLod(src,q,log2(max(1.,k*.55))).rgb,vec3(4.))*w;n+=w;}}c=sum/n;}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      vec3 q=gl_FragColor.rgb;float l=dot(q,vec3(.2126,.7152,.0722));q=mix(vec3(l),q,mix(.97,.95,night));q*=mix(mix(vec3(.97,.98,1.05),vec3(1.05,1.005,.92),smoothstep(.02,.5,l)),vec3(1.),night);
      q=mix(q,sqrt(max(q,0.)),.13*(1.-night));q=q*.965+vec3(.022,.018,.015);q=mix(q,q*q*(3.-2.*q),.45);q*=vec3(.93,.92,.88);q*=1.-.40*smoothstep(.36,.85,length((v-.5)*vec2(1.,.9)));gl_FragColor.rgb=q;
      #include <colorspace_fragment>
      gl_FragDepth=raw;}` })); quad.frustumCulled = false;
  const PS = new THREE.Scene(), PC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); PS.add(quad); let rt = null, key = '';
  return { u, stats: { calls: 0, tris: 0 },
    render(S, C, { samples = 4 } = {}) {
      const w = R.domElement.width, h = R.domElement.height, k = w + '|' + h + '|' + samples; if (k !== key) { key = k; rt?.depthTexture.dispose(); rt?.dispose(); rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); u.src.value = rt.texture; u.depth.value = rt.depthTexture; u.px.value.set(1 / w, 1 / h) }
      u.near.value = C.near; u.far.value = C.far; const mask = C.layers.mask, back = S.background;
      C.layers.set(0); R.setRenderTarget(rt); R.autoClear = true; R.render(S, C); this.stats = { calls: R.info.render.calls, tris: R.info.render.triangles };
      R.setRenderTarget(null); R.render(PS, PC); C.layers.set(1); S.background = null; R.autoClear = false; R.render(S, C); C.layers.mask = mask; S.background = back; R.autoClear = true;
    } };
}
