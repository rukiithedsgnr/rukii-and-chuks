// The dream: plays between the envelope and the site, once per visit.
// Words are in data.js (DREAM). Pictures are in the dream folder.
(() => {
const root=document.getElementById('dream'), welcome=document.getElementById('welcome');
if(!root||typeof DREAM==='undefined'||!DREAM.on||!welcome||!SONG||location.hash)return;
try{if(sessionStorage.getItem('opened'))return}catch(e){}
const WORDS=DREAM, esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
root.hidden=false; document.body.classList.add('dreaming'); welcome.classList.add('toDream');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, soft=t=>t*t*t*(t*(t*6-15)+10);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(c,p)=>{const e=document.createElement('div');e.className=c;p.append(e);return e};
const pic=(n,p)=>{const i=new Image();i.src=`dream/${n}.webp`;i.alt='';p.append(i);return i};
const stage=el('',root); stage.id='dreamStage';
pic('sky',el('dSky',stage)); const scenesEl=el('',stage), mistEl=el('mist',stage);
WORDS.scenes.forEach(([title,line],i)=>{const c=el('cap',stage);c.innerHTML=`<div class="script">${i?esc(title):esc(title).replace(' &amp; ','<small>and</small>')}</div><p>${esc(line)}</p>`});
const petalsEl=el('',stage), hint=el('dHint',stage); hint.textContent='Scroll slowly ↓';
const skip=document.createElement('button'); skip.type='button'; skip.className='dSkip'; skip.textContent='Skip'; skip.setAttribute('aria-label','Skip to the invitation'); stage.append(skip);
skip.onclick=()=>scrollTo({top:root.offsetTop+root.offsetHeight,behavior:'instant'});

/* THE SCENES. Everything is planted in its scene; only the camera moves.
   x,y = where the foot of the thing stands (share of the screen), w = width, near = how close to the camera (1 = the couple)
   cam = [sideways, up/down, zoom] from the start to the end of the scene */
const scenes=[
 {land:1.12,cam:[[0,0,1],[0,-.01,1.06]],things:[
  {img:'palm',x:.12,y:.63,w:.34,near:.6},{img:'bush',x:.93,y:.67,w:.42,near:.7},{img:'bush',x:.04,y:.71,w:.42,near:.75},
  {img:'book',x:.5,y:.99,w:1.12},{img:'couple',x:.49,y:.83,w:.66},{img:'branch',x:.76,y:.3,w:.6,near:1.25}]},
 {land:1.5,cam:[[.02,0,1],[-.02,0,1.07]],things:[
  {img:'palm',x:.95,y:.72,w:.6,near:.7},{img:'couple',x:.5,y:1.07,w:1},
  {img:'bush',x:.02,y:1.06,w:.66,near:1.3},{img:'bush',x:1.03,y:1.09,w:.62,near:1.35}]},
 {land:1.15,flip:1,cam:[[-.02,0,1.05],[.02,0,1]],things:[
  {img:'palm',x:.1,y:.7,w:.5,near:.7},{img:'sign',x:.8,y:.79,w:.36,near:.8,sign:WORDS.signs[0]},
  {img:'couple',x:.45,y:.87,w:.52},{img:'bush',x:.98,y:.95,w:.56,near:1.2},{img:'bush',x:-.02,y:1.05,w:.7,near:1.4}]},
 {land:1.05,cam:[[.03,.01,1],[-.03,-.01,1.05]],things:[
  {img:'palm',x:.93,y:.66,w:.42,near:.65},{img:'sign',x:.27,y:.9,w:.46,sign:WORDS.signs[1]},
  {img:'bush',x:.02,y:1,w:.66,near:1.25},{img:'palm',x:1.02,y:1.05,w:.95,near:1.35}]},
 {land:1.2,cam:[[0,.01,1.07],[0,0,1]],things:[
  {img:'bush',x:.1,y:.76,w:.56,near:.8},{img:'bush',x:.92,y:.76,w:.56,near:.8},{img:'couple',x:.5,y:.95,w:.78},
  {img:'branch',x:.76,y:.27,w:.56,near:1.25},{img:'branch',x:.24,y:.27,w:.56,near:1.25,flip:1}]},
 {land:1.12,cam:[[0,0,1.05],[0,0,1]],things:[
  {img:'bush',x:.96,y:.68,w:.46,near:.7},{img:'bush',x:.03,y:.68,w:.46,near:.7},{img:'couple',x:.49,y:.68,w:.48},
  {img:'book',x:.5,y:.99,w:1.12,words:1},{img:'branch',x:.78,y:.25,w:.52,near:1.25}]}];
const ratio={palm:804/514,bush:584/807,sign:522/279,book:565/908,couple:756/715,branch:669/862};

/* THE VEIL AND DRESS move like cloth; faces and hands stay still */
const PAD=.06, cloth=document.createElement('canvas'); cloth.width=800; cloth.height=Math.round(800*(756+715*.12)/(715*1.12));
let paint=()=>{};
const couples=[], pimg=new Image(); pimg.onload=()=>{
  const g=cloth.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!g){const c=cloth.getContext('2d'),q=cloth.width/1.12;c.drawImage(pimg,q*PAD,q*PAD,q,q*756/715);blitAll();return}
  const sh=(t,src)=>{const o=g.createShader(t);g.shaderSource(o,src);g.compileShader(o);return o}, pr=g.createProgram();
  g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}'));
  g.attachShader(pr,sh(g.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D s;uniform float t;
   void main(){vec2 p=(v*vec2(1.12,1.1373)-vec2(.06,.0567))/vec2(1.,1.0238);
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
}; pimg.src='dream/couple.webp';
const blit=c=>{const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(cloth,0,0)}, blitAll=()=>couples.forEach(c=>blit(c));

for(const s of scenes){
  s.el=el('scene',scenesEl); s.planes=[];
  const plane=near=>{let p=s.planes.find(p=>p.near===near);if(!p||s.planes.at(-1)!==p){p={near,el:el('plane',s.el)};s.planes.push(p)}return p.el};
  s.landEl=el('thing'+(s.flip?' flip':''),plane(.45)); const li=el('in',s.landEl); pic('land',li); pic('boat',el('boat',li));
  for(const it of s.things){
    const e=it.el=el('thing'+(it.flip?' flip':''),plane(it.near||1)), inn=el('in',e);
    if(it.img==='couple'){el('shade',inn);const c=document.createElement('canvas');c.width=cloth.width;c.height=cloth.height;c.setAttribute('role','img');c.setAttribute('aria-label','Rukii and Chuks in their wedding clothes, hand in hand');c.style.position='relative';inn.append(c);couples.push(c);s.couple=c}
    else{const m=['palm','bush','branch'].includes(it.img)?el(it.img==='branch'?'hang':'sway',inn):inn;if(m!==inn)m.style.animationDelay=-Math.random()*13+'s';pic(it.img,m)}
    if(it.sign){it.board=el('board',e);const b=document.createElement('b'),i=document.createElement('i');b.textContent=it.sign[0];i.textContent=it.sign[1];it.board.append(b,i)}
    if(it.words){it.pages=el('pages',e);it.pages.innerHTML=`<p><span class="script">${esc(WORDS.book[0])}</span></p><p>${esc(WORDS.book[1])}<br><i>${esc(WORDS.book[2])}</i></p>`}
  }
}
for(let i=0;i<8;i++){
  const d=el('dPetal',petalsEl), n=el('',d); pic('petal'+(i%3+1),n); const t=24+Math.random()*16;
  d.style.cssText=`left:${Math.random()*100}%;width:${10+Math.random()*11}px;animation-duration:${t}s;animation-delay:${-Math.random()*t}s`; n.style.animationDelay=-Math.random()*14+'s';
}
const caps=[...root.querySelectorAll('.cap')]; let W,H;
function size(){
  W=stage.clientWidth;H=stage.clientHeight;const U=Math.min(W,H*.56);
  for(const s of scenes){
    const lw=Math.max(W*1.25,H*.66/.6*.75)*s.land;Object.assign(s.landEl.style,{width:lw+'px',left:(W-lw)/2+'px',top:H*.45-lw/.75*.4+'px'});
    for(const it of s.things){
      const w=it.w*(it.img==='book'?Math.min(W,H*.56):U), c=it.img==='couple', ww=c?w*1.12:w, h=c?w*756/715+w*.06:w*ratio[it.img];
      Object.assign(it.el.style,{width:ww+'px',left:(it.img==='branch'?(it.flip?-w*.08:W-w*.92):it.x*W-ww/2)+'px',top:(it.img==='branch'?-H*.02:it.y*H-h)+'px'});
      if(it.board)it.board.style.fontSize=w*.135+'px'; if(it.pages)it.pages.style.fontSize=w*.046+'px';
    }
  }
  caps.forEach((c,i)=>{c.style.top=H*(i?.115:.085)+'px';c.firstElementChild.style.fontSize=Math.min(W*(i?.135:.2),H*(i?.08:.1))+'px'});
}
const N=scenes.length, HALF=.17;   // HALF = half the length of a dissolve, as a share of one scene
function draw(p,t){
  const q=p*(N-1+.7)-.0;            // the last scene needs less scrolling
  let veil=0;
  scenes.forEach((s,i)=>{
    const a=i?soft(clamp((q-i+HALF)/(2*HALF))):1, gone=i<N-1&&q>i+1+HALF, on=a>0&&!gone;
    s.el.style.visibility=on?'visible':'hidden'; if(!on){caps[i].style.opacity=0;return}
    s.el.style.opacity=a; if(i)veil=Math.max(veil,1-Math.abs(a-.5)*2);
    const k=clamp((q-i+HALF)/(1+2*HALF)),[f,g]=s.cam, idle=calm?0:1;
    const cx=(lerp(f[0],g[0],k)+idle*Math.sin(t*.16+i)*.008)*W, cy=(lerp(f[1],g[1],k)+idle*Math.sin(t*.12+i*2)*.003)*H, z=lerp(f[2],g[2],k)-1;
    for(const pl of s.planes)pl.el.style.transform=`translate3d(${cx*pl.near}px,${cy*pl.near}px,0) scale(${1+z*pl.near})`;
    if(s.couple)blit(s.couple);
    const inn=i?soft(clamp((q-i-.06)/.2)):1, out=i<N-1?1-soft(clamp((q-i-.66)/.18)):1; caps[i].style.opacity=inn*out;
  });
  mistEl.style.opacity=veil*.95; mistEl.style.transform=`translateX(${Math.sin(t*.1)*4+(q%1)*6-3}%)`;
}
function goal(){const m=root.offsetHeight-stage.offsetHeight;return m>0?clamp(-root.getBoundingClientRect().top/m):0}
/* THE PACE: the picture follows the finger through two soft followers, and never faster than MAX */
const EASE=2.1, MAX=.075; let mid=0,cur=0,then=performance.now(),opened=false;
function tick(now){
  const dt=Math.min(.05,(now-then)/1000);then=now;
  const seen=root.getBoundingClientRect().bottom>0; document.body.classList.toggle('dreaming',seen&&root.getBoundingClientRect().bottom>innerHeight*.35);
  if(!seen){requestAnimationFrame(tick);return}
  const g=opened?goal():0;
  if(calm)cur=mid=g;else{const f=1-Math.exp(-dt*EASE);mid+=(g-mid)*f;const d=(mid-cur)*f;cur+=clamp(d,-MAX*dt,MAX*dt)}
  if(g>.012)root.classList.add('moved');
  const t=calm?0:now/1000; if(!calm)paint(t); draw(cur,t); requestAnimationFrame(tick);
}
addEventListener('storyopen',()=>{scrollTo({top:0,behavior:'instant'});opened=true;root.classList.add('open')},{once:true});
addEventListener('resize',size);
size();requestAnimationFrame(tick);
})();
