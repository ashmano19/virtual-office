// المكتب الافتراضي — مشهد three.js. الإحداثيات بالمتر؛ الكاميرا بتبص من ناحية +z.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {campus} from '/lib/campus.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const $=id=>document.getElementById(id),V=(x,y,z)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MAROON=0x17605a,BRAND=window.BRAND; // اللون ده السيرفر بيبدّله بلون الشركة من office.json
// لوجو محايد: 3 أبراج. لو فيه صورة لوجو (BRAND.logo) بتظهر مكانه
const MARK_A='M866 1145V440L1066 389V1145Z',MARK_B='M606 1145V760L806 709V1145ZM1126 1145V640L1326 589V1145Z';
addEventListener('error',e=>$('lt').textContent='حصلت مشكلة في فتح المقر: '+e.message);
addEventListener('unhandledrejection',e=>$('lt').textContent='حصلت مشكلة في فتح المقر: '+(e.reason&&e.reason.message||e.reason));

// ---------- renderer ----------
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const HI=Math.min(2,Math.max(1.5,devicePixelRatio)),MID=Math.max(1.2,Math.min(devicePixelRatio,1.5));let PR=HI;R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=.92;
$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xc9dcea);scene.fog=new THREE.Fog(0xc9dcea,130,330);
const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;
const cam=new THREE.PerspectiveCamera(32,innerWidth/innerHeight,.6,420);
const ctl=new OrbitControls(cam,R.domElement);Object.assign(ctl,{enableDamping:true,dampingFactor:.07,minDistance:3.2,maxDistance:125,minPolarAngle:.35,maxPolarAngle:1.45,minAzimuthAngle:-1.15,maxAzimuthAngle:1.15,rotateSpeed:.6,screenSpacePanning:false});
const sun=new THREE.DirectionalLight(0xfff0dc,2.9);sun.position.set(-20,34,30);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
Object.assign(sun.shadow.camera,{left:-32,right:32,top:26,bottom:-26,near:5,far:95});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=3;scene.add(sun,new THREE.HemisphereLight(0xffffff,0xb9aea4,.55));

// ---------- تحميل ----------
// فك ضغط الصور بره الخيط الرئيسي وبالتوازي، فالفتح مايقفش
R.debug.checkShaderErrors=/[?&]debug/.test(location.search);
class BitTex extends THREE.Loader{load(u,ok){const t=new THREE.Texture();if(LO.test(u))HI_URL.set(t,u);man.itemStart(u);const flip=new Promise(r=>queueMicrotask(()=>r(t.flipY)));
  t.ready=Promise.all([fetch(man.resolveURL(u)).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.blob()}),flip]).then(([b,f])=>createImageBitmap(b,{imageOrientation:f?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(im=>{t.image=im;t.flipY=false;t.needsUpdate=true;ok&&ok(t)}).catch(e=>{console.error(e);man.itemError(u)}).finally(()=>man.itemEnd(u));TEX.push(t);return t}}
const TEX=[];
const man=new THREE.LoadingManager();man.onProgress=(u,a,b)=>$('load').style.setProperty('--p',Math.round(a/b*100)+'%');
// الفتح بنسخ صغيرة (lib/lo من lo.py) وبعده الصور الأصلية بتحل محلها بهدوء
const LO=/^\/lib\/(people|furn|tex)\/.*\.(jpg|png)$/i,HI_URL=new Map();man.setURLModifier(u=>{const p=u.replace(location.origin,'');return LO.test(p)?'/lib/lo/'+p.slice(5):u});
man.addHandler(/\.tga$/i,{load:()=>new THREE.Texture(),setPath(){return this}});
const GL=new GLTFLoader(man),TL=new BitTex(man),FX=new FBXLoader(man);
const FURN='sofa_03 modern_arm_chair_01 mid_century_lounge_chair modern_coffee_table_01 coffee_table_round_01 potted_plant_02 potted_plant_04 CoffeeCart_01 bar_chair_round_01 desk_lamp_arm_01 gaming_console gamepad drawer_cabinet dining_chair_02 modern_wooden_cabinet'.split(' ');
const F={};
const CREW=[['editor','Male_Adult_04','m'],['designer','Business_Female_01','f'],['voice','Male_Adult_08','m'],['writer','Business_Female_02','f'],['social','Female_Adult_05','f'],['sites','Business_Male_05','m'],['dev','Business_Male_06','m'],['qa','Business_Female_04','f'],['daily','Business_Male_07','m'],['ads','Business_Male_02','m'],['research','Female_Adult_08','f'],['publisher','Business_Male_03','m']];
// الشكل بيمشي مع «women» في office.json: اللي اتغيّر نوعه بياخد مجسم فاضي من النوع التاني
const CAST=(()=>{const W=BRAND.women,pool={m:CREW.filter(c=>c[2]==='m').map(c=>c[1]),f:CREW.filter(c=>c[2]==='f').map(c=>c[1])},want=CREW.map(([id,n,x])=>[id,n,W?(W.includes(id)?'f':'m'):x,x]),used=new Set(want.filter(c=>c[2]===c[3]).map(c=>c[1]));let k=0;
  return want.map(([id,n,x,o])=>{if(x!==o){const L=pool[x];n=L.find(q=>!used.has(q))||L[k++%L.length];used.add(n)}return [id,n,x]})})();
const BOSS=BRAND.bossWoman?['Business_Female_03','f']:['Business_Male_01','m'],NO_NORMAL=['Business_Male_01'];
const PEOPLE={};let CI,CB;
const mustJson=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r};
let CATG;
await Promise.all([
  ...[400,500,700,800].map(w=>document.fonts.load(w+' 60px Zain','مكتب')),...[400,700].map(w=>document.fonts.load(w+' 60px Taj','AB 12')),Promise.all(['sit','walk'].map(n=>GL.loadAsync(`/lib/cat/${n}.glb`))).then(a=>CATG=a),
  ...FURN.map(async n=>{const g=await GL.loadAsync(`/lib/furn/${n}/${n}.gltf`);F[n]=g.scene;const J=g.parser.json;g.parser.associations.forEach((a,o)=>{if(o.isTexture&&a.textures!==undefined){const uri=J.images[J.textures[a.textures].source].uri;if(uri)HI_URL.set(o,`/lib/furn/${n}/${decodeURI(uri)}`)}})}),
  ...[...CAST,['boss',...BOSS]].map(async([id,n])=>{PEOPLE[id]=await FX.loadAsync(`/lib/people/${n}/${n}.fbx`)}),
  mustJson('/lib/people/clips.json').then(async r=>CI=await r.json()),mustJson('/lib/people/clips.bin').then(async r=>CB=new Int16Array(await r.arrayBuffer()))]);

performance.mark('files');
// ---------- خامات ----------
const tx=(n,srgb)=>{const t=TL.load(`/lib/tex/${n}.jpg`);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.7,...o});
const PBR=(n,scale,o={})=>{const m=M(0xffffff,{map:tx(n+'_d',1),normalMap:tx(n+'_n'),roughnessMap:tx(n+'_r'),roughness:1,...o});m.userData.uv=scale;return m};
const T={oak:PBR('laminate_floor_02',.4),marble:PBR('marble_01',.22,{color:0xdfe3ea,roughness:.4}),veneer:PBR('oak_veneer_01',.7,{color:0xe6d3bd}),carpet:PBR('poly_wool_herringbone',.9,{color:0xb9bbc0}),
  wall:M(0xe6e3de,{roughness:.95}),maroon:M(MAROON,{roughness:.75}),satin:M(0x1a6b64,{roughness:.32,metalness:.45}),ink:M(0x141417,{roughness:.3,metalness:.55}),panel:M(0x9d9994,{roughness:.6}),char:M(0x26272b,{roughness:.75}),white:M(0xf4f3f1,{roughness:.45}),black:M(0x151518,{roughness:.4,metalness:.35}),
  steel:M(0x9ea2a8,{metalness:.9,roughness:.32}),fabric:M(0x33353b,{roughness:.95}),slab:M(0xdedddb,{roughness:.8}),glow:M(0xffffff,{emissive:0xfff0dc,emissiveIntensity:2.2}),gold:M(0xb98f45,{metalness:.9,roughness:.3}),foam:M(0x1d1e22,{roughness:1}),paper:M(0xfbfaf7,{roughness:.9}),green:M(0x1f6b52,{roughness:.55}),stone:M(0x8f867a,{roughness:.9})};
const glassM=new THREE.MeshBasicMaterial({color:0xdcecf0,transparent:true,opacity:.06,depthWrite:false,side:THREE.DoubleSide});

// رخام مصقول: انعكاس حقيقي للمشهد، بيبهت مع خشونة البلاطة وبيزيد كل ما تبص بزاوية مايلة
const FY=.012,mirror=new Reflector(new THREE.PlaneGeometry(1,1),{textureWidth:1024,textureHeight:1024,multisample:4,clipBias:.002});
mirror.rotation.x=-Math.PI/2;mirror.position.y=FY;mirror.updateMatrixWorld(true);
const mirU={mirTex:{value:mirror.getRenderTarget().texture},mirMat:{value:new THREE.Matrix4()},mirOn:{value:1}},mirInv=mirror.matrixWorld.clone().invert();
{const t=mirU.mirTex.value;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter}
T.floor=PBR('porcelain',1/6,{color:0xc9c9c9,roughness:1,envMapIntensity:.25});T.floor.normalScale.setScalar(.8);
T.floor.onBeforeCompile=sh=>{Object.assign(sh.uniforms,mirU);
  sh.vertexShader='uniform mat4 mirMat;varying vec4 vMir;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMir=mirMat*modelMatrix*vec4(transformed,1.);');
  sh.fragmentShader='uniform sampler2D mirTex;uniform float mirOn;varying vec4 vMir;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
  if(mirOn>.0){vec2 mu=vMir.xy/vMir.w;vec3 nW=inverseTransformDirection(normal,viewMatrix);mu+=nW.xz*.35;
    float lod=1.+roughnessFactor*7.;vec3 rf=textureLod(mirTex,mu,lod).rgb*.4;vec2 px=vec2(.0016,.0022)*(1.+roughnessFactor*4.);
    rf+=(textureLod(mirTex,mu+px*vec2(1,1),lod).rgb+textureLod(mirTex,mu+px*vec2(-1,1),lod).rgb+textureLod(mirTex,mu+px*vec2(1,-1),lod).rgb+textureLod(mirTex,mu+px*vec2(-1,-1),lod).rgb)*.15;
    float fr=.1+.62*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.2);fr*=1.-smoothstep(.3,.8,roughnessFactor);outgoingLight=mix(outgoingLight,rf,fr);}
  #include <opaque_fragment>`)};
// ---------- بناء مدموج: كل خامة mesh واحد ----------
const buckets=new Map(),mx=new THREE.Matrix4();
function put(geo,mat,m){geo=geo.index?geo.toNonIndexed():geo;geo.applyMatrix4(m);for(const k in geo.attributes)if(!['position','normal','uv'].includes(k))geo.deleteAttribute(k);
  const s=mat.userData.uv;if(s){const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
    if(ay>=ax&&ay>=az)uv.setXY(i,p.getX(i)*s,p.getZ(i)*s);else if(ax>az)uv.setXY(i,p.getZ(i)*s,p.getY(i)*s);else uv.setXY(i,p.getX(i)*s,p.getY(i)*s)}}
  if(!buckets.has(mat))buckets.set(mat,[]);buckets.get(mat).push(geo)}
let base=new THREE.Matrix4();const at=(x,y,z,ry=0)=>new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);
const inFrame=(m,f)=>{const o=base;base=o.clone().multiply(m);f();base=o};
const box=(w,h,d,mat,x,y,z,ry=0,r=0)=>put(r?new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)):new THREE.BoxGeometry(w,h,d),mat,base.clone().multiply(at(x,y,z,ry)));
const cyl=(a,b,h,mat,x,y,z,s=28)=>put(new THREE.CylinderGeometry(a,b,h,s),mat,base.clone().multiply(at(x,y,z)));
const wp=(x,y,z)=>V(x,y,z).applyMatrix4(base);
const own=o=>{o.applyMatrix4(base);scene.add(o);return o};
// كل نسخ القطعة الواحدة بتترسم مرة واحدة (InstancedMesh)
const INST={};
const GLASS=[],pane=g=>{g.updateMatrix();const k=g.geometry.clone();k.applyMatrix4(g.matrix);GLASS.push(k)};
function furn(n,x,y,z,ry=0,s=1){const b=F[n].userData.box||(F[n].userData.box=new THREE.Box3().setFromObject(F[n]));
  (INST[n]=INST[n]||[]).push(base.clone().multiply(at(x,y,z,ry)).scale(V(s,s,s)).multiply(at(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2)))}
// حصى أصص الزرع: تبسيط على شبكة 1.2سم، شكله من فوق زي ما هو
function thin(g,cell){const p=g.attributes.position,ix=g.index?g.index.array:null,n=ix?ix.length:p.count,map=new Map(),rep=[],id=i=>{const k=Math.round(p.getX(i)/cell)+','+Math.round(p.getY(i)/cell)+','+Math.round(p.getZ(i)/cell);let r=map.get(k);if(r===undefined){r=i;map.set(k,r)}return r};
  for(let i=0;i<n;i+=3){const a=id(ix?ix[i]:i),b=id(ix?ix[i+1]:i+1),c=id(ix?ix[i+2]:i+2);if(a!==b&&b!==c&&a!==c)rep.push(a,b,c)}g=g.clone();g.setIndex(rep);return g}
function buildFurn(){for(const n in INST){const root=F[n];root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert();root.traverse(o=>{if(!o.isMesh)return;
  const g=/dirt/.test(o.name+o.material.name+(o.parent?o.parent.name:''))?thin(o.geometry,.012):o.geometry,im=new THREE.InstancedMesh(g,o.material,INST[n].length),l=inv.clone().multiply(o.matrixWorld).premultiply(root.matrix);
  INST[n].forEach((m,i)=>im.setMatrixAt(i,m.clone().multiply(l)));im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();scene.add(im)})}}
function ctex(w,h,draw){const q=w<=640?2:1,c=document.createElement('canvas');c.width=w*q;c.height=h*q;const g=c.getContext('2d');if(q>1)g.scale(q,q);draw&&draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return {c,g,t}}
function screen(tex,w,h,x,y,z,ry=0,e=.95){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));m.material.color.setScalar(e);m.position.set(x,y,z);m.rotation.y=ry;return own(m)}

// ---------- اللوجو ----------
const poly=p=>{const s=new THREE.Shape();p.forEach(([x,y],i)=>s[i?'lineTo':'moveTo']((x-966)/1000,(966-y)/1000));return s};
const LOGO_S=poly([[866,1145],[866,440],[1066,389],[1066,1145]]),LOGO_K=[poly([[606,1145],[606,760],[806,709],[806,1145]]),poly([[1126,1145],[1126,640],[1326,589],[1326,1145]])];
// صورة اللوجو (لو موجودة) جوه مربع w×w من غير مط
const LOGO_IMG=BRAND.logo?await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=BRAND.logo}):null;
const putLogo=(g,cx,cy,w)=>{const k=w/Math.max(LOGO_IMG.width,LOGO_IMG.height),a=LOGO_IMG.width*k,b=LOGO_IMG.height*k;g.drawImage(LOGO_IMG,cx-a/2,cy-b/2,a,b)};
function logo3d(size,x,y,z,depth=.12,flat=false){const m=at(x,y,z);if(flat)m.multiply(new THREE.Matrix4().makeRotationX(-Math.PI/2));m.scale(V(size,size,1));const mk=m.clone().multiply(at(0,-.17,0)),o=flat?{depth,bevelEnabled:false}:{depth,bevelEnabled:true,bevelThickness:.018,bevelSize:.006,bevelSegments:3};
  if(LOGO_IMG){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),new THREE.MeshBasicMaterial({map:ctex(1024,1024,(g,w)=>putLogo(g,w/2,w/2,w)).t,transparent:true,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}));p.applyMatrix4(base.clone().multiply(m).multiply(at(0,0,depth+.004)));p.renderOrder=3;scene.add(p)}
  else{put(new THREE.ExtrudeGeometry(LOGO_S,o),flat?T.maroon:T.satin,base.clone().multiply(mk));put(new THREE.ExtrudeGeometry(LOGO_K,o),flat?T.black:T.ink,base.clone().multiply(mk))}
  if(flat)put(new THREE.RingGeometry(.79,.812,160),T.maroon,base.clone().multiply(m).multiply(at(0,0,depth*.6)));else{const t=new THREE.TorusGeometry(.8,.014,16,160);t.scale(1,1,size*.9);put(t,T.satin,base.clone().multiply(m).multiply(at(0,0,depth*.55)))}}
// ---------- المبنى ----------
const CW=6.5,X0=-22.75,X1=22.75,ZB=-14,ZF=-7,ZU=-9.3,H=3.7,GZ=-8.1;           // ZU واجهة الدور التاني، GZ نص الممر
performance.mark('c0');const CAMPUS=campus(scene,TL,CAST.length),ground=CAMPUS.group;
performance.mark('c1');box(53,.3,29,T.stone,-1,-.15-.012,.3);box(48.6,.02,20.2,T.floor,-1.33,0,3.4);box(45.5,.02,7,T.oak,0,.001,-10.5);
box(48.2,.32,7,T.slab,-1.35,H-.16,-10.5);box(45.5,.02,4.7,T.carpet,0,H+.005,-11.65);box(48.2,.02,2.3,T.oak,-1.35,H+.005,-8.15);
for(const y of [0,H])box(45.7,y?3.1:H-.32,.16,T.wall,0,y+(y?1.55:(H-.32)/2),ZB-.08);
for(let i=0;i<=7;i++){const x=X0+i*CW;box(.12,H-.32,7,T.wall,x,(H-.32)/2,-10.5);if(i!==6)box(.12,3.1,4.7,T.wall,x,H+1.55,-11.65)}
function frontGlass(x0,x1,y,z,h,door){const seg=(a,b)=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(b-a,h),glassM);g.position.set((a+b)/2,y+h/2,z);pane(g);for(const x of [a,b])box(.05,h,.07,T.black,x,y+h/2,z)};
  seg(x0+.06,door-.6);seg(door+.6,(door+.6+x1)/2);seg((door+.6+x1)/2,x1-.06);box(x1-x0,.06,.08,T.black,(x0+x1)/2,y+h-.03,z);box(.04,.34,.05,T.steel,door+.68,y+1.05,z+.06)}
const rail=(x0,x1,y,z)=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,.95),glassM);g.position.set((x0+x1)/2,y+.5,z);pane(g);box(x1-x0,.05,.06,T.black,(x0+x1)/2,y+1,z)};
rail(X0,X1,H,ZF+.03);
// السلم على الشمال: من (z=2,y=0) لـ (z=-7,y=H)
const SX=-24;{const n=22;for(let i=0;i<n;i++){const z=2-(i+.5)*9/n,y=(i+1)*H/n;box(1.9,.06,.46,T.oak,SX,y-.03,z);box(1.9,H/n,.04,T.white,SX,y-H/n/2,z+.2)}
  const len=Math.hypot(9,H),a=Math.atan2(H,9);for(const s of [-.98,.98]){const m=base.clone().multiply(at(SX+s,H/2-.1,-2.5)).multiply(new THREE.Matrix4().makeRotationX(a));put(new THREE.BoxGeometry(.06,.3,len),T.black,m);
    put(new THREE.BoxGeometry(.05,.05,len),T.black,m.clone().multiply(at(0,1.05,0)));const g=new THREE.Mesh(new THREE.PlaneGeometry(len,.9),glassM);g.applyMatrix4(m.clone().multiply(at(0,.6,0,Math.PI/2)));pane(g)}
  box(.05,1,2.3,T.black,-25.4,H+.5,-8.15)}
for(const x of [-25.6,22.95])for(let k=0;k<5;k++){const g=new THREE.Mesh(new THREE.PlaneGeometry(4,3.2),glassM);g.rotation.y=Math.PI/2;g.position.set(x,1.6,-5+k*4);pane(g);box(.08,3.2,.08,T.black,x,1.6,-7+k*4);if(k===4)box(.08,3.2,.08,T.black,x,1.6,13);box(.08,.08,4,T.black,x,3.2,-5+k*4)}
// اللوجو الكبير فوق المبنى
// اليافطة: قرص أبيض ناعم واللوجو بارز عليه، فوق مكتب المدير. الوش مرسوم بدقة عالية فالحواف ناعمة من أي مسافة
{const X=16.25,RR=3.3,y=H+6.95,z=ZB-.1,white=M(0xffffff,{roughness:.4,emissive:0xffffff,emissiveIntensity:.25});
  const pr=[[0,-.2],[RR-.22,-.2]];for(let i=0;i<=16;i++){const a=-Math.PI/2+i/16*Math.PI;pr.push([RR-.24+Math.cos(a)*.2,Math.sin(a)*.2])}pr.push([0,.2]);
  put(new THREE.LatheGeometry(pr.map(p=>new THREE.Vector2(Math.max(p[0],0),p[1])),200),white,at(X,y,z).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2)));
  const face=ctex(2048,2048,(g,w)=>{const c=w/2,q=w/2/3.36;g.beginPath();g.arc(c,c,RR*q,0,7);let d=g.createRadialGradient(c,c*.8,w*.05,c,c,RR*q);d.addColorStop(0,'#ffffff');d.addColorStop(.8,'#fbfafa');d.addColorStop(1,'#efedec');g.fillStyle=d;g.fill();
    g.save();g.clip();g.beginPath();g.arc(c,c,RR*q-5,0,7);g.lineWidth=14;g.strokeStyle='#ffffff';g.stroke();g.restore();
    if(LOGO_IMG)return putLogo(g,c,c,w*.56);const k=w*.6/1000,T=()=>{g.translate(c,c);g.scale(k,k);g.translate(-966,-780)},A=new Path2D(MARK_A),B=new Path2D(MARK_B);
    g.save();T();g.lineJoin='round';g.lineWidth=7;for(const [p,a,b] of [[B,'#26262a','#050506'],[A,'#2a8a80','#125049']]){const l=g.createLinearGradient(0,389,0,1145);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=g.strokeStyle=l;g.shadowColor='rgba(12,16,18,.42)';g.shadowBlur=30;g.shadowOffsetX=9;g.shadowOffsetY=16;g.fill(p);g.shadowColor='transparent';g.stroke(p)}g.restore()});
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(6.72,6.72),new THREE.MeshBasicMaterial({map:face.t,transparent:true,depthWrite:false,fog:false}));pl.position.set(X,y,z+.215);pl.renderOrder=4;pl.name='signFace';pl.userData.noAO=true;scene.add(pl);
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(10.5,10.5),new THREE.MeshBasicMaterial({map:ctex(512,512,(g,w)=>{const q=g.createRadialGradient(256,256,150,256,256,254);q.addColorStop(0,'rgba(255,255,255,.7)');q.addColorStop(.35,'rgba(255,255,255,.28)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,w)}).t,transparent:true,opacity:.42,depthWrite:false,fog:false}));halo.position.set(X,y,z-.25);halo.name='signGlow';halo.userData.noAO=true;scene.add(halo);
  for(const s of [-1,1]){box(.2,y-H-2.9-2.9,.2,T.steel,X+s*1.3,(y-2.9+H+3)/2,z,0,.04);box(.6,.1,.6,T.steel,X+s*1.3,H+3.12,z,0,.03)}}

// ---------- شاشات الأدوار ----------
const ART={
 editor(g,w,h,t){g.fillStyle='#16171b';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(170,20,470,190);gr.addColorStop(0,'#2a8a80');gr.addColorStop(1,'#e0a872');g.fillStyle=gr;g.fillRect(170,18,300,168);g.fillStyle='#fff';g.beginPath();g.moveTo(305,78);g.lineTo(345,102);g.lineTo(305,126);g.fill();
  const c=['#b8475a','#4d8fb5','#d1a14d','#5f9e79'];for(let r=0;r<4;r++)for(let x=14,i=0;x<w-20;i++){const l=40+((i*67+r*41)%90);g.fillStyle=c[r];g.globalAlpha=.9;g.fillRect(x,206+r*36,Math.min(l,w-20-x),29);x+=l+4+((i+r)%3)*8}g.globalAlpha=1;g.fillStyle='#fff';g.fillRect(20+(t*22)%(w-40),198,3,150)},
 designer(g,w,h,t){g.fillStyle='#f3efe9';g.fillRect(0,0,w,h);g.fillStyle='#17605a';g.beginPath();g.arc(210,180,110,0,7);g.fill();g.fillStyle='#e0a872';g.fillRect(260,90,170,170);g.fillStyle='#17171a';g.beginPath();g.moveTo(430,290);g.lineTo(520,110);g.lineTo(610,290);g.fill();g.strokeStyle='#2563eb';g.lineWidth=3;const k=8*Math.sin(t*2);g.strokeRect(252-k,82-k,186+2*k,186+2*k)},
 voice(g,w,h,t){g.fillStyle='#14161a';g.fillRect(0,0,w,h);for(let i=0;i<80;i++){const a=(Math.sin(i*.5+t*4)*.5+.5)*(Math.sin(i*.13)*.5+.6)*130+6;g.fillStyle=i/80<(t*.12)%1?'#d2566b':'#6d7480';g.fillRect(20+i*7.5,h/2-a/2,4.5,a)}},
 writer(g,w,h,t){g.fillStyle='#fbfaf7';g.fillRect(0,0,w,h);g.fillStyle='#17605a';g.fillRect(w-330,34,280,22);g.fillStyle='#bdb8b0';const n=2+Math.floor(t*1.5)%9;for(let i=0;i<n+1;i++){const l=330+((i*97)%220);g.fillRect(w-50-l,84+i*27,l,10)}},
 social(g,w,h,t){g.fillStyle='#fff';g.fillRect(0,0,w,h);const c=['#17605a','#e0a872','#26272b','#c9c4bc','#a24353','#5a6b78','#d9b99b','#17171a','#8d5a62','#b9c0c6'];for(let i=0;i<10;i++){g.fillStyle=c[i];g.fillRect(22+(i%5)*121,30+Math.floor(i/5)*155,112,144)}g.font='54px Segoe UI Emoji';g.fillText('❤️',500+Math.sin(t*3)*8,h-30-(t*40)%240)},
 sites(g,w,h,t){g.fillStyle='#101418';g.fillRect(0,0,w,h);for(let r=0;r<8;r++){g.fillStyle='#39434c';g.fillRect(480,30+r*40,130,13);for(let i=0;i<30;i++){g.fillStyle=(i<(t*8)%34||r<7)?'#3f9e6d':'#2a3339';g.fillRect(24+i*14.5,24+r*40,9,24)}}},
 dev(g,w,h,t){g.fillStyle='#15171c';g.fillRect(0,0,w,h);const c=['#e08a98','#8fc1de','#e3c98a','#9ccfae','#c9c9d2'],n=5+Math.floor(t*3)%12;for(let i=0;i<n;i++){let x=30+[0,1,2,2,1,2,3,1,0][i%9]*28;for(let k=0;k<3;k++){const l=30+((i*37+k*53)%95);g.fillStyle=c[(i+k)%5];g.fillRect(x,26+i*19,l,9);x+=l+10}}},
 qa(g,w,h,t){g.fillStyle='#fbfaf7';g.fillRect(0,0,w,h);for(let i=0;i<6;i++){const ok=i<(t*.6)%7;g.fillStyle=ok?'#2f8f62':'#d7d3cc';g.beginPath();g.arc(w-60,48+i*52,17,0,7);g.fill();if(ok){g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(w-68,48+i*52);g.lineTo(w-62,55+i*52);g.lineTo(w-51,41+i*52);g.stroke()}g.fillStyle='#bdb8b0';g.fillRect(w-100-(260+(i*83)%200),42+i*52,260+(i*83)%200,12)}},
 daily(g,w,h,t){g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<9;i++){const b=60+((i*47)%150)+Math.sin(t+i)*10;g.fillStyle=i%3==2?'#17605a':'#d5cfc7';g.fillRect(40+i*64,h-40-b,42,b)}g.strokeStyle='#17171a';g.lineWidth=5;g.beginPath();for(let i=0;i<9;i++)g.lineTo(61+i*64,190-((i*61)%90)-i*6);g.stroke()},
 ads(g,w,h,t){const a=g.createLinearGradient(0,0,w,h);a.addColorStop(0,'#17605a');a.addColorStop(1,'#092624');g.fillStyle=a;g.fillRect(0,0,w,h);g.strokeStyle='#ffffff';for(let i=0;i<4;i++){const r=((t*30+i*50)%200);g.globalAlpha=1-r/200;g.lineWidth=7;g.beginPath();g.arc(w/2,h/2,r+20,0,7);g.stroke()}g.globalAlpha=1;g.fillStyle='#fff';g.beginPath();g.arc(w/2,h/2,24,0,7);g.fill()},
 research(g,w,h,t){g.fillStyle='#f7f7f5';g.fillRect(0,0,w,h);const c=['#f3d98b','#eab3bb','#bcd9c7','#bfd3e6'];for(let i=0;i<12;i++){g.save();g.translate(80+(i%6)*96,100+Math.floor(i/6)*150);g.rotate(Math.sin(i*9)*.09);g.fillStyle=c[i%4];g.fillRect(-38,-38,76,76);g.fillStyle='#0004';for(let k=0;k<3;k++)g.fillRect(-28,-20+k*16,50-k*9,5);g.restore()}},
 publisher(g,w,h,t){g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#17605a';g.fillRect(0,0,w,44);for(let i=0;i<28;i++){const x=16+(i%7)*88,y=58+Math.floor(i/7)*74;g.fillStyle='#f0eeea';g.fillRect(x,y,80,66);if((i*5)%7<3){g.fillStyle=['#17605a','#e0a872','#26272b'][i%3];g.fillRect(x+8,y+30,64,26)}}g.strokeStyle='#17605a';g.lineWidth=5;const k=Math.floor(t*.7)%28;g.strokeRect(16+(k%7)*88,58+Math.floor(k/7)*74,80,66)}};

// ---------- لافتات الغرف ----------
function sign(w,x,y,z){const s=ctex(4096,Math.round(4096*.8/w));s.g.scale(2,2);const m=screen(s.t,w,.8,x,y,z,0,1);box(w+.08,.88,.1,T.black,x,y,z-.06);s.mesh=m;return s}
function drawSign(s,name,job,does,color){const {g,c}=s,w=c.width/2,h=c.height/2;g.direction='rtl';g.fillStyle='#faf8f5';g.fillRect(0,0,w,h);g.fillStyle='#17605a';g.fillRect(w-26,0,26,h);
  g.textAlign='right';g.textBaseline='alphabetic';g.fillStyle='#17171a';let fs=h*.42;g.font=`700 ${fs}px Zain,Taj`;const mx=w*.46,m0=g.measureText(name).width;if(m0>mx){fs*=mx/m0;g.font=`700 ${fs}px Zain,Taj`}const nw=Math.min(mx,m0);g.fillText(name,w-74,h*.5+fs*.31);const same=name===job;
  const x=w-74-nw-44;g.fillStyle='#17605a55';g.fillRect(x,h*.24,4,h*.52);const fit2=(t,wt,z,y,col)=>{const mw=x-34-130;g.font=`${wt} ${z}px Zain,Taj`;const l=g.measureText(t).width;if(l>mw)g.font=`${wt} ${z*mw/l}px Zain,Taj`;g.fillStyle=col;g.fillText(t,x-32,y)};
  if(same)fit2(does,700,h*.23,h*.6,'#17605a');else{fit2(job,700,h*.25,h*.46,'#17605a');fit2(does,400,h*.18,h*.76,'#55505a')}
  if(color){g.fillStyle=color;g.beginPath();g.arc(66,h/2,20,0,7);g.fill()}s.t.needsUpdate=true}

// ---------- أثاث العمل ----------
{const g=new THREE.Group(),w=M(0xf7f5f2,{roughness:.25}),pts=[[0,0],[.034,0],[.039,.01],[.041,.095],[.037,.095],[.035,.014],[0,.012]].map(a=>new THREE.Vector2(...a));w.side=THREE.DoubleSide;g.add(new THREE.Mesh(new THREE.LatheGeometry(pts,28),w));const h=new THREE.Mesh(new THREE.TorusGeometry(.024,.006,10,20,Math.PI),w);h.rotation.z=-Math.PI/2;h.position.set(.04,.05,0);g.add(h);const c=new THREE.Mesh(new THREE.CircleGeometry(.036,24),M(0x3a2015,{roughness:.2}));c.rotation.x=-Math.PI/2;c.position.y=.082;g.add(c);F.mug=g}
const hideMug=(x,y,z,k=1)=>{const b=new THREE.Box3().setFromObject(F.mug);return furn('mug',x,y,z,rnd(0,6),.1/(b.max.y-b.min.y)*k)};
function chair(parent,x,z,ry,mat=T.fabric){const g=new THREE.Group(),parts=new Map(),a=(geo,m,px,py,pz,rx=0,ry=0)=>{geo=geo.index?geo.toNonIndexed():geo;geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,0)).setPosition(px,py,pz));if(!parts.has(m))parts.set(m,[]);parts.get(m).push(geo)};
  a(new RoundedBoxGeometry(.52,.09,.5,4,.045),mat,0,.46,0);a(new RoundedBoxGeometry(.48,.62,.07,4,.034),mat,0,.86,.27,.12);a(new RoundedBoxGeometry(.05,.34,.03,2,.01),T.black,0,.62,.3,.1);
  for(const s of [-1,1]){a(new RoundedBoxGeometry(.05,.03,.27,2,.012),T.black,s*.3,.66,.02);a(new THREE.BoxGeometry(.03,.2,.03),T.black,s*.3,.55,.06)}
  a(new THREE.CylinderGeometry(.03,.03,.32,14),T.steel,0,.27,0);for(let i=0;i<5;i++){const r=i/5*Math.PI*2;a(new RoundedBoxGeometry(.05,.03,.29,2,.012),T.black,Math.sin(r)*.14,.09,Math.cos(r)*.14,0,r);a(new THREE.SphereGeometry(.03,10,8),T.black,Math.sin(r)*.27,.03,Math.cos(r)*.27)}
  for(const [m,gs] of parts){const o=new THREE.Mesh(mergeGeometries(gs),m);o.castShadow=o.receiveShadow=true;g.add(o)}
  g.position.set(x,0,z);g.rotation.y=ry;return own(g)}
function desk(tex,n){box(1.9,.045,.85,T.veneer,0,.735,0,0,.015);for(const s of [-1,1]){box(.06,.7,.06,T.black,s*.85,.36,-.32);box(.06,.7,.06,T.black,s*.85,.36,.32);box(.06,.04,.8,T.black,s*.85,.03,0)}box(1.7,.4,.03,T.black,0,.5,-.36);
  const ps=n===1?[[0,0]]:n===2?[[-.36,.16],[.36,-.16]]:[[-.68,.34],[0,0],[.68,-.34]];
  for(const [x,r] of ps){inFrame(at(x,0,n===3&&x?-.1:-.2,r),()=>{const w=n===3?.62:.7;box(w,.42,.025,T.black,0,1.12,0,0,.01);box(.05,.3,.03,T.steel,0,.9,-.03);box(.24,.012,.16,T.steel,0,.764,-.02);screen(tex,w-.03,.39,0,1.12,.0145)})}
  box(.44,.018,.14,T.black,-.02,.767,.16,0,.008);box(.065,.025,.1,T.black,.34,.77,.16,0,.012);hideMug(-.7,.758,.1)}

// ---------- الغرف ----------
const ROOMS={},IDS=CAST.map(c=>c[0]);
const FEATURE=[T.maroon,T.char,T.foam,T.veneer,T.maroon,T.char,T.veneer,T.char,T.maroon,T.maroon,T.veneer,T.char];
IDS.forEach((id,i)=>{const up=i>=7,c=up?i-7:i,cx=X0+CW*(c+.5),y=up?H:0,zf=up?ZU:ZF,hh=up?2.9:2.95,door=cx-2.35,depth=zf-ZB;
  frontGlass(cx-CW/2,cx+CW/2,y,zf,hh,door);
  const sg=sign(CW-.5,cx,y+hh+(up?.46:.37),zf+(up?.1:.14));
  const art=ctex(640,360);ART[id](art.g,640,360,6);
  inFrame(at(cx,y,0),()=>{
    box(CW-.12,hh,.04,FEATURE[i],0,hh/2,ZB+.03);box(3.5,2,.07,T.black,.35,1.78,ZB+.1,0,.03);screen(art.t,3.4,1.9,.35,1.78,ZB+.14);
    box(CW-1.6,.05,.1,T.glow,0,up?2.86:3.33,up?ZB+.12:ZF-1.6);
    const dz=up?-11.3:-9.6,ry=-1.12;
    inFrame(at(.25,0,dz,ry),()=>{desk(art.t,['editor','dev','daily'].includes(id)?3:['designer','ads','sites'].includes(id)?2:1);const seat=wp(0,0,.72);
      ROOMS[id]={i,id,up,cx,y,seat,ry:ry,side:wp(-1.02,0,.74),chair:chair(null,0,.74,0,i%3===1?T.maroon:T.fabric),art,sg,focus:V(cx,y+1.1,zf-1.8),
        path:[]}});
    const r=ROOMS[id];r.path=[V(cx-2.35,y,dz+.4),V(door,y,zf+.6)];
    box(2.6,.012,2,i%2?T.char:T.maroon,.1,.018,dz,ry,.005);
    furn('potted_plant_04',2.75,0,zf-.55,rnd(0,6),up?1:1.25);
    if(i%3===0)furn('modern_wooden_cabinet',2.75,0,ZB+1.4,-Math.PI/2,.95);else if(i%3===1)furn('drawer_cabinet',2.8,0,ZB+1.2,-Math.PI/2,1);else if(!up)furn('mid_century_lounge_chair',2.3,0,ZB+1.4,-.7);
    // لمسة لكل دور
    if(id==='voice'){for(let a=0;a<5;a++)for(let b=0;b<4;b++){box(.5,.5,.12,(a+b)%2?T.char:T.maroon,-CW/2+.14,.75+b*.55,-13.2+a*.62,Math.PI/2,.04)}cyl(.012,.012,1.1,T.steel,-.1,1.1,dz+1.5);cyl(.045,.045,.17,T.black,-.1,1.7,dz+1.5);cyl(.16,.18,.03,T.black,-.1,.55,dz+1.5)}
    if(id==='editor')for(const s of [-1,1])box(.24,.42,.26,T.black,.35+s*2,1.3,ZB+.28,0,.02);
    if(id==='social'){cyl(.015,.015,1.5,T.black,2.2,.8,dz+1.4);const t=new THREE.TorusGeometry(.24,.028,12,40);put(t,T.glow,base.clone().multiply(at(2.2,1.78,dz+1.4,-.7)));box(.09,.18,.012,T.black,2.2,1.78,dz+1.4,-.7,.005)}
    if(id==='sites'){for(let k=0;k<2;k++){box(.7,2.1,.8,T.black,-2.2+k*.75,1.05,ZB+.55,0,.02);for(let u=0;u<9;u++){box(.6,.14,.02,T.char,-2.2+k*.75,.3+u*.2,ZB+.96);box(.04,.03,.02,T.glow,-2.4+k*.75,.3+u*.2,ZB+.975)}}}
    if(id==='writer')for(let s=0;s<4;s++){box(1.3,.04,.28,T.char,-2.45,.7+s*.52,ZB+.22);for(let k=0;k<13;k++)box(.05+Math.random()*.03,.26+Math.random()*.13,.2,[T.maroon,T.char,T.paper,T.gold,T.steel][k*7%5],-3+k*.088,.9+s*.52,ZB+.22)}
    if(id==='qa'){for(let k=0;k<4;k++){box(.1,.2,.012,T.black,-.6+k*.17,.88,dz+.55,-.4,.006)}}
    if(id==='designer')for(let k=0;k<3;k++)box(.5,.7,.03,[T.maroon,T.paper,T.gold][k],-CW/2+.1,1.8,-12.9+k*.8,Math.PI/2);
  })});

// ---------- مكتب المدير ----------
const BX=16.25,bossSign=sign(8,BX,H+3.36,ZU+.1);
let bossSeat;frontGlass(9.75,X1,H,ZU,2.9,11.2);
inFrame(at(BX,H,0),()=>{box(12.9,2.9,.04,T.veneer,0,1.45,ZB+.03);logo3d(1.15,0,1.6,ZB+.06,.07);box(4.2,.014,3.2,T.maroon,0,.02,-11.7,0,.005);
  box(2.6,.07,1.1,T.veneer,0,.76,-11.8,0,.02);box(2.5,.62,.06,T.char,0,.43,-11.35);for(const s of [-1,1])box(.07,.74,1,T.char,s*1.2,.37,-11.8);
  box(.62,.38,.02,T.black,-.72,1.02,-11.72,-.35+Math.PI,.008);box(.2,.012,.16,T.steel,-.72,.8,-11.74);box(.04,.2,.03,T.steel,-.72,.88,-11.74);box(.34,.07,.09,T.gold,.55,.83,-11.45,0,.01);hideMug(.25,.795,-11.6);furn('desk_lamp_arm_01',1.05,.795,-11.9,-2.4,.8);
  chair(null,0,-12.55,Math.PI,T.black);bossSeat=wp(0,0,-12.53);
  furn('modern_arm_chair_01',-1,0,-10.3,Math.PI*.92,.95);furn('modern_arm_chair_01',1,0,-10.3,Math.PI*1.08,.95);
  furn('sofa_03',4.6,0,ZB+.75,0);furn('modern_coffee_table_01',4.6,0,-11.8,0);box(3.3,1.9,.07,T.black,-4.2,1.75,ZB+.1,0,.03);
  furn('modern_wooden_cabinet',-4.2,0,ZB+.42,0,1);furn('potted_plant_02',-2.2,0,ZB+.7,0,1);furn('potted_plant_02',2.2,0,ZB+.7,2,1)});

// ---------- كاميرات المراقبة ----------
// كل مكان ليه كاميرا متركبة فعلًا، والشاشة في مكتب المدير بتعرض اللي الكاميرات دي شايفاه
const CCTV=[...IDS.map((id,i)=>{const up=i>=7,x=X0+CW*((up?i-7:i)+.5),y=up?H:0;return{id,p:V(x+2.9,y+(up?2.62:2.7),(up?ZU:ZF)-.35),t:V(x-.5,y+.75,up?-11.9:-10.4),f:60}}),
  {n:'مكتب المدير',p:V(X1-.4,H+2.62,ZU-.35),t:V(BX-.6,H+.8,-12.2),f:66},{n:'الاستقبال',p:V(3,H+1.12,ZF+.1),t:V(-.6,.4,2.6),f:58},{n:'الكافيه',p:V(-11,H+1.12,ZF+.1),t:V(-16.6,.5,4.4),f:46},{n:'صالة اللعب',p:V(10.5,H+1.12,ZF+.1),t:V(15.2,.5,4.4),f:46}];
{const led=new THREE.MeshBasicMaterial({color:0xff2a2a}),up=V(0,1,0);for(const c of CCTV){const m=new THREE.Matrix4().lookAt(c.p,c.t,up).setPosition(c.p),P=(g,mat,x,y,z)=>put(g,mat,m.clone().multiply(at(x,y,z)));
  P(new RoundedBoxGeometry(.15,.13,.3,3,.04),T.white,0,0,.17);P(new THREE.CylinderGeometry(.052,.052,.05,20).rotateX(Math.PI/2),T.black,0,0,.02);P(new THREE.BoxGeometry(.018,.018,.012),led,.045,.045,.016);
  const b=c.p.clone().sub(c.t).setY(0).normalize().multiplyScalar(.2).add(c.p).add(V(0,c.n&&c.n!=='مكتب المدير'?-.1:.12,0));put(new THREE.CylinderGeometry(.02,.02,.24,10),T.steel,at(b.x,b.y,b.z))}}

// ---------- الصالة: استقبال ----------
logo3d(4,0,.012,8.3,.012,true);
box(5.4,.02,4.6,T.carpet,0,.015,0,0,.008);furn('sofa_03',0,0,-1.75,0);furn('sofa_03',0,0,1.75,Math.PI);furn('modern_coffee_table_01',0,0,0);furn('modern_arm_chair_01',2.5,0,0,-Math.PI/2);furn('modern_arm_chair_01',-2.5,0,0,Math.PI/2);
for(const x of [-6.2,6.2])for(const z of [-1.5,3.2,8.3]){if(x<0&&z>8)continue;box(.8,.62,.8,T.char,x,.31,z,0,.06);furn('potted_plant_02',x,.5,z,rnd(0,6),1.25)}
// ---------- الكافيه ----------
box(9.6,.02,9.6,T.oak,-15.7,.013,4.7);
box(.75,1.08,6.4,T.maroon,-19.4,.54,4.6,0,.03);box(.95,.05,6.6,T.marble,-19.35,1.105,4.6,0,.015);box(.4,2.3,6.4,T.veneer,-21.6,1.15,4.6);
for(const y of [1.35,1.8])for(let k=0;k<14;k++)cyl(.045,.036,.1,k%4?T.paper:T.maroon,-21.32,y+.06,2+k*.4,14);for(const y of [1.33,1.78])box(.3,.04,6,T.char,-21.35,y,4.6);
box(.5,.5,.85,T.steel,-19.4,1.38,2.7,0,.05);box(.3,.14,.75,T.black,-19.12,1.45,2.7,0,.02);for(const s of [-.2,.2])cyl(.03,.03,.09,T.black,-19.05,1.34,2.7+s);cyl(.1,.07,.28,T.char,-19.4,1.3,3.5);for(let k=0;k<3;k++)hideMug(-19.2,1.13,4.1+k*.16);
for(const z of [3.2,4.6,6])furn('bar_chair_round_01',-18.45,0,z,0,1);
{const s=ctex(1024,256,(g,w,h)=>{g.fillStyle='#17171a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.direction='rtl';g.font='700 112px Zain,Taj';g.fillText('الكافيه',w/2,170)});screen(s.t,3.2,.8,-21.38,2.75,4.6,Math.PI/2,1);box(.06,.9,3.3,T.black,-21.44,2.75,4.6)}
for(const [x,z] of [[-14.4,2.6],[-14.4,7]]){cyl(.55,.55,.04,T.marble,x,.75,z,48);cyl(.04,.04,.72,T.black,x,.37,z);cyl(.3,.32,.03,T.black,x,.03,z);furn('dining_chair_02',x-.82,0,z,Math.PI/2);furn('dining_chair_02',x+.82,0,z,-Math.PI/2);hideMug(x-.25,.77,z+.05);hideMug(x+.25,.77,z-.1)}
furn('potted_plant_02',-11.3,0,.6,1,1.3);furn('CoffeeCart_01',-16.9,0,9,Math.PI*.9,1);
// ---------- صالة اللعب ----------
box(13,.02,9.8,T.carpet,15.3,.013,4.7);
{const x=12.6,z=2.4;box(2.74,.03,1.525,T.green,x,.745,z);for(const s of [-1,1]){box(2.74,.004,.02,T.paper,x,.7625,z+s*.75);box(.02,.004,1.52,T.paper,x+s*1.36,.7625,z);box(.05,.72,1.2,T.black,x+s*.95,.37,z)}box(2.74,.004,.008,T.paper,x,.7625,z);
  const n=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.15),new THREE.MeshBasicMaterial({color:0x222226,transparent:true,opacity:.55,side:THREE.DoubleSide}));n.rotation.y=Math.PI/2;n.position.set(x,.836,z);scene.add(n);box(.015,.02,1.83,T.paper,x,.912,z);for(const s of [-1,1])box(.02,.16,.02,T.black,x,.84,z+s*.91)}
{const x=12.6,z=7.3;box(1.4,.34,.76,T.char,x,.78,z,0,.03);box(1.24,.02,.6,T.green,x,.945,z);for(const a of [-1,1])for(const b of [-1,1])box(.08,.65,.08,T.black,x+a*.6,.32,z+b*.3);
  for(let r=0;r<6;r++){const rx=x-.5+r*.2,g=new THREE.CylinderGeometry(.009,.009,1.25,10);put(g,T.steel,at(rx,1.02,z).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2)));for(let k=0;k<3;k++)box(.03,.1,.045,r%2?T.maroon:T.paper,rx,1,z-.19+k*.19,0,.01);const s=r%2?1:-1;put(new THREE.CylinderGeometry(.018,.018,.11,12),T.black,at(rx,1.02,z+s*.62).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2)))}}
const tvArt=ctex(640,360);box(.1,1.75,3,T.black,21.4,1.5,5,0,.03);screen(tvArt.t,2.9,1.63,21.34,1.5,5,-Math.PI/2);box(.45,.42,3.2,T.veneer,21.3,.21,5,0,.03);furn('gaming_console',21.2,.42,6.1,-Math.PI/2,1);
furn('sofa_03',17.6,0,5,Math.PI/2);furn('coffee_table_round_01',19.2,0,5);furn('gamepad',19.2,F&&.47,5.15,1,1);furn('potted_plant_02',21,0,9,2,1.3);furn('potted_plant_02',21,0,.8,1,1.3);
for(const x of [-23,-11,11,21.5])furn('potted_plant_02',x,-.0,12.6,x,1.4);
// ---------- ركن الاجتماعات ولوحة الأفكار، ولوحة شركاتنا ----------
const MX=-9,MZ=[6.35,7.6,8.85];box(4.1,.02,6.4,T.maroon,MX,.013,7.3,0,.008);box(1.15,.06,3.9,T.veneer,MX,.75,7.6,0,.02);for(const z of [6.3,8.9]){box(.7,.68,.07,T.black,MX,.37,z);box(.8,.03,.4,T.black,MX,.03,z)}
for(const z of MZ)for(const s of [-1,1]){furn('dining_chair_02',MX+s*.95,0,z,-s*Math.PI/2);box(.21,.008,.29,T.paper,MX+s*.36,.785,z,s*.06)}hideMug(MX+.12,.78,7.05);hideMug(MX-.14,.78,8.3);
const board=(x,z,w,h,y)=>{const a=ctex(2400,Math.round(2400*h/w));box(w+.1,h+.1,.07,T.black,x,y,z,0,.03);for(const s of [-1,1]){box(.06,y,.06,T.black,x+s*(w/2-.25),y/2,z-.03);box(.07,.04,.6,T.black,x+s*(w/2-.25),.03,z)}a.g.fillStyle='#faf8f5';a.g.fillRect(0,0,2400,a.c.height);a.mesh=screen(a.t,w,h,x,y,z+.042,0,1);return a};
const ideaB=board(MX,4.4,2.9,1.63,1.75),compB=board(7.3,4.4,2.6,1.46,1.6);

// دمج
buildFurn();
{const g=mergeGeometries(GLASS);const m=new THREE.Mesh(g,glassM);m.renderOrder=2;scene.add(m)}
let floorMesh;
for(const [mat,gs] of buckets){const g=mergeGeometries(gs);if(!g)throw Error('merge');const m=new THREE.Mesh(g,mat);m.castShadow=mat!==T.glow&&mat!==T.floor;m.receiveShadow=true;if(mat===T.floor)floorMesh=m;scene.add(m)}

// ---------- الموظفين ----------
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k)),smooth=t=>t*t*t*(t*(t*6-15)+10);
const CL={},STRIDE={};
{const qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
for(const n in CI){const c=CI[n],tr=[],walk=/walk/.test(n),N=walk?0:Math.min(20,c.fr>>2),L=c.fr-1-N;
 for(const [bone,s,fr,o] of c.tr){const k=s===4?1/32767:.01,v=new Float32Array(fr*s);for(let i=0;i<v.length;i++)v[i]=CB[o+i]*k;let out=v,len=1;
  if(fr>1){if(walk&&s===3){const dz=v[(fr-1)*3+2]-v[2],dx=v[(fr-1)*3]-v[0];STRIDE[n]=Math.hypot(dx,dz)/100/((fr-1)/c.fps);for(let i=0;i<fr;i++){v[i*3]-=dx*i/(fr-1);v[i*3+2]-=dz*i/(fr-1)}}
   if(N){len=L+1;out=v.slice(0,len*s);for(let i=0;i<N;i++){let w=i/N;w=w*w*(3-2*w);const a=(L+i)*s,b=i*s;if(s===4){qa.fromArray(v,a);qb.fromArray(v,b);qa.slerp(qb,w).toArray(out,b)}else for(let q=0;q<s;q++)out[b+q]=v[a+q]*(1-w)+v[b+q]*w}for(let q=0;q<s;q++)out[L*s+q]=out[q]}else len=fr}
  const times=Array.from({length:len},(_,i)=>i/c.fps);tr.push(s===4?new THREE.QuaternionKeyframeTrack(bone+'.quaternion',times,out):new THREE.VectorKeyframeTrack(bone+'.position',times,out))}
 CL[n]=new THREE.AnimationClip(n,L/c.fps,tr)}}
function human(id,n,sex){const o=PEOPLE[id];o.scale.setScalar(.01);const g=new THREE.Group();g.add(o);
  o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const f=a=>{const op=/opacity|glasses/.test(a.name),file=/glasses/.test(a.name)?a.name+'_opacity_color.png':a.name+(op?'_color.png':'_color.jpg');const t=TL.load(`/lib/people/${n}/${file}`);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=16;let nm=null;if(!op&&!NO_NORMAL.includes(n)){nm=TL.load(`/lib/people/${n}/${a.name}_normal.jpg`);nm.wrapS=nm.wrapT=THREE.RepeatWrapping;nm.anisotropy=8}
      return new THREE.MeshStandardMaterial({name:a.name,map:t,normalMap:nm,roughness:/head/.test(a.name)?.62:.82,...(op?{alphaTest:.35,side:THREE.DoubleSide}:{})})};m.material=Array.isArray(m.material)?m.material.map(f):f(m.material)});
  const mixer=new THREE.AnimationMixer(o),acts={};let cur=null;const B=k=>o.getObjectByName('Bip01_'+k);
  const cup=F.mug.clone(),cb=new THREE.Box3().setFromObject(F.mug);cup.scale.setScalar(9.5/(cb.max.y-cb.min.y));const hand=B('R_Hand');cup.position.set(9,-3,0);hand.add(cup);cup.visible=false;
  const bat=new THREE.Group(),bl=new THREE.Mesh(new THREE.CylinderGeometry(8,8,1.2,28),T.maroon),hd=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.6,11),T.veneer);bl.position.z=12;bat.add(bl,hd);bat.position.set(8,-2,0);hand.add(bat);bat.visible=false;
  cup.userData.s=cup.scale.x;for(const o of [cup,bat]){o.userData.s=o.userData.s||1;o.userData.k=0}
  const hold=(o,on,dt)=>{o.userData.k=damp(o.userData.k,on?1:0,7,dt);o.visible=o.userData.k>.03;o.scale.setScalar(o.userData.s*Math.max(.001,o.userData.k))};
  scene.add(g);return {g,mixer,cup,bat,B,hold,sex,
   play(k,rate=4.5,speed=1){k=sex+'_'+k;let a=acts[k];if(!a){a=acts[k]=mixer.clipAction(CL[k]);a.play();a.time=/walk/.test(k)?0:Math.random()*CL[k].duration;a.userW=cur?0:1}
     if(cur!==k&&a.userW<.02&&/stretch|walk/.test(k))a.time=0;a.timeScale=speed;cur=k;this.rate=rate},
   tick(dt){const f=1-Math.exp(-dt*this.rate);let sum=0;for(const k in acts){const a=acts[k];a.userW+=((k===cur?1:0)-a.userW)*f;if(k!==cur&&a.userW<.004)a.userW=0;sum+=a.userW}
     for(const k in acts){const a=acts[k];a.enabled=a.userW>0;a.setEffectiveWeight(a.userW/sum)}mixer.update(dt)}}}
const P=CAST.map(([id,n,sex],i)=>{const r=ROOMS[id],h=human(id,n,sex);h.g.position.copy(r.seat);h.g.rotation.y=r.ry+Math.PI;return {id,i,sex,r,h,pos:r.seat.clone(),yaw:r.ry+Math.PI,want:r.ry+Math.PI,path:[],act:'desk',spot:null,until:rnd(3,26),sub:-1,an:"key",v:0,off:0,seatT:1,aw:0,pose:'desk',tag:Object.assign(document.createElement('div'),{className:'tag'})}});
P.forEach(p=>document.body.appendChild(p.tag));

// ---------- قطة المكتب: بتقعد جنب مدير السوشيال وتمشي وراه ----------
const CAT=(()=>{const own=P.find(p=>p.id==='social'),g=new THREE.Group(),noise=(()=>{const n=256,d=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){d[i*4]=d[i*4+1]=d[i*4+2]=Math.random()*255;d[i*4+3]=255}const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
  const tex=u=>{const t=TL.load('/lib/cat/'+u);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=16;return t};
  const mk=(gl,file,size,yaw)=>{const o=gl.scene,h=new THREE.Group(),map=tex(file);h.add(o);const sk=[];o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const tuft=m.material.transparent;m.material=new THREE.MeshStandardMaterial({map:tuft?tex('tuft.png'):map,roughness:tuft?.8:.72,side:THREE.DoubleSide,...(tuft?{alphaTest:.4}:{})});if(m.isSkinnedMesh&&!tuft&&m.geometry.attributes.position.count>1500)sk.push(m)});
    const mix=new THREE.AnimationMixer(o),a=mix.clipAction(gl.animations[0]);a.play();mix.update(.01);o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o,true),sz=b.getSize(V(0,0,0)),k=size/sz.y;o.scale.multiplyScalar(k);o.position.sub(b.getCenter(V(0,0,0)).multiplyScalar(k).setY(b.min.y*k));h.rotation.y=yaw;
    for(const m of sk){m.geometry.computeBoundingBox();const e=m.geometry.boundingBox.getSize(V(0,0,0)),L=Math.max(e.x,e.y,e.z)*.0085;for(let i=1;i<=9;i++){const q=i/9,mt=new THREE.MeshStandardMaterial({map:m.material.map,roughness:.95});mt.onBeforeCompile=s=>{s.uniforms.nz={value:noise};s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed+=normalize(objectNormal)*${(L*q).toFixed(6)};`);s.fragmentShader='uniform sampler2D nz;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\nif(texture2D(nz,vMapUv*vec2(2.6,1.7)).r<${(.2+q*.62).toFixed(3)})discard;diffuseColor.rgb*=${(.78+q*.34).toFixed(3)};`)};mt.customProgramCacheKey=()=>file+i;
      const f=new THREE.SkinnedMesh(m.geometry,mt);f.bind(m.skeleton,m.bindMatrix);f.frustumCulled=false;f.receiveShadow=true;f.position.copy(m.position);f.quaternion.copy(m.quaternion);f.scale.copy(m.scale);m.parent.add(f)}}
    g.add(h);return {h,mix,a,sz}};
  const sit=mk(CATG[0],'sit.jpg',.37,0),walk=mk(CATG[1],'walk.jpg',.33,0);scene.add(g);
  const pos=own.pos.clone(),trail=[];let yaw=0,v=0,mode='sit',sw=1,last=own.pos.clone();
  const spot=()=>{if(own.act==='desk'&&!own.spot)return own.r.seat.clone().add(V(-.95,0,.75));return own.pos.clone().add(V(Math.cos(own.yaw)*.75,0,-Math.sin(own.yaw)*.75))};pos.copy(spot());yaw=.5;
  return {g,sit,walk,pos,tick(dt){const moving=own.path.length&&own.seatT<=0;if(moving&&own.pos.distanceTo(last)>.12){last=own.pos.clone();trail.push(last)}
    let goal=null,stop=.02;if(moving){if(trail.length>7||trail.length&&pos.distanceTo(own.pos)>1.5)goal=trail[0]}else if(trail.length)goal=trail[0];else if(own.seatT>.4||own.spot&&!own.path.length){const s=spot();if(pos.distanceTo(s)>.1)goal=s}
    const far=pos.distanceTo(own.pos),top=goal?Math.min(1.75,moving?.35+far*.72:.95):0;v+=THREE.MathUtils.clamp(top-v,-3*dt,2.2*dt);
    if(goal){let go=v*dt;const d=V(goal.x-pos.x,0,goal.z-pos.z),l=d.length();if(l>.01){const w=Math.atan2(d.x,d.z),q=((w-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=q*(1-Math.exp(-dt*7))}const D=pos.distanceTo(goal);if(D<=go+.02){pos.copy(goal);if(trail.length)trail.shift()}else pos.lerp(goal,go/D)}
    const want=v>.06||goal?'walk':'sit';if(want!==mode&&sw>=1){sw=0;mode=want}sw=Math.min(1,sw+dt*4);const show=sw>.5?mode:mode==='sit'?'walk':'sit';sit.h.visible=show==='sit';walk.h.visible=show==='walk';const sq=1-.22*Math.sin(Math.PI*sw)*(sw<1);g.scale.set(1,sq,1);
    g.position.copy(pos);g.rotation.y=yaw;if(show==='walk'){walk.a.timeScale=Math.max(.5,v/.55);walk.mix.update(dt)}else sit.mix.update(dt)}}})();
const boss=human('boss',...BOSS);boss.g.position.copy(bossSeat);boss.play('sit');

// ---------- أماكن البريك ----------
const SPOTS=[
 
 {k:'coffee',at:[-18.3,2.45],yaw:-Math.PI/2,lane:-16.8},{k:'coffee',at:[-18.15,7.4],yaw:-Math.PI/2+.5,lane:-16.8},{k:'chat',at:[-16.8,.9],yaw:.9,lane:-16.8},{k:'chat',at:[-15.8,1.4],yaw:.9-Math.PI-.5,lane:-15.8},
 {k:'cafe',at:[-13.58,2.6],yaw:-Math.PI/2,lane:-12.6,via:[[-12.6,1.65],[-13.58,1.75]],seat:0,fwd:.1},{k:'cafe',at:[-15.22,2.6],yaw:Math.PI/2,lane:-16.4,via:[[-16.4,1.65],[-15.22,1.75]],seat:0,fwd:.1},{k:'cafe',at:[-13.58,7],yaw:-Math.PI/2,lane:-12.6,via:[[-12.6,6.05],[-13.58,6.15]],seat:0,fwd:.1},{k:'cafe',at:[-15.22,7],yaw:Math.PI/2,lane:-16.4,via:[[-16.4,6.05],[-15.22,6.15]],seat:0,fwd:.1},
 {k:'sofa',at:[-.55,-1.42],yaw:0,lane:-3.6,via:[[-3.6,-.9]],seat:.05,fwd:.5},{k:'sofa',at:[.6,-1.42],yaw:0,lane:3.6,via:[[3.6,-.9]],seat:.05,fwd:.5},
 {k:'game',at:[17.86,4.4],yaw:Math.PI/2,lane:16.1,via:[[16.1,3.2],[18.4,3.2]],seat:-.04,fwd:.5},{k:'game',at:[17.86,5.6],yaw:Math.PI/2,lane:16.1,via:[[16.1,6.9],[18.4,6.9]],seat:-.04,fwd:.5},
 ...[7.6,6.35,8.85].flatMap(z=>[{k:'meet',at:[MX+.95,z],yaw:-Math.PI/2,lane:-7,via:[[-7,z-.62],[MX+.95,z-.62]],seat:0,fwd:.1},{k:'meet',at:[MX-.95,z],yaw:Math.PI/2,lane:-7,via:[[-7,10.1],[-10.6,10.1],[-10.6,z-.62],[MX-.95,z-.62]],seat:0,fwd:.1}]),{k:'lead',at:[-7.75,5.15],yaw:-.35,lane:-7},
 {k:'ping',at:[10.75,2.4],yaw:Math.PI/2,lane:10.2,pair:0},{k:'ping',at:[14.45,2.4],yaw:-Math.PI/2,lane:15.3,pair:0},
 {k:'foos',at:[12.6,6.45],yaw:0,lane:10.2,via:[[10.2,6.2]],pair:1},{k:'foos',at:[12.6,8.15],yaw:Math.PI,lane:15.3,via:[[15.3,8.4]],pair:1}];
const LABEL={coffee:'بياخد قهوة ☕',chat:'بيدردش 💬',cafe:'في الكافيه ☕',sofa:'بيريّح 🛋️',game:'بيلعب بلايستيشن 🎮',ping:'بيلعب تنس 🏓',foos:'بيلعب فوسبول ⚽',meet:'في الاجتماع 🤝',lead:'بيعرض الأفكار 💡'},LF=s=>s.replace('بيا','بتا').replace('بيد','بتد').replace('بير','بتر').replace('بيل','بتل').replace('بيع','بتع');
const LANE=-5.6;
const fwd=(yaw,d)=>[Math.sin(yaw)*d,Math.cos(yaw)*d];
function route(p,s){const r=p.r,out=[r.seat,r.side,r.path[0],r.path[1]].map(v=>v.clone());
  if(r.up)out.push(V(r.path[1].x,H,GZ),V(SX,H,GZ),V(SX,H,-7),V(SX,0,2),V(SX,0,2.9),V(-22.6,0,2.9),V(-22.6,0,LANE));else out.push(V(r.path[1].x,0,LANE));
  out.push(V(s.lane,0,LANE));for(const [x,z] of s.via||[[s.lane,s.at[1]]])out.push(V(x,0,z));const [a,b]=fwd(s.yaw,s.fwd||0);out.push(V(s.at[0]+a,0,s.at[1]+b));return out}
// كل ركن بيتحوّل لمنحنى، والنقط متوزعة كل ~12سم عشان الاتجاه يتغيّر بنعومة
function curve(pts){const a=pts.filter((p,i)=>!i||p.distanceTo(pts[i-1])>.02),o=[a[0].clone()],seg=(u,v)=>{const n=Math.max(1,Math.ceil(u.distanceTo(v)/.12));for(let i=1;i<=n;i++)o.push(u.clone().lerp(v,i/n))};let last=a[0];
  for(let i=1;i<a.length-1;i++){const b=a[i],d0=b.distanceTo(a[i-1]),d1=b.distanceTo(a[i+1]),R=Math.min(.75,d0*.46,d1*.46),u=b.clone().lerp(a[i-1],R/d0),w=b.clone().lerp(a[i+1],R/d1);seg(last,u);const n=Math.max(4,Math.ceil(R*14));
    for(let k=1;k<=n;k++){const t=k/n;o.push(u.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(b,2*t*(1-t)).addScaledVector(w,t*t))}last=w}
  if(a.length>1)seg(last,a[a.length-1]);return o}
function setPath(p,pts){p.path=curve([p.pos,...pts]);let L=0;p.rem=[];for(let i=p.path.length-1;i>=0;i--){p.rem[i]=L;if(i)L+=p.path[i].distanceTo(p.path[i-1])}p.idx=1;p.len=L;p.act='walk'}
function sendTo(p,s,dur){p.from=p.seatT>0?seatOf(p):null;p.spot=s;s.by=p;p.full=route(p,s);setPath(p,p.full.slice(1));p.stay=dur}
function goHome(p){if(!p.spot)return;p.from=p.seatT>0?seatOf(p):null;const s=p.spot;if(s.by===p)s.by=null;let k=p.full.length-1;
  if(p.path.length){let best=1e9;p.full.forEach((q,i)=>{if(!i)return;const a=p.full[i-1],ab=q.clone().sub(a),t=THREE.MathUtils.clamp(p.pos.clone().sub(a).dot(ab)/Math.max(1e-6,ab.lengthSq()),0,1),d=a.clone().addScaledVector(ab,t).distanceTo(p.pos);if(d<best-.01){best=d;k=i}})}
  setPath(p,p.full.slice(0,k).reverse());p.spot=null}
// مكان القعدة بالنسبة لمكان الوقوف قدامها
function seatOf(p){if(p.spot){const s=p.spot;return s.seat===undefined?null:{x:s.at[0],z:s.at[1],y:s.seat,yaw:s.yaw,desk:false}}return {x:p.r.seat.x,z:p.r.seat.z,y:0,yaw:p.r.ry+Math.PI,desk:true}}
let staff=[],sel=null,mode='auto',now=0;
const st=p=>staff.find(s=>s.id===p.id)||{status:'idle'};
let nextPlan=2,nextMeet=150;
// اجتماع: مدير السوشيال بيعرض الأفكار، واللي مش ماسك شغل بيقعد على الترابيزة
function meet(){const ok=p=>!p.spot&&p.act==='desk'&&!p.path.length&&st(p).status!=='working',lead=SPOTS.find(s=>s.k==='lead'),seats=SPOTS.filter(s=>s.k==='meet'&&!s.by),by=['social','research','writer','designer','editor','publisher','ads'],list=P.filter(ok).sort((a,b)=>(by.indexOf(a.id)+99)%99-(by.indexOf(b.id)+99)%99);
  nextMeet=now+320;const D=p=>p.r.up?75:100;if(!lead.by&&list.length)sendTo(list[0],lead,D(list.shift()));for(const s of seats){const p=list.shift();if(!p)break;sendTo(p,s,D(p))}}
function plan(){if(mode==='auto'&&now>nextMeet){if(P.filter(p=>!p.spot&&p.act==='desk'&&st(p).status!=='working').length>4){meet();return}nextMeet=now+60}const out=P.filter(p=>p.spot).length,max=mode==='break'?12:mode==='work'?0:6;
  const free=P.filter(p=>!p.spot&&p.act==='desk'&&st(p).status!=='working'&&(mode==='break'||now>p.until)).sort(()=>Math.random()-.5);if(out>=max||!free.length)return;
  const open=SPOTS.filter(s=>!s.by),pairs=[0,1].map(k=>open.filter(s=>s.pair===k)).filter(a=>a.length===2);
  if(pairs.length&&free.length>1&&out+2<=max&&Math.random()<.65){const a=pairs[Math.floor(Math.random()*pairs.length)],d=rnd(45,75);sendTo(free[0],a[0],d);sendTo(free[1],a[1],d);return}
  const solo=open.filter(s=>s.pair===undefined&&s.k!=='meet'&&s.k!=='lead');if(solo.length)sendTo(free[0],solo[Math.floor(Math.random()*solo.length)],rnd(25,50))}

// كرة التنس
const ball=new THREE.Mesh(new THREE.SphereGeometry(.028,16,12),M(0xffffff,{emissive:0xffffff,emissiveIntensity:.25}));ball.castShadow=true;scene.add(ball);ball.visible=false;
const add=(b,ax,a)=>b&&b.rotateOnAxis(ax,a),AX=V(1,0,0),AY=V(0,1,0),AZ=V(0,0,1);
// ذراع لقدام: زوايا في فراغ الجسم (رفع، لف) + كوع
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),v1=V(0,0,0),v2=V(0,0,0),v3=V(0,0,0);
function aim(bone,child,dir,g,w=1){bone.updateWorldMatrix(true,true);bone.getWorldPosition(v1);child.getWorldPosition(v2);v2.sub(v1).normalize();v3.copy(dir).applyQuaternion(g.quaternion).normalize();q1.setFromUnitVectors(v2,v3);if(w<1)q1.slerp(q2.identity(),1-w);bone.getWorldQuaternion(q2);q2.premultiply(q1);bone.parent.getWorldQuaternion(q1).invert();bone.quaternion.copy(q1.multiply(q2))}
function arm(h,side,upper,fore,w=1){const a=h.B(side+'_UpperArm'),b=h.B(side+'_Forearm'),c=h.B(side+'_Hand');aim(a,b,upper,h.g,w);aim(b,c,fore,h.g,w)}

// ---------- واجهة ----------
const COL={working:'#16a34a',done:'#2563eb',idle:'#a1a1aa'};
const stText=s=>s.status==='working'?'شغال دلوقتي':s.status==='done'?'سلّم تقرير النهارده':s.hired?'واقف، مفيش تقرير جديد':'لسه ماستلمش شغل';
let teamKey='';
function renderTeam(){const t=$('team'),sc=t.scrollLeft,rank={working:0,done:1,idle:2},list=[...staff].sort((a,b)=>rank[a.status]-rank[b.status]),key=list.map(s=>s.id).join(),same=key===teamKey;teamKey=key;t.innerHTML=list.map(s=>`<button class="card ${s.status==='working'?'busy ':''}${sel===s.id?'on':''}" data-id="${s.id}" title="${esc(s.name)} · ${stText(s)}"><em>${esc([...s.name][0]||'')}</em><div><b>${esc(s.name)}</b><span>${esc(s.name===s.job?s.does:s.job)}</span></div></button>`).join('');t.scrollLeft=same?sc:0;t.querySelectorAll('.card').forEach(c=>c.onclick=()=>{if(!dragged)openP(c.dataset.id,true)});arrows()}
// سحب الشريط بالماوس، والعجلة، والسهمين
let dragged=false;const arrows=()=>{const t=$('team'),max=t.scrollWidth-t.clientWidth,x=Math.abs(t.scrollLeft);$('tr').disabled=x<4;$('tl').disabled=x>max-4;$('tr').hidden=$('tl').hidden=max<4;t.classList.toggle('scr',max>=4);t.style.setProperty('--a',x<4?'0px':'26px');t.style.setProperty('--b',x>max-4?'0px':'26px')};
{const t=$('team');let d=null;t.addEventListener('pointerdown',e=>{dragged=false;if(e.pointerType==='mouse'&&e.button===0&&e.clientY<t.getBoundingClientRect().top+t.clientHeight)d={x:e.clientX,s:t.scrollLeft}});
  addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x;if(Math.abs(dx)>6){dragged=true;t.classList.add('drag')}if(dragged)t.scrollLeft=d.s-dx});
  const end=()=>{if(!d)return;d=null;t.classList.remove('drag');setTimeout(()=>dragged=false,0)};addEventListener('pointerup',end);addEventListener('pointercancel',end);addEventListener('blur',end);
  t.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();t.scrollLeft-=e.deltaY}},{passive:false});t.addEventListener('scroll',arrows,{passive:true});addEventListener('resize',arrows);$('dock').addEventListener('transitionend',arrows);
  $('tr').onclick=()=>t.scrollBy({left:t.clientWidth*.7,behavior:'smooth'});$('tl').onclick=()=>t.scrollBy({left:-t.clientWidth*.7,behavior:'smooth'})}
function openP(id,go){const s=staff.find(x=>x.id===id);if(!s)return;const same=sel===id;sel=id;if(!same){$('txt').value='';editName(false)}$('pav').textContent=[...s.name][0]||'';$('pn').textContent=s.name;
  if(say&&say.id!==sel)stopSay();sayUI();$('pi').innerHTML=`${s.name===s.job?'':esc(s.job)+' · '}${esc(s.does)}<br><i class="dot ${s.status}"></i> ${stText(s)}${s.last?' · آخر تقرير '+esc(s.last.replace(/^\w+-|\.md$/g,'')):''}`;
  $('orders').textContent=s.orders&&s.orders.length?'📥 أوامر مستنية التنفيذ: '+s.orders.length:'';const rep=s.report||'لسه مفيش تقارير منه.';if($('rep').textContent!==rep)$('rep').textContent=rep;$('panel').classList.add('show');document.body.classList.add('open');
  if(go){const p=P.find(p=>p.id===id);if(p&&p.spot&&!p.path.length)fly(V(p.pos.x,1,p.pos.z),V(p.pos.x-1,4.6,p.pos.z+9));else if(p)fly(p.r.focus,p.r.focus.clone().add(V(-.8,2.6,10.5)));setView(null)}renderTeam();if(go)setTimeout(()=>{const c=document.querySelector('.card.on');c&&c.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})},450)}
window.closeP=()=>{stopSay();sayNote('');sel=null;$('panel').classList.remove('show');document.body.classList.remove('open');renderTeam()};
async function order(b){const r=await fetch('/api/order',{method:'POST',headers:{'Content-Type':'application/json','X-Office':'1'},body:JSON.stringify(b)});if(!r.ok||!(await r.json()).ok)throw Error('order');await poll()}
window.sendText=async()=>{const text=$('txt').value.trim();if(!text||!sel)return $('txt').focus();const b=$('send');b.disabled=true;try{await order({staff:sel,text});$('txt').value='';b.textContent='اتبعت ✓'}catch(e){b.textContent='ماتبعتش، جرّب تاني'}b.disabled=false;setTimeout(()=>b.textContent='ابعت الأمر',2500)};
function editName(on){$('nm').hidden=on;$('nf').hidden=!on;$('ni').setCustomValidity('');if(on){$('ni').value=$('pn').textContent;$('ni').focus();$('ni').select()}}
$('edit').onclick=()=>editName(true);$('nx').onclick=()=>editName(false);$('ni').oninput=()=>$('ni').setCustomValidity('');$('ni').onkeydown=e=>{if(e.key==='Escape')editName(false)};
$('nf').onsubmit=async e=>{e.preventDefault();const who=sel,name=$('ni').value.trim(),bad=m=>{$('ni').setCustomValidity(m);$('ni').reportValidity()};if(!name)return bad('اكتب الاسم');
  try{const r=await fetch('/api/name',{method:'POST',headers:{'Content-Type':'application/json','X-Office':'1'},body:JSON.stringify({staff:who,name})});if(!r.ok||!(await r.json()).ok)throw 0}catch(_){return bad('الاسم ماتحفظش، جرّب تاني')}
  if(sel===who)editName(false);await poll()};
let recorder=null,chunks=[],sr=null,text='';
window.rec=async(o={b:$('mic'),l:$('micT'),t:$('txt'),idle:'سجّل أمر صوتي',note:sayNote})=>{const b=o.b;if(recorder){recorder.stop();sr&&sr.stop();return}if(!sel&&!o.done)return;const who=sel;let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){o.l.textContent='الميكروفون مش مسموح';return}
  // بنقيس الصوت: لو المايك ساكت مانبعتش تسجيل فاضي
  let peak=0;const ac=new AudioContext(),an=ac.createAnalyser(),buf=new Float32Array(an.fftSize);ac.resume();ac.createMediaStreamSource(stream).connect(an);const lv=setInterval(()=>{an.getFloatTimeDomainData(buf);let m=0;for(const v of buf)m=Math.max(m,Math.abs(v));peak=Math.max(peak,m);b.style.setProperty('--lv',Math.min(1,m*3).toFixed(2))},60);o.note('');
  chunks=[];text='';recorder=new MediaRecorder(stream);recorder.ondataavailable=e=>chunks.push(e.data);const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){sr=new SR();sr.lang='ar-EG';sr.continuous=true;sr.interimResults=true;sr.onresult=e=>{text=[...e.results].map(r=>r[0].transcript).join(' ');o.t.value=text;o.t.dispatchEvent(new Event('input'))};try{sr.start()}catch(e){}}
  recorder.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());clearInterval(lv);ac.close();b.classList.remove('rec');recorder=null;if(peak<.004&&!text){o.l.textContent=o.idle;o.note('مفيش صوت وصل من المايك، فماتبعتش حاجة. افتح المكتب في Chrome أو Edge واسمح بالمايك، أو اكتب الأمر.');return}const audio=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(new Blob(chunks,{type:'audio/webm'}))});if(o.done){o.l.textContent=o.idle;return o.done(audio)}
    try{await order({staff:who,text,audio});$('txt').value='';$('micT').textContent='اتبعت ✓';setTimeout(()=>{if(!recorder)$('micT').textContent='سجّل أمر صوتي'},3000)}catch(e){$('micT').textContent='ماتبعتش، جرّب تاني'}};
  recorder.start();b.classList.add('rec');o.l.textContent='بيسجّل… دوس للإيقاف'};
let say=null; // {id,audio} التقرير اللي بيتقري دلوقتي
const sayNote=t=>{$('sayN').textContent=t;$('sayN').hidden=!t};
const sayUI=()=>{const s=staff.find(x=>x.id===sel);if(!s)return;const on=say&&say.id===sel;$('say').disabled=!s.report;$('sayT').textContent=!s.report?'مفيش تقرير لسه':!on?'اسمع التقرير':say.audio?'وقّف القراءة':'بيجهّز الصوت…'};
const stopSay=()=>{if(say?.audio){say.audio.pause();URL.revokeObjectURL(say.audio.src)}say=null;sayUI()};
window.speak=async()=>{const s=staff.find(x=>x.id===sel);if(!s||!s.report)return;if(say&&say.id===sel)return stopSay();stopSay();sayNote('');const me=say={id:sel,audio:null};sayUI();
  try{const r=await fetch('/api/say',{method:'POST',headers:{'X-Office':'1'},body:JSON.stringify({staff:me.id})});if(!/audio/.test(r.headers.get('Content-Type'))){const e=await r.json();throw e.error}
    const b=await r.blob();if(say!==me)return;const a=me.audio=new Audio(URL.createObjectURL(b));a.volume=.4;a.onended=()=>{if(say===me)stopSay()};await a.play();sayUI()}
  catch(e){if(say!==me)return;stopSay();sayNote(e==='setup'?'أداة الصوت مش متثبّتة على الجهاز ده.':'الصوت ما اشتغلش. اتأكد من الإنترنت وجرّب تاني.')}};
let sigOld='';
async function poll(){try{const r=await(await fetch('/api/state')).json();staff=r.staff;$('co').textContent=r.company;document.title=r.company;const n=staff.filter(s=>s.status==='working').length;$('clock').textContent=`الساعة ${r.now} · ${n?n===1?'موظف واحد شغال دلوقتي':n===2?'اتنين شغالين دلوقتي':n+' شغالين دلوقتي':'محدش شغال دلوقتي'}`;
  const sig=JSON.stringify(staff.map(s=>[s.name,s.job,s.does,s.status,s.orders]).concat([r.boss,sel]));if(sig!==sigOld){sigOld=sig;for(const s of staff)if(ROOMS[s.id])drawSign(ROOMS[s.id].sg,s.name,s.job,s.does,COL[s.status]);drawSign(bossSign,r.boss,r.boss==='مكتب المدير'?r.boss:BRAND.bossWoman?'المديرة':'المدير','القرار الأخير والموافقات');renderTeam();if(sel)openP(sel)}}catch(e){$('clock').textContent='السيرفر مش بيرد'}}

performance.mark('built');
// ---------- كاميرا ----------
// ---------- الموافقات: #approve=<عميل>/<قطعة> من زرار الإيميل ----------
let ap=null;const apState={pending:'مستني موافقتك',approved:'اتوافق عليه',changes:'طلبت تعديل'};
const apId=()=>{const m=/^#approve=([\w-]+\/[\w-]+)$/.exec(location.hash);return m&&m[1]};
// كل شركة موافقاتها لوحدها: تبويب لكل شركة، وتحته قطعها هي بس
const apCo=id=>id.split('/')[0],apWait=L=>L.filter(x=>x.state==='pending').length;
const apTitle=(t,c)=>[c.name,c.en].filter(Boolean).reduce((a,n)=>a.startsWith(n)?a.slice(n.length).replace(/^\s*[·:،-]\s*/,''):a,t);
const apMark=c=>`<i class="mk" style="background:${esc(c.color)};color:${esc(c.ink)}">${c.logo?`<img src="${esc(c.logo)}" alt="">`:c.mark==='logo'?'<svg aria-hidden="true"><use href="#lg"/></svg>':esc(c.mark)}</i>`;
const apSet={ig:'إنستجرام',tt:'تيك توك',yt:'يوتيوب شورتس',story:'ستوري',preview:'شكل الصفحة'};
// قطعة واحدة قدام المدير في كل مرة: الصورة كبيرة، والكلام جنبها، والباقي ورا «كل القطع»
const apList=()=>ap.items.filter(x=>apCo(x.id)===ap.co).sort((a,b)=>(b.state==='pending')-(a.state==='pending'));
const apVid=u=>/\.mp4/.test(u);
function apGo(id){const t=$('apT').value;ap.dr={...ap.dr,[ap.id]:t};ap.id=id;ap.n=0;ap.all=ap.z=false;ap.set=null;$('apT').value=ap.dr[id]||'';ap.ed=!!$('apT').value;$('apM').textContent='';apDraw()}
function apDraw(){const of=c=>ap.items.filter(x=>apCo(x.id)===c.id);if(!ap.cos.some(c=>c.id===ap.co))ap.co=(ap.cos.find(c=>apWait(of(c)))||ap.cos.find(c=>of(c).length)||ap.cos[0])?.id;
  const co=ap.cos.find(c=>c.id===ap.co)||{},L=apList(),it=L.find(x=>x.id===ap.id)||L[0],B=$('apB');
  $('apG').innerHTML=ap.cos.map(c=>{const w=apWait(of(c));return `<button data-c="${esc(c.id)}" class="${c.id===ap.co?'on':''}" aria-pressed="${c.id===ap.co}">${apMark(c)}${esc(c.name)}${w?`<em aria-label="${w} مستني موافقتك">${w}</em>`:''}</button>`}).join('');
  if(!it){ap.id=null;B.className='msg';B.innerHTML=`<p>مفيش شغل جاهز لـ${esc(co.name||'الشركة')} دلوقتي.</p>`;$('apF').hidden=true;return}ap.id=it.id;
  if(ap.all){B.className='all';$('apF').hidden=true;B.innerHTML=`<div class="apc">${L.map(x=>{const u=Object.values(x.sets).flat().find(u=>!apVid(u));return `<button data-i="${esc(x.id)}">${u?`<img src="${esc(u)}" alt="" loading="lazy">`:'<span class="im">فيديو</span>'}<b>${esc(apTitle(x.title,co))}</b><small class="${x.state}">${apState[x.state]}</small></button>`}).join('')}</div>`;return}
  const sets=Object.keys(it.sets).sort((a,b)=>(b==='preview')-(a==='preview'));if(!sets.includes(ap.set)){ap.set=sets[0];ap.n=0}
  const U=it.sets[ap.set],n=ap.n=Math.min(ap.n||0,U.length-1),u=U[n],cp=typeof it.caption==='string'?it.caption:it.caption[ap.set]||'',i=L.indexOf(it);
  B.className='';B.innerHTML=`<div id="apV">${apVid(u)?`<video src="${esc(u)}" controls playsinline preload="metadata"></video>`:`<button class="pic${ap.z?' z':''}" data-z aria-label="${ap.z?'صغّر الصورة':'كبّر الصورة'}"><img src="${esc(u)}" alt="صورة ${n+1} من ${U.length}"></button>`}${U.length>1?`${n?'<button class="ar pv" data-n="-1" aria-label="الصورة اللي قبلها">›</button>':''}${n<U.length-1?'<button class="ar nx" data-n="1" aria-label="الصورة اللي بعدها">‹</button>':''}<span class="ct">صورة ${n+1} من ${U.length}</span>`:''}</div>
<div id="apD"><span class="st ${it.state}">${apState[it.state]}</span><h3>${esc(apTitle(it.title,co))}</h3>${sets.length>1?`<div id="apS">${sets.map(k=>`<button data-s="${esc(k)}" class="${k===ap.set?'on':''}" aria-pressed="${k===ap.set}">${apSet[k]||esc(k)}</button>`).join('')}</div>`:''}${U.length>1?`<div id="apI">${U.map((x,k)=>`<button data-k="${k}" class="${k===n?'on':''}" aria-label="صورة ${k+1}">${apVid(x)?k+1:`<img src="${esc(x)}" alt="">`}</button>`).join('')}</div>`:''}${it.state==='changes'&&it.note?`<h4>آخر تعديل طلبته</h4><p id="apO2">${esc(it.note)}</p>`:''}${cp?`<h4>${['ig','tt','yt'].includes(ap.set)?'الكلام اللي هينزل مع البوست':'ملحوظة'}</h4><p id="apC">${esc(cp)}</p>`:''}</div>`;
  $('apF').hidden=false;$('apP').textContent=`${i+1} من ${L.length}`;$('apR').disabled=!i;$('apN2').disabled=i===L.length-1;
  $('apY').textContent=it.state==='approved'?'موافقتك متسجلة ✓':'موافق';$('apY').disabled=it.state==='approved';$('apY').hidden=!!ap.ed;$('apT').hidden=$('apQ').hidden=!ap.ed;$('apE').textContent=ap.ed?'ابعت التعديل':'عايز تعديل';$('apE').className=ap.ed?'go':''}
async function apLoad(){const [r,c]=await Promise.all(['/api/approvals','/api/companies'].map(u=>fetch(u).then(x=>x.json())));const ids=new Set(c.companies.map(x=>x.id));ap={...ap,items:r.items,cos:[...c.companies,...[...new Set(r.items.map(x=>apCo(x.id)))].filter(x=>!ids.has(x)).map(x=>({id:x,name:x,color:'#eee',ink:'#17171a',mark:x[0]}))]};const n=r.items.filter(x=>x.state==='pending').length;$('apO').hidden=!r.items.length;$('apN').textContent=n?n+' مستني':'';}
async function apOpen(id){const dr={...ap?.dr};if(ap?.id)dr[ap.id]=$('apT').value;$('apT').value=dr[id]||'';$('apM').textContent='';ap={...ap,dr,ed:!!dr[id],id,n:0,all:false,z:false,set:null,co:id?apCo(id):ap?.co};try{await apLoad();apDraw();if(!$('ap').open)$('ap').showModal()}catch(e){$('apB').className='msg';$('apB').innerHTML='<p>السيرفر مش بيرد. افتح المكتب وجرّب تاني.</p>'}}
async function apSend(state){if(state==='changes'&&!ap.ed){ap.ed=true;$('apM').textContent='';apDraw();return $('apT').focus()}const note=$('apT').value.trim();if(state==='changes'&&!note){$('apM').textContent='اكتب عايز تعدّل إيه الأول.';return $('apT').focus()}const it=ap.items.find(x=>x.id===ap.id);
  try{const r=await(await fetch('/api/approve',{method:'POST',headers:{'Content-Type':'application/json','X-Office':'1'},body:JSON.stringify({id:it.id,sig:it.sig,state,note})})).json();if(!r.ok)throw Error(r.error);$('apT').value='';ap.ed=false;ap.dr={...ap.dr,[it.id]:''};const seq=apList(),k=seq.indexOf(it),nx=[...seq.slice(k+1),...seq.slice(0,k)].find(x=>x.state==='pending');await apLoad();if(nx&&ap.id===it.id)apGo(nx.id);else apDraw();$('apM').textContent=(state==='approved'?'موافقتك اتسجلت':'التعديل اتبعت للمصمم')+(nx?'، ودي القطعة اللي بعدها.':'. كده خلصت كل اللي مستنيك هنا.');if(nx){$('apY').disabled=true;setTimeout(()=>{if(ap.id===nx.id)$('apY').disabled=ap.items.find(x=>x.id===nx.id)?.state==='approved'},900)}poll()}
  catch(e){await apLoad();apDraw();$('apM').textContent=e.message==='changed'?'الشغل اتغيّر وإنت فاتح الصفحة. بص عليه تاني وبعدين وافق.':'ماتسجلتش، جرّب تاني.'}}
$('apG').onclick=e=>{const b=e.target.closest('[data-c]');if(b&&(b.dataset.c!==ap.co||ap.all)){ap.co=b.dataset.c;apGo(null);$('apG').querySelector('.on')?.focus()}};
const apStep=d=>{const L=apList(),x=L[L.findIndex(x=>x.id===ap.id)+d];if(x)apGo(x.id)},apPic=k=>{const m=ap.items.find(x=>x.id===ap.id)?.sets[ap.set]?.length||0;if(k<0||k>=m)return;ap.n=k;ap.z=false;apDraw()};
$('apB').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.i)apGo(d.i);else if(d.s){ap.set=d.s;ap.n=0;ap.z=false;apDraw()}else if(d.k)apPic(+d.k);else if(d.n)apPic(ap.n+ +d.n);else if('z' in d){ap.z=!ap.z;apDraw()}};
$('ap').addEventListener('keydown',e=>{if(e.target.matches('textarea,video')||ap.all)return;if(e.key==='ArrowLeft')apPic(ap.n+1);else if(e.key==='ArrowRight')apPic(ap.n-1)});
{let x0=null,y0;$('apB').addEventListener('touchstart',e=>{x0=e.target.closest('.pic:not(.z)')&&e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});$('apB').addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0],dx=t.clientX-x0;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(t.clientY-y0))apPic(ap.n+(dx>0?1:-1));x0=null},{passive:true})}
$('apR').onclick=()=>apStep(-1);$('apN2').onclick=()=>apStep(1);$('apA').onclick=()=>{ap.all=true;$('apM').textContent='';apDraw();$('apB').scrollTop=0};$('apQ').onclick=()=>{ap.ed=false;$('apT').value='';$('apM').textContent='';apDraw()};
$('apY').onclick=()=>apSend('approved');$('apE').onclick=()=>apSend('changes');$('apO').onclick=()=>apOpen(ap&&ap.items.find(x=>x.state==='pending')?.id);$('apX').onclick=()=>$('ap').close();$('ap').onclose=()=>{if(apId())history.replaceState(null,'',location.pathname)};
addEventListener('hashchange',()=>apId()&&apOpen(apId()));if(apId())apOpen(apId());else apLoad().catch(()=>{});

const VIEWS={all:['الشركة كلها',V(-.6,1.2,-1.2),V(-8,30,59)],cafe:['الكافيه',V(-16.2,.9,4.6),V(-9.5,6.8,17)],play:['صالة اللعب',V(15.6,.7,4.6),V(12,7.8,18.5)],boss:['مكتب المدير',V(BX-.2,H+1.72,-11.8),V(BX-1.1,H+2.7,.6)],meet:['الاجتماعات',V(MX+.4,1.05,6.6),V(MX+3.6,4.6,16.2)],lobby:['الاستقبال',V(0,1.4,-1),V(-2.5,5.5,17)]};
let tw=null;function fly(t,p){tw={t0:ctl.target.clone(),p0:cam.position.clone(),t,p,k:0}}
function setView(k){document.querySelectorAll('#views [data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===k))}
const fit=p=>p.clone().sub(VIEWS.all[1]).multiplyScalar(Math.max(1,1.75/(innerWidth/innerHeight))).add(VIEWS.all[1]);
const goView=k=>{closeP();const v=VIEWS[k];fly(v[1],v[2]);setView(k)};
$('views').innerHTML=Object.entries(VIEWS).map(([k,v])=>`<button data-v="${k}">${v[0]}</button>`).join('')+'<button id="brk">☕ وقت البريك</button>';
$('views').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=VIEWS[b.dataset.v];fly(v[1],b.dataset.v==='all'?fit(v[2]):v[2]);setView(b.dataset.v)});
$('brk').onclick=e=>{if(mode==='break'){mode='work';P.forEach(p=>goHome(p));e.target.textContent='☕ وقت البريك';setTimeout(()=>{if(mode==='work'){mode='auto';P.forEach(p=>p.until=now+rnd(10,50))}},45000)}else{mode='break';P.forEach(p=>{if(p.spot&&!p.path.length)p.until=now+90});e.target.textContent='💼 ارجعوا الشغل'}};
ctl.addEventListener('start',()=>{tw=null;setView(null)});
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let down=null;
R.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;mv.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mv,cam);
  // شاشة المراقبة: ضغطة تقرّبها، وضغطة على أي مربع تودّيك المكان نفسه
  if(cam.position.distanceTo(wall[0].position)<17&&ray.ray.direction.z<0){const h=ray.intersectObject(wall[0])[0];if(h){const close=cam.position.distanceTo(wall[0].position)<6;if(!close){closeP();fly(V(WX,WY-.05,-13),V(WX,WY,-9.6));setView(null)}else{const k=Math.floor(h.uv.x*NC)+NC*Math.floor((1-h.uv.y)*NC),c=CCTV[k];if(c.id)openP(c.id,true);else goView(['boss','lobby','cafe','play'][k-12])}return}}
  if(ray.intersectObject(ideaB.mesh).length)return HQ.onBoard?.('ideas');if(ray.intersectObject(compB.mesh).length)return HQ.onBoard?.('companies');
  if(ray.intersectObject(bossSign.mesh).length||ray.ray.distanceToPoint(bossSeat.clone().setY(H+.95))<.75){goView('boss');return}
  let best=null,bd=1e9;const hit=(c,r,id)=>{const d=ray.ray.distanceToPoint(c);if(d<r&&d<bd){bd=d;best=id}};P.forEach(p=>hit(V(p.pos.x,p.pos.y+.95,p.pos.z),.75,p.id));
  if(!best){const h=ray.intersectObjects(P.map(p=>p.r.sg.mesh))[0];if(h)best=P.find(p=>p.r.sg.mesh===h.object).id}if(best)openP(best,true)});

// ---------- الحلقة ----------
const comp=new EffectComposer(R,new THREE.WebGLRenderTarget(innerWidth*PR,innerHeight*PR,{type:THREE.HalfFloatType,samples:4}));comp.setPixelRatio(PR);comp.setSize(innerWidth,innerHeight);comp.addPass(new RenderPass(scene,cam));const ao=new GTAOPass(scene,cam,innerWidth,innerHeight);ao.updateGtaoMaterial({radius:.45,distanceExponent:1.6,thickness:1.2,scale:1.05,samples:12});ao.blendIntensity=.85;{const z=ao.setSize.bind(ao);ao.setSize=(w,h)=>z(Math.round(w*.66),Math.round(h*.66))}{const o=ao.overrideVisibility.bind(ao);ao.overrideVisibility=()=>{o();CAMPUS.group.visible=false;for(const c of scene.children)if(c.userData.noAO)c.visible=false}}comp.addPass(ao);comp.addPass(new OutputPass());
let quality=2;function setQ(q){quality=q;mirU.mirOn.value=q>0?1:0;ao.enabled=q>1;PR=q>1?HI:q>0?MID:1;R.setPixelRatio(PR);comp.setPixelRatio(PR)}
const dirTo=(x,z)=>Math.atan2(x,z),turn=(a,b,k)=>{let d=(b-a+Math.PI)%(2*Math.PI);if(d<0)d+=2*Math.PI;return a+(d-Math.PI)*k};
const S=V(0,0,0);let artT=0,fpsN=0,fpsT=0,slow=0,rally=0;
const POSE={type:1,game:1,foos:1,ping:1};
function person(p,dt){const h=p.h,busy=st(p).status==='working';
  if(busy&&p.spot&&!p.back){p.back=true;goHome(p)}if(!p.spot)p.back=false;
  if(p.path.length){                                              // 1) قوم  2) امشي  3) لف  4) اقعد
    if(p.seatT>0){p.seatT=Math.max(0,p.seatT-dt/1.15);h.play('idle',3.2);p.v=0}
    else{p.from=null;const left=p.rem[p.idx]!==undefined?p.rem[p.idx]+p.pos.distanceTo(p.path[p.idx]):0,nat=STRIDE[p.sex+'_walk'],top=p.sex==='f'?1.24:1.2;
      let lim=Math.min(top,Math.sqrt(2*1.1*left)+.12);
      const look=p.path[Math.min(p.path.length-1,p.idx+3)],hx=look.x-p.pos.x,hz=look.z-p.pos.z;if(Math.hypot(hx,hz)>.02)p.want=dirTo(hx,hz);
      let da=Math.abs(((p.want-p.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI);lim*=THREE.MathUtils.clamp(1.35-da/1.5,.06,1);
      const sx=Math.sin(p.yaw),sz=Math.cos(p.yaw);for(const q of P){if(q===p||!q.path.length||q.seatT>0||Math.abs(q.pos.y-p.pos.y)>1)continue;const x=q.pos.x-p.pos.x,z=q.pos.z-p.pos.z,f=x*sx+z*sz,l=Math.abs(x*sz-z*sx);if(f>0&&f<1.3&&l<.5&&Math.cos(q.yaw-p.yaw)>.4)lim=Math.min(lim,Math.max(0,(f-.65))*1.8)}
      p.v+=THREE.MathUtils.clamp(lim-p.v,-2.4*dt,1.5*dt);let go=p.v*dt;
      while(go>0&&p.idx<p.path.length){S.subVectors(p.path[p.idx],p.pos);const d=S.length();if(d<=go){p.pos.copy(p.path[p.idx++]);go-=d}else{p.pos.addScaledVector(S.divideScalar(d),go);go=0}}
      if(p.v>.1)h.play('walk',7,Math.max(.35,p.v/nat));else h.play('idle',5);
      p.offT=Math.min(1,Math.min(left,p.len-left)/1.6)*.24;
      if(p.idx>=p.path.length){p.path=[];p.v=0;if(p.spot){p.act=p.spot.k;p.until=now+(p.stay||30)}else{p.act='desk';p.until=now+rnd(18,60);p.sub=-1}}}}
  else{const seat=seatOf(p);p.offT=0;p.want=seat?seat.yaw:p.spot.yaw;const da=Math.abs(((p.want-p.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI);
    if(seat&&p.seatT<1&&(da<.12||p.seatT>0)){p.seatT=Math.min(1,p.seatT+dt/1.25);p.from=seat}
    const down=!seat||p.seatT>.02;
    if(!down)h.play('idle',5);
    else if(p.act==='desk'){if(p.sub<now){p.sub=now+rnd(9,18);p.an=busy?'key':['key','think','key','desk','key'][Math.floor(rnd(0,5))]}h.play(p.an,p.seatT<1?3.2:2.6)}
    else{const cyc=(a,s)=>a[Math.floor((now+p.i*7)/s)%a.length];h.play({coffee:'drink',chat:cyc(['chat','stand','talk','chat3','happy'],13),cafe:cyc(['sittalk','meet','sit','laughs','meet'],16),sofa:cyc(['rest','breath','sittalk','laughs'],18),game:'sit',ping:'stand',foos:'stand',meet:cyc(['meet','sittalk','sit','meet'],14),lead:cyc(['talk','chat','stand'],12)}[p.act],p.seatT<1&&seat?3.2:2.6);}
    if(p.spot&&now>p.until&&(!seat||p.seatT>=1)){const s=p.spot;if(s.pair!==undefined)P.filter(q=>q.spot&&q.spot.pair===s.pair&&!q.path.length||q===p).forEach(q=>goHome(q));else goHome(p)}}
  // لف بتسارع وتباطؤ
  let dy=((p.want-p.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;p.w=damp(p.w||0,THREE.MathUtils.clamp(dy*5.5,-3.6,3.6),11,dt);p.yaw+=p.w*dt;
  p.off=damp(p.off,p.offT||0,3,dt);p.gy=damp(p.gy===undefined?p.pos.y:p.gy,p.pos.y,14,dt);
  const e=smooth(p.seatT),c=p.from,ox=-Math.cos(p.yaw)*p.off,oz=Math.sin(p.yaw)*p.off;
  h.g.position.set(p.pos.x+ox,p.gy,p.pos.z+oz);if(c&&e){h.g.position.x+=(c.x-p.pos.x)*e;h.g.position.z+=(c.z-p.pos.z)*e;h.g.position.y+=c.y*e}
  h.g.rotation.y=p.yaw;h.tick(dt);h.hold(h.cup,!p.path.length&&p.act==='coffee',dt);h.hold(h.bat,!p.path.length&&p.act==='ping',dt);
  // الكرسي بيرجع لورا مع القيام
  const at=(c?c.desk:!p.spot&&!p.path.length)?e:0,ch=p.r.chair,home=p.r.seat,k=.42*(1-at);ch.position.x=damp(ch.position.x,home.x+Math.sin(p.r.ry)*k,8,dt);ch.position.z=damp(ch.position.z,home.z+Math.cos(p.r.ry)*k,8,dt);
  const ps=p.path.length?null:p.act==='desk'?null:p.act==='game'?(p.seatT>.75?'game':null):POSE[p.act]?p.act:null;
  if(ps&&p.aw<.05)p.pose=ps;p.aw=damp(p.aw,ps===p.pose?1:0,3.5,dt);if(p.aw<.004)p.aw=0}
function poses(p){const w=smooth(p.aw);if(!w)return;const h=p.h,a=p.pose;
  if(a==='type'){const j=Math.sin(now*9+p.i)*.02+Math.sin(now*5.3)*.012,k=Math.cos(now*8.1+p.i)*.02+Math.sin(now*4.1)*.012;arm(h,'L',V(.18,-.86,.48),V(-.12,-.05+j,.98),w);arm(h,'R',V(-.18,-.86,.48),V(.12,-.05+k,.98),w)}
  if(a==='game'){const j=Math.sin(now*5+p.i)*.03;arm(h,'L',V(.2,-.9,.35),V(-.35,.15+j,.9),w);arm(h,'R',V(-.2,-.9,.35),V(.35,.15-j,.9),w)}
  if(a==='foos'){const j=Math.sin(now*5+p.i*2)*.16;arm(h,'L',V(.3,-.78,.5),V(.05,.1,.95+j),w);arm(h,'R',V(-.3,-.78,.5),V(-.05,.1,.95-j),w)}
  if(a==='ping'){if(p.spot&&!p.path.length)p.first=p.spot===SPOTS.find(s=>s.pair===0);const first=p.first,t=(rally+(first?0:.5))%1,d=t>.5?t-1:t,k=Math.exp(-Math.pow(d*7,2)),b=Math.exp(-Math.pow((d+.2)*7,2)),u=Math.sin(now*2.2+p.i)*.03;
    arm(h,'R',V(-.5+.32*k-.12*b,-.74+.2*k+u,.42+.1*k-.3*b),V(-.35+.65*k-.3*b,.02+.4*k-.1*b,.85),w);arm(h,'L',V(.3,-.93,.1+u),V(.05,-.55+.1*k,.8),w)}}
let tick=0,last=performance.now();
// شاشة المراقبة: لقطة واحدة كل كام فريم بالتناوب، فالمكتب يفضل خفيف
const NC=4,CW2=1920,CH2=1080,TW=CW2/NC,TH=CH2/NC,camRT=new THREE.WebGLRenderTarget(CW2,CH2,{type:THREE.HalfFloatType,samples:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),camOv=ctex(2560,1440);camRT.texture.anisotropy=8;
const WX=BX-4.2,WY=H+1.75,wall=[screen(camRT.texture,3.2,1.8,WX,WY,ZB+.14,0,1),screen(camOv.t,3.2,1.8,WX,WY,ZB+.143,0,1)];wall[1].material.transparent=true;wall[1].renderOrder=1;
const wcam=new THREE.PerspectiveCamera(60,TW/TH,.12,60);let wi=0,wN=0,ovT=0;
function shot(k){const c=CCTV[k],keep=mirU.mirOn.value,ac=R.autoClear;wcam.position.copy(c.p);wcam.up.set(0,1,0);wcam.lookAt(c.t);wcam.fov=c.f;wcam.updateProjectionMatrix();wcam.updateMatrixWorld();
  const x=(k%NC)*TW,y=CH2-TH*(1+Math.floor(k/NC));wall.forEach(m=>m.visible=false);mirU.mirOn.value=0;camRT.viewport.set(x,y,TW,TH);camRT.scissor.set(x,y,TW,TH);camRT.scissorTest=true;R.autoClear=true;
  R.setRenderTarget(camRT);R.render(scene,wcam);R.setRenderTarget(null);R.autoClear=ac;mirU.mirOn.value=keep;wall.forEach(m=>m.visible=true)}
function overlay(){const g=camOv.g,d=new Date(),tm=d.toLocaleTimeString('en-GB');g.clearRect(0,0,2560,1440);
  CCTV.forEach((c,k)=>{const x=(k%NC)*640,y=Math.floor(k/NC)*360,p=c.id&&P.find(p=>p.id===c.id),nm=c.n||'مكتب '+(st(p).name||'');g.strokeStyle='#050506';g.lineWidth=8;g.strokeRect(x,y,640,360);
    g.fillStyle='rgba(8,8,10,.62)';g.fillRect(x+4,y+360-54,640-8,50);g.fillStyle='#fff';g.font='700 32px Zain,Taj,Segoe UI';g.textAlign='right';g.textBaseline='middle';g.direction='rtl';g.fillText(nm,x+640-20,y+360-27);
    g.direction='ltr';g.textAlign='left';g.font='600 25px Bahnschrift,Segoe UI';g.fillText(tm,x+20,y+360-27);g.fillStyle='rgba(8,8,10,.55)';g.fillRect(x+10,y+11,146,42);g.fillStyle='#fff';g.fillText('CAM '+String(k+1).padStart(2,'0'),x+48,y+33);if(d.getSeconds()%2){g.fillStyle='#ff3030';g.beginPath();g.arc(x+28,y+31,9,0,7);g.fill()}});camOv.t.needsUpdate=true}
function watch(dt){const near=cam.position.distanceTo(wall[0].position)<16;ovT-=dt;if(ovT<=0){ovT=near?1:20;if(near||!wN)overlay()}if(++wN%(wi<CCTV.length?3:near?8:90)===0){shot(wi%CCTV.length);wi++}}
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;const dt=Math.min(Math.max(raw,0),.1);now+=dt;
  if(now>nextPlan){nextPlan=now+(mode==='break'?.7:rnd(4,9));plan()}
  P.forEach(p=>person(p,dt));boss.tick(dt);CAT.tick(dt);
  const pl=P.filter(p=>p.act==='ping'&&!p.path.length&&p.aw>.6);ball.visible=pl.length===2;if(ball.visible){rally=(rally+dt/1.7)%1;const a=rally<.5,u=(a?rally:rally-.5)*2,x=(a?1:-1)*(u*2-1)*1.62,b=.72;ball.position.set(12.6+x,u<b?.79+.42*4*(u/b*.5+.25)*(1-(u/b*.5+.25))*(1-Math.pow(u/b,5)):.79+Math.sin((u-b)/(1-b)*1.5)*.3,2.4+Math.sin(Math.floor(now/1.7)+(a?0:2))*.35*(a?u:1-u)-.1)}
  scene.updateMatrixWorld();P.forEach(poses);
  if(quality>=0)arm(boss,'L',V(.2,-.8,.55),V(-.35,.1,.9));arm(boss,'R',V(-.2,-.8,.55),V(.35,.1,.9));
  CAMPUS.tick(now);artT+=dt;if(artT>.3){artT=0;for(const p of P)if(p.act==='desk'&&st(p).status==='working'){ART[p.id](p.r.art.g,640,360,now);p.r.art.t.needsUpdate=true}
    if(P.some(p=>p.act==='game'&&!p.path.length)||!tvArt.d){tvArt.d=1;const g=tvArt.g;g.fillStyle='#9cc7e0';g.fillRect(0,0,640,360);g.fillStyle='#4f8a5b';g.fillRect(0,215,640,145);g.fillStyle='#4a4a50';g.beginPath();g.moveTo(290,215);g.lineTo(350,215);g.lineTo(620,360);g.lineTo(20,360);g.fill();g.fillStyle='#fff';for(let i=0;i<4;i++){const k=((i+now*1.6)%4)/4,y=215+145*k*k;g.fillRect(320-10*k,y,20*k,26*k)}g.fillStyle='#17605a';const cx=280+Math.sin(now*1.3)*90;g.fillRect(cx,290,86,36);g.fillStyle='#17171a';g.fillRect(cx+12,272,62,20);tvArt.t.needsUpdate=true}}
  if(tw){tw.k=Math.min(1,tw.k+dt/1.5);const e=tw.k<.5?4*tw.k**3:1-(-2*tw.k+2)**3/2;ctl.target.lerpVectors(tw.t0,tw.t,e);cam.position.lerpVectors(tw.p0,tw.p,e);if(tw.k===1)tw=null}
  ctl.target.x=THREE.MathUtils.clamp(ctl.target.x,-24,23);ctl.target.z=THREE.MathUtils.clamp(ctl.target.z,-13,10);ctl.update();
  const far=cam.position.distanceTo(ctl.target);
  for(const p of P){S.set(p.h.g.position.x,p.h.g.position.y+2.02-.47*smooth(p.seatT),p.h.g.position.z).project(cam);const s=st(p),show=S.z<1&&(sel===p.id||far<24&&p.spot);p.tag.style.opacity=show?1:0;if(show){const l=p.path.length?'':p.spot?(p.sex==='f'?LF(LABEL[p.act]):LABEL[p.act]):'';const h=(s.name||'')+(l?' · '+l:'');if(p.tag.textContent!==h)p.tag.textContent=h;p.tag.classList.toggle('on',sel===p.id);p.tag.style.transform=`translate(${(S.x*.5+.5)*innerWidth}px,${(-S.y*.5+.5)*innerHeight}px) translate(-50%,-100%)`}}
  if(document.hidden)return;const moved=!camOld.equals(cam.matrixWorld);camOld.copy(cam.matrixWorld);tick++;if(tick%3===1)R.shadowMap.needsUpdate=true;
  if(mirU.mirOn.value&&(moved||tick%2===0)){floorMesh.visible=ground.visible=CAMPUS.group.visible=false;ball.updateMatrixWorld();mirror.onBeforeRender(R,scene,cam);floorMesh.visible=ground.visible=CAMPUS.group.visible=true;mirU.mirMat.value.multiplyMatrices(mirror.material.uniforms.textureMatrix.value,mirInv)}
  watch(dt);comp.render();
  if(raw<.4){fpsN++;fpsT+=raw}else fpsN=fpsT=0;if(fpsT>1.5){const f=fpsN/fpsT;HQ.fps=f;if(f<42&&f>2&&document.visibilityState==='visible'){if(HQ.sharp!==undefined&&(++slow>1||f<20)&&quality>0){setQ(quality-1);slow=0;fast=0}}else{slow=0;if(f>55&&quality<2&&++fast>9&&ups<3){ups++;fast=0;setQ(quality+1)}}fpsN=fpsT=0}}
const camOld=new THREE.Matrix4();let fast=0,ups=0;
const HQ=window.HQ={ideaB,compB,meet,goView,order,get staff(){return staff},P,SPOTS,cam,ctl,scene,sendTo,goHome,R,CAT,fly,VIEWS,shot,camRT,fps:0,setQ,get q(){return quality},step(dt){now+=dt;if(now>nextPlan){nextPlan=now+1;plan()}rally=(rally+dt/1.7)%1;P.forEach(p=>person(p,dt));scene.updateMatrixWorld();P.forEach(poses)},skip(s){for(let i=0;i<s*20;i++){now+=.05;if(now>nextPlan){nextPlan=now+1;plan()}P.forEach(p=>person(p,.05))}}};
cam.position.copy(fit(VIEWS.all[2]));ctl.target.copy(VIEWS.all[1]);ctl.update();setView('all');
await poll();setInterval(poll,5000);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);comp.setSize(innerWidth,innerHeight)});
// الشيدرز بتتجهّز بالتوازي، والصور بتترفع للكارت على دفعات، وبعدها أول فريم
const T0=performance.now();{const rt=R.getRenderTarget();R.setRenderTarget(comp.renderTarget1);const c=[R.compileAsync(scene,cam)];
  // شيدرز ضل التلامس ومراية الأرضية كمان، عشان أول فريم مايقفش
  {const sw=[];scene.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)){sw.push([o,o.material])}});CAMPUS.group.visible=false;sw.forEach(([o])=>o.material=ao.normalMaterial);R.setRenderTarget(ao.normalRenderTarget);R.compile(scene,cam);sw.forEach(([o,m])=>o.material=m);CAMPUS.group.visible=true;R.setRenderTarget(mirror.getRenderTarget());R.compile(scene,cam)}
  R.setRenderTarget(rt);
  const up=(async()=>{let q=TEX.map(t=>t.ready.then(()=>t)),n=0;for(const p of q){const t=await p;if(t.image){R.initTexture(t);if(++n%6===0)await new Promise(r=>setTimeout(r))}}})();
  await Promise.race([Promise.all([...c,up]),new Promise(r=>setTimeout(r,6000))])}
HQ.warm=Math.round(performance.now()-T0);
requestAnimationFrame(t=>{last=t;frame(t);HQ.first=Math.round(performance.now()-t);$('load').style.opacity=0;setTimeout(()=>{$('load').remove();window.__lw&&__lw.terminate()},500);CAMPUS.extras(GL).then(x=>HQ.campus=x).catch(e=>{console.error('campus',e)});setTimeout(sharpen,1500)});
// الصور الأصلية بعد الفتح: واحدة كل كام فريم، فالحركة ماتتأثرش
async function sharpen(){const by=new Map(),add=t=>{if(!t||!t.isTexture||t.isRenderTargetTexture)return;let u=HI_URL.get(t);if(!u&&t.image&&t.image.src){const p=decodeURI(new URL(t.image.src).pathname);if(p.startsWith('/lib/lo/'))u='/lib/'+p.slice(8)}if(u){const k=u+'|'+t.flipY;(by.get(k)||by.set(k,{u,f:t.flipY&&!(t.image instanceof ImageBitmap),s:new Set()}).get(k)).s.add(t)}};
  scene.traverse(o=>{if(o.material)for(const m of [].concat(o.material))for(const k in m)add(m[k])});
  const L=[...by.values()].map(x=>({...x,flip:x.f||TEX.includes([...x.s][0])}));let bad=0;
  const get=async x=>{const r=await fetch(x.u);if(!r.ok)throw Error(x.u+' '+r.status);return createImageBitmap(await r.blob(),{imageOrientation:x.flip?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})};
  for(let i=0;i<L.length;i+=4){const im=await Promise.all(L.slice(i,i+4).map(x=>get(x).catch(e=>{bad++;console.error(e)})));
    for(let k=0;k<im.length;k++){if(!im[k])continue;const src=new THREE.Source(im[k]);for(const t of L[i+k].s){t.dispose();t.source=src;t.flipY=false;t.needsUpdate=true;R.initTexture(t)}await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}}
  HQ.sharp=L.length-bad}

import('/lib/company.js');
