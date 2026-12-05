/* ---------- Tìm kiếm YouTube ---------- */
const YT_KEY="AIzaSyBieVhUVnUMP6DDq99k-4CgL34-aqMbeJ0";/* khóa YouTube Data API v3 (nên giới hạn theo trang web trong Google Cloud) */
const dec=s=>{const t=document.createElement("textarea");t.innerHTML=s;return t.value};
const SH=()=>LS.get("akam:yh",[]);
async function ytSearch(q){
  const key=q.toLowerCase(),C=LS.get("akam:ysc",{}),c=C[key];
  if(c&&Date.now()-c.t<3600000)return c.items;
  const r=await fetch("https://www.googleapis.com/youtube/v3/search?"+new URLSearchParams({part:"snippet",type:"video",maxResults:"15",q:q,videoEmbeddable:"true",videoSyndicated:"true",regionCode:"VN",relevanceLanguage:"vi",key:YT_KEY}));
  const j=await r.json().catch(()=>({}));
  if(!r.ok){const e=j.error||{};throw{status:r.status,why:(e.errors&&e.errors[0]&&e.errors[0].reason)||e.status||"",msg:e.message||""}}
  const items=(j.items||[]).filter(x=>x.id&&x.id.videoId&&x.snippet).map(x=>{const th=x.snippet.thumbnails||{};return{id:x.id.videoId,title:dec(x.snippet.title),ch:dec(x.snippet.channelTitle),th:(th.medium||th.default||{}).url||""}});
  C[key]={t:Date.now(),items:items};
  Object.keys(C).sort((a,b)=>C[b].t-C[a].t).slice(15).forEach(k=>{delete C[k]});
  LS.set("akam:ysc",C);
  return items;
}
function yerr(e){
  if(!e||e.status==null)return "Không kết nối được YouTube. Nếu đang mở trong Claude, hãy mở trang trên GitHub Pages.";
  const w=e.why||"",m=e.msg||"";
  if(/quotaExceeded|rateLimitExceeded/i.test(w))return "Hôm nay đã hết lượt tìm YouTube. Bạn vẫn dán link để phát được, hoặc thử lại ngày mai.";
  if(/accessNotConfigured|SERVICE_DISABLED/i.test(w)||/has not been used|is disabled/i.test(m))return "Chưa bật YouTube Data API v3 cho key này trong Google Cloud.";
  if(/ipRefererBlocked/i.test(w)||/referer/i.test(m))return "API key đang chặn trang này. Trong Google Cloud, thêm https://woru0807.github.io/* vào HTTP referrers của key.";
  if(/keyInvalid|API_KEY_INVALID/i.test(w)||/API key not valid/i.test(m)||e.status===400)return "API key không hợp lệ hoặc đã bị xóa.";
  return "YouTube báo lỗi ("+e.status+"): "+(m||w||"không rõ");
}
const syncClr=()=>{$("sclr").hidden=!$("sq").value};
function histShow(){
  const box=$("sh"),v=$("sq").value.trim().toLowerCase(),H=SH().filter(x=>!v||x.q.toLowerCase().includes(v));
  box.textContent="";if(!H.length)return;
  const ul=document.createElement("ul");ul.className="hl";
  H.forEach(x=>{
    const li=document.createElement("li"),ck=document.createElement("span"),tx=document.createElement("span");
    ck.className="ck";ck.textContent="🕘";tx.className="tx";tx.textContent=x.q;li.append(ck,tx);
    if(x.th){const im=document.createElement("img");im.src=x.th;im.alt="";im.loading="lazy";im.referrerPolicy="no-referrer";im.onerror=()=>im.remove();li.appendChild(im)}
    const fl=document.createElement("button");fl.type="button";fl.className="fl";fl.textContent="↖";fl.setAttribute("aria-label","Điền vào ô tìm kiếm");
    fl.onclick=e=>{e.stopPropagation();$("sq").value=x.q;syncClr();$("sq").focus();histShow()};
    li.appendChild(fl);li.onclick=()=>{$("sq").value=x.q;syncClr();doSearch(x.q)};
    ul.appendChild(li);
  });
  box.appendChild(ul);
  const c=document.createElement("button");c.type="button";c.className="hc";c.textContent="Xóa lịch sử tìm kiếm";
  c.onclick=()=>{LS.set("akam:yh",[]);histShow()};box.appendChild(c);
}
function addYT(it,go){
  const t=parse("https://www.youtube.com/watch?v="+it.id);if(!t)return;
  t.title=t.label=it.title;Q.push(t);saveQ();drawQ();
  if(go)play(Q.length-1);else $("smsg").textContent="Đã thêm “"+it.title+"” vào danh sách phát.";
}
let sbusy=false;
async function doSearch(q){
  q=(q||"").trim();if(!q||sbusy)return;
  sbusy=true;$("sh").textContent="";const m=$("smsg"),ul=$("sres");ul.textContent="";m.textContent="Đang tìm…";$("sq").blur();
  try{
    const items=await ytSearch(q);
    m.textContent=items.length?"":"Không tìm thấy kết quả phù hợp (đã lọc các video không cho phát ngoài YouTube).";
    items.forEach(it=>{
      const li=document.createElement("li"),inf=document.createElement("div"),ti=document.createElement("div"),ch=document.createElement("div"),ad=document.createElement("button");
      if(it.th){const im=document.createElement("img");im.src=it.th;im.alt="";im.loading="lazy";im.referrerPolicy="no-referrer";im.onerror=()=>im.remove();li.appendChild(im)}
      inf.className="in";ti.className="ti";ti.textContent=it.title;ch.className="ch";ch.textContent=it.ch;inf.append(ti,ch);
      ad.type="button";ad.className="ad";ad.textContent="＋";ad.setAttribute("aria-label","Thêm vào danh sách phát");
      ad.onclick=e=>{e.stopPropagation();addYT(it,false)};
      li.onclick=()=>addYT(it,true);li.append(inf,ad);ul.appendChild(li);
    });
    const H=SH().filter(x=>x.q.toLowerCase()!==q.toLowerCase());H.unshift({q:q,th:items[0]?items[0].th:""});LS.set("akam:yh",H.slice(0,10));
  }catch(e){m.textContent=yerr(e)}
  finally{sbusy=false}
}
$("sf").onsubmit=e=>{e.preventDefault();doSearch($("sq").value)};
$("sq").addEventListener("focus",histShow);
$("sq").addEventListener("input",()=>{syncClr();histShow()});
$("sclr").onclick=()=>{$("sq").value="";syncClr();$("sq").focus();histShow()};

