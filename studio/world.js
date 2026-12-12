import * as T from 'three'
import skyImg from './sky.webp'
const PI=Math.PI,TAU=2*PI,{cos,sin,abs}=Math, V=T.Vector3,R=640,S=TAU*R/260;
let seed=31341
const rand=()=> ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export function loc(d,x=0,y=0){return new V(cos(d/R)*(R+x),y,sin(d/R)*(R+x))}
const box=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0), bush=new T.DodecahedronGeometry(1,0), cyl=new T.CylinderGeometry(1,1,1,12),cone=new T.CylinderGeometry(.66,1,1,16)
const lit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function batch(parent){
 let positions=[],normals=[],colors=[],indices=[]
 let node=new T.Object3D(),col=new T.Color(),p=new V(),n=new V(),nm=new T.Matrix3()
 function put(g,c,x,y,z,w=1,h=1,l=1,ry=0,rx=0,rz=0){
 node.position.set(x,y,z);node.rotation.set(rx,ry,rz,'YXZ');node.scale.set(w,h,l);node.updateMatrix();nm.getNormalMatrix(node.matrix)
 col.set(c)
 const base=positions.length/3,a=g.attributes
 for(let i=0;i<a.position.count;i++){
 p.fromBufferAttribute(a.position,i).applyMatrix4(node.matrix);n.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm)
 positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(col.r,col.g,col.b)
 }
 if(g.index) for(let i of g.index.array)indices.push(base+i)
 else for(let i=0;i<a.position.count;i++)indices.push(base+i)
 }
 function stick(c,aa,bb,w=.05){
 const a=new V(...aa),b=new V(...bb),m=a.clone().lerp(b,.5)
 const v=b.sub(a),len=v.length()
 const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()),'YXZ')
 put(box,c,...m.toArray(),w,len,w,rot.y,rot.x,rot.z)
 }
 function end(shadows=true){
 const g=new T.BufferGeometry()
 for(let [name,attr] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(name,new T.Float32BufferAttribute(attr,3))
 g.setIndex(indices)
 let mesh=new T.Mesh(g,lit);mesh.castShadow=mesh.receiveShadow=shadows;parent.add(mesh);return mesh
 }
 return [put,(...args)=>put(box,...args),stick,end]
}
function bridge(scene){
 const arch=new T.Shape()
 arch.moveTo(-S*.5,6.35);arch.lineTo(S*.5,6.35);arch.lineTo(S*.5,2.65);arch.bezierCurveTo(S*.32,6.42,-S*.32,6.42,-S*.5,2.65);arch.closePath()
 const archG=new T.ExtrudeGeometry(arch,{depth:2.92,bevelEnabled:false,curveSegments:22})
 archG.translate(0,0,-1.46);archG.rotateY(PI/2)
 const tmp=new T.Group(),[p,b,l,end]=batch(tmp)
 b(0xb5b2a5,0,2.7,0,3,6.2,1.7)
 b(0x6d8286,0,.25,0,3.15,1.3,1.85)
 b(0x828888,0,3.5,0,3.22,.36,2.02)
 b(0xcbccc3,0,4.25,0,3.28,1.05,2.12)
 const steel=0x46535b
 function rail(col,x,y,w,h,len=S,z=S/2){
 const a=z/R
 b(col,(R+x)*cos(a)-R,y,(R+x)*sin(a),w,h,len*(1+x/R)+.012,-a)
 }
 p(archG,0xaaaeb1,R*cos(S/2/R)-R,0,R*sin(S/2/R),1,1,1,-S/2/R)
 rail(0x808f95,0,6.48,3.68,.51)
 rail(0xd3cfc3,0,6.94,4.52,.48)
 rail(0x6a635b,0,7.25,3.8,.21)
 for(let i=0;i<22;i++)rail(i%2?0x62504b:0x716059,0,7.49,2.36,.24,.23,i*S/22)
 for(let sign of [-1,1]){
 rail(0x9d9b91,sign*2.05,7.36,.42,.4)
 rail(steel,sign*.57,7.75,.13,.3)
 rail(0xb8b9b3,sign*.57,7.95,.18,.1)
 rail(0x536779,sign*2.18,7.93,.051,.052)
 rail(0x71818a,sign*2.18,8.27,.063,.055)
 for(let i=0;i<6;i++)rail(0x657078,sign*2.18,7.91,.058,.81,.066,i*S/6)
 }
 const span=end()
 const mastTmp=new T.Group(),[cp,cb,cl,ce]=batch(mastTmp)
 cb(0x9da19c,2.08,11.36,0,.19,8.06,.19)
 cb(0x646d70,2.08,7.93,0,.38,.98,.38)
 cb(0x576672,.79,14.65,0,3.18,.096,.096)
 cl(steel,[2.1,13.2,0],[.5,14.65,0],.078)
 cl(steel,[2.1,15.33,0],[-.3,14.65,0],.048)
 cb(steel,.78,13.56,0,1.8,.067,.067)
 for(let i=0;i<4;i++)cp(cyl,0xe5e7d9,.01,14.7+i*.083,0,.098,.048,.098)
 const mast=ce()
 const wireTmp=new T.Group(),[wp,wb,wl,we]=batch(wireTmp)
 function wirePoint(z,y){return [R*cos(z/R)-R,y,R*sin(z/R)]}
 for(let i=0;i<8;i++){
 let t=i/8,u=(i+1)/8
 let pt=f=>wirePoint(f*S*2,14.98-4*f*(1-f)*.91)
 wl(0x283f54,pt(t),pt(u),.033)
 wl(0x4f6374,wirePoint(t*S*2,13.55),wirePoint(u*S*2,13.55),.039)
 wl(0x384657,pt(t),wirePoint(t*S*2,13.55),.019)
 }
 const wire=we(false)
 const pieces=[]
 for(let i=0;i<260;i++){
 let grp=new T.Group()
 grp.add(span.clone())
 if(i%2===1)grp.add(mast.clone(),wire.clone())
 grp.position.copy(loc(i*S));grp.rotation.y=-i*S/R;pieces.push(grp);scene.add(grp)
 }
 return camera=>{
 for(let group of pieces){
 group.visible=group.position.distanceToSquared(camera.position)<580*580
 if(group.visible&&group.children[1])group.children[1].visible=camera.near>.1||group.position.distanceToSquared(camera.position)>120
 }
 }
}
function sky(scene){
 const tex=new T.TextureLoader().load(skyImg)
 tex.wrapS=T.RepeatWrapping
 const mat=new T.ShaderMaterial({depthWrite:false,depthTest:false,side:T.BackSide,uniforms:{map:{value:tex},t:{value:0}},vertexShader:`
 varying vec3 v;
 void main(){v=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}
 `,fragmentShader:`
 uniform sampler2D map;uniform float t;varying vec3 v;
 void main(){
 vec3 d=normalize(v);
 float h=asin(d.y);
 float u=atan(d.z,d.x)/6.2831853+t*.000067;
 vec3 c=textureLod(map,vec2(u,h/.884),.43).rgb;
 float sun=max(0.,dot(d,normalize(vec3(-.55,.85,.42))));
 c+=vec3(.95,.93,.8)*(.32*pow(sun,9.)+.58*pow(sun,155.)+1.1*pow(sun,2200.));
 c+=vec3(.077,.076,.04)*pow(max(0.,dot(d,normalize(vec3(.85,.36,-.33)))),12.);
 c=mix(c,vec3(.045,.37,.77),smoothstep(.73,1.25,h));
 gl_FragColor=vec4(c,1.);
 }`})
 const dome=new T.Mesh(new T.SphereGeometry(1600,48,32),mat);dome.frustumCulled=false;dome.renderOrder=-99;scene.add(dome)
 return time=>mat.uniforms.t.value=time
}
function house(b,x,y,z,w,h,col){
 b(0xffedce,x,y+h*.5,z,w,h,w*1.32)
 for(const s of [-1,1]){
 b(col,x+s*w*.28,y+h+.32,z,w*.66,.22,w*1.55,0,0,-s*.47)
 b(0x456273,x+s*(w/2+.03),y+h*.55,z,.08,h*.45,w*.92)
 for(let j=-1;j<=1;j++)b(0xfff0d9,x+s*(w/2+.1),y+h*.55,z+w*j*.28,.1,h*.54,.1)
 }
 for(let sign of [-1,1]){
 b(0x694e38,x,y+h*.35,z+sign*(w*.66+.04),w*.24,h*.71,.12)
 b(0xffdfae,x,y+h*.76,z+sign*(w*.66+.16),w*.42,.15,.52)
 }
 b(0xf7e2cd,x+w*.25,y+h+.75,z-w*.4,.5,1.7,.5)
}
function lightHouse(p,b,x,y,z){
 const red=0xd0412e,ink=0x303f55,ivory=0xfff8eb
 p(cone,ivory,x,y+7,z,2.36,14,2.36)
 p(cyl,ivory,x,y+14.1,z,2.35,.54,2.35)
 p(cyl,ink,x,y+14.52,z,2.28,.32,2.28)
 p(cyl,red,x,y+15.02,z,1.42,1.08,1.42)
 p(cyl,0xffdb85,x,y+16.25,z,1.26,1.52,1.26)
 p(cyl,red,x,y+17.1,z,1.64,.3,1.64)
 p(cone,red,x,y+17.6,z,1.6,.84,1.6)
 p(cyl,ink,x,y+18.68,z,.062,1.8,.062)
 for(let j=0;j<12;j++){
 let a=j*TAU/12
 b(ink,x+cos(a)*2.16,y+15.1,z+sin(a)*2.16,.068,.91,.068)
 b(ink,x+cos(a)*2.16,y+15.56,z+sin(a)*2.16,.072,.076,1.17,-a)
 b(ink,x+cos(a)*1.25,y+16.22,z+sin(a)*1.25,.085,1.6,.085)
 }
 for(let i=0;i<3;i++)b(ink,x-2.28+i*.19,y+2+i*4,z,.32,1.33,.67)
}
function island(scene,d,offset,size,kind){
 let parent=new T.Group();parent.userData.radius=size;parent.position.copy(loc(d,offset));parent.rotation.y=-d/R;scene.add(parent)
 const [p,b,l,end]=batch(parent)
 const w=size,h=Math.min(w*.38,16)
 p(bush,0x6b756e,0,-.45,0,w,h*1.14,w*1.58)
 const field=(x,z)=>1.14+h*1.075*Math.sqrt(Math.max(.0,1-(x/(w*.98))**2-(z/(w*1.52))**2))+.16*sin(x*1.42+z)*sin(z)
 const detail=kind===1?76:26
 let ground=new T.SphereGeometry(1,detail,detail/2,0,TAU,0,PI/2),pts=ground.attributes.position,colors=[]
 for(let i=0;i<pts.count;i++){
 let x=pts.getX(i)*w*.98,z=pts.getZ(i)*w*1.52,r=Math.hypot(x,z)
 let f=.4+.17*cos(.65*x+.45*z)+.13*sin(z*.89)+.25*rand()
 let c=new T.Color(0x45813f).lerp(new T.Color(0xc3ce41),f)
 if(kind===1){
 if(Math.abs(x+3.13+.47*z+1.4*sin(z*.31))<.96&&z>0)c.lerp(new T.Color(0xe0cb93),.74)
 c.multiplyScalar(.56+.44*T.MathUtils.smoothstep(r,2.3,5.8))
 }
 pts.setXYZ(i,x,field(x,z),z)
 colors.push(c.r,c.g,c.b)
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals()
 let grass=new T.Mesh(ground,lit);grass.receiveShadow=true;parent.add(grass)
 if(kind===1){
 for(let i=0;i<850;i++){
 const a=TAU*rand(),r=Math.sqrt(rand())*.99,x=w*r*.98*cos(a),z=w*r*1.52*sin(a)
 const size=.11+rand()**3*(r<.62?.4:1.37)
 if(Math.abs(x+3.13+.47*z+1.4*sin(z*.31))<1&&z>0)continue
 p(bush,[0x568832,0x54852f,0x9eb836,0x799e34,0x376843][i%5],x,field(x,z)-.12,z,size*1.5,size,size*1.2,a)
 }
 }
 for(let i=0;i<115;i++){
 let a=rand()*TAU,r=.84+rand()*.23,m=w*(.049+rand()*.145)
 p(ball,[0x536775,0x617079,0x70817d,0x828882][i%4],cos(a)*r*w,.06,sin(a)*r*w*1.49,m,m*(.43+rand()),m*1.4,rand()*3,rand()*.54)
 }
 for(let i=0;i<115;i++){
 let a=rand()*TAU,r=.26+rand()*.58,m=(.05+rand()*.11)*w
 let x=cos(a)*r*w,z=sin(a)*r*w*1.37
 let y=field(x,z)-m*.35
 if((kind===1&&x<.4*w&&z>-.38*w)||(kind===2&&x<-w*.1))continue
 p(bush,[0x3b722d,0x518d34,0x5a9835,0x86a72b,0x2b6740][i%5],x,y,z,m,m*(.75+rand()*.91),m,rand()*3)
 }
 if(kind===1){
 lightHouse(p,b,0,field(0,0)-.34,0)
 house(b,-5,field(-5,5)-.88,5,4.35,3.55,0xb94b31)
 for(let i=0;i<9;i++)p(bush,0x5d922c,-7+rand()*3,h-3.1,rand()*9,2,1.5,2)
 }
 if(kind===2){
 for(let k=0;k<2;k++)for(let i=0;i<13;i++){
 let z=(i-6+k*.29)*8.3,x=-w*(.26+.39*k+.09*rand())*Math.sqrt(1-(z/w*.66)**2)
 if(abs(z)>w*1.22)continue
 const y=field(x,z)
 b(0x9f9584,x,y-2.35,z,6.3,3.54,7.78)
 house(b,x,y-.82,z,3.4+rand()*1.55,3.1+rand()*2.4,[0x395979,0xb84d36,0x64767f,0xb45845][(i+2*k)%4])
 }
 for(let i=0;i<11;i++){
 const z=(i-5)*w*.16
 let x=-w*.77*Math.sqrt(1-(z/w*.72)**2)
 p(bush,0x568239,x,field(x,z),z,1.9,2.6+rand()*3,2.4)
 }
 b(0x9d764c,-w-4,1.32,0,18,.42,3.15)
 for(let i=0;i<5;i++)for(let k of [-1,1])b(0x655044,-w-11+i*3,1,k*1.45,.29,2.8,.29)
 l(0x726650,[-w-11,1,0],[-w-11,7.1,0],.16)
 b(0xe46036,-w-11,6.45,1.23,.1,1.2,2.5)
 }
 if(kind===3){
 const rotors=parent.userData.rotors=[]
 for(let i=-1;i<=1;i++){
 let x=i*.31*w,z=i*w*.93,y=field(x,z)+22
 p(cone,0xf5f2de,x,y-11.5,z,.84,24,.84)
 b(0xf7f5e9,x,y,z,3.35,1.68,1.72)
 const rotor=new T.Group(),[rp,rb,rl,finish]=batch(rotor)
 rp(bush,0xfdfffc,0,0,0,1.2,1.2,1.2)
 for(let j=0;j<3;j++){
 const a=j*TAU/3
 rp(cone,0xfff9eb,0,6.5*cos(a),6.5*sin(a),.13,13,.73,0,a)
 rp(cone,0xe9513a,0,12.6*cos(a),12.6*sin(a),.14,1.2,.46,0,a)
 }
 rotor.position.set(x-1.95,y,z);finish(false);rotors.push(rotor);parent.add(rotor)
 }}
 end()
 return parent
}
function horizon(scene){
 const g=new T.BufferGeometry(),v=[],cols=[],ind=[],segments=1080
 for(let j=0;j<3;j++){
 let radius=1550-j*340
 for(let i=0;i<=segments;i++){
 const a=i*TAU/segments
 const height=(.16+.32*cos(7*a+2*j)+.18*sin(11*a-2*j)+.113*sin(31*a+j)+.061*cos(61*a)+.034*sin(157*a)+.018*cos(266*a)+rand()*.015-j*.22-.98*Math.pow(Math.max(0,cos(a+.88)),18))
 for(let k=0;k<2;k++){
 const h=k===1?Math.max(-.017,height)*radius*.074:-60
 v.push(radius*cos(a),h,radius*sin(a))
 let col=new T.Color([0x82b7d5,0x5599bb,0x327e9d][j]).lerp(new T.Color(0xb7ddeb),k===0?.87:.27-rand()*.024)
 cols.push(col.r,col.g,col.b)
 }
 let o=v.length/3-2
 if(i)ind.push(o-2,o-1,o,o-1,o+1,o)
 }}
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(ind)
 let m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide}));scene.add(m)
 return cam=>m.position.set(cam.position.x,0,cam.position.z)
}
function yachts(scene){
 const boats=[]
 const sail=new T.BufferGeometry()
 sail.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.65,.45,2.45,0,8.7,0, .65,.45,2.45,0,.1,3.75,0,8.7,0],3));sail.computeVertexNormals()
 for(let i=0;i<30;i++){
 const boat=new T.Group(),[p,b,l,end]=batch(boat)
 let d=i===0?-79:i===1?-112:i*143+rand()*85
 let offset=i===0?84:i===1?64:45+rand()*220
 boat.position.copy(loc(d,offset))
 boat.rotation.y=rand()*1.8-.9-d/R
 p(bush,0x274559,0,.25,0,1.35,.92,5.36)
 b(0xfff1d6,0,.75,0,1.94,.43,7.65)
 b(0x638798,0,.99,1,1.3,.45,2.58)
 b(0x524746,0,5.95,0,.085,10.6,.085)
 p(sail,0xfffbed,0,2.1,0,1,1,1)
 p(sail,i%3?0xfdf3d6:0xfbd182,0,1.53,0,1,.86,-1.1)
 b(0xe35331,0,10.8,.61,.06,.48,1.16)
 end(false)
 const shade=new T.Mesh(new T.CircleGeometry(1,18),new T.MeshBasicMaterial({color:0x07435a,depthWrite:false,transparent:true,opacity:.54}))
 shade.rotation.x=-PI/2;shade.scale.set(1.9,5.55,1);shade.position.copy(boat.position);shade.position.y=.104;shade.rotation.order='YXZ';shade.rotation.y=boat.rotation.y;scene.add(shade)
 scene.add(boat);boats.push(boat)
 }
 return (t,cam)=>boats.forEach((m,i)=>{m.visible=m.position.distanceToSquared(cam.position)<280000;m.rotation.z=sin(t*1.7+i)*.068;m.position.y=.089*sin(t+i)})
}
function gulls(scene){
 let wings=[]
 for(let i=0;i<8;i++){
 let m=new T.Group()
 for(let s of [-1,1]){
 let [p,b,l,end]=batch(m)
 p(ball,0xfffef5,.43*s,0,0,.57,.084,.193,0,0,.24*s)
 p(ball,0xfcf8ea,1.18*s,.02,-.15,.6,.042,.136,.31*s,0,-.24*s)
 p(ball,0x3b525c,1.65*s,-.103,-.326,.22,.041,.074,.31*s,0,-.28*s)
 end(false)
 }
 let body=new T.Mesh(ball,new T.MeshLambertMaterial({color:0xfffbef}));body.scale.set(.13,.126,.54);m.add(body)
 scene.add(m);wings.push(m)
 }
 return (t,d)=>wings.forEach((m,i)=>{
 let u=t*.138+i*1.21
 m.position.copy(loc(d-54+24*sin(u*.6)+i*5,35+26*cos(u*.39)+11*(i%3),21+(i%4)*4.1+3*sin(t*.36+i*4)))
 m.rotation.y=-d/R+sin(u)*1.8;m.rotation.z=.27*cos(u)
 m.children[0].rotation.z=-(m.children[1].rotation.z=.145+.4*Math.pow(Math.max(0,sin(u)),2)*sin(5*t+i))
 })
}
export function world(scene,sea){
 let clouds=sky(scene),tracks=bridge(scene),range=horizon(scene),boats=yachts(scene),birds=gulls(scene)
 let islands=[island(scene,-48,119,19,1)]
 for(let i=1;i<=18;i++){
 const kind=[0,2,0,3,0,2,0,1,0,3,2,0,0,1,3,0,2,0,0][i]
 const w=kind===2?42:kind===3?34:kind===1?19:9+rand()*15
 const offset=kind===0?108+rand()*82:92+rand()*31
 islands.push(island(scene,i*210+rand()*46,offset,w,kind))
 }
 for(let i=0;i<9;i++)islands.push(island(scene,80+430*i,-196-rand()*175,44+rand()*38,0))
 return (t,d,camera)=>{
 clouds(t);tracks(camera);range(camera);boats(t,camera);birds(t,d)
 const local=sea.mesh.material.uniforms.isles.value
 islands.sort((a,b)=>a.position.distanceToSquared(camera.position)-b.position.distanceToSquared(camera.position))
 for(let i=0;i<local.length;i++){
 const {position:p,userData:u,rotation:r}=islands[i]
 local[i].set(p.x,p.z,u.radius,-r.y)
 }
 for(const m of islands){
 m.visible=m.position.distanceToSquared(camera.position)<580*580
 if(m.visible&&m.userData.rotors)m.userData.rotors.forEach((r,i)=>r.rotation.x=t*.51+i*2.65)
 }
 }
}
