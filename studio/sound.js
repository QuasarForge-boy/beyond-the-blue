// Ocean, breeze, a low traction motor and the wheelsets over rail joints.
export function ambience(){
 const ac=new AudioContext(),out=ac.createGain(),rails=ac.createGain(),surf=ac.createGain()
 out.gain.value=0;out.connect(ac.destination);rails.connect(out);surf.connect(out)
 const noise=ac.createBuffer(2,ac.sampleRate*8,ac.sampleRate)
 for(let c=0;c<2;c++){let a=noise.getChannelData(c);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 function layer(dst,f,q,amp,rate,range){
 const src=ac.createBufferSource(),eq=ac.createBiquadFilter(),gain=ac.createGain()
 src.buffer=noise;src.loop=true;eq.type='bandpass';eq.frequency.value=f;eq.Q.value=q;gain.gain.value=amp
 src.connect(eq).connect(gain).connect(dst);src.start(0,Math.random()*6)
 if(rate)mod(gain.gain,rate,range)
 }
 function mod(dest,f,amp){
 const s=ac.createOscillator(),g=ac.createGain();s.frequency.value=f;g.gain.value=amp;s.connect(g).connect(dest);s.start()
 }
 layer(surf,450,.63,.12,.105,.059)
 layer(surf,1900,.74,.034,.14,.018)
 layer(surf,245,.34,.11,.19,.051)
 layer(rails,115,1.8,.32,.75,.055)
 layer(rails,520,.62,.046,1.4,.021)
 const motor=ac.createOscillator(),g=ac.createGain()
 g.gain.value=.014;motor.frequency.value=94;motor.connect(g).connect(rails);motor.start();mod(motor.frequency,.27,1.28)
 let prev=-1
 function knock(now){
 const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain()
 b.type='bandpass';b.frequency.value=258+Math.random()*44;b.Q.value=1.1
 s.buffer=noise;g.gain.setValueAtTime(.34,now);g.gain.exponentialRampToValueAtTime(.001,now+.126)
 s.connect(b).connect(g).connect(rails);s.start(now,Math.random()*5);s.stop(now+.13)
 }
 return {toggle(active){
 if(active)ac.resume()
 out.gain.setTargetAtTime(active?.67:0,ac.currentTime,.23)
 },update(d,inside,play,speed){
 const now=ac.currentTime,step=Math.floor(d/12.7)
 if(step!==prev&&play){knock(now);knock(now+.17/speed);prev=step}
 rails.gain.setTargetAtTime(play?(inside?1.18:.62):0,now,.25)
 surf.gain.setTargetAtTime(inside?.44:.86,now,.25)
 motor.frequency.setTargetAtTime(89+12*speed,now,.34)
 }}
}
