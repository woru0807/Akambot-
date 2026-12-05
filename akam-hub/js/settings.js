/* ---------- Cài đặt & Góp ý ---------- */
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme:dark)").matches};
function themeLabel(){$("theme").textContent=isDark()?"Đang bật":"Đang tắt"}
$("theme").onclick=()=>{const t=isDark()?"light":"dark";document.documentElement.dataset.theme=t;LS.set("akam:theme",t);themeLabel()};
{const t=LS.get("akam:theme",null);if(t)document.documentElement.dataset.theme=t}
const DH_RE=/^https:\/\/(?:(?:canary|ptb)\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;
function discord(title,text){
  const u=LS.get("akam:dh","");if(!u)return Promise.reject(0);
  return fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:"Akam Hub Bot",allowed_mentions:{parse:[]},embeds:[{title,description:text.slice(0,1500),color:1096065,timestamp:new Date().toISOString(),footer:{text:"Akam Hub"}}]})});
}
function dstate(){$("dmsg").textContent=LS.get("akam:dh","")?"✅ Đã kết nối Discord trên thiết bị này.":"Chưa kết nối.";$("dh").value=""}
$("dsave").onclick=()=>{const u=$("dh").value.trim();if(!DH_RE.test(u)){$("dmsg").textContent="Link webhook không hợp lệ. Link đúng bắt đầu bằng https://discord.com/api/webhooks/";return}LS.set("akam:dh",u);dstate();$("dmsg").textContent="✅ Đã lưu. Bấm “Gửi thử” để kiểm tra."};
$("dtest").onclick=async()=>{$("dmsg").textContent="Đang gửi thử…";try{const r=await discord("✅ Kết nối thành công","Akam Hub đã kết nối với Discord của bạn.");$("dmsg").textContent=r.ok?"✅ Đã gửi, hãy xem kênh Discord của bạn.":"❌ Discord từ chối (link sai hoặc webhook đã bị xóa)."}catch(e){$("dmsg").textContent=LS.get("akam:dh","")?"❌ Không gửi được (hãy mở trang ngoài Claude, ví dụ trên GitHub Pages).":"Hãy dán link webhook và bấm Lưu trước."}};
$("ddel").onclick=()=>{LS.set("akam:dh","");dstate()};
dstate();
const AH=k=>({"x-api-key":k,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true","content-type":"application/json"});
function akstate(){$("akmsg").textContent=LS.get("akam:ak","")?"✅ Đã lưu key trên thiết bị này.":"Chưa có key.";$("ak").value=""}
$("aksave").onclick=()=>{const k=$("ak").value.trim();if(!/^sk-ant-[\w-]{20,}$/.test(k)){$("akmsg").textContent="Key không hợp lệ. Key đúng bắt đầu bằng sk-ant-";return}LS.set("akam:ak",k);akstate();$("akmsg").textContent="✅ Đã lưu. Bấm “Thử” để kiểm tra."};
$("akdel").onclick=()=>{LS.set("akam:ak","");akstate()};
$("aktest").onclick=async()=>{
  const k=LS.get("akam:ak","");if(!k){$("akmsg").textContent="Hãy dán key và bấm Lưu trước.";return}
  $("akmsg").textContent="Đang thử…";
  try{const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:AH(k),body:JSON.stringify({model:"claude-sonnet-5-5",max_tokens:20,messages:[{role:"user",content:"Say OK"}]})});const j=await r.json();$("akmsg").textContent=r.ok?"✅ Key hoạt động, Nova sẵn sàng.":"❌ "+((j.error&&j.error.message)||"Key bị từ chối.")}
  catch(e){$("akmsg").textContent="❌ Không kết nối được (hãy mở trang ngoài Claude, ví dụ trên GitHub Pages)."}
};
akstate();
$("fsend").onclick=async()=>{
  const v=$("fb").value.trim(),m=$("fmsg"),b=$("fsend");if(!v){m.textContent="Hãy nhập nội dung trước khi gửi.";return}
  if(Date.now()-LS.get("akam:fbt",0)<30000){m.textContent="Bạn gửi hơi nhanh, hãy đợi ít giây rồi gửi lại.";return}
  b.disabled=true;m.textContent="Đang gửi…";
  try{
    const r=API?await fetch(API+"/api/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:v})}):await discord("💬 Góp ý mới",v);
    if(!r.ok)throw 0;
    LS.set("akam:fbt",Date.now());$("fb").value="";m.textContent="Đã gửi về Discord, cảm ơn bạn! 💚";
  }catch(e){
    const a=LS.get("akam:fb",[]);a.push({t:Date.now(),v});LS.set("akam:fb",a);
    m.textContent=(LS.get("akam:dh","")||API?"Chưa gửi được về Discord (hãy mở trang ngoài Claude, ví dụ trên GitHub Pages). ":"Chưa kết nối Discord — hãy vào Cài đặt → Kết nối Discord. ")+"Góp ý đã được lưu tạm trên máy bạn.";
  }
  b.disabled=false;
};

