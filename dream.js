// The dream: a short film that plays by itself after the envelope opens, then melts into the site.
// Words and timing are in data.js (DREAM). Pictures are in the dream folder.
(() => {
const root=document.getElementById('dream'), welcome=document.getElementById('welcome');
if(!root||typeof DREAM==='undefined'||!DREAM.on||!welcome||!SONG)return;
try{if(sessionStorage.getItem('opened'))return}catch(e){}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, soft=t=>t*t*t*(t*(t*6-15)+10);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(c,p)=>{const e=document.createElement('div');e.className=c;p.append(e);return e};
const loads=[], pic=(n,p)=>{const i=new Image();i.src=`dream/${n}.webp`;i.alt='';p.append(i);loads.push(i.decode().catch(()=>{}));return i};

/* THE SCENES. x,y = where the foot of a thing stands (share of the screen), w = width, near = distance from the camera (1 = the couple).
   phone widths are shares of the screen width; wide widths are shares of the screen height.
   cam = [sideways, up/down, zoom] from the start to the end of the scene */
const S=DREAM.signs, scenes=[
 {cam:[[0,0,1],[0,-.01,1.07]],
  phone:[['palm',.12,.63,.34,.6],['bush',.93,.67,.42,.7],['bush',.04,.71,.42,.75],['book',.5,.99,1.12],['couple',.49,.83,.66],['branch',.76,0,.6,1.25]],
  wide:[['palm',.13,.7,.42,.6],['palm',.9,.66,.32,.6],['bush',.25,.74,.36,.7],['bush',.77,.74,.36,.7],['book',.5,1.02,.88],['couple',.495,.86,.48],['bush',.01,1.08,.7,1.3],['bush',1,1.1,.7,1.3],['branch',.8,0,.6,1.25]]},
 {zoom:1.3,cam:[[.02,0,1],[-.02,0,1.08]],
  phone:[['palm',.95,.72,.6,.7],['couple',.5,1.07,1],['bush',.02,1.06,.66,1.3],['bush',1.03,1.09,.62,1.35]],
  wide:[['palm',.87,.88,.6,.7],['bush',.2,.82,.5,.7],['couple',.5,1.42,1],['bush',.1,1.12,.8,1.3],['bush',.93,1.14,.8,1.35]]},
 {flip:1,cam:[[-.02,0,1.06],[.02,0,1]],
  phone:[['palm',.1,.7,.5,.7],['sign',.8,.79,.36,.8,S[0]],['couple',.45,.87,.52],['bush',.98,.95,.56,1.2],['bush',-.02,1.05,.7,1.4]],
  wide:[['palm',.08,.84,.5,.7],['bush',.3,.76,.32,.7],['sign',.7,.86,.32,.8,S[0]],['couple',.44,.95,.55],['bush',.94,1.02,.66,1.2],['bush',.03,1.08,.8,1.4]]},
 {cam:[[.03,.01,1],[-.03,-.01,1.06]],
  phone:[['palm',.93,.66,.42,.65],['sign',.27,.9,.46,1,S[1]],['bush',.02,1,.66,1.25],['palm',1.02,1.05,.95,1.35]],
  wide:[['palm',.78,.72,.4,.65],['bush',.62,.7,.26,.6],['sign',.27,.93,.37,1,S[1]],['bush',.06,1.05,.7,1.25],['palm',.95,1.12,.84,1.35]]},
 {cam:[[0,.01,1.08],[0,0,1]],
  phone:[['bush',.1,.76,.56,.8],['bush',.92,.76,.56,.8],['couple',.5,.95,.78],['branch',.76,0,.56,1.25],['branchL',.24,0,.56,1.25]],
  wide:[['bush',.27,.82,.5,.8],['bush',.74,.82,.5,.8],['bush',.03,.86,.6,.9],['bush',.97,.86,.6,.9],['couple',.5,.99,.6],['bush',-.01,1.12,.8,1.3],['bush',1.02,1.12,.8,1.3],['branch',.8,0,.46,1.25],['branchL',.2,0,.46,1.25]]},
 {cam:[[0,0,1.06],[0,0,1]],
  phone:[['bush',.96,.68,.46,.7],['bush',.03,.68,.46,.7],['couple',.49,.68,.48],['book',.5,.99,1.12,1,1],['branch',.78,0,.52,1.25]],
  wide:[['palm',.9,.7,.4,.6],['bush',.2,.76,.42,.7],['bush',.8,.76,.42,.7],['couple',.495,.63,.35],['book',.5,1.02,.8,1,1],['bush',.02,1.08,.7,1.3],['bush',.99,1.1,.7,1.3],['branch',.8,0,.6,1.25]]}];
const ratio={palm:1561/998,bush:584/807,sign:1336/708,book:1265/2030,couple:1465/1386,branch:669/862,branchL:669/862};

root.hidden=false; document.body.classList.add('dreaming'); welcome.classList.add('toDream');

/* THE VEIL AND DRESS move like cloth; faces and hands stay still */
const cloth=document.createElement('canvas'), CR=(ratio.couple+.12)/1.12;
cloth.width=Math.round(Math.min(1500,Math.max(800,Math.max(innerWidth,innerHeight*.6)*Math.min(devicePixelRatio||1,2)))); cloth.height=Math.round(cloth.width*CR);
let paint=()=>{}, couples=[];
const pimg=new Image(); pimg.src='dream/couple.webp';
const clothReady=pimg.decode().then(()=>{
  const g=cloth.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!g){const c=cloth.getContext('2d'),q=cloth.width/1.12;c.drawImage(pimg,q*.06,q*.06,q,q*ratio.couple);blitAll();return}
  const sh=(t,src)=>{const o=g.createShader(t);g.shaderSource(o,src);g.compileShader(o);return o}, pr=g.createProgram();
  g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}'));
  g.attachShader(pr,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D s;uniform float t;
   void main(){vec2 p=vec2(v.x*1.12-.06,(v.y*${(ratio.couple+.12).toFixed(4)}-.06)/${ratio.couple.toFixed(4)});
   float veil=smoothstep(.27,-.02,p.x)*smoothstep(.72,.5,p.y);
   float hem=smoothstep(.62,.97,p.y)*smoothstep(.56,.3,p.x);
   vec2 q=p+veil*vec2(.014*sin(t*.8+p.y*7.),.024*sin(t*.62+p.x*9.))+hem*vec2(.006*sin(t*.55+p.y*9.),0.);
   vec4 c=texture2D(s,q);float k=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);gl_FragColor=c*k;}`));
  g.linkProgram(pr);g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);
  const a=g.getAttribLocation(pr,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.bindTexture(g.TEXTURE_2D,g.createTexture());
  for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,pimg);
  const u=g.getUniformLocation(pr,'t');paint=t=>{g.uniform1f(u,t);g.drawArrays(g.TRIANGLE_STRIP,0,4)};paint(0);blitAll();
}).catch(()=>{});
const blit=c=>{const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(cloth,0,0)}, blitAll=()=>couples.forEach(blit);

let W,H,wide,caps,mistEl,veilEl,layout=null;
const isWide=()=>innerWidth/innerHeight>1.05;
function build(){
  layout=wide=isWide(); root.querySelectorAll('.dBuilt').forEach(e=>e.remove()); couples=[]; root.classList.toggle('wide',wide);
  const stage=el('dBuilt dStage',root); pic(wide?'sky-wide':'sky',el('dSky',stage));
  scenes.forEach(s=>{
    s.el=el('scene',stage); s.planes=[]; s.couple=null;
    const plane=near=>{let p=s.planes.at(-1);if(!p||p.near!==near){p={near,el:el('plane',s.el)};s.planes.push(p)}return p.el};
    s.landEl=el('thing'+(s.flip?' flip':''),plane(.45)); const li=el('in',s.landEl); pic(wide?'land-wide':'land',li); pic('boat',el('boat',li));
    s.things=(wide?s.wide:s.phone).map(([img,x,y,w,near=1,words])=>{
      const it={img,x,y,w,near,words}, name=img==='branchL'?'branch':img, e=it.el=el('thing'+(img==='branchL'?' flip':''),plane(near)), inn=el('in',e);
      if(img==='couple'){el('shade',inn);const c=document.createElement('canvas');c.width=cloth.width;c.height=cloth.height;c.setAttribute('role','img');c.setAttribute('aria-label','Rukii and Chuks in their wedding clothes, hand in hand');inn.append(c);couples.push(c);s.couple=c}
      else{const m=['palm','bush','branch'].includes(name)?el(name==='branch'?'hang':'sway',inn):inn;if(m!==inn)m.style.animationDelay=-Math.random()*13+'s';pic(name,m)}
      if(img==='sign'){it.board=el('board',e);it.board.innerHTML=`<b>${esc(words[0])}</b><i>${esc(words[1])}</i>`}
      if(img==='book'&&words){it.pages=el('pages',e);const b=DREAM.book;it.pages.innerHTML=`<p><span class="script">${esc(b[0])}</span></p><p>${esc(b[1])}<br><i>${esc(b[2])}</i></p>`}
      return it});
  });
  mistEl=el('mist',stage);
  caps=DREAM.scenes.map(([t,line],i)=>{const c=el('cap',stage);c.innerHTML=`<div class="script">${i||wide?esc(t):esc(t).replace(' &amp; ','<small>and</small>')}</div><p>${esc(line)}</p>`;return c});
  const petals=el('',stage);
  for(let i=0;i<(wide?14:8);i++){const d=el('dPetal',petals),n=el('',d);pic('petal'+(i%3+1),n);const t=18+Math.random()*14;
    d.style.cssText=`left:${Math.random()*100}%;width:${10+Math.random()*(wide?16:11)}px;animation-duration:${t}s;animation-delay:${-Math.random()*t}s`;n.style.animationDelay=-Math.random()*14+'s'}
  size(); blitAll();
}
function size(){
  W=root.clientWidth;H=root.clientHeight; const U=wide?Math.min(H,W*.62):Math.min(W,H*.56);
  for(const s of scenes){
    const ar=wide?1090/2720:1600/1752, hz=wide?.17:.124, k=s.zoom||1.05;
    const lw=Math.max(W*(wide?1.14:1.25),H*.62/(1-hz)/ar)*k, lh=lw*ar; Object.assign(s.landEl.style,{width:lw+'px',left:(W-lw)/2+'px',top:H*.45-lh*hz+'px'});
    for(const it of s.things){
      const w=it.w*U, c=it.img==='couple', b=it.img.startsWith('branch'), ww=c?w*1.12:w, h=c?w*(ratio.couple+.06):w*ratio[it.img];
      Object.assign(it.el.style,{width:ww+'px',left:(b?(it.img==='branchL'?-w*.08:W-w*.92):it.x*W-ww/2)+'px',top:(b?-H*.03:it.y*H-h)+'px'});
      if(it.board)it.board.style.fontSize=w*.135+'px'; if(it.pages)it.pages.style.fontSize=w*.046+'px';
    }
  }
  caps.forEach((c,i)=>{c.style.top=H*(wide?.07:i?.115:.085)+'px';c.firstElementChild.style.fontSize=(wide?Math.min(H*(i===5?.11:.14),W*.09):Math.min(W*(i?.135:.2),H*(i?.08:.1)))+'px';c.lastElementChild.style.fontSize=(wide?Math.max(20,H*.034):20)+'px'});
}
const N=scenes.length, HALF=.17;   // HALF = half the length of a dissolve, as a share of one scene
function draw(q,t){
  let veil=0;
  scenes.forEach((s,i)=>{
    const a=i?soft(clamp((q-i+HALF)/(2*HALF))):1, gone=i<N-1&&q>i+1+HALF, on=a>0&&!gone;
    s.el.style.visibility=on?'visible':'hidden'; if(!on){caps[i].style.opacity=0;return}
    s.el.style.opacity=i<N-1?a*(1-soft(clamp((q-i-1+.06)/(HALF*.75)))):a;   // the old scene leaves before the mist lifts
    if(i)veil=Math.max(veil,1-Math.abs(a-.5)*2);
    const k=clamp((q-i+HALF)/(1+2*HALF)),[f,g]=s.cam;
    const cx=lerp(f[0],g[0],k)*W*(wide?.7:1), cy=lerp(f[1],g[1],k)*H, z=calm?0:lerp(f[2],g[2],k)-1;
    for(const pl of s.planes)pl.el.style.transform=calm?'none':`translate3d(${cx*pl.near}px,${cy*pl.near}px,0) scale(${1+z*pl.near})`;
    if(s.couple)blit(s.couple);
    const inn=i?soft(clamp((q-i-.06)/.2)):1, out=i<N-1?1-soft(clamp((q-i-.68)/.16)):1; caps[i].style.opacity=inn*out;
  });
  mistEl.style.opacity=veil*.95; mistEl.style.transform=`translateX(${Math.sin(t*.1)*4+(q%1)*6-3}%)`;
}

/* THE CLOCK. A light scroll, swipe or arrow key glides on to the next scene */
let q=0, target=0, rate=0, then=0, playing=false, ended=false, lastNudge=0, beat=false;
const nudge=()=>{const n=performance.now();if(!playing||n-lastNudge<900)return;lastNudge=n;target=Math.min(N,Math.floor(Math.max(q,target)+HALF)+1);if(target>=N)finish()};
function tick(now){
  if(ended===2)return;
  const dt=Math.min(.25,(now-then)/1000);then=now;
  if(playing){const want=1/DREAM.secondsPerScene;const goal=q<target-.0?1.5:want;rate+=(goal-rate)*(1-Math.exp(-dt*3));q=Math.min(N-.02,q+rate*dt);if(q>=N-.03)finish()}
  const t=now/1000;if(!calm&&(beat=!beat))paint(t);draw(q,t);requestAnimationFrame(tick);
}
function finish(){
  if(ended)return;ended=true;playing=false;scrollTo({top:0,behavior:'instant'});
  root.classList.add('leaving');               // the picture brightens into blush, and the site appears through it
  setTimeout(()=>window.dispatchEvent(new Event('storyopen')),1500);
  setTimeout(()=>{root.classList.add('gone');document.body.style.overflow='';document.body.classList.remove('dreaming')},1300);
  setTimeout(()=>{ended=2;root.hidden=true;root.innerHTML='';removeEventListener('wheel',onWheel);const h=location.hash&&document.querySelector(location.hash);if(h)h.scrollIntoView()},3600);
}
const onWheel=e=>{if(playing&&e.deltaY>12)nudge()}; addEventListener('wheel',onWheel,{passive:true});
let ty=null; root.addEventListener('touchstart',e=>{ty=e.touches[0].clientY},{passive:true});
root.addEventListener('touchmove',e=>{e.preventDefault();if(ty!==null&&ty-e.touches[0].clientY>36){ty=null;nudge()}},{passive:false});
addEventListener('keydown',e=>{if(playing&&['ArrowDown','ArrowRight','PageDown'].includes(e.key))nudge();if(playing&&e.key==='Escape')finish()});
build(); el('dVeil',root);
const skip=document.createElement('button');skip.type='button';skip.className='dSkip';skip.textContent='Skip';skip.setAttribute('aria-label','Skip to the website');skip.onclick=finish;root.append(skip);
addEventListener('resize',()=>{if(ended===2)return;if(isWide()!==layout)build();else size()});
then=performance.now();requestAnimationFrame(tick);
// app.js calls this once the crest has glowed
window.playDream=()=>{let go=false;const start=()=>{if(go)return;go=true;playing=true;root.classList.add('on')};Promise.all([clothReady,...loads]).then(start);setTimeout(start,5000)};
})();
