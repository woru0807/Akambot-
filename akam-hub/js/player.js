/* ---------- Nova AI ---------- */
const MODES={smart:{n:"Thông minh",p:"Trả lời chính xác, ngắn gọn, đi thẳng vào vấn đề."},creative:{n:"Sáng tạo",p:"Viết sáng tạo, giàu hình ảnh, ý tưởng mới lạ."},code:{n:"Lập trình",p:"Bạn là kỹ sư phần mềm cấp cao. Viết code sạch, có chú thích, giải thích ngắn gọn."},analyst:{n:"Phân tích",p:"Suy nghĩ từng bước, so sánh ưu nhược điểm, kết luận rõ ràng."},translate:{n:"Dịch thuật",p:"Bạn là phiên dịch viên chuyên nghiệp: dịch chính xác, tự nhiên, giữ giọng điệu; nếu người dùng không nêu ngôn ngữ đích thì dịch sang ngôn ngữ đã chọn (hoặc giữa tiếng Việt và tiếng Anh); kèm phiên âm với chữ không phải Latin."}};
const LANGS=[["auto","Tự động","vi-VN"],["vi","Tiếng Việt","vi-VN"],["en","English","en-US"],["ja","日本語","ja-JP"],["ko","한국어","ko-KR"],["zh","中文","zh-CN"],["es","Español","es-ES"],["fr","Français","fr-FR"],["de","Deutsch","de-DE"],["ru","Русский","ru-RU"],["th","ไทย","th-TH"],["id","Bahasa Indonesia","id-ID"],["pt","Português","pt-BR"],["ar","العربية","ar-SA"],["hi","हिन्दी","hi-IN"]];
const sys=()=>"Bạn là Nova, một trợ lý AI đa ngôn ngữ cao cấp, thông thạo mọi ngôn ngữ trên thế giới. "+(S.lang==="auto"?"Hãy nhận biết ngôn ngữ trong tin nhắn mới nhất của người dùng và trả lời đúng bằng ngôn ngữ đó (đổi ngay khi họ đổi ngôn ngữ; nếu không rõ thì dùng tiếng Việt). ":"Hãy luôn trả lời bằng "+LANGS.find(l=>l[0]===S.lang)[1]+", dù người dùng viết bằng ngôn ngữ nào. ")+"Rõ ràng, có cấu trúc, trung thực; nếu không chắc thì nói rõ. Dùng Markdown khi hữu ích. ";
const SUG=["Giải thích blockchain như tôi 10 tuổi","Viết email xin nghỉ phép lịch sự","Lên kế hoạch học tiếng Anh 30 ngày","Dịch “Chúc bạn một ngày tốt lành” sang 5 thứ tiếng"];
let S=LS.get("nova:chat",{mode:"smart",msgs:[]}),busy=false,ctrl=null,sample=null;
if(!S||!Array.isArray(S.msgs)||!MODES[S.mode])S={mode:"smart",msgs:[]};
if(!LANGS.some(l=>l[0]===S.lang))S.lang="auto";
const save=()=>LS.set("nova:chat",S);
function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}
function md(src){
  const B=[];
  let s=esc(src).replace(/```(\w*)\n?([\s\S]*?)(```|$)/g,(m,l,c)=>{B.push("<pre><code>"+c.replace(/\n$/,"")+"</code></pre>");return "§§"+(B.length-1)+"§§"});
  s=s.replace(/`([^`\n]+)`/g,"<code>$1</code>").replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>")
   .replace(/^#{1,2} (.*)$/gm,"<h3>$1</h3>").replace(/^#{3,} (.*)$/gm,"<h4>$1</h4>")
   .replace(/^(?:[-*] .*(?:\n|$))+/gm,m=>"<ul>"+m.trim().split("\n").map(l=>"<li>"+l.replace(/^[-*] /,"")+"</li>").join("")+"</ul>\n\n")
   .replace(/^(?:\d+\. .*(?:\n|$))+/gm,m=>"<ol>"+m.trim().split("\n").map(l=>"<li>"+l.replace(/^\d+\. /,"")+"</li>").join("")+"</ol>\n\n");
  s=s.split(/\n{2,}/).map(p=>{p=p.trim();if(!p)return "";return /^<(ul|ol|h3|h4)/.test(p)||/^§§\d+§§$/.test(p)?p:"<p>"+p.replace(/\n/g,"<br>")+"</p>"}).join("");
  return s.replace(/§§(\d+)§§/g,(m,i)=>B[+i]);
}
function renderModes(){const e=$("modes");e.textContent="";Object.keys(MODES).forEach(k=>{const b=document.createElement("button");b.type="button";b.className="mode"+(S.mode===k?" on":"");b.textContent=MODES[k].n;b.onclick=()=>{S.mode=k;save();renderModes()};e.appendChild(b)})}
function bubble(role,text){const d=document.createElement("div");d.className="msg "+role;if(role==="user")d.textContent=text;else d.innerHTML=text?md(text):'<div class="dots"><span></span><span></span><span></span></div>';return d}
function tools(d,text){const t=document.createElement("div");t.className="tools";const c=document.createElement("button");c.type="button";c.textContent="Sao chép";c.onclick=async()=>{try{await navigator.clipboard.writeText(text);c.textContent="Đã chép ✓"}catch(e){c.textContent="Không chép được"}};const v=document.createElement("button");v.type="button";v.textContent="🔊 Đọc";v.onclick=()=>speak(text,v);t.append(c,v);d.appendChild(t)}
function vlang(t){
  if(/[\u3040-\u30ff]/.test(t))return"ja-JP";if(/[\uac00-\ud7af]/.test(t))return"ko-KR";if(/[\u4e00-\u9fff]/.test(t))return"zh-CN";
  if(/[\u0e00-\u0e7f]/.test(t))return"th-TH";if(/[\u0400-\u04ff]/.test(t))return"ru-RU";if(/[\u0600-\u06ff]/.test(t))return"ar-SA";if(/[\u0900-\u097f]/.test(t))return"hi-IN";
  if(S.lang!=="auto")return LANGS.find(l=>l[0]===S.lang)[2];
  return /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t)?"vi-VN":"en-US";
}
function speak(t,b){
  const ss=window.speechSynthesis;if(!ss){b.textContent="Không hỗ trợ đọc";return}
  if(ss.speaking){ss.cancel();b.textContent="🔊 Đọc";return}
  const u=new SpeechSynthesisUtterance(t.replace(/```[\s\S]*?```/g," ").replace(/[*#`_>]/g,""));u.lang=vlang(t);
  u.onend=u.onerror=()=>{b.textContent="🔊 Đọc"};b.textContent="⏹ Dừng";ss.speak(u);
}
function renderLang(){const s=$("lang");LANGS.forEach(l=>{const o=document.createElement("option");o.value=l[0];o.textContent=l[0]==="auto"?"🌐 Tự động":l[1];s.appendChild(o)});s.value=S.lang;s.onchange=()=>{S.lang=s.value;save()}}
function renderChat(){
  const c=$("chat");c.textContent="";
  if(!S.msgs.length){
    const e=document.createElement("div");e.id="empty";e.innerHTML="<h3>Xin chào, mình là Nova ✨</h3><p>Hỏi mình bất cứ điều gì nhé.</p><div class=\"sug\"></div>";
    SUG.forEach(q=>{const b=document.createElement("button");b.type="button";b.textContent=q;b.onclick=()=>ask(q);e.querySelector(".sug").appendChild(b)});
    c.appendChild(e);return;
  }
  S.msgs.forEach(m=>{const d=bubble(m.role==="user"?"user":"ai",m.content);if(m.role!=="user")tools(d,m.content);c.appendChild(d)});
  c.scrollTop=c.scrollHeight;
}
function note(t){const n=$("note");n.textContent=t||"";n.style.display=t?"block":"none"}
function setBusy(b){busy=b;$("send").textContent=b?"■":"➤"}
async function ask(text){
  text=(text||"").trim();if(!text||busy)return;
  if(!sample){try{sample=await claude.use("sample")}catch(e){sample=null}}
  note("");S.msgs.push({role:"user",content:text});$("inp").value="";$("inp").style.height="auto";renderChat();
  const c=$("chat"),d=bubble("ai","");c.appendChild(d);c.scrollTop=c.scrollHeight;
  const h=S.msgs.slice(-20).map(m=>({role:m.role,content:m.content}));
  while(h.length&&h[0].role!=="user")h.shift();
  h[0].content="[Hướng dẫn hệ thống: "+sys()+MODES[S.mode].p+"]\n\n"+h[0].content;
  ctrl=new AbortController();setBusy(true);let out="";
  try{
    if(sample){const r=await sample(h,{signal:ctrl.signal,cache:false,modelTier:"complex",onText:({text:t})=>{out=t;d.innerHTML=md(t);c.scrollTop=c.scrollHeight}});out=r.text||out}
    else if(API){const r=await fetch(API+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:h}),signal:ctrl.signal});if(!r.ok)throw{code:"no_server"};out=(await r.json()).text||"";d.innerHTML=md(out)}
    else{
      const k=LS.get("akam:ak","");if(!k)throw{code:"no_server"};
      const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:AH(k),body:JSON.stringify({model:"claude-sonnet-5-5",max_tokens:1500,messages:h}),signal:ctrl.signal});
      const j=await r.json();if(!r.ok)throw{code:r.status===401?"bad_key":"api_err",message:(j.error&&j.error.message)||""};
      out=(j.content||[]).map(c=>c.text||"").join("");d.innerHTML=md(out);
    }
  }
  catch(e){
    if(e&&e.text)out=e.text;
    if(!(e&&e.name==="AbortError")){note(e&&e.code==="not_granted"?"Bạn cần cho phép Nova dùng Claude để trò chuyện.":e&&e.code==="rate_limited"?"Bạn gửi hơi nhanh, hãy thử lại sau ít giây.":e&&e.code==="bad_key"?"API key không đúng, hãy kiểm tra lại trong Cài đặt.":e&&e.code==="api_err"?"Anthropic báo lỗi: "+(e.message||"không rõ"):e&&e.code==="no_server"?(API?"Nova đang tạm tắt: admin chưa liên kết AI.":"Nova chưa được bật: vào Cài đặt → Cao cấp → Khóa AI và dán API key của bạn."):"Có lỗi xảy ra, hãy thử lại.")}
  }
  setBusy(false);ctrl=null;
  if(out){S.msgs.push({role:"assistant",content:out});save()}else S.msgs.pop();
  renderChat();
}
$("form").addEventListener("submit",e=>{e.preventDefault();if(busy&&ctrl){ctrl.abort();return}ask($("inp").value)});
$("inp").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,120)+"px"});
$("inp").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&matchMedia("(pointer:fine)").matches){e.preventDefault();$("form").requestSubmit()}});
$("new").onclick=()=>{if(busy&&ctrl)ctrl.abort();S.msgs=[];save();note("");renderChat()};

themeLabel();drawQ();renderModes();renderLang();renderChat();route();

