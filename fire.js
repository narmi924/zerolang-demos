'use strict';
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);

// Some workers trace the picture, a few send sunlight through the stone onto the paper.
function trace(){
  let core,params,ints,map,memory;
  const SIDE=512,CROP=384,PAD=64;
  self.onmessage=({data})=>{
    const {module,frame,light,job,beam}=data;
    if(module){
      core=new WebAssembly.Instance(module).exports;
      memory=core.m.buffer;
      params=new Float32Array(memory,0,1024);
      ints=new Int32Array(memory,0,1024);
      map=new Float32Array(memory,0x10000,SIDE*SIDE*4);
    }
    params.set(frame);
    if(beam){
      // One ray of each colour for every cell the stone could shade, packed as x, z and colour.
      const {x0,x1,z0,z1,x,z,part,parts}=beam,found=new Float32Array(CROP*CROP*4);
      map.fill(0);
      for(let r=z0+part;r<z1;r+=parts)for(let q=x0;q<x1;q++){
        const k=((q+x)*16777216>>>17)<<2|((r+z)*16777216>>>17)<<17;
        core.l(k);core.l(k|1);core.l(k|2);core.l(k|3);
      }
      for(let y=0;y<CROP;y++){const at=((y+PAD)*SIDE+PAD)*4;found.set(map.subarray(at,at+CROP*4),y*CROP*4)}
      // Without the stone each of those cells would have caught its own ray.
      for(let r=z0+part;r<z1;r+=parts){const row=(r+CROP/2)*CROP+CROP/2;found.subarray((row+x0)*4,(row+x1)*4).forEach((v,i,a)=>a[i]=v-1)}
      self.postMessage(found,[found.buffer]);
      return;
    }
    if(light){
      if(light.length<9){for(let i=0;i<map.length;i++)map[i]=light[i&3]}
      else for(let y=0,i=0;y<CROP;y++)for(let at=((y+PAD)*SIDE+PAD)*4,end=at+CROP*4;at<end;)map[at++]=light[i++]/16384;
    }
    if(!job)return self.postMessage(null);
    const {w,h,first,stride,slot,box,half}=job,pixels=new Uint32Array(w*Math.ceil((h-first)/stride));
    // Only the box around the stone has to look for facets.
    let i=0;
    const run=(y,a,b,stone)=>{
      ints[25]=stone;
      for(;a<b;a++,i++)if(!half||a+y+half&1)pixels[i]=core.p((slot+i)*16,a-w/2,y-h/2)|0xff000000;
    };
    for(let y=first;y<h;y+=stride){
      const [l,r]=y>=box[1]&&y<box[3]?[box[0],box[2]]:[w,w];
      run(y,0,l,0);run(y,l,r,1);run(y,r,w,0);
    }
    self.postMessage({pixels,job},[pixels.buffer]);
  };
}

// A round brilliant: 57 facets, as planes facing outwards.
const facets=[],PAVILION=40.9;
{
  const deg=Math.PI/180,step=Math.PI/4;
  const facet=(turn,lean,x,y)=>{
    const s=Math.sin(lean*deg),c=Math.cos(lean*deg);
    facets.push([s*Math.cos(turn),c,s*Math.sin(turn),s*x+c*y]);
  };
  const table=.56,top=(1-table)*Math.tan(34.5*deg);
  facet(0,0,0,top);
  for(let k=0;k<8;k++){
    facet(k*step,34.5,1,0);
    facet(k*step,180-PAVILION,1,0);
    facet((k+.5)*step,21.5,table*.985,top);
  }
  for(let k=0;k<16;k++){
    facet((k+.5)*step/2,42,.9905,0);
    facet((k+.5)*step/2,180-42.2,.9905,0);
  }
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// Corners, to rest the stone on the paper wherever it rolls.
const corners=[];
for(let i=0;i<facets.length;i++)for(let j=i+1;j<facets.length;j++)for(let k=j+1;k<facets.length;k++){
  const [a,b,c]=[facets[i],facets[j],facets[k]];
  const bc=[b[1]*c[2]-b[2]*c[1],b[2]*c[0]-b[0]*c[2],b[0]*c[1]-b[1]*c[0]],det=dot(a,bc);
  if(Math.abs(det)<1e-4)continue;
  const ca=[c[1]*a[2]-c[2]*a[1],c[2]*a[0]-c[0]*a[2],c[0]*a[1]-c[1]*a[0]];
  const ab=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const p=[0,1,2].map(q=>(bc[q]*a[3]+ca[q]*b[3]+ab[q]*c[3])/det);
  if(facets.every(f=>dot(f,p)<f[3]+1e-4))corners.push(p);
}

const canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:false});
ctx.fillStyle=getComputedStyle(document.body).backgroundColor;
ctx.fillRect(0,0,canvas.width,canvas.height);
const play=$('#play'),depth=$('#depth'),editions=all('.edition');
const module=new WebAssembly.Module(Uint8Array.from(atob(payload),c=>c.charCodeAt(0)));
const cpus=Math.max(3,Math.min(14,(navigator.hardwareConcurrency||4)-1));
const suns=Math.max(1,Math.round(cpus/4)),threads=cpus-suns;
const url=URL.createObjectURL(new Blob(['('+trace.toString()+')()'],{type:'text/javascript'}));
const workers=Array.from({length:cpus},()=>new Worker(url));
URL.revokeObjectURL(url);

const params=new Float32Array(1024),ints=new Int32Array(params.buffer);
const MAP=512,UNIT=57,REACH=128;
const CROP=384,paperlight=new Uint16Array(CROP*CROP*4),base=new Float32Array(CROP*CROP),sum=new Float32Array(CROP*CROP*4);
// Four wavelengths a ray, red to blue.
const stones=[{n:[2.4103,2.4172,2.4273,2.4412],spread:.0045},{n:[1.5146,1.5170,1.5207,1.5253],spread:.0012}];
const paper=[.50,.565,.655,.755],sunlight=[1.0,.98,.93,.86];
const matrix=[.72,.0,.02,0, .30,.38,.0,0, -.04,.56,.16,0, .02,.06,.82,0];
// Two soft lamps and the sun: direction, half angle, brightness.
const lamps=[[-.55,.75,-.35,.80,2.8],[.35,.62,.75,.62,1.5],[.66,.60,-.46,.07,110]];
const place=[.75,0],eye=[4.3,5.2],pitch=.66,zoom=1.62,exposure=.92;
const ambient=.24,shade=[.84,.94,1.08,1.30],direct=.95;
const ENOUGH=28;
const TILT=(90-PAVILION)*Math.PI/180,STEP=Math.PI/4*Math.sin(TILT);
let box,stone=0,roll=2*STEP,velocity=0,rest=0,from=roll,shots=0;
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;

const sun=lamps[2].slice(0,3).map((v,i,s)=>v/Math.hypot(...s));
// Facets go in groups of four, all x then all y, z and distances. The last group holds the lamps.
function group(slot,[x,y,z,d]){
  const at=256+(slot>>2)*16+(slot&3);
  params[at]=x;params[at+4]=y;params[at+8]=z;params[at+12]=d;
}
lamps.forEach(([x,y,z,width,level],i)=>{
  const slope=Math.sqrt(level)/(1-Math.cos(width))/Math.hypot(x,y,z);
  group(64+i,[x*slope,y*slope,z*slope,-Math.sqrt(level)*Math.cos(width)/(1-Math.cos(width))]);
});

// The stone lies on a pavilion facet and rolls around its tip like a cone.
function pose(){
  const turn=roll,spin=-roll/Math.sin(TILT);
  const ct=Math.cos(TILT),st=Math.sin(TILT),ca=Math.cos(turn),sa=Math.sin(turn),cs=Math.cos(spin),ss=Math.sin(spin);
  const turned=([x,y,z])=>{
    [x,z]=[x*cs-z*ss,x*ss+z*cs];
    [x,y]=[x*ct+y*st,y*ct-x*st];
    return[x*ca-z*sa,y,x*sa+z*ca];
  };
  let low=9;
  for(const c of corners)low=Math.min(low,turned(c)[1]);
  const at=[place[0],-low,place[1]];
  // The first group stays blank: a ray that meets no facet goes straight on.
  facets.forEach((f,i)=>{
    const n=turned(f);
    group(i+4,[...n,(f[3]+dot(n,at))*UNIT]);
    params.set(n,784+i*4);
  });
  return corners.map(c=>{const p=turned(c);return[p[0]+at[0],p[1]+at[1],p[2]+at[2]]});
}
const fract=v=>v-Math.floor(v);
// Lay the scene out for one size of picture.
let foc,tiltC,tiltS,lift,shadow;
function setup(w,h){
  const points=pose();
  const portrait=Math.min(1,Math.max(.46,w/h/.84));
  foc=zoom*h*portrait;
  // Move over on narrow screens, so the whole stone stays in view.
  const aside=Math.max(0,(1-portrait)*place[0]*1.1,1.9-3*w/foc);
  tiltC=Math.cos(pitch);tiltS=Math.sin(pitch);lift=-.015*h;
  params.set([-1,0,0],0);params.set([0,tiltC,-tiltS],4);
  params.set([aside*UNIT,eye[0]*UNIT,eye[1]*UNIT],8);
  // Unpack where a ray of sunlight starts, in cells either side of the middle.
  ints.set([32768,0,1],12);params.set([REACH/2147483648,0,REACH/2147483648],16);
  params.set(sun,20);
  // Eight bounces are enough while it turns.
  ints[25]=1;ints[26]=Math.min(1<<depth.value,still?32:8);params[28]=1;
  const edge=[w,h,0,0],[x0,z0,x1,z1]=points.reduce((b,[x,y,z])=>{
    x=(x-y*sun[0]/sun[1])*UNIT;z=(z-y*sun[2]/sun[1])*UNIT;
    return[Math.min(b[0],x),Math.min(b[1],z),Math.max(b[2],x),Math.max(b[3],z)];
  },[REACH,REACH,-REACH,-REACH]).map((v,i)=>Math.max(-REACH,Math.min(REACH,i<2?Math.floor(v)-1:Math.ceil(v)+1)));
  shadow={x0,x1,z0,z1};
  for(const [px,py,pz] of points){
    const y=py-eye[0],z=pz-eye[1],far=-y*tiltS-z*tiltC;
    const u=w/2+(px-aside)*foc/far,v=h/2-(y*tiltC-z*tiltS)*foc/far-lift;
    edge[0]=Math.min(edge[0],u);edge[1]=Math.min(edge[1],v);edge[2]=Math.max(edge[2],u);edge[3]=Math.max(edge[3],v);
  }
  box=[Math.max(0,Math.floor(edge[0])-2),Math.floor(edge[1])-2,Math.min(w,Math.ceil(edge[2])+2),Math.ceil(edge[3])+2];
}
// Shift every sample a little: within the pixel, on the paper and in wavelength.
function sample(seed,count){
  const {n,spread}=stones[stone],on=+still,shift=on*(fract(seed*.618034)-.5);
  params[24]=(count-1)/count;
  for(let j=0;j<4;j++){
    const m=n[j]-shift*spread*2,x=on*(fract(seed*.7548777+j*.25)-.5),y=lift+on*(fract(seed*.5698403+j*.5+.25*(j>>1))-.5);
    params[3+4*j]=1/m;params[19+4*j]=m;
    params[32+4*j]=MAP/2+on*(fract(seed*.3819+j*.25)-.5);params[34+4*j]=MAP/2+on*(fract(seed*.2357+j*.5+.25*(j>>1))-.5);
    params.set([-x,foc*tiltS+y*tiltC,foc*tiltC-y*tiltS],48+4*j);
    for(let q=0;q<3;q++)params[64+4*j+q]=matrix[4*j+q]*exposure*65025/count;
  }
}
const painters=workers.slice(0,threads),beams=workers.slice(threads);
let image,rgba,raw,ready=0,still=false,scene=0,shown=NaN,dirty=true,last=0,began=0,pace=28,settled=0,limit=500000;
let flying=0,aimed=0,sent=0,hold=0,total=1,warm=false,light=0,lastlight=0;
const found=[];
// Shade under the stone. The paper is evenly lit everywhere else.
for(let z=0,i=0;z<CROP;z++)for(let x=0;x<CROP;x++,i++){
  const X=(x+.5-CROP/2)/UNIT-place[0],Z=(z+.5-CROP/2)/UNIT-place[1],r=X*X+Z*Z;
  base[i]=ambient*(1-.62/(1+r*r*1.4)*Math.max(0,1-r/7));
}
const even=paper.map((p,j)=>p*(ambient*shade[j]+direct*sunlight[j]));
for(const worker of workers)worker.postMessage({module,frame:params,light:even});
function shine(){
  if(flying)return;
  aimed=scene;
  // Move the whole grid within its cells from one batch to the next.
  const x=.02+.96*fract(++sent*.7548777),z=.02+.96*fract(sent*.5698403),flat=params.slice();
  for(let j=0;j<4;j++)flat[32+4*j]=flat[34+4*j]=MAP/2;
  flying=suns;
  beams.forEach((worker,part)=>worker.postMessage({frame:flat,beam:{...shadow,x,z,part,parts:suns}}));
}
function gather(){
  // Sunlight sent before the stone moved belongs to another picture.
  if(still&&aimed!==scene)return;
  total=total*hold+1;
  const g=1/total,keep=hold;
  for(let i=0,n=0;i<base.length;i++)for(let j=0;j<4;j++,n++){
    let v=0;for(let q=0;q<suns;q++)v+=found[q][n];
    const s=sum[n]=sum[n]*keep+v;
    paperlight[n]=Math.min(65535,16384*paper[j]*(base[i]*shade[j]+direct*sunlight[j]*Math.max(0,1+s*g)));
  }
  // A moving stone forgets old light quickly, a still one keeps it all.
  light++;hold=still?1:Math.exp((lastlight-(lastlight=performance.now()))/110);
  if(still&&!warm){warm=true;counts.fill(0)}
}
beams.forEach((worker,i)=>worker.onmessage=({data})=>{
  if(ready<cpus){if(++ready===cpus)wake();return}
  found[i]=data;
  if(!--flying){gather();if(!document.hidden&&still&&!settledDown())shine()}
});
// While the stone moves, free workers take the next rows of the frame. Once it lies still,
// each keeps its own rows and goes on averaging without waiting for the others.
const SHARES=threads*6,counts=new Int32Array(SHARES),busy=new Array(threads).fill(0),seen=new Array(threads).fill(0),turn=new Array(threads).fill(0);
let next=0,left=0,fresh=false,blank=true,shares=new Uint8Array(SHARES);
const settledDown=()=>still&&counts.every(n=>n>=ENOUGH);
function give(i){
  if(busy[i]>1)return;
  let share;
  if(!still){
    if(next>=SHARES)return;
    share=next++;
  }else{
    share=i+threads*(turn[i]++%6);
    if(counts[share]>=ENOUGH)return;
    sample(counts[share]+1,++counts[share]);
  }
  const {width:w,height:h}=image,rows=Math.ceil(h/SHARES);
  busy[i]++;
  painters[i].postMessage({frame:params,light:seen[i]===light?null:paperlight,
    job:{w,h,first:share,stride:SHARES,slot:Math.floor(share/threads)*rows*w,box,scene,half:still?0:1+(scene&1)}});
  seen[i]=light;
}
// While it turns, each frame traces every other pixel, like the squares of a chessboard. The gaps
// are filled along the smoother direction, then half of the previous frame is mixed in.
const mix=(a,b)=>(a|b)-(((a^b)&0xfefefe)>>>1);
const green=(a,b)=>Math.abs((a>>8&255)-(b>>8&255));
function weave({w,h,half}){
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
    if(!(x+y+half&1)){
      const a=raw[x?i-1:i+1],b=raw[x<w-1?i+1:i-1],c=raw[y?i-w:i+w],d=raw[y<h-1?i+w:i-w];
      raw[i]=green(a,b)<green(c,d)?mix(a,b):mix(c,d);
    }
    rgba[i]=blank?raw[i]:mix(raw[i],rgba[i]);
  }
  blank=false;
}
function frame(now){
  const size=canvas.getBoundingClientRect(),area=size.width*size.height;
  const wide=Math.sqrt((still?Math.min(2200000,threads*500000):limit)/area),scale=Math.min(still?Math.max(1,devicePixelRatio):devicePixelRatio,wide);
  const w=Math.max(2,Math.round(size.width*scale)),h=Math.max(SHARES,Math.round(size.height*scale));
  if(!image||image.width!==w||image.height!==h){
    image=ctx.createImageData(w,h);
    rgba=new Uint32Array(image.data.buffer);
    raw=new Uint32Array(w*h);
    blank=true;
  }
  scene++;setup(w,h);counts.fill(0);turn.fill(0);
  if(!still)sample(++shots,1);
  next=0;left=SHARES;shares.fill(0);began=now;
  // Two shares each, so nobody waits for the next one.
  for(let k=0;k<2*threads;k++)give(k%threads);
  if(still||scene&1)shine();
}
painters.forEach((worker,i)=>worker.onmessage=({data})=>{
  if(!data){if(++ready===cpus)wake();return}
  busy[i]--;
  const {pixels,job}=data;
  if(job.scene===scene){
    const {w,h,first,stride}=job;
    for(let y=first,j=0;y<h;y+=stride,j+=w){
      (job.half?raw:rgba).set(pixels.subarray(j,j+w),y*w);
    }
    fresh=true;
    if(still){if(left&&!shares[first]){shares[first]=1;left--}}
    else if(!--left){
      weave(job);
      const took=performance.now()-began;
      // Fewer pixels while it moves on a slow machine, more on a fast one.
      pace+=(took-pace)*.15;
      if(++settled>12&&(pace>42||pace<26)){limit=Math.max(300000,Math.min(1300000,limit*(pace>42?.8:1.25)));settled=0}
    }
  }
  if(!document.hidden)give(i);
});
// It rolls round its tip for as long as it plays. Paused, it falls onto the nearest facet.
const CRUISE=.5;
let way=1;
function move(dt){
  if(drag)return;
  if(playing||Math.abs(velocity)>.25){
    if(Math.abs(velocity)>CRUISE)way=Math.sign(velocity);
    const aim=playing?way*CRUISE:0;
    velocity=aim+(velocity-aim)*Math.exp(-dt*2.2);
    roll+=velocity*dt;from=roll;rest=0;
    return;
  }
  velocity=0;
  const home=Math.round(from/STEP)*STEP;
  if(from===home)return;
  rest+=dt;const u=Math.min(1,rest/.45);
  roll=from+(home-from)*u*u;
  if(u===1){roll=from=home;rest=0}
}
function tick(now){
  if(document.hidden||ready<cpus)return;
  awake=requestAnimationFrame(tick);
  // The last picture stays up until every row of the new one is in.
  if(fresh&&!left){
    if(canvas.width!==image.width||canvas.height!==image.height){canvas.width=image.width;canvas.height=image.height}
    ctx.putImageData(image,0,0);fresh=false;
  }
  // Thirty frames a second are plenty for a slow roll.
  if(!still&&(left||!drag&&now-began<30))return;
  const dt=Math.min(80,now-last)/1000;last=now;
  move(dt);
  const moved=roll!==shown||dirty||drag;
  if(moved){still=false;warm=false;shown=roll;dirty=false;frame(now)}
  else if(!still){still=true;hold=0;warm=false;frame(now)}
}
let awake=0;
function wake(){dirty=true;cancelAnimationFrame(awake);awake=requestAnimationFrame(tick)}
let drag;
canvas.onpointerdown=e=>{if(!e.isPrimary||e.button)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,roll,t:e.timeStamp};velocity=0;wake()};
canvas.onpointermove=e=>{
  if(!drag)return;
  const next=drag.roll-(e.clientX-drag.x)/canvas.clientHeight*2.6;
  velocity=velocity*.5+.5*(next-roll)/Math.max(.008,(e.timeStamp-drag.t)/1000);drag.t=e.timeStamp;
  roll=next;wake();
};
canvas.onlostpointercapture=()=>{drag=null;velocity=Math.max(-6,Math.min(6,velocity));from=roll;rest=0;wake()};

const prefs='zerolang-demos-language';
let lang=location.hash.slice(1);
if(!['en','zh'].includes(lang)){try{lang=localStorage.getItem(prefs)}catch{}}
const tr=(en,cn)=>lang==='zh'?cn:en;
function transport(){
  play.setAttribute('aria-pressed',playing);
  play.title=playing?tr('Pause','暂停'):tr('Play','播放');play.setAttribute('aria-label',play.title);
}
function readout(){
  const v=String(1<<depth.value);
  depth.style.setProperty('--at',(depth.value-depth.min)/(depth.max-depth.min)*100+'%');
  depth.nextElementSibling.textContent=v;depth.setAttribute('aria-valuetext',v);
  editions.forEach((el,i)=>el.setAttribute('aria-pressed',i===stone));
}
function localize(){
  lang=tr('en','zh');
  document.documentElement.lang=tr('en','zh-CN');
  for(const item of all('[data-zh]')){item.dataset.en??=item.textContent;item.textContent=tr(item.dataset.en,item.dataset.zh)}
  document.title=$('h1').textContent+tr(' — Zerolang Demos',' — Zerolang 实验');
  for(const link of all('nav a'))link.hash=lang;
  for(const button of all('[data-lang]'))button.setAttribute('aria-pressed',button.dataset.lang===lang);
  canvas.setAttribute('aria-label',$('footer p').textContent);
  transport();readout();
}
for(const button of all('[data-lang]'))button.onclick=()=>{
  lang=button.dataset.lang;
  try{localStorage.setItem(prefs,lang)}catch{}
  if(location.hash)history.replaceState(null,'','#'+lang);
  localize();
};
play.onclick=()=>{playing=!playing;transport();wake()};
depth.oninput=()=>{readout();wake()};
editions.forEach((el,i)=>el.onclick=()=>{stone=i;readout();wake()});
document.addEventListener('visibilitychange',()=>{last=performance.now();left=0;wake()});
new ResizeObserver(wake).observe(canvas);
localize();
wake();
