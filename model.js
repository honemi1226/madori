// 単位はメートル。x は左から右、y は上、z は奥(納屋側 0)から手前(道側)へ。床の高さが y=0。
{
const V=THREE.Vector3, PI=Math.PI, H=2.5, GY=-.5;
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputEncoding=THREE.sRGBEncoding; renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.getElementById('stage').append(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color('#33422f');
const cam=new THREE.PerspectiveCamera(36,1,.05,120);
const ctl=new THREE.OrbitControls(cam,renderer.domElement);
ctl.enableDamping=true; ctl.maxPolarAngle=PI*.495; ctl.minDistance=.6; ctl.maxDistance=45;

// ---------- 絵柄 ----------
let seed=7; const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tex(w,h,draw,mx,my){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(mx)t.repeat.set(1/mx,1/my);return t}
const fill=(g,c,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h)};
const grain=(base,cols,n=5000,s=2)=>(g,w,h)=>{fill(g,base,w,h);for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.globalAlpha=.35;g.fillRect(R()*w,R()*h,s,s)}g.globalAlpha=1};
const wood=(base,dark,n)=>(g,w,h)=>{fill(g,base,w,h);const p=w/n;for(let i=0;i<n;i++){g.fillStyle=dark;g.globalAlpha=R()*.18;g.fillRect(i*p,0,p,h);g.globalAlpha=.16;for(let k=0;k<7;k++)g.fillRect(i*p+R()*p,0,1,h);g.globalAlpha=.75;g.fillRect(i*p,0,2,h)}g.globalAlpha=1};
const tile=(c,j,n)=>(g,w,h)=>{fill(g,c,w,h);g.fillStyle=j;for(let i=0;i<n;i++){g.fillRect(i*w/n,0,3,h);g.fillRect(0,i*h/n,w,3)}};
function pine(g,x,y,s){g.strokeStyle='#5b4a38';g.lineWidth=9*s;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+30*s,y-50*s,x-40*s,y-90*s,x+10*s,y-160*s);g.stroke();
  for(const[a,b]of[[-55,-95],[45,-80],[5,-170],[-30,-140],[55,-130]])for(let i=0;i<46;i++){const t=PI+R()*PI;g.strokeStyle=i%2?'#4f7f68':'#3c6b57';g.lineWidth=2;g.beginPath();g.moveTo(x+a*s,y+b*s);g.lineTo(x+a*s+Math.cos(t)*36*s,y+b*s+Math.sin(t)*28*s);g.stroke()}}
const fus=(draw)=>(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#e9d9ae');q.addColorStop(1,'#f1e8cf');fill(g,q,w,h);draw(g,w,h);g.strokeStyle='#15130f';g.lineWidth=20;g.strokeRect(0,0,w,h);g.fillStyle='#2a2620';g.beginPath();g.arc(w-38,h*.55,11,0,7);g.fill()};
const T={
 tatami:tex(256,512,(g,w,h)=>{fill(g,'#d3bf8c',w,h);for(let i=0;i<h;i+=4){g.fillStyle=i%8?'#c5af78':'#ddcb9b';g.fillRect(0,i,w,2)}for(const x of[0,w-18]){fill2(x)}function fill2(x){g.fillStyle='#2a62a8';g.fillRect(x,0,18,h);g.fillStyle='#8fb4d8';for(let y=6;y<h;y+=18)g.fillRect(x+6,y,6,6)}}),
 sand:tex(256,256,grain('#b39a72',['#8c7350','#d8c39a','#a0865d']),1,1),
 green:tex(256,256,grain('#65744f',['#55643f','#74845c']),1,1),
 redbrown:tex(256,256,grain('#7c4a37',['#6b3d2d','#8b5743']),1,1),
 cream:tex(256,256,grain('#ecdfb4',['#dccd9c','#f5ebc9']),1,1),
 metal:tex(256,64,(g,w,h)=>{fill(g,'#e6dcc0',w,h);for(let i=0;i<8;i++){g.fillStyle='#c4b999';g.fillRect(i*32,0,4,h);g.fillStyle='#f3ecd8';g.fillRect(i*32+4,0,4,h)}},1,1),
 slat:tex(256,64,(g,w,h)=>{fill(g,'#5a3c2c',w,h);for(let i=0;i<12;i++){g.fillStyle='#3d271c';g.fillRect(i*w/12,0,4,h)}},1,1),
 hall:tex(512,256,wood('#6d3a22','#2d140a',5),.91,2),
 floor:tex(512,256,wood('#b4713f','#6e3d1c',6),.9,2),
 newfloor:tex(512,256,wood('#d3a568','#94683a',6),.9,2),
 engawa:tex(512,256,wood('#8d7560','#4c3a2c',8),.9,2),
 plank:tex(256,256,wood('#a87b48','#5c3a1c',2),.4,.8),
 panel:tex(256,256,wood('#9b6a38','#5e3a18',9),.9,1.4),
 mosaic:tex(256,256,tile('#6f9198','#d8e0dc',8),.4,.4),
 pink:tex(256,256,tile('#e8c3b4','#f6ece6',4),.6,.6),
 bluetile:tex(256,256,tile('#4f9fbe','#dcecef',6),.36,.36),
 black:tex(256,256,(g,w,h)=>{fill(g,'#c5b28a',w,h);g.fillStyle='#20262b';for(let r=0;r<8;r++)for(let c=-1;c<4;c++)g.fillRect(c*64+(r%2)*32+2,r*32+2,60,28)},.5,.5),
 pebble:tex(256,256,(g,w,h)=>{fill(g,'#c9b98f',w,h);const cs=['#4d6b52','#5f7d62','#3f5a4c','#6d8570','#55696b'];for(let i=0;i<430;i++){g.fillStyle=cs[i%5];g.beginPath();g.ellipse(R()*w,R()*h,5+R()*8,4+R()*5,R()*3,0,7);g.fill()}},.7,.7),
 conc:tex(256,256,grain('#9a9a94',['#7f807b','#b5b5ae'],9000),1.2,1.2),
 grass:tex(512,512,grain('#7d8a4c',['#66753a','#9a9f5c','#a08c56','#58682f'],22000,3),3,3),
 gravel:tex(256,256,grain('#8f9596',['#6d7475','#b5baba','#7c8285'],7000,4),1.2,1.2),
 kawara:tex(128,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#2b3444');q.addColorStop(.45,'#6d7c95');q.addColorStop(1,'#2b3444');fill(g,q,w,h);g.fillStyle='#1c222e';g.fillRect(0,0,w,12)},.27,.27),
 lino:tex(256,256,grain('#cfc9b6',['#bdb6a0','#ddd8c8'],4000,4),1,1),
 fPine:tex(256,512,fus((g,w,h)=>{pine(g,150,300,.8);pine(g,130,455,.9)})),
 fGrass:tex(256,512,fus((g,w,h)=>{g.lineWidth=2;for(let i=0;i<60;i++){g.strokeStyle=i%2?'#b7a455':'#cdbb74';const x=R()*w,y=h*.72+R()*h*.25;g.beginPath();g.arc(x,y+40,50,PI*1.1,PI*1.8);g.stroke()}for(let i=0;i<14;i++){g.fillStyle=i%2?'#fff':'#e2a58c';g.beginPath();g.arc(20+R()*(w-40),h*.75+R()*90,4,0,7);g.fill()}})),
 fFlower:tex(256,512,fus((g,w,h)=>{for(const[x,y]of[[90,440],[175,410]]){g.fillStyle='#b98e58';g.beginPath();g.ellipse(x,y+20,34,30,0,0,7);g.fill();for(let i=0;i<24;i++){g.fillStyle='#5d8f57';g.fillRect(x-36+R()*72,y-50+R()*45,9,4)}for(let i=0;i<4;i++){g.fillStyle=x<100?'#d9e8ee':'#3b68b8';g.beginPath();g.arc(x-26+i*17,y-34-R()*26,10,0,7);g.fill()}}})),
 fPink:tex(256,128,(g,w,h)=>{fill(g,'#d9b9a4',w,h);g.strokeStyle='#15130f';g.lineWidth=14;g.strokeRect(0,0,w,h)}),
 rug:tex(1024,1024,(g,w,h)=>{const rose=(x,y,q,a,c,d)=>{for(let i=0;i<8;i++){const t=i*PI/4;g.fillStyle=i%2?a:c;g.beginPath();g.ellipse(x+Math.cos(t)*q*.62,y+Math.sin(t)*q*.62,q*.4,q*.2,t,0,7);g.fill()}g.fillStyle=d;g.beginPath();g.arc(x,y,q*.24,0,7);g.fill()};   const band=(m,c)=>{g.fillStyle=c;g.fillRect(m,m,w-2*m,h-2*m)};fill(g,'#bccbbd',w,h);band(36,'#e9e2cc');band(44,'#8b9672');band(50,'#eee7d2');   for(let i=0;i<20;i++){const p=88+i*44.6;for(const[x,y]of[[p,88],[p,h-88],[88,p],[w-88,p]])rose(x,y,19,i%2?'#b58a34':'#76855a','#d3c49a','#8a5b34')}band(126,'#8b9672');band(132,'#c9d2bd');band(142,'#efe8d4');   g.lineWidth=3;for(let y=0;y<15;y++)for(let x=0;x<15;x++){const X=176+x*48,Y=176+y*48;g.strokeStyle='#a9ac84';g.beginPath();g.arc(X,Y,24,0,7);g.stroke();rose(X,Y,(x+y)%2?15:11,(x+y)%2?'#bd9238':'#7d8d66','#cfbd8b','#91643c')}   for(let q=190;q>20;q-=34){g.fillStyle=['#76855a','#efe8d4','#bd9238','#dfe0c8','#8a5b34'][(q/34|0)%5];g.beginPath();for(let t=0;t<=128;t++){const a=t/128*PI*2,z=q*(1+.09*Math.cos(a*12));g[t?'lineTo':'moveTo'](w/2+Math.cos(a)*z,h/2+Math.sin(a)*z)}g.fill()}   for(let i=0;i<12;i++)rose(w/2+Math.cos(i*PI/6)*140,h/2+Math.sin(i*PI/6)*140,22,'#bd9238','#efe8d4','#76855a');rose(w/2,h/2,40,'#efe8d4','#bd9238','#76855a')}),
 ranma:tex(512,128,(g,w,h)=>{fill(g,'#7b4a29',w,h);g.fillStyle='#2c1b10';for(let i=0;i<46;i++){g.beginPath();g.ellipse(30+R()*(w-60),20+R()*(h-40),6+R()*13,4+R()*7,R()*3,0,7);g.fill()}g.strokeStyle='#b57a47';g.lineWidth=7;g.beginPath();g.moveTo(20,100);g.bezierCurveTo(150,10,260,120,490,30);g.stroke()}),
 slats:tex(64,256,(g,w,h)=>{fill(g,'#d7e2df',w,h);for(let i=0;i<w;i+=8){g.fillStyle='#b4c5c2';g.fillRect(i,0,3,h)}},.3,1)
};
const flat={skin:'#ffffff',jaguar:'#d9a92b',float:'#5f9a83',red:'#a3262c',tabletop:'#3b2117',seat:'#5d3f63',tray:'#5a2d1c',mint:'#a5d3b4',ivory:'#f1ecdc',white:'#f3f1ea',timber:'#5b3420',timber2:'#97613a',paper:'#f7f0da',alu:'#c9cdcc',dark:'#2a2623',tub:'#8fd3d6',tubin:'#74c2c8',steel:'#b9bfc0',bone:'#efe6d0',bone2:'#dccfb0',socket:'#3a3026',antler2:'#c9b592',antler:'#5c4636',antlerTip:'#d9c7a0',horn:'#1b1917',yellow:'#e0b030',toilet:'#eadfc4',navy:'#28365a',lobster:'#d3301f',sandal:'#3b3d42',leaf:'#4e7440',leaf2:'#5f8649',camellia:'#3c5f38',flower:'#cf2f55',bark:'#6e523c',shed:'#2f7fbd',shedroof:'#6d8ea3',gas:'#9aa3a6',kotatsu:'#8e3f38',desk:'#8a5a33',vinyl:'#9fb7b8',ridge:'#3f7f9d',lamp:'#f4ecd2',catEye:'#b7c25a',found:'#8c8b84',plateEdge:'#4f5a35',boards:'#c49a62'};
const cuts=[]; // 壁を好きな高さで切るための元データ
const mats={};
function mat(key){if(mats[key])return mats[key];const[k,f]=key.split('|'),o={roughness:.85,metalness:0};
  if(k==='glass'||k==='frost')Object.assign(o,{color:k==='glass'?'#bcd9dc':'#e4eeea',transparent:true,opacity:k==='glass'?.25:.55,roughness:.2,depthWrite:false});
  else if(T[k])o.map=T[k];else o.color=flat[k]||'#ff00ff';
  if(k==='hall')o.roughness=.38;if(k==='steel'||k==='alu')o.metalness=.35,o.roughness=.4;if(k==='tub'||k==='white')o.roughness=.35;
  if(k==='lamp')o.emissive='#6b5c32';
  if(k==='float')Object.assign(o,{transparent:true,opacity:.72,roughness:.08});if(k==='skin')o.color='#ffffff',o.vertexColors=true;const m=new THREE.MeshStandardMaterial(o);if(!o.map)m.color.convertSRGBToLinear();return mats[key]=m}

// ---------- 部品を材料ごとにまとめる ----------
let bag={},CL='c',base=new THREE.Matrix4();
function put(geo,k,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
  const m=new THREE.Matrix4().compose(new V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V(sx,sy,sz)).premultiply(base);
  const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(m);(bag[k+'|'+CL]=bag[k+'|'+CL]||[]).push(g)}
function flush(group){for(const key in bag){let n=0;for(const g of bag[key])n+=g.attributes.position.count;const o=new THREE.BufferGeometry();
  for(const[a,s]of[['position',3],['normal',3],['uv',2],...(key.startsWith('skin')?[['color',3]]:[])]){const arr=new Float32Array(n*s);let i=0;for(const g of bag[key]){arr.set(g.attributes[a].array,i);i+=g.attributes[a].array.length}o.setAttribute(a,new THREE.BufferAttribute(arr,s))}
  const mesh=new THREE.Mesh(o,mat(key)),gl=/^(glass|frost)/.test(key);mesh.castShadow=!gl;mesh.receiveShadow=!gl;group.add(mesh);if(key.endsWith('|c'))keepCut(o,bag[key])}bag={}}
function keepCut(o,parts){const P=o.attributes.position.array.slice(),U=o.attributes.uv.array.slice(),low=new Int32Array(P.length/3).fill(-1),ps=[];let s=0;
  for(const g of parts){const n=g.attributes.position.count;let m=1e9;for(let i=s;i<s+n;i++)m=Math.min(m,P[i*3+1]);ps.push([s,n,m]);
    if(n===36)for(let i=s;i<s+n;i++){const f=s+Math.floor((i-s)/6)*6;for(let j=f;j<f+6;j++)if(P[j*3+1]<P[i*3+1]-1e-4&&Math.abs(P[j*3]-P[i*3])<1e-4&&Math.abs(P[j*3+2]-P[i*3+2])<1e-4)low[i]=j}s+=n}
  cuts.push({o,P,U,low,ps,e:cuts.length*.0007})}
function cutAt(c){for(const{o,P,U,low,ps,e}of cuts){const p=o.attributes.position.array,u=o.attributes.uv.array,h=c+e;p.set(P);u.set(U);
  if(c<2.6)for(const[s,n,m]of ps)for(let i=s;i<s+n;i++){if(m>=h-.004){p[i*3]=P[s*3];p[i*3+1]=-1;p[i*3+2]=P[s*3+2]}else if(P[i*3+1]>h){p[i*3+1]=h;const j=low[i];if(j>=0){const t=(h-P[j*3+1])/(P[i*3+1]-P[j*3+1]);for(const k of[0,1])u[i*2+k]=U[j*2+k]+(U[i*2+k]-U[j*2+k])*t}}}
  o.attributes.position.needsUpdate=o.attributes.uv.needsUpdate=true}}
function box(x0,x1,y0,y1,z0,z1,k,o={}){const w=x1-x0,h=y1-y0,d=z1-z0;if(w<=0||h<=0||d<=0)return;const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv;
  if(!o.fit){const s=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const n=f*4+i;let a=u.getX(n)*s[f][0],b=u.getY(n)*s[f][1];if(o.turn)[a,b]=[b,a];u.setXY(n,a,b)}}
  put(g,k,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)}
const cyl=(k,x,y,z,r,h,o={})=>put(new THREE.CylinderGeometry(o.r2??r,r,h,o.n||16),k,x,y,z,o.rx||0,o.ry||0,o.rz||0);
const ball=(k,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>put(new THREE.SphereGeometry(1,14,10),k,x,y,z,rx,ry,rz,sx,sy,sz);
const tube=(k,pts,r,r2=r)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),n=22,m=12,g=new THREE.TubeGeometry(c,n,1,m,false),p=g.attributes.position;
  for(let i=0;i<=n;i++){const q=c.getPointAt(i/n),rr=r+(r2-r)*i/n;for(let j=0;j<=m;j++){const a=i*(m+1)+j;p.setXYZ(a,q.x+(p.getX(a)-q.x)*rr,q.y+(p.getY(a)-q.y)*rr,q.z+(p.getZ(a)-q.z)*rr)}}put(g,k,0,0,0)};
// 線に沿った向き dir: 'x' は z 一定の壁、'z' は x 一定の壁
const slab=(dir,at,o0,o1,a,b,y0,y1,k,op)=>dir==='x'?box(a,b,y0,y1,at+o0,at+o1,k,op):box(at+o0,at+o1,y0,y1,a,b,k,op);

// 壁。m=[奥/左の面, 手前/右の面] op=[開口 a,b,下,上] low=[面ごとの腰壁]
function wall(dir,at,a,b,m,op=[],o={}){const y0=o.y0??0,h=o.h??H,cuts=[a,b];for(const q of op)cuts.push(q[0],q[1]);
  const cs=[...new Set(cuts)].filter(c=>c>=a&&c<=b).sort((p,q)=>p-q);
  for(let i=0;i<cs.length-1;i++){const p=cs[i],q=cs[i+1],mid=(p+q)/2;let runs=[[y0,h]];
    for(const w of op)if(mid>w[0]&&mid<w[1])runs=runs.flatMap(([s,t])=>[[s,Math.min(t,w[2])],[Math.max(s,w[3]),t]]).filter(r=>r[1]-r[0]>.001);
    for(const[s,t]of runs)[0,1].forEach(f=>{const lo=o.low?.[f],lh=o.lowH??.85,o0=f?0:-.05,o1=f?.05:0;
      if(lo){slab(dir,at,o0,o1,p,q,s,Math.min(t,lh),lo);slab(dir,at,o0,o1,p,q,Math.max(s,lh),t,m[f])}else slab(dir,at,o0,o1,p,q,s,t,m[f])})}
  if(o.rail!==0){const z=o.rail||1.86;let r=[[a,b]];for(const w of op)if(w[2]<z&&w[3]>z+.05)r=r.flatMap(([s,t])=>[[s,Math.min(t,w[0])],[Math.max(s,w[1]),t]]).filter(q=>q[1]-q[0]>.01);
    for(const[s,t]of r)slab(dir,at,-.062,.062,s,t,z,z+.08,'timber')}
  slab(dir,at,-.056,.056,a,b,h-.06,h+.012,'timber')}
const post=(x,z,s=.07,k='timber',h=H)=>box(x-s,x+s,GY+.1,h+.02,z-s,z+s,k);
function frame(dir,at,a,b,y0,y1,t,k,d=.03){slab(dir,at,-d,d,a,b,y0,y0+t,k);slab(dir,at,-d,d,a,b,y1-t,y1,k);slab(dir,at,-d,d,a,a+t,y0,y1,k);slab(dir,at,-d,d,b-t,b,y0,y1,k)}
function win(dir,at,a,b,y0,y1,n=2,g='frost',off=0){frame(dir,at+off,a,b,y0,y1,.05,'alu',.05);const w=(b-a)/n;for(let i=0;i<n;i++){const z=at+off+(i%2?.018:-.018);frame(dir,z,a+i*w,a+(i+1)*w,y0+.03,y1-.03,.035,'alu',.012);slab(dir,z,-.004,.004,a+i*w,a+(i+1)*w,y0+.04,y1-.04,g)}}
function shoji(dir,at,a,b,o={}){const y1=1.82,t=.035;frame(dir,at,a,b,0,y1,t,'timber2',.016);slab(dir,at,-.005,.005,a,b,.86,y1,'paper');
  const c=o.c||3,r=o.r||3;for(let i=1;i<c;i++){const p=a+(b-a)*i/c;slab(dir,at,-.012,.012,p-.007,p+.007,.86,y1,'timber2')}for(let i=1;i<r;i++){const y=.86+(y1-.86)*i/r;slab(dir,at,-.012,.012,a,b,y-.007,y+.007,'timber2')}
  slab(dir,at,-.015,.015,a,b,.83,.88,'timber2');slab(dir,at,-.005,.005,a,b,.33,.83,'frost');slab(dir,at,-.015,.015,a,b,.3,.34,'timber2');slab(dir,at,-.01,.01,a,b,0,.3,'dark')}
function gdoor(dir,at,a,b,bars=[.35,.7,1.05,1.4],y1=1.82){frame(dir,at,a,b,0,y1,.05,'timber',.018);slab(dir,at,-.005,.005,a,b,.04,y1,'frost');for(const y of bars)slab(dir,at,-.015,.015,a,b,y,y+.03,'timber')}
const fusuma=(dir,at,a,b,k,y0=0,y1=1.82)=>slab(dir,at,-.014,.014,a,b,y0,y1,k,{fit:1});

// ---------- 家 ----------
const house=new THREE.Group(),stuff=new THREE.Group(),yard=new THREE.Group(),roof=new THREE.Group();scene.add(house,stuff,yard,roof);
const A=3.64,B=4.55,E=8.19,Z1=1.21,Z2=2.12,Z3=5.76,Z4=9.4,Z5=10.31,K0=1.82,K1=4.85,L1=5.6,L2=6.75,G=2.73,N0=1.26,T1=11.6;
// 床
const fl=(x0,x1,z0,z1,k,y=0,o)=>box(x0,x1,y-.08,y,z0,z1,k,o);
box(-.05,7.3,GY,-.1,-.05,Z4,'found');box(7.3,E+.05,GY,-.1,-.05,K0,'found');box(7.3,E+.05,GY,-.3,K0,2.85,'found');box(7.3,E+.05,GY,-.1,2.85,Z4,'found');box(-.05,G,GY,-.1,Z4,Z5+.05,'found');box(G,B+.05,GY,-.4,Z4,Z5+.05,'found');
fl(0,A,0,Z1,'lino');fl(A,B,0,Z4,'hall');fl(0,G,Z4,Z5,'engawa',0,{turn:1});
fl(B,L2,0,K0,'newfloor');box(L2,E,-.1,-.085,0,N0,'pebble');
box(7.3,E,-.3,-.28,K0,2.85,'conc');box(7.16,7.33,-.28,.015,K0+.05,2.9,'boards');box(7.33,E-.05,-.28,.0,2.82,2.86,'timber');box(7.75,E-.06,-.28,-.1,2.6,2.82,'plank');fl(B,7.3,K0,2.85,'floor');fl(B,E,2.85,K1,'floor');
fl(B,E,K1,Z3,'panel');box(G,B,-.41,-.36,Z4,Z5,'conc');
fl(0,A,Z1,Z2,'panel');
function eight(x,z){ // 八畳の敷き方(写真どおり、奥と手前に横二枚ずつ)
  const t=(cx,cz,h)=>{const g=new THREE.BoxGeometry(.905,.05,1.815);put(g,'tatami',x+cx,-.024,z+cz,0,h?PI/2:0,0)};
  box(x,x+A,-.09,-.05,z,z+A,'found');
  for(const q of[.455,3.185])for(const p of[.91,2.73])t(p,q,1);t(.455,1.82);t(3.185,1.82);t(1.82,1.365,1);t(1.82,2.275,1)}
eight(0,Z2);eight(0,Z3);eight(B,Z3);
// 奥の外壁
wall('x',0,0,A,['metal','sand'],[[.35,1.45,.95,1.75],[1.6,2.7,.95,1.75],[.45,1.45,.04,.26]],{low:[null,null],rail:1.8});
slab('x',0,.05,.056,1.55,A,0,.9,'mosaic');win('x',0,.35,1.45,.95,1.75);win('x',0,1.6,2.7,.95,1.75);win('x',0,.45,1.45,.04,.26);
wall('x',0,A,B,['metal','sand'],[[3.72,4.47,1.05,1.8]],{rail:1.82});win('x',0,3.72,4.47,1.05,1.8);slab('x',0,.05,.058,A,B,0,1.02,'steel');
wall('x',0,B,L1,['cream','cream'],[[4.7,5.5,.95,1.75]],{low:[null,'mint'],rail:1.8});win('x',0,4.7,5.5,.95,1.75);
wall('x',0,L1,L2,['cream','cream'],[[5.7,6.62,.95,1.75]],{low:[null,'mint'],rail:1.8});win('x',0,5.7,6.62,.95,1.75);
wall('x',0,L2,E,['cream','cream'],[[6.9,8.05,1,1.75]],{low:[null,'pink'],lowH:.98,rail:1.8,y0:-.1});win('x',0,6.9,8.05,1,1.75);
// 左の外壁
wall('z',0,0,Z1,['metal','sand'],[],{low:[null,'mosaic'],lowH:.18});wall('z',0,Z1,Z2,['metal','redbrown']);
wall('z',0,Z2,Z3,['cream','green'],[[2.3,5.5,.7,1.8]]);win('z',0,2.3,5.5,.7,1.8,4);
wall('z',0,Z3,Z4,['cream','green'],[[6.85,9.25,.7,1.8]]);win('z',0,6.85,9.25,.7,1.8);
wall('z',0,Z4,Z5,['cream','sand']);
// 縁側と玄関の正面
wall('x',Z5,0,G,['cream','cream'],[[.08,2.6,0,1.82],[.08,2.6,1.92,2.25]],{rail:1.83});
{const a=.08,b=2.6,m=(a+b)/2;frame('x',Z5,a,b,0,1.82,.05,'alu',.05);for(const[p,q,o]of[[a,m+.03,-.018],[m-.03,b,.018]]){frame('x',Z5+o,p,q,.02,1.8,.045,'alu',.013);slab('x',Z5+o,-.014,.014,p,q,.78,.83,'alu');slab('x',Z5+o,-.004,.004,p,q,.83,1.78,'glass');slab('x',Z5+o,-.004,.004,p,q,.05,.78,'frost')}win('x',Z5,a,b,1.92,2.25)}
wall('x',Z5,G,B,['cream','cream'],[[2.9,4.48,-.4,1.78],[2.9,4.48,1.85,2.25]],{y0:-.4,rail:1.78});
{const a=2.9,b=4.48,m=3.69;for(const[p,q,o]of[[a,m+.03,-.018],[m-.03,b,.018]]){frame('x',Z5+o,p,q,-.38,1.78,.06,'alu',.016);slab('x',Z5+o,-.004,.004,p,q,-.35,1.75,'frost');slab('x',Z5+o,-.016,.016,p,q,.62,.67,'alu');for(const s of(p===a?[.12,.2,.28]:[.5,.58,.66]))slab('x',Z5+o,.0,.022,p+s,p+s+.02,-.35,1.75,'alu')}win('x',Z5,a,b,1.85,2.25)}
wall('z',G,Z4,Z5,['sand','sand'],[],{y0:-.4});
wall('z',B,Z4,Z5,['sand','cream'],[[9.95,10.25,.5,1.75]],{y0:-.4,low:[null,'black'],lowH:.3});win('z',B,9.95,10.25,.5,1.75,1);
slab('z',B,-.085,-.06,9.5,10.0,-.05,1.75,'timber2');slab('z',B,-.09,-.084,9.55,9.95,0,1.7,'steel');
// 和室の仕切り
wall('x',Z1,0,1.82,['sand','redbrown']);wall('x',Z1,1.82,A,['sand','panel']);
wall('z',1.82,Z1,Z2,['redbrown','panel']);
wall('x',Z2,0,1.82,['redbrown','green'],[[.05,1.77,0,2.08]],{rail:2.08});
wall('x',Z2,1.82,A,['panel','green'],[[1.9,3.58,0,1.82],[1.9,3.58,1.95,2.4]],{rail:1.84});
wall('x',Z3,0,A,['green','green'],[[.05,3.59,0,1.83],[.25,1.7,2.02,2.4],[1.94,3.39,2.02,2.4]]);
for(const a of[.25,1.94])slab('x',Z3,-.014,.014,a,a+1.45,2.02,2.4,'ranma',{fit:1});
fusuma('x',Z3-.02,.05,.94,'fPine');fusuma('x',Z3+.02,2.7,3.59,'fPine');
wall('x',Z4,0,G,['green','sand'],[[.05,2.68,0,1.83]]);wall('x',Z4,G,A,['green','sand'],[],{y0:-.4});
shoji('x',Z4,.05,.9);shoji('x',Z4,1.83,2.68);
// 廊下の両側
wall('z',A,0,Z1,['sand','sand'],[[.35,1.05,0,1.82]]);slab('z',A,-.02,.02,.35,1.05,0,1.82,'panel');ball('steel',A+.05,.9,.95,.025);
wall('z',A,Z1,Z2,['panel','sand']);
wall('z',A,Z2,Z3,['green','sand'],[[3.9,5.62,0,1.83]]);shoji('z',A,4.76,5.62,{c:2,r:5});
wall('z',A,Z3,Z4,['green','sand'],[[5.9,9.3,0,1.83]]);shoji('z',A,5.9,6.76);shoji('z',A,8.44,9.3);
wall('z',B,0,K0,['sand','cream'],[[.9,1.72,0,1.83]],{low:[null,'mint']});
wall('z',B,K0,K1,['sand','sand'],[[2.7,4.5,0,1.83]],{low:[null,'mint']});gdoor('z',B,2.7,3.6);gdoor('z',B+.03,2.95,3.85);
wall('z',B,K1,Z3,['sand','panel']);
wall('z',B,Z3,Z4,['sand','sand'],[[5.88,7.62,0,1.83]]);shoji('z',B,6.76,7.62);
// 水まわり
wall('x',K0,B,L1,['cream','sand'],[],{low:['mint','mint']});wall('x',K0,L1,L2,['cream','sand'],[],{low:['mint','mint']});
wall('x',N0,L2,E,['cream','sand'],[],{low:['pink',null],lowH:.98,y0:-.1,rail:1.9});
wall('x',K0,L2,E,['sand','sand'],[[7.12,8.12,.84,1.86]],{low:[null,'mint'],y0:-.28});
box(7.09,E-.05,-.28,.79,K0+.05,K0+.065,'dark');for(const x of[7.42,7.76])box(x-.004,x+.004,-.26,.74,K0+.062,K0+.072,'timber');
box(7.02,7.12,-.28,H,K0-.07,K0+.09,'timber');box(7.09,E-.05,.785,.852,N0+.05,K0+.1,'tabletop');box(L2+.05,7.09,-.1,H,N0+.05,K0-.05,'sand');box(7.09,7.12,.84,1.86,N0+.05,K0,'sand');box(7.09,E,1.9,1.93,N0+.05,K0,'white');
box(7.12,E-.05,1.84,1.9,N0+.05,N0+.09,'timber');box(7.12,7.16,.84,1.86,N0+.05,N0+.09,'timber');box(E-.09,E-.05,.84,1.86,N0+.05,N0+.09,'redbrown');box(7.02,E,1.86,1.97,K0+.05,K0+.09,'timber');
for(const[y0,y1,k,x]of[[1.6,1.7,'ivory',.024],[1.37,1.59,'lobster',.032],[1.12,1.36,'lobster',.032],[.86,1.09,'boards',.028]])box(7.07-x,7.07+x,y0,y1,K0+.09,K0+.093,k);for(const y of[1.48,1.24])cyl('mint',7.07,y,K0+.094,.02,.002,{rx:PI/2});
wall('z',L1,0,K0,['cream','cream'],[[.85,1.65,0,1.82]],{low:['mint','mint']});gdoor('z',L1,.85,1.65,[.8,1.2]);
wall('z',L2,0,K0,['cream','cream'],[[.36,1.16,0,1.82]],{low:['mint','pink'],lowH:.9});gdoor('z',L2,.36,1.16,[.65,1.2]);
// 右の外壁
wall('z',E,0,N0,['cream','cream'],[],{low:['pink',null],lowH:.98,y0:-.1});wall('z',E,N0,K0,['sand','cream'],[[1.36,1.76,.9,1.8]],{y0:-.1,rail:0});win('z',E,1.36,1.76,.9,1.8,1);
wall('z',E,K0,K1,['sand','cream'],[[2.1,2.8,-.28,1.72],[2.98,4.72,1,1.8]],{y0:-.3,rail:0});
slab('z',E,-.02,.02,2.12,2.78,-.27,1.7,'alu');for(let i=0;i<22;i++)slab('z',E,-.023,-.02,2.14+i*.029,2.143+i*.029,-.25,1.68,'steel');cyl('steel',E-.045,.72,2.7,.014,.05,{rz:PI/2});ball('steel',E-.075,.72,2.7,.03);frame('z',E,2.1,2.8,-.28,1.72,.025,'alu',.03);
for(const z of[1.92,2.02])box(E-.1,E-.03,-.28,1.7,z,z+.05,'timber2');box(E-.05,E-.02,-.28,1.7,1.9,2.1,'dark');box(E-.12,E-.05,1.72,1.8,1.88,2.84,'timber');box(E-.1,E-.05,1.8,1.9,1.88,2.84,'redbrown');box(E-.13,E-.05,-.28,H,2.84,2.93,'timber');
box(E-.1,E-.05,1.95,2.2,2.42,2.82,'dark');box(E-.105,E-.1,1.98,2.06,2.6,2.67,'alu');box(E-.105,E-.1,2.1,2.13,2.58,2.66,'ivory');
win('z',E+.22,2.98,4.72,1,1.8,2,'glass');box(E,E+.24,.94,1,2.95,4.75,'steel');box(E,E+.26,1.8,1.86,2.92,4.78,'timber');for(const z of[2.96,4.73])box(E,E+.24,1,1.8,z-.02,z+.02,'ivory');
box(E-.055,E-.05,1.86,H,2.95,K1,'ivory');
wall('z',E,K1,Z3,['panel','cream']);
wall('z',E,Z3,Z4,['sand','cream'],[[5.95,8.4,.92,1.75]],{low:['ivory',null],lowH:.88,rail:1.8});win('z',E,5.95,8.4,.92,1.75,4);for(const z of[5.9,7.15,8.45])box(E-.065,E-.05,0,.9,z-.03,z+.03,'timber2');box(E-.075,E-.05,.86,.92,5.8,8.5,'timber');
// 台所と寝室のあいだの収納
wall('x',K1,B,E,['sand','panel'],[[4.7,6.2,.86,1.75]],{low:['mint',null]});gdoor2(K1,4.7,5.3);gdoor2(Z3-.1,4.65,5.5);
function gdoor2(z,a,b){frame('x',z,a,b,.88,1.74,.05,'timber2',.014);slab('x',z,-.005,.005,a,b,.9,1.72,'slats')}
wall('x',Z3,B,E,['panel','sand'],[[4.63,6.3,0,1.82],[6.44,8.1,0,1.82]]);box(6.3,6.44,0,1.9,Z3-.08,Z3+.08,'timber2');
wall('z',6.37,K1,Z3,['ivory','panel']);
box(4.6,6.33,.78,.86,K1+.05,Z3,'timber');box(4.6,6.33,1.3,1.34,Z3-.35,Z3-.1,'timber');box(4.6,6.33,.4,.43,K1+.05,Z3-.05,'boards');box(6.42,8.14,.76,.84,K1+.05,Z3-.05,'boards');
slab('x',Z3-.03,-.012,.012,5.46,6.3,0,.78,'panel');cyl('dark',6.18,.35,Z3-.012,.03,.01,{rx:PI/2});fusuma('x',Z3-.03,7.24,8.1,'fFlower');
// 押し入れ(三の間)
box(1.87,A-.05,.74,.82,Z1+.05,Z2-.05,'boards');box(1.87,A-.05,1.83,1.9,Z1+.05,Z2,'boards');fusuma('x',Z2-.02,2.3,3.15,'fGrass');fusuma('x',Z2-.02,2.74,3.58,'fPink',1.95,2.4);
// 寝室の出窓
wall('x',Z4,B,E,['sand','cream'],[[4.72,8.02,0,1.86]]);
box(4.72,8.02,-.05,0,Z4,9.88,'panel');box(4.68,8.06,.44,.5,Z4-.03,9.9,'redbrown');box(4.68,8.06,1.84,1.9,Z4-.03,9.95,'timber');for(const x of[4.7,8.04])box(x-.02,x+.02,-.05,1.86,Z4,9.9,'redbrown');
win('x',9.88,4.72,8.02,.52,1.84,4);box(4.68,8.06,-.1,.46,9.86,9.92,'slat');box(4.68,8.06,.44,.5,9.92,9.95,'ridge');
for(const[a,b]of[[4.74,5.56],[7.2,8.0]])box(a,b,0,.44,Z4+.02,Z4+.05,'panel');box(6.34,6.42,0,.44,Z4,Z4+.06,'timber2');
// 柱
for(const[x,z]of[[0,0],[A,0],[B,0],[E,0],[0,Z1],[A,Z1],[0,Z2],[A,Z2],[0,Z3],[A,Z3],[B,Z3],[E,Z3],[0,Z4],[A,Z4],[B,Z4],[E,Z4],[B,K0],[E,K0],[B,K1],[E,K1],[0,Z5],[G,Z5],[B,Z5],[L1,0],[L2,0],[G,Z4]])post(x,z);
flush(house);

// ---------- 動かない設備と骨の棚 ----------
CL='f';
// 床の間
box(.05,1.77,0,.12,Z1+.05,Z2+.02,'redbrown');box(.05,1.77,0,.125,Z2,Z2+.05,'timber2');
{const pts=[];for(let i=0;i<=24;i++)pts.push(new THREE.Vector2(.062+.012*Math.sin(i*2.1)+.006*R(),i*H/24));put(new THREE.LatheGeometry(pts,14),'timber2',1.82,0,Z2+.03);for(let i=0;i<70;i++){const t=R()*PI*2;ball('timber2',1.82+Math.cos(t)*.055,.3+R()*2.1,Z2+.03+Math.sin(t)*.055,.022,.034,.022)}}
const Y=.12;
function crate(x0,x1,y0,y1,z0=1.3,z1=1.62,mid){const t=.018;box(x0,x0+t,y0,y1,z0,z1,'plank');box(x1-t,x1,y0,y1,z0,z1,'plank');box(x0,x1,y0,y0+t,z0,z1,'plank',{turn:1});box(x0,x1,y1-t,y1,z0,z1,'plank',{turn:1});box(x0,x1,y0,y1,z0,z0+.012,'plank');if(mid){for(let i=1;i<4;i++)box(x0+(x1-x0)*i/4-.005,x0+(x1-x0)*i/4+.005,y0,y1,z0,z1,'plank');box(x0,x1,(y0+y1)/2-.005,(y0+y1)/2+.005,z0,z1,'plank')}}
function at(x,y,z,s,ry,rx,f){const old=base;base=old.clone().multiply(new THREE.Matrix4().compose(new V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,0,'YXZ')),new V(s,s,s)));f();base=old}
// 骨を置く: 種類, 位置, 実寸の長さ, 向き(ry 左右, rx うつむき)
const bone=(k,x,y,z,l,ry=0,rx=0,n=34)=>at(x,y,z,l,ry,rx,()=>put(Bones.make(k,n),'skin',0,0,0));
function antlers(c,big,tip){for(const q of[-1,1]){const A=(p,r,e)=>tube(c,p.map(([x,y,z])=>[q*x,z+.092,-y+.0]),r,e);
  put(new THREE.TorusGeometry(.0125,.0045,7,14),c,q*.029,.091,-.062);
  A([[.028,.058,0],[.055,.15*big,.012],[.115,.28*big,.0],[.13,.42*big,.03],[.105,.56*big,.05]],.0125,.0025);
  A([[.037,.088,.004],[.05,.12,.05],[.04,.19,.08]],.009,.0022);A([[.095,.23*big,0],[.075,.3*big,.05],[.07,.36*big,.07]],.0088,.0022);A([[.13,.4*big,.025],[.17,.48*big,.0],[.185,.55*big,.0]],.0082,.0022)}}
const deer=(x,y,z,s,ry,rx,c,big)=>at(x,y,z,s,ry,rx,()=>{put(Bones.make('deer',54),'skin',0,0,0,0,0,0,.28);antlers(c,big)});
const femur=(x,y,z,l,ry,rx)=>bone('femur',x,y,z,l,ry,rx,26);
const xs=[.14,.76,.78,1.1,1.12,1.74],top=Y+1.4;
for(let i=0;i<4;i++)crate(xs[4],xs[5],Y+.13+i*.31,Y+.43+i*.31);
for(let i=0;i<3;i++)crate(xs[0],xs[1],Y+.13+i*.31,Y+.43+i*.31);
for(let i=0;i<2;i++)crate(xs[2],xs[3],Y+.17+i*.62,Y+.78+i*.62);
box(xs[0],xs[1],Y,Y+.13,1.3,1.62,'plank',{turn:1});box(xs[2],xs[3],Y,Y+.17,1.3,1.62,'plank',{turn:1});box(xs[4],xs[5],Y,Y+.13,1.3,1.62,'plank',{turn:1});
// 仕切りの細かい標本箱(左の棚の上、奥)
{const a=.16,b=.74,y=Y+1.06,h=.36;box(a,b,y,y+h,1.29,1.3,'redbrown');for(let i=0;i<=6;i++)box(a+(b-a)*i/6-.005,a+(b-a)*i/6+.005,y,y+h,1.3,1.35,'tray');for(let i=0;i<=4;i++)box(a,b,y+h*i/4-.005,y+h*i/4+.005,1.3,1.35,'tray')}
// 手前の木箱
for(const[a,b]of[[.1,.86],[.88,1.75]]){box(a,b,Y,Y+.13,1.99,2.01,'plank',{turn:1});box(a,a+.018,Y,Y+.13,1.64,2,'plank');box(b-.018,b,Y,Y+.13,1.64,2,'plank');box(a,b,Y,Y+.02,1.64,2,'plank')}
const sh=(c,i)=>Y+.13+.02+i*.31;
// 左の列: 上に下あごの骨と小さな背骨、長い頭骨、小さな頭骨と骨盤
bone('jaw',.36,Y+1.06,1.45,.3,1.35);bone('jaw',.55,Y+1.06,1.52,.26,1.1);
for(let k=0;k<9;k++)bone('vert',.2+k*.052,Y+1.06,1.585,.13,PI/2+R()*.3-.15,0,18);
bone('boar',.44,sh(0,2),1.46,.4,1.5,0,46);for(let k=0;k<8;k++)bone('vert',.24+k*.05,sh(0,2),1.585,.12,PI/2+R()*.5-.25,0,18);
bone('fox',.24,sh(0,1),1.52,.2,.25,0,40);bone('fox',.36,sh(0,1),1.55,.13,-.2);bone('fox',.44,sh(0,1),1.56,.11,.4);bone('pelvis',.61,sh(0,1)+.02,1.46,.26,.5,-.5);
bone('boar',.38,sh(0,0),1.47,.32,1.2,0,40);bone('pelvis',.62,sh(0,0)+.02,1.48,.24,-.4,-.3);
// 真ん中の縦長の箱: 角のあるシカ、背骨、太い骨
deer(.95,Y+.93,1.48,.95,.12,.9,'bone2',.74);
for(let k=0;k<9;k++)bone('vert',.83+k*.022,Y+.81,1.55+Math.sin(k*.5)*.03,.06,PI/2,0,16);bone('vert',1.04,Y+.81,1.54,.12,.5,0,18);bone('vert',1.05,Y+.81,1.46,.12,1.6,0,18);
femur(.88,Y+.44,1.45,.46,.2,1.45);femur(.96,Y+.42,1.43,.42,-.3,1.5);femur(1.03,Y+.4,1.46,.4,.5,1.42);
// 右の列
const row=(i,l)=>l.forEach(([k,x,z,q,ry,rx=0,n])=>bone(k,x,sh(1,i),z,q,ry,rx,n||38));
row(3,[['deer',1.23,1.47,.24,.5],['fox',1.19,1.57,.12,.3],['fox',1.37,1.46,.19,-.1],['fox',1.47,1.42,.17,.5],['boar',1.55,1.48,.26,.75],['fox',1.44,1.57,.1,.2],['fox',1.67,1.55,.15,.9]]);
row(2,[['deer',1.24,1.47,.24,.6],['femur',1.16,1.55,.16,.3],['boar',1.41,1.45,.25,.4],['jaw',1.51,1.55,.15,.8],['deer',1.63,1.48,.22,.5],['fox',1.4,1.57,.1,-.4]]);
row(1,[['fox',1.21,1.52,.2,.1],['fox',1.34,1.52,.19,-.15],['fox',1.46,1.52,.18,.2],['fox',1.58,1.52,.19,0],['fox',1.68,1.5,.16,-.3]]);
row(0,[['boar',1.27,1.46,.27,.5],['fox',1.42,1.54,.17,.2],['fox',1.53,1.54,.16,-.2],['deer',1.64,1.47,.22,.3]]);
for(const[x,y,z,q,k]of[[1.31,sh(1,3)+.045,1.38,.045,'float'],[1.49,sh(1,3)+.035,1.56,.032,'float'],[1.52,sh(1,2)+.035,1.42,.035,'float'],[1.56,sh(1,2)+.03,1.57,.028,'float'],[1.69,sh(1,3)+.05,1.41,.048,'jaguar'],[1.7,sh(1,2)+.05,1.38,.048,'jaguar']]){ball(k,x,y,z,q,q*1.05,q);if(k==='jaguar')for(let i=0;i<26;i++){const t=R()*PI*2,h=R()*2-1,c=Math.sqrt(1-h*h);ball('horn',x+Math.cos(t)*c*q*.9,y+h*q*.95,z+Math.sin(t)*c*q*.9,q*.17)}}
// いちばん上: 黒い角のウシの頭骨(鼻先は右)
at(1.33,Y+1.36,1.46,.5,1.45,0,()=>{put(Bones.make('cow',54),'skin',0,0,0);for(const q of[-1,1])tube('horn',[[q*.09,.25,-.34],[q*.2,.34,-.4],[q*.27,.5,-.52],[q*.24,.66,-.7],[q*.16,.7,-.84]],.062,.012)});
bone('deer',1.63,Y+1.36,1.5,.2,1.2,0,40);
// すきまを小さな骨で埋める(写真では、どの段もぎっしり)
for(const[c,i]of[[0,1],[0,0],[1,3],[1,2],[1,1],[1,0]])for(let k=0;k<7;k++){const x=(c?1.18:.2)+k*.083,t=k%7;bone(t===2||t===5?'vert':t===3?'jaw':'fox',x,sh(c,i),1.585+R()*.012,t===3?.11:t===2||t===5?.12:.075+R()*.035,R()*1.4-.7,0,20)}
for(let k=0;k<5;k++)bone(k%2?'boar':'fox',.23+k*.1,sh(0,1),1.4,.17+R()*.05,R()-.5,0,30);for(let k=0;k<4;k++)bone(k%2?'fox':'deer',1.2+k*.14,sh(1,1),1.4,.2,R()-.5,0,34);
// 手前の箱の骨
for(const[k,x,z,l,ry,rx]of[['pelvis',.28,1.8,.3,.5,-.5],['femur',.5,1.82,.36,1.2,.12],['femur',.62,1.76,.32,1.9,-.1],['vert',.42,1.9,.1,.4,0],['vert',.55,1.92,.1,1.4,0],['vert',.68,1.9,.09,2.2,.3],['jaw',.72,1.8,.26,.3,0],['femur',1.0,1.8,.36,1.3,.1],['pelvis',1.2,1.78,.28,-.4,-.4],['femur',1.45,1.84,.34,1.7,.08],['femur',1.55,1.76,.36,1.35,-.1],['vert',1.12,1.93,.1,.2,0],['vert',1.3,1.92,.1,1.1,0],['jaw',1.62,1.84,.24,-.6,0],['vert',1.42,1.94,.09,2,.2]])bone(k,x,Y+.06,z,l,ry,rx,k==='vert'?16:30);
deer(.4,Y+.27,1.98,1,.18,1.02,'antler',1);deer(1.48,Y+.27,1.98,1,-.18,1.02,'antler',1);
// 猫(写真の、棚の上の指定席)
at(.93,top+.01,1.5,.36,-.45,0,()=>{put(Bones.make('cat',64),'skin',0,0,0);for(const q of[-1,1]){ball('catEye',q*.043,.785,.172,.021,.02,.014);ball('horn',q*.044,.785,.185,.006,.016,.004)}});
// 窓ぎわの木箱(中にも骨)、ジョイントマット、赤い箱、敷物
at(.27,0,2.72,1,PI/2,0,()=>{for(let i=0;i<2;i++)crate(-.33,.33,.02+i*.32,.33+i*.32,-.17,.17)});
bone('pelvis',.27,.4,2.86,.3,1.2,-.3);bone('pelvis',.28,.4,2.6,.26,1.9,-.2);bone('vert',.34,.37,2.73,.12,1.2,0,18);for(let k=0;k<4;k++)femur(.22+k*.035,.07+k*.022,2.7+k*.02,.42,.1*k-.1,0);
for(let i=0;i<4;i++)for(let k=0;k<2;k++)box(.06+k*.32,.38+k*.32,0,.012,2.36+i*.32,2.68+i*.32,(i+k)%2?'dark':'white');
box(.1,.5,.012,.3,3.16,3.72,'red');box(.08,.52,.3,.34,3.13,3.75,'plank');bone('vert',.26,.34,3.3,.09,.4,0,16);bone('vert',.34,.34,3.52,.09,1.4,0,16);
box(.75,3.35,0,.012,2.75,5.45,'rug',{fit:1});
// トイレ
{const x=.5,z=.62;ball('toilet',x+.28,.27,z,.24,.15,.19);cyl('toilet',x+.24,.13,z,.12,.27,{r2:.15});cyl('white',x+.29,.43,z,.21,.03,{n:28});box(.08,.29,.38,.78,z-.23,z+.23,'toilet');box(.07,.3,.78,.81,z-.24,z+.24,'white');cyl('steel',.18,.87,z,.01,.13);box(.291,.294,.46,.68,z-.12,z+.12,'white');cyl('timber2',1.1,.95,Z1-.09,.018,.6)}
// 洗面台
box(4.02,4.48,.72,.8,.06,.4,'white');put(new THREE.SphereGeometry(1,16,10),'tubin',4.27,.802,.25,0,0,0,.15,.012,.1);cyl('steel',4.36,.85,.12,.012,.1);cyl('dark',4.27,.6,.2,.018,.25);CL='c';box(3.75,4.4,1.86,1.93,.06,.14,'white');box(A+.05,B-.05,1.98,2.0,.05,.4,'white');CL='f';
// 洗濯機
box(4.68,5.42,.18,.22,.1,.82,'yellow');for(const x of[4.72,5.38])for(const z of[.14,.78])box(x-.02,x+.02,0,.18,z-.02,z+.02,'timber2');
box(4.78,5.32,.25,1.12,.14,.7,'white');box(4.78,5.32,1.12,1.17,.14,.5,'steel');box(4.8,5.3,1.12,1.15,.52,.69,'dark');box(4.8,5.3,.22,.25,.16,.68,'dark');
// お風呂
{const x0=7.35,x1=8.12,z0=.08,z1=1.02,s=new THREE.Shape(),rr=(p,a,b,c,d,r)=>{p.moveTo(a+r,b);p.lineTo(c-r,b);p.quadraticCurveTo(c,b,c,b+r);p.lineTo(c,d-r);p.quadraticCurveTo(c,d,c-r,d);p.lineTo(a+r,d);p.quadraticCurveTo(a,d,a,d-r);p.lineTo(a,b+r);p.quadraticCurveTo(a,b,a+r,b)};rr(s,x0,z0,x1,z1,.03);const h=new THREE.Path();rr(h,x0+.09,z0+.1,x1-.09,z1-.1,.13);s.holes.push(h);
 put(new THREE.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false,curveSegments:8}),'tub',0,.42,0,PI/2);box(x0+.03,x1-.03,-.08,-.04,z0+.03,z1-.03,'tubin');cyl('dark',x0+.25,-.035,z1-.25,.03,.01);
 cyl('steel',8.08,.75,1.08,.025,.16,{rz:PI/2});tube('steel',[[8.05,.74,1.08],[7.98,.68,1.02],[7.85,.6,.88]],.012);box(8.12,8.14,.72,.84,.5,.75,'ivory');tube('dark',[[8.08,.75,1.12],[8.06,.2,1.13],[8.08,1.2,1.15],[8.07,1.6,1.14]],.01);cyl('yellow',7.05,.02,1.05,.12,.2);}
// 台所
{const x=E-.62;box(x,E-.05,-.0,.06,2.92,4.76,'ivory');box(x-.02,E-.05,.06,.6,2.92,4.76,'white');box(x-.02,x,.6,.78,2.92,4.76,'white');box(x,E-.05,.6,.78,2.92,3.0,'white');box(x,E-.05,.6,.78,3.64,4.12,'white');box(x,E-.05,.6,.7,4.12,4.76,'white');const zs=[2.92,3.33,3.72,4.08,4.42,4.76];for(let i=0;i<5;i++){box(x-.026,x-.021,.08,i<2?.76:.6,zs[i]+.008,zs[i+1]-.008,'ivory');ball('timber2',x-.035,.55,zs[i]+(i%2?.06:.3),.016)}
 box(x-.027,x-.021,.63,.76,3.73,4.75,'ivory');box(x-.024,x-.02,.605,.62,3.72,4.76,'dark');for(const z of[4.3,4.5])cyl('dark',x-.035,.69,z,.035,.02,{rz:PI/2});
 box(x-.04,E-.05,.78,.82,2.9,3.02,'steel');box(x-.04,E-.05,.78,.82,3.62,4.12,'steel');box(x-.04,x+.09,.78,.82,3.02,3.62,'steel');box(E-.16,E-.05,.78,.82,3.02,3.62,'steel');box(x+.09,E-.16,.62,.64,3.02,3.62,'steel');box(x-.04,E-.05,.78,.82,4.68,4.78,'steel');box(x-.04,x+.08,.78,.82,4.12,4.68,'steel');box(E-.13,E-.05,.78,.82,4.12,4.68,'steel');box(x+.08,E-.13,.7,.72,4.12,4.68,'dark');
 box(E-.08,E+.0,.82,.96,2.9,4.76,'steel');box(E-.2,E-.02,1.2,1.68,3.66,4.02,'white');cyl('steel',E-.21,1.33,3.94,.035,.02,{rz:PI/2});box(E-.15,E-.07,1.68,H-.1,3.78,3.9,'ivory');tube('steel',[[E-.1,1.2,3.75],[E-.2,1.0,3.72],[E-.33,.98,3.6]],.013);
 CL='c';box(E-.12,E-.05,2.02,2.42,4.35,4.75,'white');cyl('vinyl',E-.125,2.22,4.55,.15,.01,{rz:PI/2,n:24});for(let i=0;i<5;i++)box2(i);function box2(i){const t=i*PI*2/5;put(new THREE.BoxGeometry(.012,.13,.06),'white',E-.135,2.22+Math.cos(t)*.075,4.55+Math.sin(t)*.075,t,0,0)}cyl('white',E-.14,2.22,4.55,.03,.03,{rz:PI/2});
 cyl('yellow',7.6,.56,K0+.075,.055,.02,{rx:PI/2,n:24});
 deer(7.62,1.03,1.5,.95,0,1.2,'antler2',.872);deer(7.62,1.52,1.55,1.05,PI,-1.45,'antler',1);
 CL='c';box(5.5,6.98,1.95,2.38,K0+.05,2.2,'cream');box(6.24,6.26,1.95,2.38,2.19,2.21,'dark');box(6.3,8.1,1.95,2.4,K1-.42,K1-.05,'panel');CL='f'}
// 寝室
CL='c';box(E-.27,E-.06,2.0,2.32,6.6,7.45,'ivory');box(E-.275,E-.26,2.04,2.07,6.64,7.4,'dark');for(let i=0;i<7;i++)box(E-.274,E-.27,2.11+i*.028,2.12+i*.028,6.62,7.43,'bone2');
CL='f';{const x=6.37,z=7.58;put(new THREE.SphereGeometry(.32,28,12,0,PI*2,0,PI/2),'lamp',x,1.72,z,0,0,0,1,.62,1);put(new THREE.TorusGeometry(.32,.018,8,32),'timber2',x,1.72,z,PI/2);cyl('dark',x,2.22,z,.008,.62);cyl('dark',x,2.5,z,.045,.08)}CL='f';
// 玄関
box(G,B-.05,-.4,-.2,Z4+.02,Z4+.32,'timber2');box(G,B-.05,-.2,-.17,Z4+.02,Z4+.35,'redbrown');
{const x=G+.07;box(x,x+.36,-.2,.72,9.78,10.24,'dark');box(x-.0,x+.4,.72,.76,9.74,10.26,'timber');box(x+.355,x+.37,-.16,.68,9.78,10.0,'panel');for(const y of[.1,.38])box(x+.02,x+.365,y,y+.02,10.0,10.23,'timber2');[['vinyl',9.85,.3],['white',9.95,.2],['ridge',10.05,.22],['lobster',10.17,.16]].forEach(([k,z,h])=>cyl(k,x+.2,.76+h/2,z,.04,h));
 box(3.2,3.62,-.17,.1,Z4+.06,Z4+.3,'boards');box(3.22,3.6,.095,.102,Z4+.08,Z4+.28,'timber2');
 for(let i=0;i<4;i++){cyl('navy',3.27,-.2,9.83+i*.1,.045,.32);ball('navy',3.31,-.33,9.83+i*.1,.08,.035,.043)}
 for(const p of[4.02,4.12]){ball('sandal',p,-.335,9.92,.042,.026,.1)}
 for(const p of[4.25,4.36]){ball('lobster',p,-.34,9.96,.043,.02,.1);ball('lobster',p,-.315,9.94,.045,.03,.05);for(const q of[-1,0,1])ball('lobster',p+q*.022,-.335,9.84,.016,.008,.03,0,-q*.4);for(const q of[-1,1])ball('lobster',p+q*.045,-.33,9.99,.014,.012,.035)}}
// 廊下の猫のごはん台
box(4.3,4.47,0,.08,7.95,8.2,'boards');for(const z of[8.01,8.14])cyl('white',4.385,.1,z,.045,.04,{r2:.055});
// 机とこたつ
put(new THREE.CylinderGeometry(1,1,.04,48),'tabletop',2.15,.68,3.95,0,0,0,.82,1,.48);for(const x of[1.7,2.6]){box(x-.03,x+.03,.05,.66,3.87,4.03,'tabletop');box(x-.04,x+.04,.012,.06,3.65,4.25,'tabletop')}box(1.7,2.6,.28,.36,3.92,3.98,'tabletop');
at(1.75,0,4.72,1,2.9,0,()=>{for(const x of[-.2,.2]){box(x-.02,x+.02,.012,.42,-.2,-.16,'tabletop');box(x-.02,x+.02,.012,.68,.16,.2,'tabletop')}put(new THREE.BoxGeometry(.44,.06,.42),'seat',0,.43,0);box(-.22,.22,.36,.4,-.21,.21,'tabletop');box(-.06,-.03,.44,.68,.17,.19,'tabletop');box(.03,.06,.44,.68,.17,.19,'tabletop');put(new THREE.TorusGeometry(.22,.026,8,20,PI),'tabletop',0,.7,0,PI/2)});
{const g=new THREE.CylinderGeometry(.72,1.02,.34,4,1);put(g,'kotatsu',1.72,.17,7.55,0,PI/4,0,1.1,1,.85);box(1.16,2.28,.34,.385,7.12,7.98,'desk')}
flush(stuff);

// ---------- 庭と外まわり ----------
{const g=new THREE.CylinderGeometry(10.4,10.5,.35,96);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i),p.getZ(i));put(g,'grass',4.1,GY-.175,5.6)}
box(-.6,E+.6,GY,GY+.012,Z5+.1,12.2,'gravel');
// 窓の前から玄関まで続くコンクリートのテラス
box(-.2,B+.22,GY,GY+.12,Z5+.05,T1,'conc');box(3.05,4.35,GY+.12,GY+.135,10.55,11.1,'dark');for(const x of[1.35,2.8])box(x-.004,x+.004,GY+.118,GY+.122,Z5+.06,T1-.01,'found');
for(const[x,z,a,b]of[[3.5,12.0,.3,.2],[4.35,12.1,.2,.15]])cyl('conc',x,GY+.03,z,1,.05,{n:9}),bag[Object.keys(bag).find(k=>/^conc/.test(k))].at(-1).translate(-x,0,-z).scale(a,1,b).translate(x,0,z);
CL='c';
for(let i=0;i<8;i++)put(new THREE.BoxGeometry(.05,.075,1.45),'ivory',.02+i*.38,2.2,Z5+.72,.2);
for(const z of[.28,.72,1.16])box(-.2,G+.02,2.24+(.72-z)*.203,2.275+(.72-z)*.203,Z5+z-.02,Z5+z+.02,'timber');
box(-.25,G+.03,1.94,2.07,Z5+1.02,Z5+1.09,'ivory');for(let i=0;i<16;i++){const x=-.2+R()*2.75,y=1.95+R()*.08;box(x,x+.05+R()*.14,y,y+.012+R()*.03,Z5+1.09,Z5+1.093,'timber2')}
box(-.12,-.04,GY+.12,1.95,Z5+1.02,Z5+1.1,'timber');cyl('redbrown',-.02,.78,Z5+1.16,.03,2.36);cyl('redbrown',1.24,2.03,Z5+1.45,.04,3.05,{rz:PI/2});tube('redbrown',[[-.2,2.02,Z5+1.45],[-.12,1.97,Z5+1.32],[-.02,1.93,Z5+1.16]],.028);
box(G-.1,2.87,GY+.12,2.3,Z5+.045,Z5+.12,'cream');
// 郵便受け
box(2.62,2.92,.72,.98,Z5+.12,Z5+.25,'steel');box(2.64,2.9,.88,.9,Z5+.25,Z5+.254,'dark');box(2.66,2.74,.75,.78,Z5+.25,Z5+.254,'dark');box(2.8,2.88,.75,.78,Z5+.25,Z5+.254,'dark');
// 玄関の右: 紺タイルの低い壁と白い縦格子
{const x0=B+.04,x1=B+.14,z0=Z5+.05,z1=Z5+.95,y0=GY+.12,y1=.32;box(x0,x1,y0,y1,z0,z1,'navy');box(x0-.01,x1+.01,y1,y1+.03,z0,z1+.01,'ivory');
 for(let i=1;i<14;i++){const y=y0+i*.05;box(x0-.002,x1+.002,y-.002,y+.002,z0,z1+.002,'found');for(let k=0;k<5;k++){const z=z0+.05+(i%2)*.09+k*.18;box(x0-.002,x1+.002,y-.05,y,z-.002,z+.002,'found')}}
 for(let i=0;i<7;i++)box(x0+.02,x1-.02,y1+.03,1.76,z0+.06+i*.13,z0+.1+i*.13,'ivory');box(x0,x1,1.76,1.82,z0,z1,'ivory');cyl('redbrown',B+.09,.78,z1+.07,.03,2.34)}
CL='f';
box(E+.1,E+.5,GY,GY+.03,1.5,2.5,'conc');for(const z of[1.35,1.72]){cyl('gas',E+.32,-.02,z,.15,.9);ball('gas',E+.32,.43,z,.15,.09,.15);cyl('dark',E+.32,.54,z,.05,.08)}
box(E,E+.35,GY,-.3,2.0,2.7,'conc');
{const x0=6.05,x1=6.95;box(x0,x1,-.05,0,-.68,-.12,'bluetile');for(const[a,b,c,d]of[[x0,x1,-.72,-.66],[x0,x1,-.14,-.08],[x0,x0+.06,-.72,-.08],[x1-.06,x1,-.72,-.08]])box(a,b,-.05,.2,c,d,'bluetile');for(const x of[x0+.1,x1-.25])box(x,x+.15,GY,-.05,-.6,-.2,'conc')}
box(7.25,7.7,.05,.72,-.28,-.06,'white');box(7.4,7.55,.62,.66,-.286,-.28,'dark');cyl('gas',5.4,.2,-.12,.045,5.2,{rz:PI/2});
// 納屋
{const x0=.2,x1=2.9,z0=-2.1,z1=-.75;box(x0,x1,GY,1.65,z0,z1,'shed');for(let i=0;i<18;i++){const x=x0+.05+i*.152;box(x,x+.03,GY,1.65,z1,z1+.015,'shedroof');box(x,x+.03,GY,1.65,z0-.015,z0,'shedroof')}put(new THREE.BoxGeometry(3.1,.05,1.8),'shedroof',(x0+x1)/2,1.78,(z0+z1)/2,.16);box(1.1,1.95,GY,1.3,z1+.01,z1+.04,'ridge');box(1.82,1.87,.35,.5,z1+.04,z1+.07,'dark')}
// 松と椿
function needle(x,y,z,s){for(let c=0;c<9;c++){const q=c*2.4,d=s*.2*Math.sqrt(c),cx=x+Math.cos(q)*d,cz=z+Math.sin(q)*d,cy=y+(1-d/s)*.16*s;ball('leaf',cx,cy-.04,cz,.17*s,.09*s,.17*s);
  for(let i=0;i<20;i++){const t=R()*PI*2,l=R()*1.25,g=new THREE.ConeGeometry(.012,.3*s,3);g.translate(0,.15*s,0);put(g,i%2?'leaf':'leaf2',cx,cy,cz,Math.sin(t)*l,0,-Math.cos(t)*l)}}}
tube('bark',[[-.9,GY,12.9],[-.6,.3,12.8],[-1.15,1.2,13],[-.7,2.1,12.8],[-.95,2.9,12.9]],.15,.06);
for(const[a,b]of[[[-.65,.6,12.8],[.3,1.15,12.9]],[[-1.1,1.2,13],[-2,1.6,13.2]],[[-.8,1.9,12.8],[.05,2.35,12.6]],[[-.9,1.5,12.9],[-1.0,1.95,12.0]]]){tube('bark',[a,[(a[0]+b[0])/2,(a[1]+b[1])/2+.1,(a[2]+b[2])/2],b],.06,.03);needle(b[0],b[1]+.08,b[2],.62)}needle(-.95,3.0,12.9,.7);needle(-.45,1.5,13.5,.5);
cyl('bark',-2.9,.1,11.2,.08,1.2);for(let i=0;i<34;i++){const x=-2.9+(R()-.5)*1.5,y=.8+R()*1.7,z=11.2+(R()-.5)*1.5,q=.24+R()*.14;ball(i%3?'camellia':'leaf',x,y,z,q);for(let k=0;k<5;k++){const t=R()*PI*2,h=R()*1.2-.2,c=Math.cos(h);ball(k<2?'flower':'leaf2',x+Math.cos(t)*c*q,y+Math.sin(h)*q,z+Math.sin(t)*c*q,k<2?.05:.09)}}
flush(yard);

// ---------- 屋根(切り替え) ----------
function slope(x,y,z,w,l,rx,ry){const g=new THREE.BoxGeometry(w,.09,l),u=g.attributes.uv;for(let i=8;i<12;i++)u.setXY(i,u.getX(i)*w,u.getY(i)*l);const o=base;base=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);put(g,'kawara',0,0,0,rx);base=o}
function gable(ry,cx,cz,len,half,y0,rise){const l=Math.hypot(half,rise),t=Math.atan2(rise,half);for(const s of[1,-1]){const dx=Math.sin(ry)*s*half/2,dz=Math.cos(ry)*s*half/2;slope(cx+dx,y0+rise/2,cz+dz,len,l+.04,t,ry+(s<0?PI:0))}}
gable(0,4.1,4.7,9.3,5.25,2.52,2.05);box(-.5,8.75,4.52,4.72,4.58,4.82,'ridge');
gable(PI/2,5.6,7.8,5.9,3.35,2.5,1.62);box(5.48,5.72,4.08,4.25,4.7,10.8,'ridge');
{const s=new THREE.Shape();s.moveTo(-2.85,0);s.lineTo(2.6,0);s.lineTo(0,1.42);const g=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false});put(g,'cream',5.6,2.5,9.42);
 const q=new THREE.Shape();q.moveTo(-4.7,0);q.lineTo(4.7,0);q.lineTo(0,1.85);for(const x of[0,E-.05])put(new THREE.ExtrudeGeometry(q,{depth:.05,bevelEnabled:false}),'cream',x,2.5,4.7,0,PI/2)}
// テラスの波板と、玄関の平らな庇
put(new THREE.BoxGeometry(3.05,.012,1.5),'vinyl',1.24,2.3,Z5+.74,.2);for(let i=0;i<40;i++)put(new THREE.BoxGeometry(.03,.03,1.5),'vinyl',-.25+i*.0765,2.312,Z5+.74,.2);
box(G+.05,B+.24,2.2,2.24,Z5+.04,T1-.12,'white');box(G+.05,B+.24,2.2,2.46,T1-.14,T1-.1,'redbrown');for(const x of[G+.05,B+.2])box(x,x+.04,2.2,2.46,Z5+.04,T1-.12,'redbrown');box(G+.03,B+.26,2.44,2.48,Z5+.04,T1-.08,'ridge');ball('lamp',3.69,2.18,Z5+.6,.17,.07,.17);
flush(roof);roof.visible=false;

// ---------- 光 ----------
scene.add(new THREE.HemisphereLight('#fff8e6','#7b805f',.62));
const sun=new THREE.DirectionalLight('#fff1d2',.85);sun.position.set(-7,17,15);sun.target.position.set(4,0,5);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:45});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;

// ---------- 操作 ----------
const $=i=>document.getElementById(i),press=(b,v)=>b.setAttribute('aria-pressed',v);
const rooms=[
 ['all','全体',[4.0,-.7,5.7],[-3.9,14.6,22],'ドラッグで回す。二本指かホイールで近づく。'],
 ['toilet','① トイレ',[1.35,.2,.6],[4.3,3.5,1.7],'裏の窓は二つ。床の近くに横長の低い窓。奥に納屋。',1.0],
 ['bath','② 洗濯機・お風呂',[6.35,.2,.95],[6.0,5.4,3.9],'洗濯機、脱衣所、お風呂の順。床は友人が張ったもの。',1.1],
 ['bone','骨の棚',[.94,1.06,1.6],[1.2,1.42,5.35],'床の間に積んだ木箱の棚。いちばん上は猫の指定席。'],
 ['r3','③ 床の間の部屋',[1.8,.3,3.6],[2.3,5.6,8.0],'八畳。床の間と押し入れ。手前のふすまの上に欄間。',1.85],
 ['r4','④ こたつの部屋',[1.75,.2,7.7],[2.5,6.0,12.4],'八畳。障子の先が板の縁側。その外がコンクリートのテラス。',1.85],
 ['ter','テラス',[2.25,.8,10.7],[4.0,2.1,19.2],'窓の前から玄関まで続く、コンクリートの床。上は差しかけの屋根。'],
 ['kit','⑤ 台所',[6.6,.5,3.3],[3.6,4.4,6.0],'流し台の上に出窓と湯沸かし器。左の奥が勝手口と飾り棚。',1.9],
 ['back','勝手口',[7.62,.95,1.9],[6.75,1.75,4.75],'腰の高さの飾り棚に、上下に組んだシカの頭骨。右の土間から外へ出る。'],
 ['bed','⑥ 寝室',[6.4,.3,7.3],[5.4,6.2,12.3],'八畳。奥の棚は台所まで通り抜け。手前は出窓。',1.85],
 ['hall','⑦ 玄関・廊下',[3.75,-.2,8.9],[4.1,6.6,13.3],'土間から一段上がって、廊下がまっすぐ奥の洗面台まで続く。',1.15]];
const nav=$('nav');let cur='all',fly=null;
nav.innerHTML=rooms.map(r=>`<button data-r="${r[0]}" aria-pressed="${r[0]==='all'}">${r[1]}</button>`).join('');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function setCut(c){$('cut').value=c;cutAt(c);if(c<2.6&&roof.visible){roof.visible=false;press($('tRoof'),false)}renderer.shadowMap.needsUpdate=true}
function go(id,now){const r=rooms.find(q=>q[0]===id);cur=id;if(!(now&&roof.visible))setCut(r[5]||2.6);$('say').textContent=r[4];for(const b of nav.children)b.setAttribute('aria-pressed',b.dataset.r===id);
  const t=new V(...r[2]),p=new V(...r[3]),as=cam.aspect,k=as<1.25?Math.min(2.1,1.25/as*(id==='all'?1:.85)):1;p.sub(t).multiplyScalar(id==='back'?1:id==='bone'&&k>1.3?1.3:k).add(t);
  if(now||calm){cam.position.copy(p);ctl.target.copy(t);fly=null}else fly={t0:performance.now(),p0:cam.position.clone(),q0:ctl.target.clone(),p,t}}
nav.onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.r)};
renderer.domElement.addEventListener('pointerdown',()=>fly=null);renderer.domElement.addEventListener('wheel',()=>fly=null,{passive:true});
let names=true;
$('tName').onclick=e=>{names=!names;press(e.currentTarget,names);$('names').hidden=!names;$('names').style.display=names?'':'none'};
$('tRoof').onclick=e=>{roof.visible=!roof.visible;press(e.currentTarget,roof.visible);if(roof.visible){$('cut').value=2.6;cutAt(2.6)}renderer.shadowMap.needsUpdate=true};
$('cut').oninput=e=>setCut(+e.target.value);
const tags=[['トイレ',1.8,.7,.6,'toilet'],['洗濯機',5.05,1.3,.45,'bath'],['脱衣所',6.15,.5,.9,'bath'],['お風呂',7.6,.6,.7,'bath'],['床の間',.9,1.9,1.7,'r3'],['押し入れ',2.8,1.9,1.7,'r3'],['八畳',1.8,.4,4.6,'r3'],['こたつ',1.72,.6,7.55,'r4'],['台所',6.6,.6,3.6,'kit'],['勝手口',8.1,1.3,2.45,'kit'],['勝手口',8.05,1.5,2.45,'back'],['飾り棚',7.62,.7,1.95,'back'],['テラス',1.3,-.2,11.1,'ter'],['縁側',1.3,.35,9.95,'ter'],['玄関',3.7,1.2,10.4,'ter'],['収納',5.4,1.5,5.4,'bed'],['押し入れ',7.3,1.5,5.4,'bed'],['寝室',6.3,.4,7.9,'bed'],['廊下',4.1,.3,4.8,'hall'],['洗面台',4.15,1,.3,'hall'],['縁側',1.3,.3,9.9,'r4'],['玄関',3.8,.1,10.1,'hall'],['納屋',1.5,2.1,-1.4,'toilet']].map(([n,x,y,z,id])=>{const s=document.createElement('span');s.textContent=n;$('names').append(s);return{s,id,p:new V(x,y,z)}});
const v=new V();
function size(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',()=>{size();go(cur,true)});size();go('all',true);
function tick(now){requestAnimationFrame(tick);
  if(fly){const u=Math.min(1,(now-fly.t0)/900),e=u*u*(3-2*u);cam.position.lerpVectors(fly.p0,fly.p,e);ctl.target.lerpVectors(fly.q0,fly.t,e);if(u>=1)fly=null}
  ctl.update();renderer.render(scene,cam);
  const used=[];if(names)for(const{s,p,id}of tags){v.copy(p);if(cur==='all')v.y=2.45;v.project(cam);const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2,ok=v.z<1&&x>20&&x<innerWidth-20&&y>90&&y<innerHeight-80&&(cur==='all'?!roof.visible:cur===id)&&!used.some(q=>Math.abs(q[0]-x)<s.offsetWidth/2+q[2]+2&&Math.abs(q[1]-y)<25);if(ok)used.push([x,y,s.offsetWidth/2]);s.style.visibility=ok?'':'hidden';if(ok)s.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`}}
requestAnimationFrame(tick);$('load').remove();
}
