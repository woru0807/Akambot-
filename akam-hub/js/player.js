/* ---------- Trình phát nhạc đa nguồn ---------- */
function parse(u){
  u=(u||"").trim();if(!u)return null;
  if(!/^https?:\/\//i.test(u))u="https://"+u;
  let url;try{url=new URL(u)}catch(e){return null}
  const raw=url.hostname,h=raw.replace(/^(www\.|m\.|music\.)/,""),p=url.pathname,q=url.searchParams,base={open:url.href};
  if(/\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|weba|webm|mp4)$/i.test(p)){let n=p.split("/").pop();try{n=decodeURIComponent(n)}catch(e){}return{...base,k:"audio",src:url.href,label:"File: "+n}}
  if(["youtu.be","youtube.com","youtube-nocookie.com"].includes(h)){
    const id=h==="youtu.be"?p.slice(1):(q.get("v")||(p.match(/\/(?:shorts|embed|live|v)\/([\w-]{6,})/)||[])[1]),list=q.get("list");
    const o="autoplay=1&enablejsapi=1&playsinline=1&rel=0";
    if(id)return{...base,k:"yt",src:"https://www.youtube-nocookie.com/embed/"+id+"?"+o+(list?"&list="+list:""),label:"YouTube · "+id};
    if(list)return{...base,k:"yt",src:"https://www.youtube-nocookie.com/embed/videoseries?list="+list+"&"+o,label:"YouTube · danh sách phát"};
  }
  if(h==="open.spotify.com"){const m=p.match(/\/(track|album|playlist|episode|show|artist)\/(\w+)/);if(m)return{...base,k:"frame",src:"https://open.spotify.com/embed/"+m[1]+"/"+m[2],label:"Spotify · "+m[1]}}
  if(h==="soundcloud.com"||h==="on.soundcloud.com")return{...base,k:"frame",src:"https://w.soundcloud.com/player/?auto_play=true&url="+encodeURIComponent(url.href),label:"SoundCloud · "+p.slice(1,40)};
  if(raw==="music.apple.com")return{...base,k:"frame",src:"https://embed.music.apple.com"+p+url.search,label:"Apple Music"};
  if(h==="deezer.com"){const m=p.match(/(track|album|playlist)\/(\d+)/);if(m)return{...base,k:"frame",src:"https://widget.deezer.com/widget/dark/"+m[1]+"/"+m[2],label:"Deezer · "+m[1]}}
  if(h==="vimeo.com"){const m=p.match(/(\d+)/);if(m)return{...base,k:"frame",src:"https://player.vimeo.com/video/"+m[1]+"?autoplay=1",label:"Vimeo · "+m[1]}}
  if(h==="dailymotion.com"||raw==="dai.ly"){const m=raw==="dai.ly"?p.slice(1):(p.match(/\/video\/(\w+)/)||[])[1];if(m)return{...base,k:"frame",src:"https://www.dailymotion.com/embed/video/"+m+"?autoplay=1",label:"Dailymotion · "+m}}
  if(h==="mixcloud.com")return{...base,k:"frame",src:"https://player-widget.mixcloud.com/widget/iframe/?autoplay=1&feed="+encodeURIComponent(p),label:"Mixcloud · "+p.slice(1,40)};
  if(h==="bilibili.com"){const m=p.match(/(BV\w+)/);if(m)return{...base,k:"frame",src:"https://player.bilibili.com/player.html?autoplay=1&bvid="+m[1],label:"Bilibili · "+m[1]}}
  if(h==="tiktok.com"){const m=p.match(/\/video\/(\d+)/);if(m)return{...base,k:"frame",src:"https://www.tiktok.com/embed/v2/"+m[1],label:"TikTok · "+m[1]}}
  if(h==="facebook.com"||raw==="fb.watch")return{...base,k:"frame",src:"https://www.facebook.com/plugins/video.php?autoplay=true&href="+encodeURIComponent(url.href),label:"Facebook · video"};
  return{...base,k:"auto",src:url.href,label:h+p.slice(0,28)};
}
let Q=LS.get("akam:q",[]).map(x=>{const t=parse(x.open);if(t&&x.title){t.title=x.title;t.label=x.title}return t}).filter(Boolean),cur=-1,el=null,playing=false,shuf=false,rep=0;
const st=$("stage");
const fmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
function saveQ(){LS.set("akam:q",Q.map(x=>({open:x.open,title:x.title})))}
function setProg(c,d){$("seek").max=d>0?d:100;$("seek").value=c||0;$("t1").textContent=fmt(c);$("t2").textContent=fmt(d);if("mediaSession" in navigator&&navigator.mediaSession.setPositionState&&d>0&&c>=0&&c<=d){try{navigator.mediaSession.setPositionState({duration:d,playbackRate:1,position:c})}catch(e){}}}
function icon(b){playing=b;$("pp").textContent=b?"⏸":"▶";if("mediaSession" in navigator)navigator.mediaSession.playbackState=b?"playing":"paused"}
function yt(func,args){if(el&&el.contentWindow)el.contentWindow.postMessage(JSON.stringify({event:"command",func,args:args||[]}),"*")}
function drawQ(){
  const ul=$("queue");ul.textContent="";
  Q.forEach((t,i)=>{
    const li=document.createElement("li");if(i===cur)li.className="cur";
    const s=document.createElement("span");s.textContent=(i===cur?"▶ ":"")+t.label;s.onclick=()=>play(i);
    const x=document.createElement("button");x.textContent="✕";x.setAttribute("aria-label","Xóa");
    x.onclick=()=>{Q.splice(i,1);if(i<cur)cur--;else if(i===cur){cur=-1;stop()}saveQ();drawQ()};
    li.append(s,x);ul.appendChild(li);
  });
}
function stop(){$("bgrow").hidden=true;if(el&&el.pause){el.pause();el.src=""}el=null;st.textContent="Tìm bài hát hoặc dán link bên dưới để nghe nhạc 🎵";st.style.fontSize="";$("nowt").textContent="Chưa có bài nào đang phát";icon(false);setProg(0,0)}
function fallback(t,blocked){
  el=null;icon(false);st.textContent="";st.style.fontSize="";
  const d=document.createElement("div");d.textContent=blocked?"Trang xuất bản trong Claude chặn trình phát nhúng, nên link này cần nghe ở tab ngoài.":"Link này không phát trực tiếp được trong trang.";
  const a=document.createElement("a");a.href=t.open;a.target="_blank";a.rel="noopener";a.textContent="▶ Mở & nghe trong tab mới ↗";a.style.cssText="display:inline-block;margin-top:12px;padding:10px 18px;border-radius:14px;color:#fff;font-weight:700;text-decoration:none;background:linear-gradient(135deg,var(--g),var(--g2))";
  d.append(document.createElement("br"),a);st.appendChild(d);
}
const OE={youtube:"https://www.youtube.com/oembed?format=json&url=",spotify:"https://open.spotify.com/oembed?url=",soundcloud:"https://soundcloud.com/oembed?format=json&url=",vimeo:"https://vimeo.com/api/oembed.json?url="};
async function title(t){
  if(t.title||t.k==="audio")return;
  const k=Object.keys(OE).find(x=>t.label.toLowerCase().startsWith(x));if(!k)return;
  try{const r=await fetch(OE[k]+encodeURIComponent(t.open));if(!r.ok)return;const j=await r.json();
    if(j.title){t.title=t.label=j.title;if(Q[cur]===t){$("nowt").textContent="Đang phát: "+j.title;mediaMeta(t)}saveQ();drawQ()}}catch(e){}
}
document.addEventListener("securitypolicyviolation",e=>{if(cur>=0&&Q[cur]&&/frame|child/.test(e.violatedDirective))fallback(Q[cur],true)});
function play(i){
  if(i<0||i>=Q.length)return;
  if(el&&el.pause){el.pause();el.src=""}
  cur=i;const t=Q[i];el=null;st.textContent="";st.style.fontSize="";setProg(0,0);
  $("nowt").textContent="Đang phát: "+t.label;$("msg").textContent="";mediaMeta(t);bgInfo(t);title(t);
  if(t.k==="yt"||t.k==="frame"){
    const f=document.createElement("iframe");f.allow="autoplay; encrypted-media; fullscreen; picture-in-picture";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";
    f.onload=()=>{if(t.k==="yt")f.contentWindow.postMessage(JSON.stringify({event:"listening",id:1,channel:"widget"}),"*")};
    f.src=t.src;st.appendChild(f);el=f;icon(true);
  }else{
    const a=new Audio();a.src=t.src;el=a;
    a.ontimeupdate=()=>setProg(a.currentTime,a.duration||0);
    a.onplay=()=>icon(true);a.onpause=()=>icon(false);a.onended=()=>next(true);a.onerror=()=>fallback(t);
    st.textContent="🎵";st.style.fontSize="56px";
    a.play().catch(()=>{});
  }
  drawQ();
}
function next(auto){
  if(!Q.length)return;
  if(auto&&rep===2){play(cur);return}
  let n=shuf&&Q.length>1?(()=>{let r;do{r=Math.floor(Math.random()*Q.length)}while(r===cur);return r})():cur+1;
  if(n>=Q.length){if(rep===1||!auto)n=0;else{icon(false);return}}
  play(n);
}
function prev(){if(Q.length)play(cur<=0?Q.length-1:cur-1)}
addEventListener("message",e=>{
  if(!el||e.source!==el.contentWindow||typeof e.data!=="string")return;
  let d;try{d=JSON.parse(e.data)}catch(x){return}
  if(d.event==="infoDelivery"&&d.info){
    if(d.info.currentTime!=null)setProg(d.info.currentTime,d.info.duration||+$("seek").max);
    if(d.info.playerState===1)icon(true);else if(d.info.playerState===2)icon(false);else if(d.info.playerState===0)next(true);
  }
});
$("pp").onclick=()=>{
  if(!el){if(Q.length)play(cur<0?0:cur);return}
  if(el.pause){el.paused?el.play():el.pause()}
  else if(el.src.includes("youtube")){yt(playing?"pauseVideo":"playVideo");icon(!playing)}
  else $("msg").textContent="Với nguồn này, hãy bấm nút phát ngay trong khung video.";
};
$("next").onclick=()=>next(false);$("prev").onclick=prev;
$("shuf").onclick=()=>{shuf=!shuf;$("shuf").classList.toggle("on",shuf)};
$("rep").onclick=()=>{rep=(rep+1)%3;$("rep").textContent=rep===2?"🔂":"🔁";$("rep").classList.toggle("on",rep>0)};
$("seek").oninput=e=>{const v=+e.target.value;if(el&&el.pause)el.currentTime=v;else if(el)yt("seekTo",[v,true])};
function add(){
  const v=$("url").value;if(!v.trim())return;
  const t=parse(v);if(!t){$("msg").textContent="Link không hợp lệ, hãy kiểm tra lại.";return}
  Q.push(t);saveQ();$("url").value="";play(Q.length-1);
}
$("go").onclick=add;$("url").addEventListener("keydown",e=>{if(e.key==="Enter")add()});
$("clr").onclick=()=>{Q=[];cur=-1;saveQ();stop();drawQ()};

/* ---------- Phát nền: tên bài + nút điều khiển trên thông báo / màn hình khóa ---------- */
function ytId(t){const m=/(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/)([\w-]{11})/.exec(t.open||"")||/\/embed\/([\w-]{11})/.exec(t.src||"");return m?m[1]:""}
function mediaMeta(t){
  if(!("mediaSession" in navigator)||typeof MediaMetadata==="undefined")return;
  try{
    const id=t.k==="yt"?ytId(t):"";
    navigator.mediaSession.metadata=new MediaMetadata({title:t.title||t.label||"Akam Hub",artist:"Akam Hub",album:"Danh sách phát",artwork:id?[{src:"https://i.ytimg.com/vi/"+id+"/mqdefault.jpg",sizes:"320x180",type:"image/jpeg"}]:[]});
  }catch(e){}
}
function bgInfo(t){
  const n=$("bgnote"),a=$("ytapp");$("bgrow").hidden=false;a.hidden=true;
  if(t.k==="audio")n.textContent="🎧 File nhạc này phát nền được: bạn có thể thoát trang hoặc tắt màn hình, điều khiển ngay trên thông báo hoặc màn hình khóa.";
  else if(t.k==="yt"){n.textContent="YouTube không cho trang web phát nền: trình duyệt sẽ dừng nhạc khi bạn thoát trang. Muốn nghe nền, hãy mở bằng ứng dụng YouTube (cần YouTube Premium).";a.href=t.open;a.hidden=false}
  else n.textContent="Nguồn này có thể bị dừng khi bạn thoát trang, tùy trình duyệt.";
}
function seekTo(v){if(el&&el.pause)el.currentTime=v;else if(el)yt("seekTo",[v,true])}
function seekBy(d){seekTo(Math.max(0,(+$("seek").value||0)+d))}
if("mediaSession" in navigator){
  const set=(n,f)=>{try{navigator.mediaSession.setActionHandler(n,f)}catch(e){}};
  set("play",()=>{if(!playing)$("pp").onclick()});
  set("pause",()=>{if(playing)$("pp").onclick()});
  set("previoustrack",prev);set("nexttrack",()=>next(false));
  set("seekbackward",d=>seekBy(-((d&&d.seekOffset)||10)));
  set("seekforward",d=>seekBy((d&&d.seekOffset)||10));
  set("seekto",d=>{if(d&&d.seekTime!=null)seekTo(d.seekTime)});
}

