import * as THREE from 'three';

// A tile of waves with exact periodic gradients, generated once. The mipmaps
// integrate the smaller wave bands as they recede towards the horizon.
function makeSwell() {
  const n = 256, count = n * n;
  let seed = 5599;
  const rnd = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const wave = new Float32Array(count * 4);
  const table = new Float32Array(n);
  for (let i = 0; i < n; i++) table[i] = Math.sin(i * Math.PI * 2 / n);
  for (let j = 0; j < 84; j++) {
    const angle = rnd() * Math.PI * 2;
    const freq = j < 60 ? 8 + rnd() * 19 : 2 + rnd() * 5;
    const kx = Math.round(Math.cos(angle) * freq * .74), ky = Math.round(Math.sin(angle) * freq);
    const offset = Math.floor(rnd() * n), gain = (j < 60 ? 15 : 5) / freq;
    for (let y = 0, i = 0; y < n; y++) {
      for (let x = 0, a = ky * y + offset; x < n; x++, a += kx, i += 4) {
        if (j < 60) {
          const d = table[(a + 64) & 255] * gain;
          wave[i] += d * kx;
          wave[i + 1] += d * ky;
          wave[i + 2] += table[a & 255] * gain;
        } else {
          wave[i + 3] += table[a & 255] * gain;
        }
      }
    }
  }
  const bytes = new Uint8ClampedArray(count * 4);
  for (let c = 0; c < 4; c++) {
    let power = 0;
    for (let i = c; i < wave.length; i += 4) power += wave[i] ** 2;
    const scale = 43 * Math.sqrt(count / power);
    for (let i = c; i < wave.length; i += 4) bytes[i] = 127.5 + wave[i] * scale;
  }
  const tex = new THREE.DataTexture(new Uint8Array(bytes.buffer), n, n);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 2;
  tex.needsUpdate = true;
  return tex;
}

const vert = /* glsl */ `
uniform float uTime;
varying vec3 wPos;
void main(){
  vec3 p = (modelMatrix * vec4(position,1.)).xyz;
  vec2 q = p.xz;
  float swell = .047*sin(dot(q, vec2(.39,.51)) + uTime*1.34)
              + .022*sin(dot(q, vec2(-.77,.27)) - uTime*1.71)
              + .014*sin(dot(q, vec2(.86,-.98)) + uTime*1.94);
  p.y += swell*(1. - smoothstep(55.,145.,length(position.xz)));
  wPos = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
}`;

const frag = /* glsl */ `
uniform sampler2D swell;
uniform vec4 isles[5];
uniform float uTime;
varying vec3 wPos;
const mat2 rot = mat2(.8,.6,-.6,.8);
const mat2 invRot = mat2(.8,-.6,.6,.8);
const float TRACK = 640.;
const float SPAN = 15.466302;

vec4 band(vec2 uv) {
  return (texture2D(swell,uv)-.5)*5.93;
}
// Projection of a rectangular pier along a segment in the local radial frame.
float pier(vec2 local,vec2 ray){
  vec2 c = local - .5*ray;
  c.y = mod(c.y+.5*SPAN,SPAN)-.5*SPAN;
  vec2 b = vec2(1.5,.85);
  vec2 q = abs(c)-b-.5*abs(ray);
  vec2 n = vec2(-ray.y,ray.x)/max(.0001,length(ray));
  return max(max(q.x,q.y), abs(dot(c,n))-dot(abs(n),b));
}
vec3 seed(vec2 p){
  vec3 k = fract(p.xyx*vec3(.1031,.1030,.0973));
  k += dot(k,k.yxz+33.33);
  return fract((k.xxy+k.yzz)*k.zyx);
}

void main(){
  vec2 p = wPos.xz;
  float time = uTime;
  vec3 toSea = wPos-cameraPosition;
  float d = max(.001,length(toSea));
  vec3 eye = -toSea/d;
  vec2 gaze = toSea.xz/max(.0001,length(toSea.xz));
  float radius = length(p);
  float r = radius-TRACK;
  vec2 radial = p/max(radius,.001);
  vec2 axis = vec2(-radial.y,radial.x);
  float graze = 1.-clamp(eye.y,0.,1.);
  float farBlue = smoothstep(55.,410.,d);

  vec4 a = band((p + vec2(.39,-1.06)*time)/88.);
  vec4 b = band((rot*p + vec2(-.16,-.62)*time)/37.);
  vec4 c = band((invRot*p + vec2(.19,-.35)*time + .047*a.xy)/13.8);
  vec4 e = band((p + vec2(-.12,-.25)*time + .026*b.xy)/5.7);
  vec4 f = band((rot*p + vec2(.066,-.15)*time + .009*c.xy)/2.6);
  vec2 slope = .52*a.xy+.44*(invRot*b.xy)+.48*(rot*c.xy)+.42*e.xy+.35*(invRot*f.xy);
  float waves = dot(slope,gaze);
  float crests = a.z*.35+b.z*.46+c.z*.54+e.z*.44+f.z*.35;
  float flicker = e.z*.38 + f.z*.54;
  float toSun = max(0.,dot(gaze,vec2(.8,-.6)));
  float path = pow(toSun,16.);

  // Coral shallows break up the transition from translucent green to cobalt.
  vec2 bottom = p + .26*slope + .12*eye.xz;
  float bank = band(bottom*.0027).a*.62 + band(rot*bottom*.0083).a*.33
             + a.w*.13 + b.w*.06;
  float deep = smoothstep(1.,102.,abs(r)+bank*31. + 14.);
  float reef = smoothstep(-1.2,1.25,bank+.15*c.w);
  vec3 aqua = mix(vec3(.25,.93,.83),vec3(.002,.71,.77),reef);
  vec3 ocean = mix(aqua,vec3(.015,.43,.723),deep);
  ocean = mix(ocean,vec3(.034,.365,.66),.76*farBlue);
  float lightNet = abs(band(bottom*.069+vec2(.012,-.015)*time).a + .28*c.w);
  float lightNet2 = abs(band(rot*bottom*.091+vec2(.009,.014)*time).a + .24*b.w);
  float caustic = (1.-smoothstep(.018,.18,min(lightNet,lightNet2)))
                 * (1.-deep*.84)*(1.-smoothstep(24.,92.,d));
  ocean += vec3(.105,.11,.049)*caustic;

  // Reflected sky and soft-edged cloud banks, distorted by all five bands.
  float sky = clamp(graze+.11*waves,0.,1.);
  float clouds = smoothstep(.54,1.15,band(gaze*1.46 + vec2(.012*waves,sky*.38)
                                + .0003*time).a + .19*a.w + .07*c.w);
  vec3 reflection = mix(vec3(.085,.57,.895),vec3(.80,.947,1.),
                         .64*clouds + .15*sky);
  float fresnel = .048+.32*pow(sky,4.) + .065*smoothstep(.3,1.5,waves);
  vec3 col = mix(ocean,reflection,fresnel);
  col += vec3(.032,.057,.05)*(.68*waves + .58*crests + .20*b.w);
  col += vec3(.081,.129,.115)*smoothstep(.86,1.68,waves+.34*crests);

  // Flecks of foam where the short ripples break on a longer crest.
  float foam = smoothstep(1.47,1.84,.52*a.z+.52*b.z+.35*c.z+.25*c.w)
              * smoothstep(.39,1.12,e.z+.68*f.z+.15*b.w);
  float shadow = 0.;
  float mirror = 0.;
  if(abs(r)<96.){
    float arc = atan(p.y,p.x)*TRACK;
    vec2 rel = vec2(r,arc);
    vec2 light = vec2(-.55,.42)*(7.4/.85);
    vec2 sunRay = vec2(dot(light,radial),dot(light,axis));
    float deck = abs(length(p+light)-TRACK);
    float side = pier(rel,-sunRay);
    float shift = .055*waves;
    shadow = max(1.-smoothstep(2.04,2.77,deck+shift),1.-smoothstep(-.12,.29,side+shift));
    vec2 post = vec2(abs(r),abs(mod(arc+.5*SPAN,SPAN)-.5*SPAN))-vec2(1.50,.85);
    float edge = length(max(post,vec2(0.)))+min(max(post.x,post.y),0.);
    float wash = edge+.072*c.z+.054*e.z+.038*f.w+.052*sin(time*2.8+arc);
    foam = max(foam, (1.-smoothstep(.015,.27,wash))*.74+
               (1.-smoothstep(.02,.082,abs(wash-.41)))*smoothstep(-.8,.64,c.w)*.72);
    vec2 reflected = toSea.xz*(7.35/max(.28,cameraPosition.y));
    vec2 drift = (.32+.127*min(23.,length(reflected)))*slope;
    float deckR = abs(length(p+reflected+drift)-TRACK);
    vec2 proj = vec2(dot(reflected,radial),dot(reflected,axis));
    vec2 wobble = vec2(dot(drift,radial),dot(drift,axis));
    float postR = pier(rel+wobble*.35,-proj);
    mirror = max(.76*(1.-smoothstep(1.87,2.88,deckR)),
                 (1.-smoothstep(-.18,.36,postR))*(1.-smoothstep(16.,38.,length(proj))));
    mirror = max(mirror,.72*(1.-smoothstep(.0,1.4,edge)));
  }
  col *= mix(vec3(1.),vec3(.4,.66,.82),shadow);
  col = mix(col,vec3(.024,.245,.342)+.018*waves,.61*mirror);
  col = mix(col,vec3(.865,.995,1.),clamp(foam,0.,1.)*(1.-.38*shadow));

  // Sun glitter peaks in a ribbon, with smaller glints across the open sea.
  float bright = waves + .44*flicker + .20*crests;
  float threshold = 2.15-.57*path-.10*graze;
  float sparkle = smoothstep(threshold,threshold+.26,bright);
  float glint = smoothstep(threshold-.48,threshold+.28,bright)*.29;
  float stars = 0.;
  if(d<145.) {
    vec2 cell = floor(p/5.);
    vec3 h = seed(cell);
    vec2 delta = p - (cell+.22+.56*h.xy)*5.;
    vec2 offset = abs(vec2(dot(delta,vec2(gaze.y,-gaze.x)),
                            dot(delta,gaze)*max(.15,eye.y)));
    offset /= .024 + .0018*d;
    float flash = pow(.5+.5*sin(3.7*time+17.3*h.z),14.)*smoothstep(.63,.95,h.y);
    stars = (exp(-3.*dot(offset,offset)) + exp(-5.4*min(offset.x,offset.y)
             -.88*max(offset.x,offset.y)))*flash*(1.-smoothstep(88.,145.,d));
  }
  col += vec3(1.,.997,.946)*((sparkle*.74+.77*glint)*(1.-.62*farBlue)+stars*1.7
              + .084*path*(.75+graze))*(1.-.94*shadow)*(1.-mirror);
  // Colour of the shallows, broken surf and a vertically rippled reflection below the islands.
  if (d < 480.){
    for(int idx=0;idx<5;idx++){
      vec4 island=isles[idx];
      vec2 delta=p-island.xy;
      float w=island.z;
      if(dot(delta,delta)>w*w*9.) continue;
      float co=cos(island.w),si=sin(island.w);
      mat2 rotI=mat2(co,-si,si,co);
      vec2 stretch=vec2(1.,.65);
      float radius=length(stretch*(rotI*delta));
      float shore=radius-w+.79*a.z+.33*b.z+.28*waves;
      float shelf=1.-smoothstep(1.,.72*w+4.,shore);
      col=mix(col,vec3(.046,.8,.757)+.067*waves,shelf*.53);
      vec2 mirrored=delta+gaze*(w*.5)+slope*(.034*w+.66);
      float contour=length(stretch*(rotI*mirrored));
      float shade=(1.-smoothstep(w*.62,w*1.06,contour))*.5 + .48*(1.-smoothstep(-.6,2.,shore));
      col=mix(col,vec3(.038,.32,.39)+.036*crests,shade);
      float wash=1.-smoothstep(.05,.64,abs(shore-.32+.16*sin(time*2.+a.z)+.21*e.z));
      col=mix(col,vec3(.85,1.,.993),wash*smoothstep(-1.,.85,e.z+.26*b.z));
    }
  }
  float air = 1.-exp(-d*.00084);
  col = mix(col,vec3(.624,.839,.943),min(.84,air*.88));
  gl_FragColor = sRGBTransferEOTF(vec4(clamp(col,0.,1.),1.));
  #include <colorspace_fragment>
}`;

export function createSea() {
  const geo = new THREE.PlaneGeometry(2, 2, 192, 192);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.getAttribute('position');
  // Concentrate vertices around the lens; the outer ocean is effectively flat.
  const warp = x => x * (48 + 305*x*x + 4150*x**10);
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, warp(pos.getX(i)), 0, warp(pos.getZ(i)));
  const material = new THREE.ShaderMaterial({
    uniforms: { isles:{value:Array.from({length:5},()=>new THREE.Vector4())}, swell: { value: makeSwell() }, uTime: { value: 0 } },
    vertexShader: vert, fragmentShader: frag,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = 'The inland sea';
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  return {mesh, update(t, camera) {
    material.uniforms.uTime.value = t;
    mesh.position.set(camera.position.x, 0, camera.position.z);
  }};
}
