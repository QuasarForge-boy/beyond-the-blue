import * as THREE from 'three';

// Longitudinal distances follow the track. d is measured inland from the rails.
const R = 640, TAU = Math.PI*2, LOOP = R*TAU;
const {sin,cos,sqrt,abs,min,max,floor} = Math;
const clamp=x=>max(0,min(1,x));
function smooth(a,b,x){let k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
function rng(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function pos(s,d,h){return [(R-d)*cos(s/R),h,(R-d)*sin(s/R)]}
const V=THREE.Vector3,C=hex=>new THREE.Color(hex);
// A broken necklace of headlands. Each has its own depth, woodland and meadow palette.
const isles=[[-29,153,145,1],[322,483,87,.75],[709,1014,198,1.35],
 [1172,1275,82,.84],[1523,1810,146,1.05],[2026,2140,88,.8],
 [2404,2605,172,1.1],[2790,3122,205,1.3],[3380,3492,94,.9],[3690,3823,114,1]];
function shore(s){return 8.4+1.1*sin(.103*s)+.75*sin(.32*s)+.25*sin(.67*s)+.4*cos(.043*s)}
function height(s,d,I){
 const [a,b,w,h]=I,u=(s-a)/(b-a);
 let side=min(s-a,b-s), lng=sin(Math.PI*clamp(u));
 const outer=shore(s)+max(0,1-side/34)**2*7;
 const end=w*(.72+.22*lng+.05*sin(.11*s))-(1-lng)**4*w*.34;
 const ridge=.8+.26*cos(.04*s+.034*d)+.16*sin(.063*d-.093*s)+.06*sin(.277*d+.15*s);
 let field=12.25 + (d-25)*.242 - .017*max(0,22-d)**2
    + .32*sin(.206*s-.27*d)+ .36*cos(.127*s+.19*d)+.1*sin(.41*s+.55*d);
 const inland=smooth(28,80,d);
 field=field*(1-inland)+(8+min(42,w*.19)*h*ridge)*inland;
 let fade=min(smooth(-2,5.6,d-outer),smooth(-2,21,end-d),smooth(-1,24+inland*12,side));
 return (max(4,field)+2.4)*fade-2.4;
}
function meadow(s,d){
 return clamp(.45+.24*sin(s*.269+d*.4+sin(s*.302))+.23*cos(.174*s-.394*d)
         +.11*cos(.72*s+.6*d)+.07*sin(s*1.42-d*1.734));
}
const grassShade=C(0x508633),grassSun=C(0xd6df50), forest=C(0x317448), stone=C(0x505f58), stoneHi=C(0xa8a77b);
const slate=C(0x264552),rockHi=C(0x95a595);
function meshOf(parent,xy,colors,indices,material){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(xy,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 if(indices)g.setIndex(indices);
 if(!material.isMeshBasicMaterial)g.computeVertexNormals();
 g.computeBoundingSphere();
 const m=new THREE.Mesh(g,material);parent.add(m);return m;
}
function makeIsland(parent,I,id,shared){
 const [a,b,w]=I,rand=rng(id*22799247+7001),dx=(b-a)/Math.ceil((b-a)/1.55),mid=(b+a)/2;
 const pts=[],col=[],idx=[], rows=[];
 for(let d=5;d<w+5;d+=d<19?.96:d<35?1.6:3.7)rows.push(d);
 const n=rows.length;
 const trees=[];
 for(let s=a+13;s<b-12;s+=6+rand()*9){
   const d=41+rand()*(w*.5-30);
   const y=height(s,d,I);
   if(y<6||rand()<.16)continue;
   trees.push({s,d,y,size:4+rand()*7});
   if(rand()>.35)trees.push({s:s+3,d:d-3,y:height(s+3,d-3,I),size:2.5+rand()*4.5});
 }
 for(let i=0;i<=Math.round((b-a)/dx);i++){
   const s=a+i*dx;
   for(let j=0;j<n;j++){
      const d=rows[j],y=height(s,d,I);
      pts.push(...pos(s,d,y));
      let p=meadow(s,d);
      let c=grassShade.clone().lerp(grassSun,clamp(.86*p-.06+rand()*.15));
      c.lerp(forest,smooth(34,86,d)*(.52+.34*cos(.18*d-.13*s)));
      let slope=height(s,d+.5,I)-height(s,d-.5,I);
      const steep=clamp(max((abs(slope)-.95)*1.6,(3.9-y)/3));
      c.lerp(stone.clone().lerp(stoneHi,rand()*.5+p*.2),steep);
      let shade=1;
      if(d>32)for(const tr of trees){
        const ds=s-tr.s+1.1,dd=d-tr.d+2;
        shade=min(shade,.48+.52*smooth(0,tr.size*.7,sqrt(ds*ds+dd*dd)));
      }
      c.multiplyScalar(shade);col.push(c.r,c.g,c.b);
      if(i&&j){let q=i*n+j;idx.push(q-n-1,q-n,q,q-n-1,q,q-1)}
   }
 }
 const terrain=meshOf(parent,pts,col,idx,shared.land);
 terrain.receiveShadow=true;
 // Clustered crowns, grey drift rock, and side branches are baked into one buffer.
 const xyz=[],rgb=[];
 function vertex(p,c,k=1){xyz.push(p[0],p[1],p[2]);rgb.push(c.r*k,c.g*k,c.b*k)}
 function ellipsoid(x,y,z,sx,sy,sz,D,L,isLeaf){
    const g=shared.ico, jitter=rand()*2,tilt=(rand()-.5)*.22;
    for(let j=0;j<g.length;j+=9){
      const edge=.12*rand(), lighting=clamp(.37+edge+.29*g[j+1]-.23*g[j]+.19*g[j+2]);
      for(let k=j;k<j+9;k+=3){
         let u=g[k],v=g[k+1],r=g[k+2];
         const f=1+.13*sin(u*6+v*4+r*12+jitter*23);
         const t=clamp(lighting*.56+.44*clamp(.34+v*.56-u*.32+r*.2)+(isLeaf?(rand()-.5)*.25:0));
         xyz.push(x+u*f*sx,y+(v*f+u*tilt)*sy,z+r*f*sz);
         rgb.push(D.r+(L.r-D.r)*t,D.g+(L.g-D.g)*t,D.b+(L.b-D.b)*t);
      }
    }
 }
 const bark=C(0x453e2e),barkLit=C(0x755b3f);
 function branch(o,p,r0,r1){
   const N=5;
   for(let k=0;k<N;k++){
     const l=k*TAU/N,r=(k+1)*TAU/N;
     function tip(t,P,R){vertex([P[0]+cos(t)*R,P[1],P[2]+sin(t)*R],cos(t)<-.3?barkLit:bark)}
     tip(l,o,r0);tip(r,o,r0);tip(r,p,r1);tip(r,p,r1);tip(l,p,r1);tip(l,o,r0);
   }
 }
 for(const tree of trees){
   const {s,d,y,size:h}=tree,p=pos(s,d,y-.7);
   let q=[p[0]+h*(rand()-.4)*.25,p[1]+h*.67,p[2]-h*.11];
   const dark=C(rand()<.52?0x10473f:0x1a5139),high=C(rand()>.56?0x8dbf39:0x60a93b);
   branch(p,q,h*.044,h*.023);
   const N=4+floor(rand()*3);
   for(let i=0;i<N;i++){
      let az=i*2.4+s,a0=(i/N)*.54+.4,ld=(1-i/N)*.39+.088;
      let pt=[q[0]+cos(az)*ld*h,p[1]+a0*h,q[2]+sin(az)*ld*h];
      let foot=[q[0],p[1]+h*a0*.69,q[2]];
      branch(foot,pt,h*.022,h*.012);
      let size=h*(.17+rand()*.12);
      ellipsoid(...pt,size*1.31,size*.72,size,dark,high,true);
      for(let j=0;j<4;j++){
         let angle=az+j*TAU/4,rad=size*(.29+rand()*.39);
         ellipsoid(pt[0]+cos(angle)*size,pt[1]+(rand()-.4)*size*.82,pt[2]+sin(angle)*size*.8,
            rad*1.32,rad*.73,rad,dark,high,true);
      }
   }
 }
 const seaEdge=[],foamColors=[],foamIdx=[];
 function coastLine(s){
   let lo=4,hi=22;
   for(let j=0;j<8;j++){let d=(lo+hi)/2;if(height(s,d,I)<0)lo=d;else hi=d}
   return lo;
 }
 for(let s=a+2;s<b-2;s+=.69){
   const d=coastLine(s);
   const k=seaEdge.length/3, width=.7+.32*cos(s*1.3)+rand()*.8;
   seaEdge.push(...pos(s,d+.25,.15),...pos(s,d-width,.1));
   foamColors.push(.87,1,1,.24,.81,.84);
   if(k>0&&rand()>.1)foamIdx.push(k-2,k-1,k,k-1,k+1,k);
   if(rand()<.47){
     let size=.32+rand()**2*2.01;
     const p=pos(s,max(6.7,d-rand()*1.7),rand()*.35-.14);
     ellipsoid(...p,size*.76,size*(.55+rand()*.5),size,slate,rockHi,false);
   }
 }
 meshOf(parent,xyz,rgb,null,shared.foliage);
 meshOf(parent,seaEdge,foamColors,foamIdx,shared.foam);
}
function fieldMesh(group,blooms,clock){
 const xy=[],tints=[],ix=[];
 // Negative green marks vertices that take the per-plant tint.
 function v(x,y,z,r,g=-1,b=0){xy.push(x,y,z);tints.push(r,g,b);return xy.length/3-1}
 function tri(a,b,c){ix.push(a,b,c)}
 if(!blooms){
   for(let i=0;i<3;i++){
     const a=2.4*i,dx=cos(a),dz=sin(a),bend=.1+.22*(i%3),h=.73+.24*sin(i*1.6+.5);
     function P(f,w,c){const l=.13+bend*f*f;return v(dx*l-dz*w,h*f,dz*l+dx*w,c)}
     const b=P(-.21,-.046,.24),c=P(-.21,.046,.24),d=P(.54,-.034,.94),e=P(.54,.034,.94),f=P(1,0,1.38);
     tri(b,c,d);tri(c,d,e);tri(d,e,f);
   }
 }else{
    const stem=(x,y,z)=>v(x,y,z,.094,.265,.032);
    for(let a of [0,1.57]){
       let x=cos(a)*.011,z=sin(a)*.011;
       const k=stem(-x,-.14,-z);stem(x,-.14,z);stem(-x,1,-z);stem(x,1,z);
       tri(k,k+1,k+2);tri(k+2,k+1,k+3);
    }
    for(let i=0;i<3;i++){
      const a=2.4*i,dx=cos(a),dz=sin(a),h=.1+i*.19;
      let k=stem(0,h,0);
      for(let j of [-1,1])v(dx*.104-dz*j*.058,h+.14,dz*.104+dx*j*.058,.2,.49,.035);
      v(dx*.277,h+.205,dz*.277,.48,.72,.105);
      tri(k,k+1,k+2);tri(k+1,k+2,k+3);
    }
    // Cupped petals, slightly tilted, with a raised saffron centre.
    const N=7,center=v(0,1.04,0,1,.61,.016),ring=[];
    for(let i=0;i<N;i++){
       let a=i*TAU/N;
       function petal(offset,r,h,c){
          let x=cos(a+offset)*r,z=sin(a+offset)*r;
          return v(x,1+h-.32*x,z,c);
       }
       const x=cos(a)*.053,z=sin(a)*.053;
       ring.push(v(x,1.025-.32*x,z,1,.42,.004));
       const k=petal(0,.018,.002,.74);
       petal(-.436,.12,.037,1.02);petal(.436,.12,.037,.97);
       petal(-.22,.159,.049,1.23);petal(.22,.159,.049,1.18);
       tri(k,k+1,k+2);tri(k+1,k+3,k+2);tri(k+2,k+3,k+4);
    }
    for(let i=0;i<N;i++)tri(center,ring[i],ring[(i+1)%N]);
 }
 const g=new THREE.InstancedBufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(xy,3));
 g.setAttribute('palette',new THREE.Float32BufferAttribute(tints,3));g.setIndex(ix);
 const cap=blooms?10000:36000;
 const buffer=new THREE.InstancedInterleavedBuffer(new Float32Array(cap*8),8);
 buffer.setUsage(THREE.DynamicDrawUsage);
 g.setAttribute('plant',new THREE.InterleavedBufferAttribute(buffer,4,0));
 g.setAttribute('shade',new THREE.InterleavedBufferAttribute(buffer,4,4));
 const m=new THREE.ShaderMaterial({
 side:THREE.DoubleSide,fog:true,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),clock},
 vertexShader:`
   #include <common>
   #include <fog_pars_vertex>
   #include <logdepthbuf_pars_vertex>
   uniform float clock;
   attribute vec4 plant, shade;
   attribute vec3 palette;
   varying vec3 vTint;
   void main(){
     vec3 p=position;
     float angle=shade.w;
     float sn=sin(angle),cs=cos(angle);
     p.xz=mat2(cs,sn,-sn,cs)*p.xz;
     float dist=distance(plant.xyz,cameraPosition);
     float phase=dot(plant.xz,vec2(.53,.38))-clock*2.85;
     float wind=.12+.13*sin(phase)+.064*sin(phase*1.82+angle*.45);
     p.xz+=p.y*p.y*(vec2(wind,-wind*.7)+vec2(sn,cs)*.18);
     p*=plant.w*(1.-smoothstep(18.,28.,dist));
     vec4 mvPosition=modelViewMatrix*vec4(p+plant.xyz,1.);
     vTint=palette.g<0.?palette.r*shade.rgb:palette;
     gl_Position=projectionMatrix*mvPosition;
     #include <logdepthbuf_vertex>
     #include <fog_vertex>
   }`,
 fragmentShader:`
   #include <common>
   #include <fog_pars_fragment>
   #include <logdepthbuf_pars_fragment>
   varying vec3 vTint;
   void main(){
     #include <logdepthbuf_fragment>
     gl_FragColor=vec4(vTint,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     #include <fog_fragment>
   }`
 });
 const mesh=new THREE.Mesh(g,m);g.instanceCount=0;
 mesh.frustumCulled=false;group.add(mesh);
 return {g,buffer,cap};
}
const petals=[0xfffef9,0xffeeef,0xffc115,0xffec61,0xff7797,0xffadcf,0xede7ff].map(C);
const CELL=8;
function makeCell(i,j){
  const rand=rng(Math.imul(i,152849287)^Math.imul(j,7901431)),s0=i*CELL,d0=j*CELL;
  const I=isles.find(([a,b])=>a<s0+CELL&&b>s0);
  if(!I||d0>I[2]||d0<8)return null;
  const leaves=[],flowers=[];
  for(let k=0;k<690;k++){
    let s=s0+rand()*CELL,d=d0+rand()*CELL;
    if(s<I[0]||s>I[1]||d<shore(s)+4.3)continue;
    let y=height(s,d,I);
    if(y<5)continue;
    let m=meadow(s,d),pt=pos(s,d,y-.036),rate=.52+.48*sin(s*.79+.64*d+cos(d*.8))*cos(d*.22-s*.096);
    if(k<473){
      const c=grassShade.clone().lerp(grassSun,clamp(m*.73+rand()*.66-.19)).multiplyScalar(.81+rand()*.32);
      let h=(.29+rand()*.44)*(.74+.44*rate);
      leaves.push(...pt,h,c.r,c.g,c.b,rand()*TAU);
    }else if(rand()<.12+.93*rate*rate){
      let hue=sin(s*.448-d*.58+sin(s*.214))+.58*sin(d*.389+s*.71);
      let type=hue<-.52?4:hue<.33?0:hue<1.37?2:6;
      if(rand()<.24)type=0;
      if(rand()<.35&&type<6)type++;
      let c=petals[type];
      flowers.push(...pt,.48+.41*rand()+.18*rate,c.r,c.g,c.b,rand()*TAU);
    }
  }
  return [new Float32Array(leaves),new Float32Array(flowers)];
}
// Fine strokes and small bands of darker foliage are baked once and mipmapped.
// Their scale is independent of the low-frequency sun/shadow vertex colours.
function bladeTexture(){
 const N=512,data=new Uint8Array(N*N),rand=rng(678321);
 for(let i=0;i<data.length;i++)data[i]=115+rand()*27;
 function dab(x,y,w,h,tilt,v,opacity){
   for(let a=0;a<h;a++){
     const r=(1-a/h)*w,off=x+a*tilt;
     for(let b=floor(off-r);b<=off+r;b++){
       const at=((y+a)&511)*N+(b&511);
       data[at]+=(v-data[at])*opacity;
     }
   }
 }
 for(let i=0;i<3600;i++){
   let x=rand()*N,y=floor(rand()*N),v=rand()>.5?222:39;
   dab(x,y,4+7*rand(),8+26*rand(),.26+rand()*.65,v,.37);
 }
 for(let i=0;i<39000;i++){
   let x=rand()*N,y=floor(rand()*N);
   dab(x,y,.35+1.3*rand(),2+9*rand(),rand()*.83-.13,rand()>.5?251:9,.63);
 }
 const tex=new THREE.DataTexture(data,N,N,THREE.RedFormat);
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;
 tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;
 tex.anisotropy=4;tex.needsUpdate=true;return tex;
}
function meadowMaterial(){
 const tex=bladeTexture();
 const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
 m.onBeforeCompile=shader=>{
   shader.uniforms.fieldDetail={value:tex};
   shader.vertexShader='varying vec3 vField;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n vField = position;');
   shader.fragmentShader='uniform sampler2D fieldDetail; varying vec3 vField;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 meadowUV = vField.xz + vField.y * vec2(.19,.28);
     float detail = texture2D(fieldDetail,meadowUV*.057).r-.5;
     float patches = texture2D(fieldDetail,mat2(.023,.015,-.015,.023)*meadowUV).r-.5;
     diffuseColor.rgb *= 1.+(detail*1.11+patches*.76)*vec3(1.18,.9,.72);
   `);
 };
 return m;
}
// An atlas of hand-shaped summer wildflowers on tufts of grass bridges the gap
// between the animated near geometry and the distant meadow.
function makeTufts(clock){
 const canvas=document.createElement('canvas');
 canvas.width=512;canvas.height=256;
 const ctx=canvas.getContext('2d'),rand=rng(54783);
 const hues=['#fffdf7','#ffc73a','#ff8fa4','#fffbd7','#ffe072','#fff7fc','#f78ab0','#fff4d1'];
 function stroke(x,y,dx,dy,w,col){
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.36*dx,y+.66*dy,x+dx,y+dy);
    ctx.lineTo(x+w,y);ctx.fillStyle=col;ctx.fill();
 }
 for(let i=0;i<8;i++){
   ctx.save();ctx.translate((i%4)*128,floor(i/4)*128);
   for(let j=0;j<42;j++){
      let x=19+rand()*88;
      stroke(x,124-rand()*13,rand()*26-10,-28-rand()*51,2+rand()*6,
        ['#629432','#7ea12d','#a8c53f','#d6e05b','#c5db59'][floor(rand()*5)]);
   }
   for(let j=0;j<4;j++){
      const x=15+28*j+rand()*11,y=15+rand()*47,r=5.5+rand()*4;
      ctx.beginPath();ctx.moveTo(x-6,112);ctx.lineTo(x,y);ctx.lineWidth=2;
      ctx.strokeStyle='#68922b';ctx.stroke();
      ctx.fillStyle=rand()<.2?'#fffaf4':hues[i];
      for(let p=0;p<6;p++){
         const a=p*TAU/6;
         ctx.beginPath();ctx.arc(x+r*.59*cos(a),y+r*.49*sin(a),r*.46,0,TAU);ctx.fill();
      }
      ctx.beginPath();ctx.arc(x,y,r*.33,0,TAU);ctx.fillStyle='#ffae17';ctx.fill();
   }
   ctx.restore();
 }
 const atlas=new THREE.CanvasTexture(canvas);atlas.colorSpace=THREE.SRGBColorSpace;
 return new THREE.ShaderMaterial({
   uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),clock,atlas:{value:atlas}},
   fog:true,side:THREE.DoubleSide,
   vertexShader:`
    #include <common>
    #include <fog_pars_vertex>
    #include <logdepthbuf_pars_vertex>
    attribute vec4 root;
    varying vec2 atlasUV;
    uniform float clock;
    void main(){
      float id=floor(root.w);
      float d=distance(root.xyz,cameraPosition);
      float fade=smoothstep(13.,24.,d)*(1.-smoothstep(74.,113.,d));
      float size=(.8+fract(root.w)*.88)*fade;
      vec4 mvPosition=modelViewMatrix*vec4(root.xyz,1.);
      vec2 q=position.xy;
      q.x+=.067*sin(root.x*.53+root.z*.38-clock*2.85)*q.y*q.y;
      mvPosition.xy+=vec2(q.x,q.y-.16)*size;
      atlasUV=(position.xy+vec2(.5,0.)+vec2(mod(id,4.),1.-floor(id*.25)))*vec2(.25,.5);
      gl_Position=projectionMatrix*mvPosition;
      #include <logdepthbuf_vertex>
      #include <fog_vertex>
    }`,
   fragmentShader:`
     #include <common>
     #include <fog_pars_fragment>
     #include <logdepthbuf_pars_fragment>
     uniform sampler2D atlas;
     varying vec2 atlasUV;
     void main(){
       vec4 c=texture2D(atlas,atlasUV);
       if(c.a<.35)discard;
       #include <logdepthbuf_fragment>
       gl_FragColor=vec4(c.rgb,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #include <fog_fragment>
     }`
 });
}
function addTufts(parent,I,id,material){
 const [a,b,w]=I,rand=rng(982+id*58211),roots=[];
 for(let i=0;i<(b-a)*min(w,84)*.86;i++){
    const s=a+(b-a)*rand(),d=11+(min(w,84)-11)*rand();
    if(d<shore(s)+4.6)continue;
    const amount=.51+.42*sin(s*.79+.64*d+cos(d*.8))*cos(d*.22-s*.096);
    if(rand()>.09+1.35*amount*amount)continue;
    const y=height(s,d,I);if(y<5.7)continue;
    let h=sin(s*.448-d*.58+sin(s*.214))+.58*sin(d*.389+s*.71);
    let type=h<-.44?2:h<.39?0:1;
    if(rand()<.23)type=0;
    if(rand()<.5)type=[5,4,6][type];
    roots.push(...pos(s,d,y-.035),type+rand()*.99);
 }
 const g=new THREE.InstancedBufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));
 g.setIndex([0,1,2,2,1,3]);
 g.setAttribute('root',new THREE.InstancedBufferAttribute(new Float32Array(roots),4));g.instanceCount=roots.length/4;
 const mesh=new THREE.Mesh(g,material);
 mesh.frustumCulled=false;parent.add(mesh);return mesh;
}
export function createCoast(){
 const group=new THREE.Group();group.name='Summer headlands';
 const clock={value:0},ico=new THREE.IcosahedronGeometry(1,0);
 const shared={
   land:meadowMaterial(), tufts:makeTufts(clock),
   foliage:new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true}),
   foam:new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true}),
   ico:ico.getAttribute('position').array
 };
 const chunks=isles.map((I,id)=>{
    const unit=new THREE.Group();group.add(unit);
    makeIsland(unit,I,id,shared);
    return {unit,I,tufts:addTufts(unit,I,id,shared.tufts)};
 });
 ico.dispose();
 const layers=[fieldMesh(group,false,clock),fieldMesh(group,true,clock)],cache=new Map();
 const last=new V(1e6,0,0),dir=new V(),lastDir=new V(),vp=new THREE.Matrix4(),frustum=new THREE.Frustum();
 function update(t,camera){
   clock.value=t;
   const p=camera.position;
   camera.getWorldDirection(dir);
   if(last.distanceToSquared(p)<2.25&&dir.dot(lastDir)>.999)return;
   last.copy(p);lastDir.copy(dir);
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   frustum.setFromProjectionMatrix(vp);
   const d=R-Math.hypot(p.x,p.z);
   let s=Math.atan2(p.z,p.x)*R;if(s<-100)s+=LOOP;
   for(const {I:[a,b,w],unit,tufts} of chunks){
      const ds=abs(s-(a+b)*.5);tufts.visible=min(ds,LOOP-ds)<(b-a)*.5+155&&d>-110&&d<205&&p.y<175;
      unit.visible=min(ds,LOOP-ds)<(b-a)*.5+660&&d>-600&&d<w+600;
   }
   const offset=[0,0];
   if(d>-27&&d<238&&p.y<78){
     const ci=floor(s/CELL),cj=floor(d/CELL);
     for(let i=ci-7;i<=ci+7;i++)for(let j=max(cj-5,1);j<=cj+5;j++){
       const [x,_,z]=pos((i+.5)*CELL,(j+.5)*CELL,0),vx=x-p.x,vz=z-p.z;
       if(vx*vx+vz*vz>37*37)continue;
       
       const key=i*1000+j;
       if(!cache.has(key)){
         cache.set(key,makeCell(i,j));
         if(cache.size>390)cache.delete(cache.keys().next().value);
       }
       const cell=cache.get(key);
       if(!cell)continue;
       for(let k=0;k<2;k++){
          let n=cell[k].length;
          if(n+offset[k]>layers[k].cap*8)continue;
          const src=cell[k],target=layers[k].buffer.array,pl=frustum.planes;
          // Broad margin avoids popping when the lens pans between stream updates.
          plants: for(let t=0;t<n;t+=8){
             const x=src[t],y=src[t+1],z=src[t+2];
             if((x-p.x)**2+(y-p.y)**2+(z-p.z)**2>31*31)continue;
             for(let j=0;j<4;j++){
                const f=pl[j],N=f.normal;
                if(x*N.x+y*N.y+z*N.z+f.constant < -4.6)continue plants;
             }
             const at=offset[k];
             for(let a=0;a<8;a++)target[at+a]=src[t+a];
             offset[k]+=8;
          }
       }
     }
   }
   for(let k=0;k<2;k++){
     const {g,buffer}=layers[k];
     g.instanceCount=offset[k]/8;
     if(offset[k]){
       buffer.clearUpdateRanges();buffer.addUpdateRange(0,offset[k]);buffer.needsUpdate=true;
     }
   }
 }
 function heightAt(x,z){
   const d=R-Math.hypot(x,z);
   let s=Math.atan2(z,x)*R;if(s<-100)s+=LOOP;
   const I=isles.find(([a,b])=>a<s&&b>s);
   return I?max(0,height(s,d,I)):0;
 }
 return {group,update,heightAt};
}




