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

/* THE ROAD, traced from the paintings: [down the picture, across the picture]. The couple only ever walks along this line */
const ROAD={
 phone:[[.27,.585],[.3,.565],[.32,.53],[.36,.41],[.4,.31],[.44,.265],[.48,.24],[.52,.23],[.56,.257],[.6,.295],[.64,.345],[.68,.42],[.72,.465],[.76,.515],[.8,.545],[.84,.575],[.88,.585],[.92,.605],[1,.63]],
 wide:[[.22,.47],[.26,.5],[.3,.56],[.34,.61],[.38,.628],[.42,.62],[.46,.595],[.48,.575],[.52,.505],[.56,.45],[.6,.415],[.64,.396],[.68,.382],[.72,.372],[.76,.376],[.8,.392],[.84,.412],[.88,.438],[.92,.462],[1,.51]]};
const roadAt=(R,v)=>{let i=0;while(i<R.length-2&&R[i+1][0]<v)i++;const p=R[Math.max(0,i-1)][1],a=R[i],b=R[i+1],n=R[Math.min(R.length-1,i+2)][1],t=clamp((v-a[0])/(b[0]-a[0]));
  return .5*(2*a[1]+(b[1]-p)*t+(2*p-5*a[1]+4*b[1]-n)*t*t+(3*a[1]-p-3*b[1]+n)*t*t*t)};
/* THE SCENES. The couple: ['couple', start, end, size at the end]: start and end are places on the ROAD (or [x,y] on the screen, for the book).
   Everything else: x,y = where the foot of a thing stands (share of the screen), w = width, near = distance from the camera (1 = the couple).
   phone widths are shares of the screen width; wide widths are shares of the screen height.
   cam = [sideways, up/down, zoom] from the start to the end of the scene */
const S=DREAM.signs, scenes=[
 {cam:[[0,0,1],[0,-.01,1.07]],
  phone:[['palm',.12,.63,.34,.6],['bush',.93,.67,.42,.7],['bush',.04,.71,.42,.75],['book',.5,.99,1.12],['couple',[.5,.785],[.49,.84],.66],['branch',.76,0,.6,1.25]],
  wide:[['palm',.13,.7,.42,.6],['palm',.93,.63,.32,.6],['bush',.25,.74,.36,.7],['book',.5,1.02,.88],['couple',[.5,.8],[.495,.88],.48],['bush',.01,1.08,.7,1.3],['bush',1,1.1,.7,1.3],['branch',.8,0,.6,1.25]]},
 {zoom:1.3,zoomWide:1.7,cam:[[.02,0,1],[-.02,0,1.08]],
  phone:[['palm',.95,.72,.6,.7],['couple',.7,.79,.96],['bush',.02,1.06,.66,1.3],['bush',1.03,1.09,.62,1.35]],
  wide:[['palm',.87,.88,.6,.7],['bush',.2,.82,.5,.7],['couple',.77,.835,1],['bush',.1,1.12,.8,1.3],['bush',.93,1.14,.8,1.35]]},
 {flip:1,cam:[[-.02,0,1.06],[.02,0,1]],
  phone:[['palm',.1,.7,.5,.7],['sign',.15,.92,.31,.8,S[0]],['couple',.52,.77,.54],['bush',.98,.95,.56,1.2],['bush',-.02,1.05,.7,1.4]],
  wide:[['palm',.08,.84,.5,.7],['sign',.7,.86,.32,.8,S[0]],['couple',.5,.74,.47],['bush',.94,1.02,.66,1.2],['bush',.03,1.08,.8,1.4]]},
 {cam:[[.03,.01,1],[-.03,-.01,1.06]],
  phone:[['palm',.93,.66,.42,.65],['sign',.22,.83,.42,1,S[1]],['bush',.02,1,.66,1.25],['palm',1.02,1.05,.95,1.35]],
  wide:[['palm',.89,.62,.36,.6],['sign',.27,.93,.37,1,S[1]],['bush',.06,1.05,.7,1.25],['palm',.95,1.12,.84,1.35]]},
 {cam:[[0,.01,1.08],[0,0,1]],
  phone:[['bush',.06,.7,.5,.8],['bush',1,.66,.5,.8],['couple',.6,.83,.68],['branch',.76,0,.56,1.25],['branchL',.24,0,.56,1.25]],
  wide:[['bush',.2,.8,.5,.8],['bush',.03,.86,.6,.9],['bush',.97,.66,.46,.8],['couple',.54,.755,.53],['bush',-.01,1.12,.8,1.3],['bush',1.02,1.12,.8,1.3],['branch',.8,0,.46,1.25],['branchL',.2,0,.46,1.25]]},
 {cam:[[0,0,1.06],[0,0,1]],
  phone:[['bush',.96,.68,.46,.7],['bush',.03,.68,.46,.7],['couple',.37,.44,.46],['book',.5,.99,1.12,1,1],['branch',.78,0,.52,1.25]],
  wide:[['palm',.93,.63,.36,.6],['bush',.2,.76,.42,.7],['couple',.26,.33,.34],['book',.5,1.02,.8,1,1],['bush',.02,1.08,.7,1.3],['bush',.99,1.1,.7,1.3],['branch',.8,0,.6,1.25]]}];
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
   float leg=smoothstep(.52,.95,p.y)*smoothstep(.66,.72,p.x);float g=sin(t*3.6128);
   vec2 q=p+veil*vec2(.014*sin(t*.8+p.y*7.),.024*sin(t*.62+p.x*9.))+hem*vec2(.006*sin(t*.55+p.y*9.)+.007*g*smoothstep(.62,.97,p.y),0.)+leg*vec2(.012*g,.007*g);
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
    s.things=(wide?s.wide:s.phone).map(([img,x,y,w,near=img==='couple'&&!Array.isArray(x)?.45:1,words])=>{
      const it={img,x,y,w,near,words}, name=img==='branchL'?'branch':img, e=it.el=el('thing'+(img==='branchL'?' flip':''),plane(near)), inn=el('in',e);
      if(img==='couple'){el('shade',inn);const c=document.createElement('canvas');c.width=cloth.width;c.height=cloth.height;c.setAttribute('role','img');c.setAttribute('aria-label','Rukii and Chuks in their wedding clothes, hand in hand');inn.append(c);couples.push(c);s.couple=c;s.walk=it}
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
    const ar=wide?1090/2720:1600/1752, hz=wide?.17:.124, k=(wide&&s.zoomWide)||s.zoom||1.05;
    const lw=Math.max(W*(wide?1.14:1.25),H*.62/(1-hz)/ar)*k, lh=lw*ar; const m=s.things.find(i=>i.img==='couple'), line=wide?ROAD.wide:ROAD.phone, side=v=>s.flip?1-roadAt(line,v):roadAt(line,v);
    // slide the painting so the stretch of road they walk sits in the middle of the screen
    const left=m&&!Array.isArray(m.x)?clamp(W/2-lerp(side(m.x),side(m.y),.62)*lw,W*1.02-lw,-W*.02):(W-lw)/2, top=H*.45-lh*hz;
    Object.assign(s.landEl.style,{width:lw+'px',left:left+'px',top:top+'px'});
    if(m){const far=wide?.16:.11, onRoad=!Array.isArray(m.x);m.at=onRoad?k=>{const v=far+1/lerp(1/(m.x-far),1/(m.y-far),k);return[left+side(v)*lw,top+v*lh,(v-far)/(m.y-far)]}:k=>[lerp(m.x[0],m.y[0],k)*W,lerp(m.x[1],m.y[1],k)*H,lerp(.93,1,k)]}
    for(const it of s.things){
      const w=it.w*U, c=it.img==='couple', b=it.img.startsWith('branch'), ww=c?w*1.12:w, h=w*ratio[it.img];
      if(c){Object.assign(it.el.style,{width:ww+'px',left:0,top:0,transformOrigin:'0 0'});it.fx=ww*.536;it.fy=ww*CR*.917;continue}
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
    if(s.couple){blit(s.couple);
      const m=s.walk,[x,y,z]=m.at(k), step=calm?0:t*Math.PI*1.15, bob=calm?0:Math.abs(Math.sin(step))*m.fy*.007*z, lean=calm?0:Math.sin(step)*.35;
      m.el.style.transform=`translate(${x}px,${y-bob}px) rotate(${lean}deg) scale(${z}) translate(${-m.fx}px,${-m.fy}px)`}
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
