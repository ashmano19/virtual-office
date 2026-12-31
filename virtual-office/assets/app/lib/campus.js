// المقر حوالين الشركة: نجيلة، بحيرة بكوبري وسمك، شجر، مدخل عربيات وباركن
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const Y=-.32,V2=(x,z)=>new THREE.Vector2(x,-z);
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
export function campus(scene,TL,CARN=12){
  const G=new THREE.Group();G.userData.campus=1;scene.add(G);
  const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,envMapIntensity:.6,...o});
  const mesh=(g,m,o={})=>{const x=new THREE.Mesh(g,m);x.userData.noAO=true;x.receiveShadow=true;Object.assign(x,o);G.add(x);return x};
  const flat=(shape,y,m,seg=24)=>{const g=new THREE.ShapeGeometry(shape,seg);g.rotateX(-Math.PI/2);g.translate(0,y,0);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i),p.getZ(i));return mesh(g,m)};
  const rect=(x0,z0,x1,z1)=>new THREE.Shape([V2(x0,z0),V2(x1,z0),V2(x1,z1),V2(x0,z1)]);
  // شكل البحيرات
  const loop=(a,n)=>new THREE.CatmullRomCurve3(a.map(([x,z])=>new THREE.Vector3(x,0,z)),true,'centripetal').getSpacedPoints(n).slice(0,n).map(p=>[p.x,p.z]);
  const LAKES=[loop([[-62,-10],[-50,-17],[-39,-8],[-36,6],[-33,17],[-24,21],[-10,20],[6,20.5],[19,20],[27,25],[24,33],[10,36],[-8,34],[-22,38],[-40,44],[-58,36],[-68,14]],220),loop([[56,-6],[68,-12],[80,-2],[78,14],[66,20],[56,14],[52,4]],110)];
  const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[d,e]=P[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
  const near=(P,x,z,r)=>inside(P,x,z)||P.some(p=>(p[0]-x)**2+(p[1]-z)**2<r*r);
  const inset=(P,d)=>P.map((p,i)=>{const a=P[(i+P.length-2)%P.length],b=P[(i+2)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(!inside(P,p[0]+nx*.4,p[1]+nz*.4)){nx=-nx;nz=-nz}return [p[0]+nx*d,p[1]+nz*d]});
  // النجيلة: بقع لون طبيعية وخطوط قص خفيفة
  const tex=(n,rep,srgb=1)=>{const t=TL.load('/lib/campus/'+n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=16;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
  const grass=std(0xffffff,{map:tex('grass_a.jpg',.3),normalMap:tex('grass_n.jpg',.3,0),roughness:1,envMapIntensity:.25}),gB={value:tex('grass_b.jpg',1)};
  grass.onBeforeCompile=s=>{s.uniforms.gB=gB;s.vertexShader='varying vec2 vG;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvG=(modelMatrix*vec4(transformed,1.)).xz;');
    s.fragmentShader='varying vec2 vG;uniform sampler2D gB;float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec2 ru=mat2(.8,-.6,.6,.8)*vG*.113;vec3 ga=mix(texture2D(map,vMapUv).rgb,texture2D(map,ru).rgb,.45),gb=mix(texture2D(gB,vG*.27).rgb,texture2D(gB,ru*1.3).rgb,.5);
    float gn=ns(vG*.035)*.5+ns(vG*.11)*.3+ns(vG*.43)*.2;vec3 gc=mix(ga*1.55,gb*1.08,smoothstep(.34,.72,gn));gc=mix(gc,gb*vec3(1.12,1.,.86),smoothstep(.66,.85,ns(vG*.07+9.))*.6);
    diffuseColor.rgb*=gc*mix(.78,1.16,ns(vG*.9)*.4+gn*.6);`)};
  const land=new THREE.Shape();land.absarc(0,0,330,0,Math.PI*2);LAKES.forEach(L=>land.holes.push(new THREE.Path(L.map(p=>V2(...p)))));
  const ground=flat(land,Y,grass,64);
  // حوض البحيرة: ضفة مايلة وقاع
  const bankM=std(0xffffff,{vertexColors:true,roughness:1,side:THREE.DoubleSide}),bedM=std(0x2f3d30,{roughness:1});
  LAKES.forEach(L=>{const I=inset(L,1.8),pos=[],col=[],a=new THREE.Color(0x8a7d5e),b=new THREE.Color(0x4a5f4b);
    L.forEach((p,i)=>{const j=(i+1)%L.length,A=[p[0],Y,p[1]],B=[L[j][0],Y,L[j][1]],C=[I[i][0],-1.75,I[i][1]],D=[I[j][0],-1.75,I[j][1]];for(const [q,c] of [[A,a],[C,b],[B,a],[B,a],[C,b],[D,b]]){pos.push(...q);col.push(c.r,c.g,c.b)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();mesh(g,bankM);
    flat(new THREE.Shape(I.map(p=>V2(...p))),-1.75,bedM)});
  // المية: موج هادي، شفافة من فوق وبتعكس السما بزاوية
  const time={value:0},water=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:time,sunD:{value:new THREE.Vector3(-20,34,30).normalize()},fogC:{value:scene.fog.color},fogR:{value:new THREE.Vector2(scene.fog.near,scene.fog.far)}},
    vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:`uniform float t;uniform vec3 sunD,fogC;uniform vec2 fogR;varying vec3 w;
    vec2 wv(vec2 p,vec2 d,float f,float s,float a){return d*cos(dot(p,d)*f+t*s)*a;}
    void main(){vec3 v=normalize(cameraPosition-w);float ds=distance(cameraPosition,w);vec2 p=w.xz,q=p+.6*vec2(sin(p.y*.37+t*.2),cos(p.x*.31-t*.17));
      vec2 n=wv(q,vec2(.8,.6),1.3,.9,.035)+wv(q,vec2(-.45,.89),2.1,1.2,.028)+wv(q,vec2(.98,-.2),3.7,1.6,.02)+wv(q,vec2(.3,.95),6.3,2.3,.014)*smoothstep(90.,25.,ds)+wv(q,vec2(-.86,-.5),9.1,3.,.012)*smoothstep(60.,15.,ds);
      vec3 N=normalize(vec3(-n.x,1.,-n.y));float f=.03+.97*pow(1.-max(dot(N,v),0.),5.);vec3 r=reflect(-v,N);
      vec3 sky=mix(vec3(.6,.74,.86),vec3(.13,.32,.55),smoothstep(0.,.9,r.y));vec3 deep=mix(vec3(.01,.075,.08),vec3(.025,.14,.14),.5+n.x*7.);
      float k=clamp(f*1.8+.13,0.,1.);vec3 c=mix(deep,sky,k)+vec3(1.,.95,.85)*pow(max(dot(r,sunD),0.),420.)*1.6;
      gl_FragColor=vec4(mix(c,fogC,smoothstep(fogR.x,fogR.y,ds)),(.55+.45*k));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  LAKES.forEach(L=>{const m=flat(new THREE.Shape(L.map(p=>V2(...p))),-.62,water);m.receiveShadow=false;m.renderOrder=2});
  // تجميع القطع الثابتة حسب الخامة
  const B=new Map(),M4=(x,y,z,ry=0,rx=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
  const add=(g,m,x)=>{g=g.index?g.toNonIndexed():g;if(x)g.applyMatrix4(x);for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);(B.get(m)||B.set(m,[]).get(m)).push(g)};
  const bx=(w,h,d,m,x,y,z,ry=0,r=0)=>add(r?new RoundedBoxGeometry(w,h,d,2,r):new THREE.BoxGeometry(w,h,d),m,M4(x,y,z,ry));
  const at=tex('asphalt.jpg',.12),pv=tex('pave.jpg',.42),wd=TL.load('/lib/tex/oak_veneer_01_d.jpg');wd.wrapS=wd.wrapT=THREE.RepeatWrapping;wd.colorSpace=THREE.SRGBColorSpace;
  const asphalt=std(0x6f7278,{map:at,roughness:.95,envMapIntensity:.3}),pave=std(0xd9d2c8,{map:pv,roughness:.9,envMapIntensity:.35}),line=std(0xe9e7e0),kerb=std(0xa8a49b),wood=std(0x9a7a62,{map:wd,roughness:.75}),dark=std(0x1d1e22,{roughness:.45,metalness:.5}),maroon=std(0x17605a,{roughness:.6}),lamp=new THREE.MeshBasicMaterial({color:0xfff1d6});
  // ممشى حوالين المبنى، والطرق
  flat(rect(-31,-17.6,29,18),Y+.012,pave);flat(rect(-3.6,18,1.6,20.6),Y+.014,pave);flat(rect(-3.6,34,1.6,90),Y+.012,pave);
  const road=(x0,z0,x1,z1,y=.02)=>flat(rect(x0,z0,x1,z1),Y+y,asphalt);
  road(36,-70,45,190);road(-36,-70,36,-36);road(29,4,36,10,.018);
  for(const x of [35.85,45.15])for(let z=-69;z<188;z+=6)if(!(x<40&&(z<-33||(z>1&&z<11))))bx(.3,.16,6,kerb,x,Y+.08,z+3);
  for(let z=-28;z<188;z+=6)bx(.16,.02,3,line,40.5,Y+.03,z);
  bx(72,.16,.3,kerb,0,Y+.08,-35.85);bx(81,.16,.3,kerb,4.5,Y+.08,-70.15);bx(.3,.16,34,kerb,-36.15,Y+.08,-53);
  const ROWS=[[-39.2,1],[-66.8,-1]],BAY=3.1,NB=21;
  for(const [z] of ROWS)for(let i=0;i<=NB;i++)bx(.13,.02,5.6,line,-32.5+i*BAY,Y+.032,z);
  for(const s of [-1,1])for(let i=0;i<3;i++)add(new THREE.ConeGeometry(.75,1.7,3).scale(1,1,.02),line,M4(-20+i*18+(s>0?6:0),Y+.035,-53+s*3,0,-Math.PI/2,s*Math.PI/2));
  // العربيات: جسم مقطعه حقيقي وزجاج وجنوط
  const strip=g=>{g=g.index?g.toNonIndexed():g;for(const k in g.attributes)if(k!=='position'&&k!=='normal')g.deleteAttribute(k);return g};
  const inst=(g,m,L,colors)=>{const im=new THREE.InstancedMesh(g,m,L.length);L.forEach((x,i)=>{im.setMatrixAt(i,x);colors&&im.setColorAt(i,colors[i])});im.computeBoundingSphere();im.userData.noAO=true;G.add(im);return im};
  const CARS=[],PAL=[0xf4f4f2,0xf4f4f2,0xe2e4e6,0x1b1c1f,0x1b1c1f,0x9a9ea3,0x6e737a,0x5d1621,0x22334a,0x3a3d42];
  const shade=[];const park=(x,z,ry,type,c)=>{CARS.push({x,z,ry,type,c:c??PAL[Math.floor(R()*PAL.length)],k:R()});shade.push([x+.35,z-.45,2.7,1.45,ry])};
  // عربية لكل موظف وبس، في الصف القريب من المبنى (العدد من CAST في hq.js)
  for(let n=0;n<CARN;n++){const i=Math.round((n+.5)*NB/CARN-.5);park(-32.5+BAY*(i+.5)+rr(-.1,.1),-39.2+rr(-.15,.15),Math.PI/2*(n%5===3?-1:1))}
  // الكوبري: ألواح خشب مقوّسة ودرابزين
  {const x=-1,z0=18.4,z1=36.2,n=46,h=z=>Y+.1+Math.sin((z-z0)/(z1-z0)*Math.PI)*1.25;
    for(let i=0;i<n;i++){const z=z0+(i+.5)*(z1-z0)/n,s=Math.atan2(h(z+.1)-h(z-.1),.2);add(new RoundedBoxGeometry(4.4,.1,(z1-z0)/n*.93,1,.02),wood,M4(x,h(z),z,0,-s))}
    for(const sx of [-2.1,2.1]){for(let i=0;i<=10;i++){const z=z0+.2+i*(z1-z0-.4)/10;bx(.1,1.05,.1,dark,x+sx,h(z)+.52,z);if(i%5===0||i===10)bx(.2,.2,.2,lamp,x+sx,h(z)+1.16,z,0,.05)}
      const c=k=>new THREE.CatmullRomCurve3([...Array(13)].map((_,i)=>{const z=z0+.2+i*(z1-z0-.4)/12;return new THREE.Vector3(x+sx,h(z)+k,z)}));add(new THREE.TubeGeometry(c(1.05),40,.055,8),maroon);for(const k of [.4,.72])add(new THREE.TubeGeometry(c(k),40,.022,6),dark);add(new THREE.TubeGeometry(c(-.16),40,.13,8),dark)}
    for(const z of [23.5,31])for(const sx of [-1.6,1.6])add(new THREE.CylinderGeometry(.16,.2,3,12),dark,M4(x+sx,h(z)-1.6,z))}
  // السمك: كوي ثابت تحت المية
  const FISH=[];{
    // كل سمكة ليها مسار متعرّج واسع جوه البحيرة: [المركز، نصف القطر، الطور، السرعة، الطول، التخن، اللون]
    const KOI=[0xffffff,0xffffff,0xff9a4d,0xffc861,0x5b6068,0xf3d9c4,0xff7a4a],ok=(x,z,r)=>LAKES.some(q=>{const I=inset(q,1.5);for(let a=0;a<6.28;a+=.5)if(!inside(I,x+Math.cos(a)*r,z+Math.sin(a)*r))return false;return true});
    const school=(x,z,r,n)=>{for(let i=0;i<n;i++)for(let t=0;t<16;t++){const px=x+rr(-r,r),pz=z+rr(-r,r),c=rr(2.4,4.8)*(1-t*.035);if(!ok(px,pz,c*1.12))continue;const L=[.7,.85,1,1.2,1.5][Math.floor(R()*5)]*rr(.92,1.08);FISH.push([px,rr(-.88,-.74),pz,c,rr(0,6.28),rr(.2,.38)/c*(R()<.5?-1:1),L,L*rr(.72,1.12),KOI[Math.floor(R()*KOI.length)]]);break}};
    school(-7,27,4,5);school(7,27,4,5);school(17,27,4,4);school(-22,29,5,4);school(-44,24,7,4);school(-47,2,6,3);school(66,4,6,4);
  }
  const ROCKS=[[],[],[],[],[],[]];
  // ورق على وش المية وصخور على الضفة
  {const s=new THREE.Shape();s.absarc(0,0,.5,.25,6.05);s.lineTo(0,0);const g=strip(new THREE.ShapeGeometry(s,18).rotateX(-Math.PI/2)),L=[],F=[];LAKES.forEach(q=>{const I=inset(q,2.6);for(let i=4;i<I.length;i+=9){if(R()<.45)continue;for(let k=0;k<5;k++){const x=I[i][0]+rr(-1.5,1.5),z=I[i][1]+rr(-1.5,1.5);if(Math.abs(x+1)<3.2||!inside(q,x,z))continue;const c=rr(.6,1.35);L.push(M4(x,-.6,z,rr(0,6)).scale(new THREE.Vector3(c,1,c)));if(R()<.25)F.push(M4(x,-.52,z,rr(0,6)))}}});
    inst(g,std(0x35552a,{roughness:.55}),L).renderOrder=3;const p=[];for(let i=0;i<8;i++)p.push(strip(new THREE.SphereGeometry(.16,6,4).scale(.45,.35,1).translate(0,.05,.15).rotateX(-.5).rotateY(i*.785)));inst(mergeGeometries(p),std(0xf4b6c8,{roughness:.6}),F).renderOrder=3;
    LAKES.forEach(q=>q.forEach(([x,z],i)=>{if(Math.abs(x+1)<2.9&&z>16)return;for(let j=0;j<2;j++)if(R()<.45){const c=rr(.5,1.35);ROCKS[Math.floor(R()*6)].push(M4(x+rr(-.5,.5),Y-.12*c,z+rr(-.5,.5),rr(0,6),rr(-.15,.15)).scale(new THREE.Vector3(c,c*rr(.8,1.1),c)))}}));}
  // الشجر: مجسمات ممسوحة من شجر حقيقي، متصوّرة من 8 زوايا؛ كل شجرة بتعرض أقرب زاويتين للكاميرا
  const KIND=[{r:2.986,H:3.407,k:2.05},{r:2.647,H:4.557,k:1.95},{r:15.827,H:19.469,k:.47}],TT=[[],[],[]],tree=(x,z,s=rr(.8,1.25),k=Math.floor(R()*2.99))=>{TT[k].push([x,z,s*KIND[k].k,rr(.8,1.15),rr(-.35,.35)]);const w=KIND[k].r*KIND[k].k*s*.72;shade.push([x+1.2*s,z-1.9*s,w,w*.85,0]);TREEN++};let TREEN=0;
  const treeM=(k,map)=>new THREE.ShaderMaterial({alphaToCoverage:true,side:THREE.DoubleSide,uniforms:{map:{value:map},d:{value:new THREE.Vector2(KIND[k].r,KIND[k].H)},fogC:{value:scene.fog.color},fogR:{value:new THREE.Vector2(scene.fog.near,scene.fog.far)}},
    vertexShader:`attribute vec4 a;attribute float b;uniform vec2 d;varying vec2 q;varying float i0,mixv,tone,ds;void main(){vec3 c=vec3(a.x,${Y.toFixed(2)},a.y);vec2 to=cameraPosition.xz-c.xz;float an=atan(to.x,to.y);float f=mod((an+b)/6.2831853*8.+8.,8.);i0=floor(f);mixv=smoothstep(.3,.7,fract(f));tone=a.w;q=uv;
      vec3 rt=vec3(cos(an),0.,-sin(an)),up=vec3(-sin(an)*.3523,.9359,-cos(an)*.3523);vec3 w=c+vec3(0.,d.y*.5*a.z,0.)+(rt*position.x+up*position.y)*d.x*a.z;ds=distance(cameraPosition,w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`uniform sampler2D map;uniform vec3 fogC;uniform vec2 fogR;varying vec2 q;varying float i0,mixv,tone,ds;vec4 tl(float i){i=mod(floor(i+.5),8.);return texture2D(map,(vec2(mod(i,4.),1.-floor(i/4.))+clamp(q,.004,.996))/vec2(4.,2.));}
      void main(){vec4 A=tl(i0),B=tl(i0+1.);vec4 c=mix(A,B,mixv);c.rgb=mix(A.rgb*A.a,B.rgb*B.a,mixv)/max(c.a,.001);float al=clamp((c.a-.34)*3.2+.5,0.,1.);if(al<.12)discard;
      vec3 g=pow(c.rgb,vec3(.9))*2.1*tone;g=mix(vec3(dot(g,vec3(.3,.6,.1))),g,1.06);gl_FragColor=vec4(mix(g,fogC,smoothstep(fogR.x,fogR.y,ds)),al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});
  // المساحة ورا المبنى مفتوحة من غير شجر
  const blocked=(x,z,r)=>(x>-60&&x<50&&z>-40&&z<-10)||(x>-32-r&&x<30+r&&z>-19-r&&z<19+r)||(x>-38-r&&x<46+r&&z>-72-r&&z<-34+r)||(x>35-r&&x<46+r)||(Math.abs(x+1)<4+r&&z>16)||(Math.abs(x)<30&&z>14&&z<86)||LAKES.some(L=>near(L,x,z,r));
  for(let z=-22;z<120;z+=11){tree(50,z,rr(.9,1.1),1);if(z>24)tree(31.8,z,rr(.8,1),1)}
  const placed=[];for(let i=0;i<1500&&placed.length<150;i++){const a=R()*6.28,d=34+Math.pow(R(),1.3)*150,x=Math.cos(a)*d,z=Math.sin(a)*d-8;if(blocked(x,z,2.6)||placed.some(p=>(p[0]-x)**2+(p[1]-z)**2<26))continue;placed.push([x,z]);tree(x,z,rr(.85,1.5))}
  TT.forEach((L,k)=>{const g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(2,2);g.index=p.index;g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv);g.setAttribute('a',new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(t=>t.slice(0,4))),4));g.setAttribute('b',new THREE.InstancedBufferAttribute(new Float32Array(L.map(t=>t[4])),1));g.instanceCount=L.length;const t=tex('tree'+k+'.webp',1);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;const m=mesh(g,treeM(k,t));m.frustumCulled=false;m.receiveShadow=false});
  // سور أخضر: كروت من ورق شجر حقيقي
  {const lf=tex('leaf.webp',1);lf.wrapS=lf.wrapT=THREE.ClampToEdgeWrapping;const m=std(0xffffff,{map:lf,alphaTest:.4,side:THREE.DoubleSide,roughness:.9,envMapIntensity:.35});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
    const gs=[];for(let i=0;i<34;i++){const u=rr(-.2,1),a=R()*6.28,h=Math.sqrt(1-u*u),d=new THREE.Vector3(h*Math.cos(a),u,h*Math.sin(a)),p=new THREE.PlaneGeometry(.78,.78).toNonIndexed();p.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rr(-1,1),R()*6.28,R()*6.28)).setPosition(d.x*.62,.38+d.y*.42,d.z*.42));const N=p.attributes.normal;for(let k=0;k<N.count;k++)N.setXYZ(k,d.x*.6,d.y*.6+.6,d.z*.6);gs.push(p)}
    const g=mergeGeometries(gs),L=[],C=[],h=(x,z,t)=>{L.push(M4(x,Y,z,t+(R()<.5?Math.PI:0)).scale(new THREE.Vector3(1,rr(.92,1.12),1)));C.push(new THREE.Color().setScalar(rr(.8,1.1)))};
    for(let z=-17;z<17.6;z+=.82){h(-31.7,z,Math.PI/2);if(z<2.5||z>11.5)h(29.7,z,Math.PI/2)}for(let x=-31;x<29.5;x+=.82){h(x,-18.3,0);if(Math.abs(x+1)>3.6)h(x,18.6,0)}inst(g,m,L,C)}
  // عواميد نور
  const post=(x,z)=>{add(new THREE.CylinderGeometry(.06,.09,4.6,10),dark,M4(x,Y+2.3,z));add(new THREE.CylinderGeometry(.3,.22,.32,16),lamp,M4(x,Y+4.7,z));add(new THREE.CylinderGeometry(.36,.36,.07,16),dark,M4(x,Y+4.9,z))};
  for(let z=-24;z<110;z+=22)post(47,z);for(let x=-30;x<34;x+=16)post(x,-34.8);for(const z of [40,54,68])for(const x of [-4.4,2.4])post(x,z);
  // ضل ناعم مخبوز تحت الشجر والعربيات
  {const t=cv(128,128,g=>{const q=g.createRadialGradient(64,64,6,64,64,64);q.addColorStop(0,'rgba(8,16,6,.62)');q.addColorStop(.55,'rgba(8,16,6,.4)');q.addColorStop(1,'rgba(8,16,6,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}),g=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
    const m=inst(g,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),shade.filter(s=>!LAKES.some(L=>inside(L,s[0],s[1]))).map(([x,z,a,b,ry])=>M4(x,Y+.045,z,ry).scale(new THREE.Vector3(a,1,b))));m.renderOrder=1}
  for(const [m,gs] of B)mesh(mergeGeometries(gs),m);
  // بعد الفتح: العربيات والصخور والسمك والشجيرات
  const place=(geo,mat,L,colors)=>{const im=inst(geo,mat,L,colors);im.receiveShadow=false;return im};
  async function extras(GL){const ld=n=>GL.loadAsync('/lib/campus/'+n+'.glb').then(g=>{g.scene.updateMatrixWorld(true);return g.scene});
    const parts=(o,flt)=>{const by=new Map();o.traverse(m=>{if(!m.isMesh||flt&&!flt(m))return;const g=m.geometry.clone();for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));g.applyMatrix4(m.matrixWorld);(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(g.index?g.toNonIndexed():g)});return [...by].map(([m,g])=>({m,g:g.length>1?mergeGeometries(g):g[0]}))};
    // يعدل العربية: طولها على X ومقاسها الحقيقي وعجلها على الأرض
    const fit=(P,len)=>{let best=[1e9,0];const pts=[];P.forEach(({g})=>{const a=g.attributes.position;for(let i=0;i<a.count;i+=Math.max(1,a.count>>9))pts.push([a.getX(i),a.getZ(i)])});for(let d=0;d<90;d++){const c=Math.cos(d*Math.PI/180),s=Math.sin(d*Math.PI/180);let a=1e9,b=-1e9,e=1e9,f=-1e9;for(const [x,z] of pts){const X=x*c+z*s,Z=-x*s+z*c;a=Math.min(a,X);b=Math.max(b,X);e=Math.min(e,Z);f=Math.max(f,Z)}const S=(b-a)*(f-e);if(S<best[0])best=[S,d,b-a<f-e]}
      const m=new THREE.Matrix4().makeRotationY(best[1]*Math.PI/180+(best[2]?Math.PI/2:0)),b=new THREE.Box3();P.forEach(({g})=>{g.applyMatrix4(m);g.computeBoundingBox();b.union(g.boundingBox)});const k=len/(b.max.x-b.min.x),n=new THREE.Matrix4().makeScale(k,k,k).multiply(new THREE.Matrix4().makeTranslation(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2));P.forEach(({g})=>g.applyMatrix4(n));return P};
    const bodyM=(m,grey)=>{m.envMapIntensity=1.1;m.roughness=Math.min(m.roughness,.38);m.metalness=Math.min(m.metalness,.25);if(grey)m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','{vec3 k=diffuseColor.rgb;float hi=max(k.r,max(k.g,k.b)),lo=min(k.r,min(k.g,k.b));float sat=(hi-lo)/max(hi,.001);diffuseColor.rgb=mix(k,vec3(pow(hi,.7)),smoothstep(.12,.4,sat));}\n#include <color_fragment>')};return m};
    const [pack,kiri,urban,ace,truck,koi,rocks]=await Promise.all(['pack','kiri','urban','ace','truck','koi','rocks'].map(ld));
    const KIT={kiri:[fit(parts(kiri),4.6),/body$/],urban:[fit(parts(urban),4.5),/body$/],ace:[fit(parts(ace),4.2),/_body$/],truck:[fit(parts(truck),6.4),/^BODY$/]};
    const bodies=[];pack.traverse(o=>{if(!o.isMesh&&/ ?body$/i.test(o.name.replace('_',' ')))bodies.push(o)});const ctr=bodies.map(o=>new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3())),LEN={compact:3.6,coupe:4.4,hatchback:4.1,minivan:4.7,offroad:4.4,pickup:5.3,sedan:4.6,suv:4.9,wagon:4.7};
    bodies.forEach((o,i)=>{const n=o.name.toLowerCase().split(/[ _]/)[0];if(!LEN[n])return;KIT[n]=[fit(parts(pack,m=>{if(!/^(wheel|.*body)/i.test(m.name))return false;const c=new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());let b=0;ctr.forEach((q,j)=>{if(q.distanceToSquared(c)<ctr[b].distanceToSquared(c))b=j});return b===i}),LEN[n]),/^Body/,1]});
    const names=Object.keys(KIT).filter(n=>n!=='truck'),use={};CARS.forEach(c=>{const n=KIT[c.type]?c.type:names[Math.floor(c.k*names.length)];(use[n]=use[n]||[]).push(c)});
    for(const n in use){const [P,re,grey]=KIT[n],L=use[n].map(c=>M4(c.x,Y+.03,c.z,c.ry+Math.PI)),C=use[n].map(c=>new THREE.Color(c.c));for(const {m,g} of P){const paint=re.test(m.name);if(paint)bodyM(m,grey);if(m.transparent){m.color.set(0x0c1013);m.map=null;m.opacity=.86;m.roughness=.06;m.metalness=.3;m.envMapIntensity=1.3;m.depthWrite=true}place(g,m,L,paint?C:null)}}
    const RK=[];rocks.traverse(m=>{if(m.isMesh)RK.push(m)});RK.forEach((m,i)=>{const g=m.geometry.clone().applyMatrix4(m.matrixWorld);g.computeBoundingBox();const b=g.boundingBox,s=1/Math.max(b.max.x-b.min.x,b.max.z-b.min.z);g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2).scale(s,s,s);m.material.color.set(0xd8d2c6);m.material.envMapIntensity=.5;place(g,m.material,ROCKS[i%6])});
    {const [{g,m}]=fit(parts(koi),1);g.computeBoundingBox();const b=g.boundingBox;g.translate(0,-(b.max.y+b.min.y)/2,0);m.metalness=0;m.roughness=.4;m.emissive.set(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=.22;
      // الموديل جاي متني: بنفرده على خط ضهره الأول
      {const C=[[-.5,.21],[-.4375,.115],[-.375,.025],[-.3125,-.055],[-.25,-.11],[-.1875,-.145],[-.125,-.172],[-.0625,-.184],[0,-.178],[.0625,-.155],[.125,-.122],[.1875,-.085],[.25,-.045],[.3125,.005],[.375,.052],[.4375,.1],[.5,.15]].map(([x,z])=>new THREE.Vector3(x,0,z)),cv=new THREE.CatmullRomCurve3(C),N=160,pt=cv.getSpacedPoints(N),len=cv.getLength(),p=g.attributes.position,n=g.attributes.normal;
        for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let b=0,bd=9;for(let k=0;k<=N;k++){const d=(pt[k].x-x)**2+(pt[k].z-z)**2;if(d<bd){bd=d;b=k}}const a=pt[Math.max(0,b-3)],c=pt[Math.min(N,b+3)],l=Math.hypot(c.x-a.x,c.z-a.z),tx=(c.x-a.x)/l,tz=(c.z-a.z)/l,dx=x-pt[b].x,dz=z-pt[b].z;
          p.setXYZ(i,b/N-.5+(dx*tx+dz*tz)/len,p.getY(i)/len,(dz*tx-dx*tz)/len);const nx=n.getX(i),nz=n.getZ(i);n.setXYZ(i,nx*tx+nz*tz,n.getY(i),nz*tx-nx*tz)}p.needsUpdate=n.needsUpdate=true}
      // العوم كله في كارت الشاشة: الجسم بيمشي على المسار نفسه، فالانحناءة بتيجي من اللفة، والديل بيهز بهدوء
      g.setAttribute('sw',new THREE.InstancedBufferAttribute(new Float32Array(FISH.flatMap(f=>f.slice(3,7))),4));g.setAttribute('fat',new THREE.InstancedBufferAttribute(new Float32Array(FISH.map(f=>f[7])),1));
      m.onBeforeCompile=s=>{s.uniforms.uT=time;s.vertexShader=`uniform float uT;attribute vec4 sw;attribute float fat;
        vec2 fP(float a){return sw.x*vec2(sin(a)+.15*sin(2.*a+sw.y*5.),.75*cos(a));}
        vec2 fD(float a){return sw.x*vec2(cos(a)+.3*cos(2.*a+sw.y*5.),-.75*sin(a));}
        `+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        float fd=sign(sw.z),fa=sw.y+uT*sw.z+.3*sin(uT*abs(sw.z)*1.9+sw.y*3.);fa+=fd*position.x*sw.w/length(fD(fa));vec2 fw=fd*normalize(fD(fa));objectNormal=vec3(objectNormal.x*fw.x-objectNormal.z*fw.y,objectNormal.y,objectNormal.x*fw.y+objectNormal.z*fw.x);`)
        .replace('#include <begin_vertex>',`float fb=.5-position.x,fz=position.z*fat+sin(uT*(2.6+sw.y*.12)+sw.y*7.+position.x*4.5)*.05*fb*fb*sw.w;vec2 fq=fP(fa)+vec2(-fw.y,fw.x)*fz;
        vec3 transformed=vec3(fq.x,position.y*fat+sin(uT*.35+sw.y*3.)*.03,fq.y);`)};
      const im=place(g,m,FISH.map(f=>M4(f[0],f[1],f[2])),FISH.map(f=>new THREE.Color(f[8])));im.frustumCulled=false}
    return Object.keys(KIT)}
  return {group:G,ground,extras,tick:t=>{time.value=t},counts:{trees:TREEN,cars:CARS.length}};
}
