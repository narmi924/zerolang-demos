'use strict';

// Trace the fixed camera once per size and renderer. Each worker caches its own rows.
function renderRows(){
  let core, scene, pixels, first, stride;
  self.onmessage=({data})=>{
    const {w,h,params,focal}=data;
    if(data.module){
      core=new WebAssembly.Instance(data.module).exports;
      scene=new Float32Array(core.m.buffer);
    }
    scene.set(params);
    const {p,c,b}=core;
    if(data.reset){
      first=data.first;
      stride=data.stride;
      pixels=new Uint32Array(w*Math.ceil((h-first)/stride));
      let slot=0;
      for(let y=first;y<h;y+=stride)for(let x=0;x<w;x++){
        c(x+.5-w/2,y+.5-h/2+.1*focal,focal,slot++);
      }
    }
    if(b)b();
    for(let i=0;i<pixels.length;i++)pixels[i]=p(i);
    self.postMessage(pixels);
  };
}

const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
const canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:false});
const play=$('#play'),slider=$('#time'),editions=all('.edition');
const modules=cores.map(encoded=>new WebAssembly.Module(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))));
const scene=new Float32Array(2368);
room(scene);
const threads=Math.min(8,Math.max(2,(navigator.hardwareConcurrency||4)-1));
const url=URL.createObjectURL(new Blob(['('+renderRows.toString()+')()'],{type:'text/javascript'}));
const workers=Array.from({length:threads},()=>new Worker(url));
URL.revokeObjectURL(url);

let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let edition=0,t=(slider.value-slider.min)/(slider.max-slider.min),forward=true;
let last=0,pending=0,active=-1,dirty=true,refine=false,timer,frame,rgba;
const prefs='zerolang-demos-language';
let lang=location.hash.slice(1);
if(!['en','zh'].includes(lang)){try{lang=localStorage.getItem(prefs)}catch{}}
const tr=(en,cn)=>lang==='zh'?cn:en;

function transport(){
  play.title=playing?tr('Pause','暂停'):tr('Play','播放');
  play.setAttribute('aria-label',play.title);
  play.setAttribute('aria-pressed',playing);
}
function describe(){
  editions.forEach((el,i)=>el.setAttribute('aria-pressed',i===edition));
  const source=$('.source');
  const bytes=edition?'640':'1,394';
  source.href=edition?'room.hex':'room-studio.hex';
  source.querySelector('b').textContent=bytes;
  source.title=tr('Download the Wasm source','下载 Wasm 源码');
  source.setAttribute('aria-label',tr('Download the '+bytes+'-byte core','下载 '+bytes+' 字节核心'));
  editions[0].title=tr('Soft shadows, reflected light and the window reflected in the floor','柔和的阴影、墙面反光和地板上的窗户倒影');
  editions[1].title=tr('Direct sunlight and hard shadows','直射阳光和硬阴影');
}
function localize(){
  lang=tr('en','zh');
  document.documentElement.lang=tr('en','zh-CN');
  for(const item of all('[data-zh]')){
    item.dataset.en??=item.textContent;
    item.textContent=tr(item.dataset.en,item.dataset.zh);
  }
  document.title=$('h1').textContent+tr(' — Zerolang Demos',' — Zerolang 实验');
  $('.brand').setAttribute('aria-label',tr('Made with Zerolang','基于 Zerolang'));
  for(const link of all('nav a'))link.hash=lang;
  for(const button of all('[data-lang]'))button.setAttribute('aria-pressed',button.dataset.lang===lang);
  $('nav').setAttribute('aria-label',tr('Experiments','实验'));
  $('.language').setAttribute('aria-label',tr('Language','语言'));
  $('.pair').setAttribute('aria-label',tr('Ray tracer','光线追踪器'));
  slider.setAttribute('aria-label',tr('Time of day','时间'));
  canvas.setAttribute('aria-label',$('.intro p').textContent);
  transport();
  describe();
}
for(const button of all('[data-lang]'))button.onclick=()=>{
  lang=button.dataset.lang;
  try{localStorage.setItem(prefs,lang)}catch{}
  if(location.hash)history.replaceState(null,'','#'+lang);
  localize();
};
function position(){
  slider.value=+slider.min+t*(slider.max-slider.min);
  const pad=v=>String(v).padStart(2,'0');
  const value=pad(Math.floor(slider.value/60))+':'+pad(slider.value%60);
  slider.style.setProperty('--at',t*100+'%');
  slider.nextElementSibling.textContent=value;
  slider.setAttribute('aria-valuetext',value);
}

// Keep a single frame in flight. While it renders, input replaces the next pose.
function draw(){
  const high=edition===0;
  const rect=canvas.getBoundingClientRect();
  const limit=refine?threads*232000:threads*70000;
  const scale=Math.min(refine?Math.max(devicePixelRatio,1.5):devicePixelRatio,
    Math.sqrt(limit/(rect.width*rect.height)));
  const w=Math.max(1,Math.round(rect.width*scale)),h=Math.max(threads,Math.round(rect.height*scale));
  const changed=active!==edition;
  const reset=changed||w!==canvas.width||h!==canvas.height;
  if(!frame||w!==frame.width||h!==frame.height){
    frame=ctx.createImageData(w,h);
    rgba=new Uint32Array(frame.data.buffer);
  }
  sunlight(scene,t,high,high?(refine?16:4):1);
  // Keep the desk and part of the window in view on tall and wide screens.
  const focal=Math.min(w,1.48*h,Math.max(.775*w,1.1*h));
  const params=changed?scene:scene.slice(0,32);
  pending=threads;
  for(let i=0;i<threads;i++){
    workers[i].postMessage({module:changed?modules[edition]:null,reset,first:i,stride:threads,
      w,h,params,focal});
  }
  active=edition;
  dirty=false;
}
workers.forEach((worker,i)=>{
  worker.onmessage=({data})=>{
    const {width:w,height:h}=frame;
    for(let y=i,j=0;y<h;y+=threads,j+=w)rgba.set(data.subarray(j,j+w),y*w);
    if(--pending)return;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.putImageData(frame,0,0);
    if(playing||dirty)requestAnimationFrame(tick);
  };
});
function tick(now){
  if(pending||document.hidden||(!playing&&!dirty))return;
  if(playing&&last){
    t+=(forward?1:-1)*(now-last)/10000;
    if(t>=1||t<=0){forward=t<=0;t=Math.max(0,Math.min(1,t))}
  }
  last=now;
  position();
  draw();
}
function redraw(){
  dirty=true;
  refine=false;
  last=0;
  clearTimeout(timer);
  if(!playing)timer=setTimeout(()=>{
    refine=dirty=true;
    if(!pending)requestAnimationFrame(tick);
  },170);
  if(!pending)requestAnimationFrame(tick);
}
function pause(){
  playing=false;
  transport();
  redraw();
}
play.onclick=()=>{
  playing=!playing;
  transport();
  redraw();
};
editions.forEach((button,i)=>button.onclick=()=>{
  edition=i;
  describe();
  pause();
});
slider.oninput=()=>{
  t=(slider.value-slider.min)/(slider.max-slider.min);
  forward=t<1;
  position();
  pause();
};

let drag;
canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,t};
  pause();
};
canvas.onpointermove=e=>{
  if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
  const dx=(e.clientX-drag.x)/canvas.clientWidth;
  t=Math.max(0,Math.min(1,drag.t+dx));
  forward=t<1;
  position();
  redraw();
};
canvas.onlostpointercapture=()=>{drag=null};
document.addEventListener('visibilitychange',redraw);
new ResizeObserver(redraw).observe(canvas);
localize();
redraw();
