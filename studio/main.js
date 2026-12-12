import {ambience} from './sound.js'
import * as T from 'three'
import {createTrain} from './train.js'
import {createSea} from './sea.js'
import {createCoast} from './coast.js'
import {world,loc} from './world.js'
const $=id=>document.getElementById(id)
const {sin,cos,PI,max,min,exp}=Math, V=T.Vector3,clamp=T.MathUtils.clamp
const canvas=$('view'),scene=new T.Scene()
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
scene.background=new T.Color(0xa8dcfa)
scene.fog=new T.FogExp2(0x8fcce4,.00348)
const camera=new T.PerspectiveCamera(45,1,.18,4200)
const sun=new T.DirectionalLight(0xfff3d9,2.05),ambient=new T.HemisphereLight(0xfff7ed,0xa6c7f6,1.58)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:5,far:215})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00017;sun.shadow.normalBias=.038;sun.shadow.radius=2
scene.add(sun,sun.target,ambient)
const train=createTrain(),sea=createSea(),coast=createCoast(),land=world(scene,sea)
scene.add(...train.cars,sea.mesh,coast.group)
let mode=0,t=0,d=0,playing=true,zoom=1,yaw=0,pitch=0,cinema=0,keys=new Set(),aspect,quality=1,dirty=true
function resize(){
 aspect=innerWidth/innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(2800000/(innerWidth*innerHeight)))*quality)
 renderer.setSize(innerWidth,innerHeight,false)
 camera.aspect=aspect;dirty=true
}
resize();window.addEventListener('resize',resize)
function aim(pos,tar,fov){
 camera.position.copy(pos);camera.lookAt(tar);camera.fov=fov
}
const up=new V(0,1,0),freePos=new V()
function getCamera(dt){
 let w=clamp(1.55/aspect,1,2.8)
 camera.near=.23
 if(mode===0){
 const target=loc(d-10.8,0,12.96)
 const base=loc(d+26,-24.8,16.35).sub(target)
 base.applyAxisAngle(up,yaw).multiplyScalar(zoom*w**.68)
 base.y+=pitch*base.length()+max(0,w-1)*3.23
 let pos=target.clone().add(base)
 pos.y=max(pos.y,1.8,(coast.heightAt?.(pos.x,pos.z)||0)+1.3)
 aim(pos,target,45+5*(w-1))
 }else if(mode===1){
 let c=train.cars[1];camera.near=.048
 let pos=c.localToWorld(train.seat.clone())
 let dir=new V(1,0,.32).normalize().applyAxisAngle(up,yaw)
 dir.y=-.052+pitch+.003*sin(t*2.7)
 aim(pos,pos.clone().add(dir.applyQuaternion(c.quaternion)),clamp(66*zoom+6*(w-1),42,92))
 }else if(mode===2){
 cinema+=dt
 let phase=(cinema/13)%5,f=phase%1,e=f*f*(3-2*f)
 let settings=[
 [-26+9*e,36-17*e,17-4*e,-10+5*e,11.3,43],
 [42-9*e,21-68*e,6+5*e,-15,10.5,47],
 [8+37*e,-79+13*e,33+23*e,-14,7,44],
 [17+8*e,32-12*e,5.4+2*e,-5,9.6,38],
 [-21+6*e,60-92*e,20+21*e,-16,10,56]
 ][Math.floor(phase)]
 let [x,z,y,a,b,angle]=settings
 const target=loc(d+a,0,b),offset=loc(d+z,x,y).sub(target)
 offset.multiplyScalar(1+(w-1)*.25)
 if(w>1.6&&x<0)offset.y+=5*(w-1)
 aim(target.clone().add(offset),target,angle+11*(w-1))
 }else{
 const scale=dt*(keys.has('ShiftLeft')?65:18)
 let dir=new V(cos(yaw)*cos(pitch),sin(pitch),sin(yaw)*cos(pitch))
 let axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 freePos.addScaledVector(dir,(axis('KeyW','KeyS')+stickY)*scale)
 freePos.addScaledVector(new V(-sin(yaw),0,cos(yaw)),(axis('KeyD','KeyA')+stickX)*scale)
 freePos.y+=axis('KeyE','KeyQ')*scale
 freePos.y=clamp(freePos.y,max(1.25,(coast.heightAt?.(freePos.x,freePos.z)||0)+1),160)
 aim(freePos,freePos.clone().add(dir),54)
 }
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
let last=0,elapsed=0,samples=0,changing=0
function frame(now){
 requestAnimationFrame(frame)
 let dt=last?min(.14,(now-last)*.001):0;last=now
 if(!playing&&!dirty&&mode!==3)return
 if(playing&&now>changing&&!document.hidden){
 elapsed+=dt;samples++
 if(samples>=60){
 const mean=elapsed/samples
 const target=mean>.035?max(.66,quality-.14):mean<.0174?min(1,quality+.07):quality
 if(target!==quality){quality=target;resize();changing=now+5800}
 samples=elapsed=0
 }
 }
 dirty=false
 if(playing){t+=dt*speed;d=t*7.4}
 train.cars.forEach((car,i)=>{
 const s=d-18*i
 car.position.copy(loc(s,-.026,8));car.rotation.y=-s/640
 })
 train.update(t)
 getCamera(playing||mode===3?dt:0)
 const focus=mode===3?camera.position:loc(d-8,0,7)
 sun.target.position.copy(focus);sun.position.copy(focus).add(new V(-55+6*sin(t*.019),85+8*sin(t*.025),42+6*sin(t*.017)))
 sun.intensity=2.27+.17*sin(t*.13)+.09*sin(t*.45)
 sea.update(t,camera);coast.update(t,camera);land(t,d,camera)
 if(sound)audio.update(d,mode===1,playing,speed);renderer.render(scene,camera)
 $('loader').hidden=true
}
function switchTo(i){
 if(i===3){
 freePos.copy(camera.position)
 const dir=camera.getWorldDirection(new V());if(mode===1)freePos.addScaledVector(dir,5.5)
 yaw=Math.atan2(dir.z,dir.x);pitch=Math.asin(dir.y)
 }else yaw=pitch=0
 clearTimeout(timer);$('toast').classList.remove('show')
 mode=i;document.body.classList.toggle('free',mode===3)
 if(mode===3)toast(coarse?'左侧摇杆移动 · 拖动画面转向':'拖动转向 · WASD 移动 · Q / E 升降 · Shift 加速')
 if(mode===1)toast(coarse?'拖动环顾 · 双指缩放':'拖动环顾 · 滚轮缩放')
 zoom=1;cinema=0;dirty=true
 document.querySelectorAll('.mode').forEach((el,k)=>el.setAttribute('aria-pressed',k===i))
}
const icon=path=>'<svg viewBox="0 0 24 24">'+path+'</svg>'
let speed=1,sound=false,audio,stickX=0,stickY=0,timer=0,clean=false
function toast(text){
 $('toast').textContent=text;$('toast').classList.add('show')
 clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),3100)
}
function stateIcon(id,label,key,path){
 let el=$(id);el.title=label+' ('+key+')';el.setAttribute('aria-label',label);el.innerHTML=icon(path)
}
function sync(){
 stateIcon('play',playing?'暂停':'继续','空格',playing?'<path stroke-width="3.8" d="M7.7 5v14M16.3 5v14"/>':'<path fill="currentColor" d="m6 4 13 8-13 8Z"/>')
 stateIcon('sound',sound?'关闭环境声':'打开环境声','M','<path d="M3 9h4l5-4v14l-5-4H3Z"/>'+(sound?'<path d="M15.5 8.3q3 3.7 0 7.4M18.3 5.5q6.1 6.5 0 13"/>':'<path d="m16 10 5 5m-5 0 5-5"/>'))
 $('sound').setAttribute('aria-pressed',sound)
 stateIcon('full',document.fullscreenElement?'退出全屏':'全屏','F',document.fullscreenElement?'<path d="M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"/>':'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>')
 $('speed').textContent=speed.toFixed(1)+'×';dirty=true
}
sync()
const coarse=matchMedia('(pointer:coarse)').matches
document.querySelectorAll('.mode').forEach((el,i)=>el.onclick=()=>switchTo(i))
$('play').onclick=()=>{playing=!playing;sync()}
$('speed').onclick=()=>{speed=({1:1.5,1.5:2,2:.5,.5:1})[speed];sync()}
$('sound').onclick=()=>{
 try{audio??=ambience();sound=!sound;audio.toggle(sound);sync()}
 catch{toast('当前浏览器无法开启声音')}
}
$('photo').onclick=()=>{
 renderer.render(scene,camera)
 canvas.toBlob(blob=>{
 if(!blob){toast('当前浏览器无法保存照片');return}
 let link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download='Beyond the Blue - '+new Date().toTimeString().slice(0,8).replaceAll(':','-')+'.png'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),15000)
 toast('已拍下此刻的风景')
 },'image/png')
}
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toggleUI()}
}
document.addEventListener('fullscreenchange',sync)
function toggleUI(){clean=!clean;document.body.classList.toggle('clean',clean);document.querySelector('.hud').inert=clean}
$('hide').onclick=toggleUI
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 keys.add(e.code);if(e.repeat){if(e.code==='Space')e.preventDefault();return}
 if(/^Digit[1-4]$/.test(e.code)){document.activeElement.blur();switchTo(+e.code.slice(-1)-1)}
 if(e.code==='Space'){e.preventDefault();$('play').click()}
 if(e.code==='KeyH'||(e.code==='Escape'&&clean))toggleUI()
 if(e.code==='KeyM')$('sound').click()
 if(e.code==='KeyF')$('full').click()
 if(e.code==='KeyP')$('photo').click()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
document.addEventListener("visibilitychange",()=>{last=0;if(sound)audio.toggle(!document.hidden)})
window.addEventListener('blur',()=>{keys.clear();stickX=stickY=0})
const stick=$('stick')
function joystick(e){
 const rect=stick.getBoundingClientRect()
 let dx=e.clientX-rect.left-52,dy=e.clientY-rect.top-52,d=Math.max(32,Math.hypot(dx,dy))
 stickX=dx/d;stickY=-dy/d
 stick.firstElementChild.style.transform='translate('+32*stickX+'px,'+(-32*stickY)+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);joystick(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joystick(e)}
stick.onlostpointercapture=()=>{stickX=stickY=0;stick.firstElementChild.style.transform=''}
const pointers=new Map()
let moved=0
function separation(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function dolly(delta){
 if(mode===3)freePos.addScaledVector(camera.getWorldDirection(new V()),-delta*.038)
 else if(mode!==2)zoom=clamp(zoom*exp(delta*.001),mode===0?.48:.67,mode===0?2.15:1.35)
 dirty=true
}
canvas.onwheel=e=>{e.preventDefault();dolly(e.deltaY)}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=pointers.size>1?10:0
}
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId);if(!p)return
 const dx=e.clientX-p.x,dy=e.clientY-p.y
 const dist=pointers.size===2?separation():0
 p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy)
 if(pointers.size===2){dolly((dist-separation())*3);return}
 if(moved<3||mode===2)return
 const k=1.68/max(340,innerHeight)
 if(mode===3){yaw+=dx*k;pitch=clamp(pitch-dy*k,-1.53,1.53)}
 if(mode===1){yaw=clamp(yaw-dx*k,-1.46,2.02);pitch=clamp(pitch-dy*k,-.83,.79)}
 if(mode===0){yaw+=dx*k;pitch=clamp(pitch+dy*k,-.32,1.25)}
 dirty=true
}
canvas.onpointerup=e=>{
 if(moved<6&&clean)toggleUI()
 pointers.delete(e.pointerId)
}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.ondblclick=()=>{if(mode!==3)switchTo(mode)}
canvas.oncontextmenu=e=>e.preventDefault()
requestAnimationFrame(frame)
