// 骨と猫の形。式で書いた立体から、なめらかな表面を作る。長さ1が基準で、鼻先は +z、上は +y。
const Bones=(()=>{
const mn=Math.min,mx=Math.max,ab=Math.abs,sq=Math.sqrt;
const ell=(x,y,z,a,b,c,p,q,r)=>{const u=(x-a)/p,v=(y-b)/q,w=(z-c)/r,k=sq(u*u+v*v+w*w),g=sq((u/p)**2+(v/q)**2+(w/r)**2);return g<1e-6?-mn(p,q,r):k*(k-1)/g};
const cap=(x,y,z,a,b,c,d,e,f,r,s=r)=>{const X=d-a,Y=e-b,Z=f-c,t=mx(0,mn(1,((x-a)*X+(y-b)*Y+(z-c)*Z)/(X*X+Y*Y+Z*Z)));return Math.hypot(x-a-X*t,y-b-Y*t,z-c-Z*t)-(r+(s-r)*t)};
const add=(a,b,k)=>{const h=mx(k-ab(a-b),0)/k;return mn(a,b)-h*h*k/4},cut=(a,b,k)=>-add(-a,b,k);
const teeth=(d,x,y,z,tx,ty,z0,z1,n,r)=>{if(ab(x-tx)>.06||y>ty+.08)return d;for(let i=0;i<n;i++)d=mn(d,ell(x,y,z,tx,ty,z0+(z1-z0)*i/(n-1),r*.8,r*1.5,r));return d};
let hull=0; // 穴をあける前の表面。穴の奥ほど暗く塗るために使う
const F={
 deer(x,y,z,ped=1){x=ab(x);let d=ell(x,y,z,0,.165,-.235,.122,.108,.135);
  d=add(d,cap(x,y,z,0,.185,-.12,0,.12,.26,.115,.07),.07);d=add(d,cap(x,y,z,.022,.1,.26,.024,.05,.56,.055,.018),.05);
  d=add(d,ell(x,y,z,.118,.175,-.055,.068,.092,.105),.045);d=add(d,cap(x,y,z,.06,.06,-.02,.045,.045,.26,.042,.032),.04);
  d=add(d,cap(x,y,z,.135,.105,.03,.13,.1,-.22,.017),.03);d=add(d,ell(x,y,z,.035,.085,-.35,.035,.035,.03),.03);
  if(ped)d=add(d,cap(x,y,z,.078,.22,-.17,.1,.32,-.225,.03,.034),.04);
  hull=d;d=cut(d,ell(x,y,z,.165,.195,-.045,.105,.064,.066),.012);d=cut(d,ell(x,y,z,.15,.17,-.205,.05,.075,.06),.02);
  d=cut(d,ell(x,y,z,0,.125,.46,.03,.055,.12),.015);d=cut(d,ell(x,y,z,.085,.12,.08,.02,.022,.05),.02);d=cut(d,ell(x,y,z,0,0,.12,.035,.05,.26),.03);
  return teeth(d,x,y,z,.062,.012,.0,.25,6,.022)},
 cow(x,y,z){return F.deer(x*.86,y*.92,z,0)*.95},
 boar(x,y,z){x=ab(x);let d=ell(x,y,z,0,.25,-.36,.095,.12,.1);d=add(d,cap(x,y,z,0,.2,-.24,0,.085,.48,.115,.05),.07);d=add(d,ell(x,y,z,.03,.34,-.43,.08,.05,.03),.05);
  d=add(d,ell(x,y,z,.1,.19,-.14,.055,.07,.09),.05);d=add(d,cap(x,y,z,.13,.11,-.02,.15,.12,-.27,.03,.025),.04);d=add(d,cap(x,y,z,.05,.05,-.1,.045,.045,.38,.04,.034),.04);
  hull=d;d=cut(d,ell(x,y,z,.15,.215,-.15,.09,.045,.052),.012);d=cut(d,ell(x,y,z,.115,.2,-.27,.035,.07,.05),.03);d=cut(d,ell(x,y,z,0,.09,.56,.034,.034,.09),.012);d=cut(d,ell(x,y,z,0,0,.1,.03,.045,.3),.03);
  d=add(d,cap(x,y,z,.075,.05,.36,.12,.07,.4,.02,.008),.015);return teeth(d,x,y,z,.055,.01,-.08,.3,8,.02)},
 fox(x,y,z){x=ab(x);let d=ell(x,y,z,0,.18,-.2,.135,.125,.19);d=add(d,cap(x,y,z,0,.17,-.02,0,.11,.3,.085,.05),.07);d=add(d,cap(x,y,z,0,.29,-.12,0,.27,-.37,.014,.02),.05);
  d=add(d,cap(x,y,z,.075,.09,.1,.19,.1,-.03,.026,.022),.03);d=add(d,cap(x,y,z,.19,.1,-.03,.14,.11,-.22,.022,.024),.03);d=add(d,cap(x,y,z,.05,.07,.0,.038,.065,.29,.035,.03),.03);d=add(d,ell(x,y,z,.075,.06,-.22,.04,.035,.05),.02);
  hull=d;d=cut(d,ell(x,y,z,.118,.172,.05,.075,.06,.066),.014);d=cut(d,ell(x,y,z,0,.125,.36,.03,.032,.055),.01);d=cut(d,ell(x,y,z,0,.02,.1,.025,.03,.16),.02);
  d=add(d,cap(x,y,z,.04,.05,.28,.046,-.035,.3,.016,.004),.012);return teeth(d,x,y,z,.052,.03,.03,.23,5,.015)},
 jaw(x,y,z){hull=0;x=ab(x);let d=cap(x,y,z,.02,.045,.5,.085,.045,-.08,.022,.036);d=add(d,ell(x,y,z,.1,.08,-.2,.018,.09,.1),.05);d=add(d,cap(x,y,z,.105,.12,-.22,.12,.3,-.27,.022,.016),.04);
  d=add(d,cap(x,y,z,.105,.12,-.27,.125,.24,-.34,.02,.024),.03);d=add(d,cap(x,y,z,.018,.05,.47,.03,.09,.55,.014,.006),.02);for(let i=0;i<6;i++)d=mn(d,ell(x,y,z,.066-i*.007+.012,.092,-.06+i*.045,.013,.028,.02));return d},
 femur(x,y,z){hull=0;let d=cap(x,y,z,0,0,-.36,.01,.0,.36,.05,.042);d=add(d,ell(x,y,z,.085,.02,.44,.05,.05,.05),.07);d=add(d,ell(x,y,z,-.05,.0,.46,.05,.05,.065),.07);d=add(d,ell(x,y,z,.05,.02,-.44,.045,.07,.055),.06);d=add(d,ell(x,y,z,-.05,.02,-.44,.045,.07,.055),.06);return cut(d,ell(x,y,z,0,.09,-.44,.022,.05,.08),.03)},
 pelvis(x,y,z){hull=0;x=ab(x);let d=ell(x,y,z,.2,.12,.36,.13,.022,.13);d=add(d,cap(x,y,z,.1,.05,.06,.17,.1,.3,.042,.04),.07);d=add(d,ell(x,y,z,.11,.05,.02,.065,.06,.065),.04);d=add(d,cap(x,y,z,.11,.04,-.02,.1,.05,-.3,.034,.045),.04);
  d=add(d,cap(x,y,z,.1,.03,-.0,0,.01,-.06,.03),.04);d=add(d,cap(x,y,z,.1,.04,-.28,0,.01,-.18,.028),.04);d=add(d,cap(x,y,z,0,.01,-.05,0,.01,-.2,.028),.03);return cut(d,ell(x,y,z,.17,.05,.02,.045,.04,.04),.01)},
 vert(x,y,z){hull=0;const q=x;x=ab(x);let d=ell(x,y,z,0,.13,0,.12,.11,.17);d=add(d,cap(x,y,z,0,.32,0,0,.47,-.1,.06,.045),.08);d=add(d,cap(x,y,z,.1,.22,0,.27,.24,-.04,.06,.045),.08);d=add(d,ell(x,y,z,.09,.3,.1,.05,.05,.08),.05);return cut(d,cap(x,y,z,0,.26,-.4,0,.26,.4,.06),.02)},
 cat(x0,y,z){hull=0;const x=ab(x0);let d=ell(x,y,z,0,.2,-.13,.17,.2,.22);d=add(d,cap(x,y,z,0,.27,-.1,0,.58,.03,.15,.1),.12);d=add(d,ell(x,y,z,.1,.17,-.05,.085,.15,.17),.05);d=add(d,ell(x,y,z,0,.45,.07,.1,.17,.08),.08);
  d=add(d,ell(x,y,z,0,.77,.09,.108,.1,.1),.07);d=add(d,ell(x,y,z,.026,.735,.178,.032,.03,.03),.035);d=add(d,ell(x,y,z,.05,.735,.12,.05,.045,.05),.04);
  d=add(d,cap(x,y,z,.066,.83,.075,.088,.93,.06,.034,.006),.03);d=cut(d,cap(x,y,z,.072,.85,.108,.088,.915,.085,.016,.003),.012);
  d=add(d,cap(x,y,z,.058,.4,.07,.052,.05,.14,.05,.034),.05);d=add(d,ell(x,y,z,.052,.03,.165,.036,.03,.05),.025);d=add(d,ell(x,y,z,.13,.03,.09,.036,.03,.075),.03);
  for(const[a,b,c,e,f,g]of[[0,.06,-.3,.16,.04,-.36],[.16,.04,-.36,.29,.038,-.24],[.29,.038,-.24,.31,.036,-.05]])d=add(d,cap(x0,y,z,a,b,c,e,f,g,.036),.03);return d}};
const box={deer:[.24,-.05,.4,-.5,.62],cow:[.27,-.05,.36,-.5,.62],boar:[.22,-.05,.44,-.5,.62],fox:[.25,-.06,.34,-.42,.4],jaw:[.19,0,.35,-.4,.58],femur:[.16,-.09,.12,-.54,.54],pelvis:[.36,-.05,.17,-.38,.52],vert:[.42,0,.66,-.2,.2],cat:[.36,-.01,.95,-.42,.24]};
function catColor(x,y,z){const w=[.96,.94,.9],k=[.17,.145,.125],b=[.46,.37,.28],n=Math.sin(y*61+z*23+x*9)*.5+.5,m=[0,1,2].map(i=>k[i]+(b[i]-k[i])*n*n);
  if(y>.86&&z>.09&&ab(ab(x)-.078)<.016&&y<.92)return[.8,.55,.5];
  if(y>.66){if(ab(x)<.012&&y>.732&&y<.75&&z>.19)return[.55,.3,.28];const face=y<.745||(ab(x)<.012+(.83-y)*.22&&y<.83&&z>.12);return face?w:m}
  if(z<-.3||ab(x)>.2&&y<.09){const t=Math.sin((x*2+z)*34);return t>.1?k:b}
  if(z+.04*Math.sin(y*13)-x*.55<-.06&&y>.12&&y<.57&&!(y>.43&&y<.47))return m;return w}
const C={};
function make(name,n=40){const id=name+n;if(C[id])return C[id];const f=F[name],[W,y0,y1,z0,z1]=box[name],h=mx(2*W,y1-y0,z1-z0)/n,X=Math.ceil(2*W/h)+3,Y=Math.ceil((y1-y0)/h)+3,Z=Math.ceil((z1-z0)/h)+3,o=[-W-h,y0-h,z0-h],v=new Float32Array(X*Y*Z),I=(i,j,k)=>i+X*(j+Y*k);
  // 表面から遠いかたまりは計算を省く
  for(let c=0;c<Z;c+=4)for(let b=0;b<Y;b+=4)for(let a=0;a<X;a+=4){const m=f(o[0]+(a+1.5)*h,o[1]+(b+1.5)*h,o[2]+(c+1.5)*h),far=ab(m)>h*6;
    for(let k=c;k<mn(Z,c+4);k++)for(let j=b;j<mn(Y,b+4);j++)for(let i=a;i<mn(X,a+4);i++)v[I(i,j,k)]=far?m:f(o[0]+i*h,o[1]+j*h,o[2]+k*h)}
  const id2=new Int32Array(X*Y*Z).fill(-1),P=[],N=[],K=[],Q=[],e=h*.5;
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){let c=0,a=0,b=0,g=0;
    for(let q=0;q<12;q++){const ax=q>>2,s=q&1,t=(q>>1)&1,p=ax===0?[0,s,t]:ax===1?[s,0,t]:[s,t,0],r=p.slice();r[ax]=1;const u=v[I(i+p[0],j+p[1],k+p[2])],w=v[I(i+r[0],j+r[1],k+r[2])];if((u<0)!==(w<0)){const m=u/(u-w);c++;a+=p[0]+(ax===0?m:0);b+=p[1]+(ax===1?m:0);g+=p[2]+(ax===2?m:0)}}
    if(!c)continue;const x=o[0]+(i+a/c)*h,y=o[1]+(j+b/c)*h,z=o[2]+(k+g/c)*h;let nx=f(x+e,y,z)-f(x-e,y,z),ny=f(x,y+e,z)-f(x,y-e,z),nz=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;f(x,y,z);const deep=mx(0,-hull);
    id2[I(i,j,k)]=P.length/3;P.push(x,y,z);N.push(nx,ny,nz);
    if(name==='cat')K.push(...catColor(x,y,z).map(q=>q**2.2));else{let ao=1;for(const[s,w]of[[.03,.3],[.075,.42],[.15,.3]])ao-=w*(1-mx(0,mn(1,f(x+nx*s,y+ny*s,z+nz*s)/s)));const s=.5+.5*Math.sin(x*37+y*51)*Math.sin(z*29+x*13);ao=mx(.05,ao*(.1+.9*Math.exp(-deep/.02)))*(1-.08*s);K.push(ao*.94,ao**1.15*.87,ao**1.35*.72)}}
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const s=v[I(i,j,k)]<0;
    const q=(t,a,b,c,d)=>{if((v[t]<0)===s||mn(a,b,c,d)<0)return;s?Q.push(a,b,c,a,c,d):Q.push(a,c,b,a,d,c)};
    q(I(i+1,j,k),id2[I(i,j-1,k-1)],id2[I(i,j,k-1)],id2[I(i,j,k)],id2[I(i,j-1,k)]);
    q(I(i,j+1,k),id2[I(i-1,j,k-1)],id2[I(i-1,j,k)],id2[I(i,j,k)],id2[I(i,j,k-1)]);
    q(I(i,j,k+1),id2[I(i-1,j-1,k)],id2[I(i,j-1,k)],id2[I(i,j,k)],id2[I(i-1,j,k)])}
  const g=new THREE.BufferGeometry(),A=(m,a,s)=>g.setAttribute(m,new THREE.Float32BufferAttribute(a,s));A('position',P,3);A('normal',N,3);A('color',K,3);A('uv',new Array(P.length/3*2).fill(0),2);g.setIndex(Q);return C[id]=g}
return{make}})();
