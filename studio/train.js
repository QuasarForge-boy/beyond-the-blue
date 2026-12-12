import * as THREE from 'three';

// The body, undercarriage and the cabin are built in car-local coordinates.
// Each finish is baked into a single indexed mesh to keep the scene light.
const V = THREE.Vector3, Q = THREE.Quaternion, PI = Math.PI;
const Y = new V(0,1,0), X = new V(1,0,0), Z = new V(0,0,1);
const red=0xe94231, lower=0xb82a26, cream=0xffedc4, ivory=0xfff3cf, trim=0xffda8a,
      black=0x182834, slate=0x324456, steel=0x697a86, lead=0x455669, chrome=0xb2bec0,
      rubber=0x243440, wood=0x9e5736, honey=0xcc8446, brass=0xd3a458, wall=0xffe5b6;
const unitBox=new THREE.BoxGeometry(1,1,1), plane=new THREE.PlaneGeometry(1,1);
const cache=new Map();
function cylinder(n) {
  if(!cache.has(n)) cache.set(n,new THREE.CylinderGeometry(1,1,1,n));
  return cache.get(n);
}
const tc=new THREE.Color(), tv=new V(), tn=new V(), tq=new Q();
class Batch {
  p=[]; n=[]; i=[]; c=[]; uv=[];
  put(geo,color,x,y,z,sx,sy,sz,q=null,rect=null) {
    const a=geo.attributes, idx=geo.index, offset=this.p.length/3;
    tc.set(color);
    for(let j=0;j<a.position.count;j++){
      tv.fromBufferAttribute(a.position,j);
      tv.set(tv.x*sx,tv.y*sy,tv.z*sz);
      tn.fromBufferAttribute(a.normal,j);
      tn.set(tn.x/sx,tn.y/sy,tn.z/sz).normalize();
      if(q){tv.applyQuaternion(q);tn.applyQuaternion(q);}
      this.p.push(x+tv.x,y+tv.y,z+tv.z);
      this.n.push(tn.x,tn.y,tn.z);this.c.push(tc.r,tc.g,tc.b);
      if(rect) this.uv.push((rect[0]+a.uv.getX(j)*rect[2])/2048,1-(rect[1]+(1-a.uv.getY(j))*rect[3])/2048);
    }
    for(let j=0;j<idx.count;j++) this.i.push(offset+idx.getX(j));
  }
  box(c,x,y,z,w,h,d,angle=0,axis=Z){
    this.put(unitBox,c,x,y,z,w,h,d,angle?tq.setFromAxisAngle(axis,angle):null);
  }
  rod(c,r,x,y,z,xx,yy,zz,n=8) {
    const dir=new V(xx-x,yy-y,zz-z), h=dir.length();
    if(h>1e-5)this.put(cylinder(n),c,(x+xx)/2,(y+yy)/2,(z+zz)/2,r,h,r,tq.setFromUnitVectors(Y,dir.normalize()));
  }
  quad(c,a,b,d,e) {
    const o=this.p.length/3;
    tc.set(c);
    tn.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(tv.set(d[0]-a[0],d[1]-a[1],d[2]-a[2])).normalize();
    for(const v of [a,b,d,e]) {this.p.push(...v);this.n.push(tn.x,tn.y,tn.z);this.c.push(tc.r,tc.g,tc.b);}
    this.i.push(o,o+1,o+2,o,o+2,o+3);
  }
  emit(group,material,name,shadow=true){
    if(!this.i.length)return;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    if(this.uv.length)g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.i); g.computeBoundingSphere();
    const mesh=new THREE.Mesh(g,material);
    mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=shadow;group.add(mesh);
    return mesh;
  }
}
function makeGraphics() {
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=2048;
  const c=canvas.getContext('2d');
  const rects={};
  function block(id,x,y,w,h,bg) {
    c.setTransform(1,0,0,1,x,y);
    if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h);}
    rects[id]=[x+1,y+1,w-2,h-2];
  }
  function type(s,x,y,px,clr,font='sans-serif',weight=600){
    c.fillStyle=clr;c.textAlign='center';c.textBaseline='middle';
    c.font=weight+' '+px+'px '+font;c.fillText(s,x,y);
  }
  function disk(x,y,r,fill) {
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
  }
  function bird(x,y,k,color) {
    c.strokeStyle=color;c.lineWidth=k*.14;c.lineCap='round';
    c.beginPath();c.moveTo(x-k,y-.32*k);c.quadraticCurveTo(x-.38*k,y-.38*k,x,y);
    c.quadraticCurveTo(x+.25*k,y-.57*k,x+k,y-.8*k);c.stroke();
  }
  block('dest',0,0,768,230,'#132e3a');
  type('青   海',384,94,145,'#fffadc','"Yu Mincho","SimSun",serif');
  type('A   O   M   I',384,196,39,'#ffe5af');
  block('express',780,0,384,222,'#ba3429');
  type('急  行',192,88,104,'#fff5d1');
  type('EXPRESS',192,175,44,'#fff5d1');
  block('plate',1180,0,540,160,'#9a2e26');type('モ  ハ   1 0 3',270,80,72,'#fff2bf');
  block('badge',0,250,512,512);
  disk(256,256,255,'#5b392c');disk(256,256,246,'#ffd697');disk(256,256,230,'#0c5572');
  c.save();c.beginPath();c.arc(256,256,212,0,PI*2);c.clip();
  c.fillStyle='#8edcea';c.fillRect(0,0,512,300);disk(255,194,114,'#ffb653');
  for(let i=0;i<4;i++){
    c.fillStyle=['#fff2bc','#23aead','#077b9a','#0c5572'][i];c.beginPath();c.moveTo(0,515);
    const y=200+i*24;
    c.lineTo(0,y);c.bezierCurveTo(116,y-113,278,y+145,512,y-40);c.lineTo(512,515);c.fill();
  }
  bird(191,155,50,'white');bird(331,111,35,'white');c.restore();
  type('青 海',256,336,91,'#fff6d9','"Yu Mincho",serif');
  type('S E A S I D E',256,409,28,'#f5d394');
  block('cab',540,250,600,760,'#0f2b39');
  const grad=c.createLinearGradient(0,0,0,760);
  grad.addColorStop(0,'#184058');grad.addColorStop(.52,'#316b80');grad.addColorStop(1,'#102839');
  c.fillStyle=grad;c.fillRect(0,0,600,760);
  c.fillStyle='rgba(195,247,255,.12)';
  for(const x of [121,166,394]) {
    c.beginPath();c.moveTo(x,0);c.lineTo(x+(x===166?150:25),0);c.lineTo(x-264+(x===166?150:25),760);c.lineTo(x-264,760);c.fill();
  }
  c.fillStyle='rgba(7,28,39,.55)';c.fillRect(0,675,600,85);c.fillRect(0,0,600,46);
  block('route',0,1040,2000,290,'#fff5de');
  const stops=['潮 見','風 待','白 岬','青 葉','海 鳴','夏 島','汐 入','青 海'];
  c.fillStyle='#14757b';c.fillRect(116,146,1768,13);
  for(let j=0;j<8;j++){
    let x=116+j*252;disk(x,152,22,j===7?'#c63126':'#14757b');disk(x,152,12,'#fffdf4');
    type(stops[j],x,81,50,j===7?'#c63126':'#243b3d');
    type(['SHIOMI','KAZEMACHI','SHIRASAKI','AOBA','UMINARI','NATSUJIMA','SHIOIRI','AOMI'][j],x,219,23,'#735536');
  }
  block('soda',1180,250,420,480,'#75ded1');
  c.fillStyle='#f6f1ce';c.fillRect(0,105,420,241);
  disk(210,226,109,'#ffb332');disk(210,226,95,'#fff0ab');disk(210,226,76,'#ffa131');
  type('夏 み か ん',210,60,51,'#114d59');
  type('S O D A',210,412,48,'#10454b');
  block('ticket',0,1370,700,340,'#f8db9b');
  c.setLineDash([10,9]);c.strokeStyle='#ae703e';c.strokeRect(16,16,668,308);c.setLineDash([]);
  type('青  海  電  鉄',350,62,50,'#554738');
  type('潮 見  →  青 海',350,175,70,'#383330');
  type('08 . 16      一日乗車券     0103',350,268,37,'#793027');
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return {tex,rects};
}

export function createTrain(){
  const {tex,rects}=makeGraphics();
  const painted=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const ink=new THREE.MeshBasicMaterial({vertexColors:true,map:tex,alphaTest:.45,side:THREE.DoubleSide});
  const lamps=new THREE.MeshBasicMaterial({vertexColors:true});
  const pane=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.68,depthWrite:false});
  // Front faces only, so the countryside seen from the seat stays perfectly clear.
  pane.onBeforeCompile = sh=>{
    sh.vertexShader='varying vec3 vEye; varying vec3 vNrm; varying vec2 vSide;\n'+sh.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nvEye=-mvPosition.xyz; vNrm=normalMatrix*normal; vSide=position.zy;');
    sh.fragmentShader='varying vec3 vEye; varying vec3 vNrm; varying vec2 vSide;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float f = 1.-abs(dot(normalize(vEye),normalize(vNrm)));
      float ray = fract(.28*vSide.x-.097*vSide.y+.18*normalize(vEye).x);
      float line = smoothstep(.15,.156,ray)*(1.-smoothstep(.28,.295,ray));
      diffuseColor.rgb += vec3(.09,.18,.23)*(.8*f*f+.39*line+smoothstep(1.75,2.8,vSide.y)*.39);
      diffuseColor.a = .65 + .29*f;`);
  };
  function car(idx){
    const group=new THREE.Group(), body=new Batch(), glow=new Batch(), glass=new Batch(), labels=new Batch(), cabin=new Batch();
    const B=body.box.bind(body), R=body.rod.bind(body), C=cabin.box.bind(cabin), T=cabin.rod.bind(cabin);
    const decal=(id,x,y,z,w,h,theta=0,pitch=0)=>labels.put(plane,0xffffff,x,y,z,w,h,1,
      new Q().setFromEuler(new THREE.Euler(pitch,theta,0,'YXZ')),rects[id]);
    const cab=idx===0?1:idx===2?-1:0;
    group.name='Aomi · '+(103-idx);
    // Rounded car ends and solid bands of enamel, with a real opening for every picture window.
    function band(y0,y1,color,extra=0){
      const y=(y0+y1)/2, h=y1-y0;
      for(const s of [-1,1]){
        B(color,s*(1.408+extra),y,0,.084,h,16.92);
        B(color,0,y,s*(8.658+extra),2.42,h,.084);
        for(const k of [-1,1]){
          const point=(a,l)=>[s*(1.21+(.24+extra)*Math.cos(a)),l,k*(8.46+(.24+extra)*Math.sin(a))];
          for(let j=0;j<7;j++){
            const a=j*PI/14,b=(j+1)*PI/14;
            body.quad(color,point(a,y0),point(b,y0),point(b,y1),point(a,y1));
          }
        }
      }
    }
    band(.765,.91,lower);band(.91,1.167,red);band(1.167,1.204,trim,.003);band(1.204,1.572,red);
    band(1.572,1.62,lower);band(1.62,1.68,cream);band(2.96,3.303,cream);
    band(3.303,3.345,red,.003);band(3.345,3.426,ivory);band(3.426,3.47,slate,.01);
    B(black,0,.833,0,2.76,.194,17.13);
    C(0x906849,0,.966,0,2.734,.105,17.0);
    C(0xf5dcac,0,3.312,0,2.738,.07,17.06);
    for(const s of [-1,1]){
      B(cream,0,2.32,s*8.658,2.42,1.28,.084);
      // quarter-round corners
      for(const k of [-1,1]){
        const arc=(a,h)=>[s*(1.21+.24*Math.cos(a)),h,k*(8.46+.24*Math.sin(a))];
        for(let j=0;j<7;j++){
          const a=j*PI/14,b=(j+1)*PI/14;body.quad(cream,arc(a,1.68),arc(b,1.68),arc(b,2.96),arc(a,2.96));
        }
      }
      // gently sprung barrel roof
      for(let j=0;j<11;j++){
        const p=(n,z)=>[s*1.445*Math.sin(n*PI/22),3.465+.373*Math.cos(n*PI/22),z];
        const color=[0xbac1c1,0xbac1c1,0xbac1c1,0xbac1c1,0xb3bbbb,0xacb7ba,0xa4afb2,0x97a6ab,0x8d9ca1,0x7f8b94,0x717d87][j];
        body.quad(color,p(j,-8.475),p(j,8.475),p(j+1,8.475),p(j+1,-8.475));
        for(const k of [-1,1]){
          const q=n=>[.835*p(n,0)[0],3.465+.35*Math.cos(n*PI/22),k*8.7];
          body.quad(color,p(j,k*8.475),p(j+1,k*8.475),q(j+1),q(j));
          body.quad(cream,q(j),q(j+1),[q(j+1)[0],3.46,k*8.7],[q(j)[0],3.46,k*8.7]);
        }
      }
    }
    const windows=[[-7.385,1.72],[-3.886,.87],[-2.24,2.02],[0,2.06],[2.24,2.02],[3.886,.87],[7.385,1.72]];
    for(const s of [-1,1]){
      const angle=s*PI/2;
      let a=-8.46;
      for(const [z,w] of windows){
        const b=z-w/2;
        B(cream,s*1.408,2.32,(a+b)/2,.084,1.28,b-a);
        a=z+w/2;
        // gasket, anodized outer rim, timber reveal and sill
        for(const k of [-1,1]){
          B(black,s*1.448,2.32,z+k*(w/2-.01),.027,1.313,.059);
          B(chrome,s*1.465,2.32,z+k*(w/2-.006),.015,1.293,.022);
          B(black,s*1.448,2.32+k*.626,z,.03,.067,w);
          B(chrome,s*1.464,2.32+k*.621,z,.016,.024,w);
          C(wood,s*1.362,2.32,z+k*(w/2+.009),.112,1.32,.064);
          C(honey,s*1.302,2.32,z+k*(w/2+.016),.028,1.326,.029);
          C(0xe3d8bf,s*1.363,2.32+k*.608,z,.121,.054,w-.035);
          C(steel,s*1.34,2.32,z+k*(w/2-.046),.095,1.21,.021);
        }
        B(steel,s*1.442,2.728,z,.024,.043,w-.035);
        B(chrome,s*1.457,2.741,z,.012,.012,w-.035);
        C(wood,s*1.302,1.671,z,.2,.069,w+.079);
        C(0xe4ac65,s*1.298,1.706,z,.213,.015,w+.082);
        C(0x643b28,s*1.307,1.627,z,.164,.027,w+.04);
        glass.put(plane,0x10344c,s*1.426,2.32,z,w-.034,1.236,1,tq.setFromAxisAngle(Y,angle));
      }
      B(cream,s*1.408,2.32,(a+8.46)/2,.084,1.28,8.46-a);
      for(const k of [-1,1]){
        const z=k*5.423;
        B(rubber,s*1.466,2.057,z,.026,2.309,1.788);
        B(steel,s*1.485,.944,z,.142,.076,1.775);
        B(lead,s*1.427,.765,z,.298,.061,1.801);
        for(const m of [-1,1]){
          const d=z+m*.426;
          B(red,s*1.483,1.291,d,.017,.636,.829);
          B(trim,s*1.494,1.186,d,.011,.036,.83);
          B(cream,s*1.483,2.386,d,.017,1.554,.829);
          B(rubber,s*1.501,2.346,d,.019,1.141,.612);
          B(0x275266,s*1.514,2.346,d,.014,1.057,.534);
          B(chrome,s*1.514,2.72,d,.016,.027,.551);
          B(steel,s*1.499,1.75,z+m*.079,.02,.211,.061);
          B(black,s*1.512,1.75,z+m*.074,.012,.176,.03);
          B(chrome,s*1.505,2.061,z+m*.87,.027,2.13,.021);
          C(wood,s*1.35,2.08,d,.07,2.17,.831);
          C(0x315969,s*1.307,2.307,d,.025,1.08,.555);
        }
        B(ivory,s*1.5,3.209,z,.114,.041,1.92);
        B(black,s*1.456,3.149,k*3.027,.038,.238,.73);
        decal('dest',s*1.478,3.149,k*3.027,.662,.199,angle);
      }
      decal('plate',s*1.458,1.397,0,.755,.211,angle);
      for(const k of [-1,1]){
        B(steel,s*1.37,1.367,k*8.23,.065,.031,.335);
        R(chrome,.018,s*1.51,1.29,k*8.31,s*1.51,2.5,k*8.31);
        for(const y of [1.28,2.51]) R(chrome,.018,s*1.44,y,k*8.31,s*1.51,y,k*8.31);
      }
    }
    // Driver's ends, lamp barrels, a cast-metal headmark and the gangways.
    for(const k of [-1,1]){
      const z=k*8.7;
      if(k!==cab){
        B(black,0,2.034,k*8.818,1.51,2.473,.4);
        for(let j=0;j<4;j++)B(slate,0,2.034,k*(8.728+j*.078),1.603,2.567,.043);
        C(wood,0,2.03,k*8.5,2.733,2.46,.086);
        C(honey,0,2.09,k*8.433,1.14,2.08,.08);
        C(slate,0,2.32,k*8.38,.89,1.09,.034);
        continue;
      }
      const roundPanel=(color,x,y,w,h,r,depth)=>{
        const p=[];
        for(let j=0;j<4;j++){
          const sx=j===0||j===3?1:-1,sy=j<2?1:-1;
          for(let i=0;i<5;i++){
            const a=(j+i/4)*PI/2;
            p.push([x+sx*(w/2-r)+r*Math.cos(a),y+sy*(h/2-r)+r*Math.sin(a),z+k*depth]);
          }
        }
        for(let j=0;j<p.length;j++)body.quad(color,[x,y,z+k*depth],p[j],p[(j+1)%p.length],[x,y,z+k*depth]);
      };
      roundPanel(slate,0,3.212,1.146,.415,.076,.019);
      roundPanel(black,0,3.212,1.083,.377,.063,.026);
      decal('dest',0,3.212,z+k*.036,.994,.301,k>0?0:PI);
      for(const s of [-1,0,1]){
        const x=s*.821,w=s?.726:.713;
        if(!s)B(0xc4af87,x,2.127,z+k*.009,.812,1.831,.023);
        if(!s)B(cream,x,2.127,z+k*.025,.765,1.787,.018);
        roundPanel(lead,x,2.342,w+.053,1.238,.093,.044);
        roundPanel(chrome,x,2.342,w+.029,1.213,.076,.048);
        roundPanel(black,x,2.342,w,1.19,.073,.052);
        decal('cab',x,2.342,z+k*.06,w-.075,1.087,k>0?0:PI);
        if(s){
          R(rubber,.012,x-s*.2,1.767,z+k*.079,x+s*.168,2.173,z+k*.079);
          R(rubber,.016,x+s*.028,1.893,z+k*.087,x+s*.286,2.375,z+k*.087);
          R(steel,.018,x-.31,1.677,z+k*.069,x+.31,1.677,z+k*.069);
          for(const p of [-1,1])R(steel,.018,x+p*.31,1.677,z+k*.069,x+p*.31,1.677,z+k*.005);
          if(s===k)decal('express',x,1.995,z+k*.066,.367,.209,k>0?0:PI);
          const xx=s*.955;
          R(lower,.239,xx,1.376,z,xx,1.376,z+k*.09,24);
          R(lead,.206,xx,1.376,z+k*.086,xx,1.376,z+k*.136,24);
          R(chrome,.177,xx,1.376,z+k*.136,xx,1.376,z+k*.151,24);
          R(black,.153,xx,1.376,z+k*.151,xx,1.376,z+k*.158,24);
          glow.rod(k>0?0xffc565:0xf24b2d,.137,xx,1.376,z+k*.158,xx,1.376,z+k*.169,24);
          glow.rod(k>0?0xfffde3:0xff7c4f,.107,xx,1.376,z+k*.169,xx,1.376,z+k*.176,24);
          R(slate,.079,xx,1.027,z,xx,1.027,z+k*.073,12);
          R(0x932128,.057,xx,1.027,z+k*.073,xx,1.027,z+k*.08,12);
          R(lead,.023,1.275*s,2.995,z-k*.098,1.579*s,2.795,z+k*.193);
          B(slate,1.583*s,2.685,z+k*.193,.156,.259,.068,-s*.36,Y);
          B(chrome,1.583*s,2.685,z+k*.154,.135,.222,.018,-s*.36,Y);
          B(lead,s*.809,.573,z-k*.061,1.006,.373,.266,s*k*.08,Y);
          B(steel,s*.809,.367,z-k*.055,.976,.046,.284,s*k*.08,Y);
          R(rubber,.044,s*.522,.896,z+k*.093,s*.307,.406,z+k*.188);
        }
      }
      R(slate,.339,0,1.407,z+k*.019,0,1.407,z+k*.127,32);
      decal('badge',0,1.407,z+k*.136,.661,.661,k>0?0:PI);
      B(black,0,.717,z,.577,.33,.475);
      B(slate,0,.693,z+k*.294,.338,.205,.29);
      B(lead,0,.727,z+k*.454,.428,.256,.124);
      B(black,0,.73,z+k*.521,.252,.117,.021);
    }
    // Two bogies, eight steel wheels and suspended equipment.
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        const z=5.971*k;
        for(const m of [-1,1]){
          const d=z+1.046*m;
          R(black,.405,.671*s,.413,d,.831*s,.413,d,20);
          R(lead,.338,.832*s,.413,d,.868*s,.413,d,20);
          R(steel,.161,.869*s,.413,d,1.134*s,.413,d,12);
          B(slate,1.162*s,.432,d,.242,.277,.399);
          R(lead,.102,1.288*s,.432,d,1.332*s,.432,d,10);
          for(let j=0;j<4;j++)R(j%2?lead:black,.121,1.194*s,.334+j*.074,z+.452*m,1.194*s,.404+j*.074,z+.452*m);
        }
        B(slate,s*1.038,.543,z,.216,.216,2.946);
        B(black,s*1.021,.713,z,.296,.117,3.138);
        B(steel,s*1.164,.533,z,.079,.056,1.962);
      }
      for(let j=0;j<4;j++){
        const z=-3.19+2.012*j;
        B(slate,s*.79,.536,z,.856,.438,1.861);
        B(lead,s*1.221,.536,z,.025,.357,1.699);
        for(let m=0;m<4;m++)B(black,s*1.242,.438+.061*m,z,.02,.031,1.567);
      }
      R(black,.044,s*1.264,.691,-3.98,s*1.264,.691,3.986);
    }
    // Roof service walkway, vents and the single diamond-shaped pantograph.
    for(const s of [-1,1]){
      B(lead,s*.843,3.796,0,.236,.045,15.804);
      B(0xadb5b6,s*.843,3.83,0,.195,.034,15.766);
      R(steel,.031,s*1.11,3.743,-7.82,s*1.11,3.743,7.82);
    }
    for(let j=-3;j<=3;j++){
      if(idx===1&&Math.abs(j-2)<2)continue;
      const z=j*2.43;
      B(lead,0,3.838,z,1.046,.083,1.046);
      B(steel,0,3.923,z,.895,.122,.931);
      B(0xabb6bb,0,4.006,z,1.047,.061,1.062);
      for(const s of [-1,1]) B(black,0,3.918,z+s*.469,.774,.05,.021);
    }
    if(idx===1){
      const z=4.67;
      for(const s of [-1,1]){
        for(const m of [-1,1]){
          for(let j=0;j<4;j++)R(j%2?0x998f77:ivory,.093,s*.494,3.815+j*.06,z+m*.846,s*.494,3.873+j*.06,z+m*.846);
        }
        B(lead,.494*s,4.079,z,.104,.108,2.104);
        for(const m of [-1,1]){
          R(black,.041,s*.443,4.132,z+m*.154,s*.443,4.791,z+1.415*m);
          R(lead,.031,s*.443,4.791,z+1.415*m,s*.368,5.477,z+m*.099);
          R(steel,.066,s*.405,4.791,z+1.415*m,s*.489,4.791,z+1.415*m);
        }
        R(black,.033,-.867,5.511,z+s*.094,.867,5.511,z+s*.094);
        R(black,.025,s*.867,5.511,z-.094,s*1.068,5.365,z);
        R(black,.025,s*.867,5.511,z+.094,s*1.068,5.365,z);
        R(slate,.033,-.443,4.791,z+s*1.415,.443,4.791,z+s*1.415);
      }
    }
    // A varnished timber interior, woven teal seats, hanging straps and brass parcel shelves.
    for(const s of [-1,1]){
      C(wood,s*1.342,1.299,0,.048,.562,16.72);
      C(0xb26e3c,s*1.342,3.135,0,.05,.33,16.72);
      C(0x77482f,s*1.302,3.276,0,.075,.055,16.72);
      C(brass,s*1.299,2.984,0,.062,.034,16.72);
      for(const z of [-6.42,-4.46,-3.344,-1.116,1.116,3.344,4.46,6.42]){
        C(0xaa6038,s*1.322,2.32,z,.072,1.32,.139);
        C(0xd39256,s*1.278,2.32,z,.018,1.311,.113);
        C(0xeab677,s*1.265,2.32,z+.045,.005,1.309,.008);
        if(idx===1) {
          T(brass,.017,s*1.225,1.908,z,s*1.225,2.529,z,10);
          for(const y of [1.908,2.529]){
            T(brass,.019,s*1.226,y,z,s*1.266,y,z);
            T(0x976137,.033,s*1.258,y,z,s*1.268,y,z,10);
          }
        }
      }
      for(const z of [-7.39,-2.24,0,2.24,7.39]){
        for(const k of [-1,1]){
          const d=z+k*.898;
          C(0x483929,s*.876,1.228,d-.166*k,.887,.369,.445);
          C(0x256372,s*.876,1.438,d-.154*k,.924,.153,.472);
          C(0x164652,s*.876,1.695,d,.914,.516,.121,k*.127,X);
          C(0x226575,s*.876,1.706,d,.89,.473,.142,k*.127,X);
          C(0x548889,s*.876,1.951,d+k*.029,.912,.039,.138);
          C(0xffefd4,s*.876,1.906,d+k*.024,.441,.131,.153,k*.127,X);
          C(wood,s*.403,1.563,d-k*.114,.063,.053,.367);
          T(brass,.022,s*.404,1.26,d-k*.266,s*.404,1.564,d-k*.266);
        }
      }
      if(idx!==1)continue;
      C(wood,s*1.278,3.139,0,.045,.256,1.685);
      decal('route',s*1.25,3.139,0,1.603,.226,-s*PI/2);
      for(const z of [-2.24,2.24])decal('route',s*1.31,3.139,z,1.603,.226,-s*PI/2);
      for(let i=0;i<5;i++)T(i===0?brass:chrome,.013,s*(.793+i*.109),2.959,-4.427,s*(.793+i*.109),2.959,4.427);
      for(let i=-11;i<=11;i++)T(steel,.008,s*.784,2.953,i*.39,s*1.242,2.953,i*.39,6);
      for(const z of [-4.41,-3.34,-1.114,1.114,3.34,4.41]){
        T(brass,.023,s*1.335,2.928,z,s*.784,2.928,z);
        T(brass,.023,s*.784,2.928,z,s*1.328,3.252,z);
      }
      T(chrome,.018,s*.578,3.028,-8.127,s*.578,3.028,8.127);
      const ring=new THREE.TorusGeometry(.079,.014,6,16);
      for(let i=-8;i<=8;i++){
        const z=i*.919;
        if(!i)continue;
        C(0x996342,s*.578,2.911,z,.013,.242,.041);
        C(brass,s*.578,2.851,z,.018,.041,.048);
        cabin.put(ring,ivory,s*.578,2.719,z,1,1,1,tq.setFromAxisAngle(Y,s*PI/2));
        if(i%2===0)T(brass,.018,s*.578,3.025,z,s*.578,3.277,z);
      }
      ring.dispose();
      for(const z of [-6,-3,0,3,6]){
        C(lead,s*.372,3.247,z,.189,.062,2.321);
        glow.box(0xfff4cb,s*.372,3.209,z,.126,.037,2.244);
      }
      const zz=s*2.04;
      C(0x743b2e,s*1.029,3.101,zz,.362,.247,.787);
      for(const k of [-1,1]){
        C(honey,s*1.029,3.102,zz+k*.248,.369,.254,.049);
        C(brass,s*.838,3.113,zz+k*.248,.02,.053,.056);
      }
      C(wood,s*.819,3.115,zz,.038,.043,.204);
    }
    if(idx===1){
      // Passenger's keepsakes, placed below the sea horizon.
      const x=1.246,z=.629;
      T(steel,.046,x,1.714,z,x,1.866,z,24);
      T(0x6cd0c1,.0468,x,1.722,z,x,1.858,z,24);
      T(chrome,.0477,x,1.863,z,x,1.871,z,24);
      T(lead,.014,x,1.871,z,x,1.873,z,10);
      decal('soda',x-.047,1.791,z,.072,.116,-PI/2+.28);
      T(0xe85b46,.004,x-.007,1.872,z+.016,x+.013,1.965,z+.016,8);
      T(ivory,.004,x+.013,1.965,z+.016,x-.028,1.994,z+.016,8);
      decal('ticket',1.258,1.715,.433,.191,.096,-PI/2+.19,-PI/2);
      C(0x7c442c,.893,1.641,1.351,.467,.281,.238);
      C(0xb07941,.893,1.754,1.351,.481,.074,.247);
      for(const m of [-1,1]){
        C(0x573224,.893+m*.144,1.651,1.351,.037,.296,.251);
        C(brass,.893+m*.144,1.695,1.218,.043,.041,.013);
        T(wood,.017,.893+m*.087,1.781,1.351,.893+m*.087,1.868,1.351);
      }
      T(wood,.017,.806,1.868,1.351,.98,1.868,1.351);
    }
    body.emit(group,painted,'Enamel • running gear');
    cabin.emit(group,painted,'Timber • upholstery',false).receiveShadow=true;
    labels.emit(group,ink,'Lettering • headmark',false);
    glass.emit(group,pane,'Sea glass',false);
    glow.emit(group,lamps,'Lamps',false);
    return group;
  }
  const cars=[car(0),car(1),car(2)];
  return {cars,seat:new V(.36,2.36,-.32),update(t){
    cars.forEach((g,i)=>{
      g.children.forEach(m=>{m.position.y=.004*(Math.sin(11*t-i)+.45*Math.sin(17.2*t+i));});
    });
  }};
}
