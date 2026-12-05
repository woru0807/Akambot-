/* Sao trắng bay liên tục từ dưới lên */
(()=>{
  const cv=document.getElementById("stars");if(!cv||!cv.getContext)return;
  const cx=cv.getContext("2d"),dpr=Math.min(window.devicePixelRatio||1,2);
  const k=matchMedia("(prefers-reduced-motion: reduce)").matches?.35:1;
  let W=0,H=0,S=[];
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function mk(s,fresh){const big=Math.random()<.24;s=s||{};s.big=big;s.r=big?rnd(4,8):rnd(.7,2);s.x=rnd(-.15*W,W);s.y=fresh?rnd(0,H):H+rnd(10,60);s.vy=big?rnd(30,70):rnd(45,130);s.vx=rnd(10,45);s.tw=rnd(1.5,4);s.ph=rnd(0,6.28);return s}
  function fit(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
  function spark(x,y,r){cx.beginPath();cx.moveTo(x,y-r);cx.quadraticCurveTo(x,y,x+r,y);cx.quadraticCurveTo(x,y,x,y+r);cx.quadraticCurveTo(x,y,x-r,y);cx.quadraticCurveTo(x,y,x,y-r);cx.fill()}
  fit();
  const n=Math.round(Math.min(110,Math.max(45,W*H/9000)));
  for(let i=0;i<n;i++)S.push(mk(null,true));
  addEventListener("resize",fit);
  let last=performance.now();
  function tick(t){
    requestAnimationFrame(tick);
    const dt=Math.min((t-last)/1000,.05);last=t;
    if(document.documentElement.dataset.theme==="light"){return}
    cx.clearRect(0,0,W,H);cx.fillStyle="#fff";
    for(const s of S){
      s.y-=s.vy*dt*k;s.x+=s.vx*dt*k;
      if(s.y<-20||s.x>W+20)mk(s,false);
      const a=.55+.45*Math.sin(t/1000*s.tw+s.ph);
      if(s.big){cx.globalAlpha=a*.22;cx.beginPath();cx.arc(s.x,s.y,s.r*1.9,0,6.2832);cx.fill();cx.globalAlpha=a;spark(s.x,s.y,s.r)}
      else{cx.globalAlpha=a*.9;cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.2832);cx.fill()}
    }
    cx.globalAlpha=1;
  }
  requestAnimationFrame(tick);
})();

/* Menu 3 gạch */
(()=>{
  const R=document.documentElement,b=document.getElementById('menu'),d=document.getElementById('drawer');
  const set=o=>{R.classList.toggle('menu',o);b.setAttribute('aria-expanded',String(o));d.inert=!o};
  b.onclick=()=>set(true);
  document.getElementById('dclose').onclick=()=>set(false);
  document.getElementById('ov').onclick=()=>set(false);
  d.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
})();

