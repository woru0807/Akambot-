/* Đăng ký / Đăng nhập: có Worker = tài khoản thật (email hoặc Google, dùng trên mọi thiết bị); chưa có Worker = lưu trên thiết bị */
(()=>{
  const R=document.documentElement,enc=new TextEncoder(),U=()=>LS.get('akam:users',{}),SRV=!!API;
  const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),unb=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const EMAIL=/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
  async function hash(pw,salt){
    const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
    return b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt:salt,iterations:150000,hash:'SHA-256'},k,256));
  }
  let mode='login',bad=0,until=0,gready=false;
  const cur=()=>{
    if(SRV){const m=LS.get('akam:me',null);return m&&LS.get('akam:tok','')?m:null}
    const u=U()[LS.get('akam:session','')];return u?{name:u.name}:null;
  };
  function paint(){
    const c=cur(),w=$('who');w.textContent='';
    if(c){const s=document.createElement('span');s.className='ci';s.textContent=c.name[0].toUpperCase();w.appendChild(s);w.setAttribute('aria-label','Tài khoản: '+c.name)}
    else{w.textContent='👤';w.setAttribute('aria-label','Đăng nhập')}
  }
  function view(){
    const c=cur();$('pa').hidden=!!c;$('pb').hidden=!c;
    if(c){$('bav').textContent=c.name[0].toUpperCase();$('bname').textContent=c.name;
      $('bmail').textContent=SRV?c.email+' · '+(c.provider==='google'?'Google':'Email'):'Bạn đang đăng nhập trên thiết bị này.'}
  }
  function tab(m){
    mode=m;
    $('tlogin').classList.toggle('on',m==='login');$('treg').classList.toggle('on',m==='reg');
    $('lp2').hidden=m!=='reg';$('regf').hidden=m!=='reg';$('regg').hidden=m!=='reg';$('forgot').hidden=!(SRV&&m==='login');
    $('asubmit').textContent=m==='reg'?'Tạo tài khoản':'Đăng nhập';
    $('swmode').textContent=m==='reg'?'Đã có tài khoản? Đăng nhập':'Chưa có tài khoản? Đăng ký';
    $('gtxt').textContent=m==='reg'?'Đăng ký bằng Google':'Đăng nhập bằng Google';
    $('ap').autocomplete=m==='reg'?'new-password':'current-password';$('amsg').textContent='';
    $('anote').textContent=SRV
      ?(m==='reg'?'Khi đăng ký, thông tin của bạn (họ tên, ngày sinh, giới tính, email) sẽ được báo cho admin qua Discord. Mật khẩu được mã hóa trên máy chủ, không ai xem được.':'')
      :'Tài khoản được lưu ngay trên thiết bị này, chưa đồng bộ giữa các máy.'+(m==='reg'?' Khi đăng ký, thông tin (họ tên, ngày sinh, giới tính, email) sẽ được báo cho admin nếu đã liên kết Discord. Mật khẩu không bao giờ được gửi đi.':'');
    if(gready)renderG();
  }

  $('lut').textContent='Địa chỉ email';$('au').type='email';$('au').autocomplete='email';$('au').maxLength=120;$('au').placeholder='Địa chỉ email của bạn';
  $('fb').max=new Date().toISOString().slice(0,10);
  function save(j){LS.set('akam:tok',j.token);LS.set('akam:me',{name:j.name,email:j.email,provider:j.provider});paint();view()}
  // --- Google ---
  async function onG(resp){
    const m=$('amsg');m.textContent='Đang đăng nhập bằng Google…';
    try{
      const r=await fetch(API+'/api/google',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({credential:resp.credential})});
      const j=await r.json().catch(()=>({}));
      if(!r.ok){m.textContent='❌ '+(j.error||'Không đăng nhập được bằng Google.');return}
      save(j);close();
    }catch(e){m.textContent='❌ Không kết nối được máy chủ.'}
  }
  function renderG(){
    $('gbtn').textContent='';
    google.accounts.id.renderButton($('gbtn'),{theme:'filled_black',size:'large',shape:'rectangular',text:mode==='reg'?'signup_with':'signin_with',locale:'vi',width:Math.min(400,Math.max(200,$('gwrap').clientWidth||300))});
  }
  function loadG(){
    if(!SRV||!GOOGLE_ID||gready)return;
    const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;
    s.onload=()=>{google.accounts.id.initialize({client_id:GOOGLE_ID,callback:onG});gready=true;renderG()};
    document.head.appendChild(s);
  }

  const open=()=>{view();$('pf').hidden=true;tab('login');$('auth').hidden=false;R.classList.add('modal');loadG()};
  const close=()=>{$('auth').hidden=true;R.classList.remove('modal')};
  $('who').onclick=open;$('aclose').onclick=close;
  $('auth').addEventListener('click',e=>{if(e.target===$('auth'))close()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('auth').hidden)close()});
  $('tlogin').onclick=()=>tab('login');$('treg').onclick=()=>tab('reg');$('swmode').onclick=()=>tab(mode==='reg'?'login':'reg');
  $('bout').onclick=()=>{
    if(SRV){fetch(API+'/api/logout',{method:'POST',headers:{'Authorization':'Bearer '+LS.get('akam:tok',''),'Content-Type':'application/json'},body:'{}'}).catch(()=>{});LS.set('akam:tok','');LS.set('akam:me',null)}
    else LS.set('akam:session','');
    paint();close();
  };
  // --- Gửi form ---
  function birthErr(s){
    const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');if(!m)return 'Hãy chọn ngày/tháng/năm sinh.';
    const y=+m[1],mo=+m[2],d=+m[3],dt=new Date(y,mo-1,d);
    if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return 'Ngày sinh không hợp lệ.';
    const n=new Date();let a=n.getFullYear()-y;if(n.getMonth()<mo-1||(n.getMonth()===mo-1&&n.getDate()<d))a--;
    if(a<0||a>120)return 'Ngày sinh không hợp lệ.';
    if(a<13)return 'Bạn cần từ 13 tuổi trở lên để đăng ký.';
    return '';
  }
  async function submitSrv(){
    const m=$('amsg'),email=$('au').value.trim().toLowerCase(),p=$('ap').value;
    let body={email:email,password:p};
    if(mode==='reg'){
      const last=$('fl').value.trim(),first=$('ff').value.trim(),birth=$('fb').value,gd=$('gnam').checked?'nam':$('gnu').checked?'nu':'';
      if(!last){m.textContent='Hãy nhập Họ.';return false}
      if(!first){m.textContent='Hãy nhập Tên.';return false}
      const be=birthErr(birth);if(be){m.textContent=be;return false}
      if(!EMAIL.test(email)){m.textContent='Email không hợp lệ.';return false}
      if(!gd){m.textContent='Hãy chọn giới tính (Nam hoặc Nữ).';return false}
      if(p.length<6){m.textContent='Mật khẩu cần ít nhất 6 ký tự.';return false}
      if(p!==$('ap2').value){m.textContent='Hai mật khẩu chưa giống nhau.';return false}
      body={email:email,password:p,last:last,first:first,nick:$('fn').value.trim(),birth:birth,gender:gd};
    }else{
      if(!EMAIL.test(email)){m.textContent='Email không hợp lệ.';return false}
      if(p.length<6){m.textContent='Mật khẩu cần ít nhất 6 ký tự.';return false}
    }
    const r=await fetch(API+(mode==='reg'?'/api/register':'/api/login'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({}));
    if(!r.ok){m.textContent='❌ '+(j.error||'Có lỗi xảy ra.');return false}
    save(j);return true;
  }

  async function submitLoc(){
    const m=$('amsg'),p=$('ap').value,k=$('au').value.trim().toLowerCase();
    if(!window.crypto||!crypto.subtle){m.textContent='Trình duyệt chưa hỗ trợ mã hóa (hãy mở bằng https).';return false}
    if(Date.now()<until){m.textContent='Bạn thử sai nhiều lần, hãy đợi ít giây.';return false}
    const users=U();
    if(mode==='reg'){
      const last=$('fl').value.trim(),first=$('ff').value.trim(),nick=$('fn').value.trim(),birth=$('fb').value,gd=$('gnam').checked?'nam':$('gnu').checked?'nu':'';
      if(!last){m.textContent='Hãy nhập Họ.';return false}
      if(!first){m.textContent='Hãy nhập Tên.';return false}
      const be=birthErr(birth);if(be){m.textContent=be;return false}
      if(!EMAIL.test(k)){m.textContent='Email không hợp lệ.';return false}
      if(!gd){m.textContent='Hãy chọn giới tính (Nam hoặc Nữ).';return false}
      if(p.length<6){m.textContent='Mật khẩu cần ít nhất 6 ký tự.';return false}
      if(p!==$('ap2').value){m.textContent='Hai mật khẩu chưa giống nhau.';return false}
      if(users[k]){m.textContent='Email này đã được đăng ký trên thiết bị này.';return false}
      const salt=crypto.getRandomValues(new Uint8Array(16)),gt=gd==='nam'?'Nam':'Nữ';
      users[k]={name:nick||first,first:first,last:last,nick:nick,birth:birth,gender:gt,email:k,salt:b64(salt),hash:await hash(p,salt),t:Date.now()};
      LS.set('akam:users',users);
      if(LS.get('akam:dh',''))discord('🆕 Tài khoản mới','Họ tên: '+last+' '+first+'\nBiệt danh: '+(nick||'-')+'\nGiới tính: '+gt+'\nNgày sinh: '+birth+'\nEmail: '+k).catch(()=>{});
    }else{
      if(!k){m.textContent='Hãy nhập email.';return false}
      if(p.length<6){m.textContent='Mật khẩu cần ít nhất 6 ký tự.';return false}
      const u=users[k];
      if(!u||await hash(p,unb(u.salt))!==u.hash){if(++bad>=5){until=Date.now()+30000;bad=0}m.textContent='Sai email hoặc mật khẩu.';return false}
      bad=0;
    }
    LS.set('akam:session',k);paint();return true;
  }

  $('aform').onsubmit=async e=>{
    e.preventDefault();$('asubmit').disabled=true;
    try{if(SRV?await submitSrv():await submitLoc()){$('ap').value='';$('ap2').value='';close()}}
    catch(err){$('amsg').textContent='❌ Không kết nối được máy chủ.'}
    finally{$('asubmit').disabled=false}
  };
  $('gfb').onclick=()=>{
    $('amsg').textContent=!SRV?'Đăng nhập Google cần nối Worker (admin chưa cài).':!GOOGLE_ID?'Admin chưa bật đăng nhập Google.':'Đang tải Google…';
    if(SRV&&GOOGLE_ID)loadG();
  };
  // --- Quên mật khẩu: nhập email -> nhận mã 4 số qua email -> nhập mã + mật khẩu mới ---
  let fstep=1,fcool=0,ftimer=null;
  function fshow(on){$('pf').hidden=!on;$('pa').hidden=on}
  function fstepSet(n){fstep=n;$('fstep2').hidden=n!==2;$('fe').readOnly=n===2;$('fgo').textContent=n===1?'Gửi mã':'Đổi mật khẩu';$('fresend').hidden=n!==2}
  function cool(){
    fcool=Date.now()+60000;clearInterval(ftimer);const b=$('fresend');b.disabled=true;
    ftimer=setInterval(()=>{const s=Math.ceil((fcool-Date.now())/1000);if(s<=0){clearInterval(ftimer);b.disabled=false;b.textContent='Gửi lại mã'}else b.textContent='Gửi lại mã ('+s+'s)'},500);
  }
  async function sendCode(){
    const email=$('fe').value.trim().toLowerCase(),m=$('fmsg');
    if(!EMAIL.test(email)){m.textContent='Email không hợp lệ.';return false}
    const r=await fetch(API+'/api/forgot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok){m.textContent='❌ '+(j.error||'Không gửi được mã.');return false}
    m.textContent='✅ Nếu email đã đăng ký, mã 4 số vừa được gửi (hiệu lực 10 phút). Hãy kiểm tra cả mục Spam.';
    cool();return true;
  }
  $('forgot').onclick=()=>{const v=$('au').value.trim();fstepSet(1);$('fe').value=EMAIL.test(v)?v:'';$('fmsg').textContent='';fshow(true)};
  $('fback').onclick=()=>{fshow(false);tab('login')};
  $('fresend').onclick=async()=>{
    $('fresend').disabled=true;
    try{await sendCode()}catch(e){$('fmsg').textContent='❌ Không kết nối được máy chủ.'}
    finally{if(Date.now()>=fcool)$('fresend').disabled=false}
  };
  $('fform').onsubmit=async e=>{
    e.preventDefault();const m=$('fmsg');$('fgo').disabled=true;
    try{
      if(fstep===1){if(await sendCode())fstepSet(2)}
      else{
        const email=$('fe').value.trim().toLowerCase(),code=$('fc').value.trim(),p=$('fp').value;
        if(!/^\d{4}$/.test(code)){m.textContent='Mã gồm đúng 4 chữ số.';return}
        if(p.length<6){m.textContent='Mật khẩu mới cần ít nhất 6 ký tự.';return}
        if(p!==$('fp2').value){m.textContent='Hai mật khẩu chưa giống nhau.';return}
        const r=await fetch(API+'/api/reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email,code:code,password:p})});
        const j=await r.json().catch(()=>({}));
        if(!r.ok){m.textContent='❌ '+(j.error||'Không đổi được mật khẩu.');return}
        save(j);['fc','fp','fp2'].forEach(i=>{$(i).value=''});fshow(false);close();
      }
    }catch(err){m.textContent='❌ Không kết nối được máy chủ.'}
    finally{$('fgo').disabled=false}
  };
  paint();
  if(SRV&&LS.get('akam:tok','')){ // kiểm tra lại phiên đăng nhập; chỉ xóa khi máy chủ báo hết hạn
    fetch(API+'/api/me',{headers:{'Authorization':'Bearer '+LS.get('akam:tok','')}}).then(async r=>{
      if(r.status===401){LS.set('akam:tok','');LS.set('akam:me',null)}
      else if(r.ok){LS.set('akam:me',await r.json())}
      paint();
    }).catch(()=>{});
  }
})();

/* Cao cấp: chỉ admin vào được; liên kết của admin áp dụng cho mọi người qua Worker */
(()=>{
  let ADM=false;
  const show=o=>{$('prem').hidden=!o;$('premgo').textContent=o?'Đóng mục Cao cấp':'Vào mục Cao cấp'};
  const call=(m,b)=>fetch(API+'/api/admin',{method:m,headers:{'Authorization':'Bearer '+LS.get('akam:adm',''),'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined});
  async function sync(){
    try{
      const r=await call('GET');if(!r.ok)return false;
      const j=await r.json();
      $('dmsg').textContent=j.discord?'✅ Đã liên kết Discord cho mọi người.':'Chưa liên kết.';
      $('akmsg').textContent=j.ai?'✅ Đã liên kết AI cho mọi người.':'Chưa liên kết.';
      return true;
    }catch(e){return false}
  }
  if(!API){
    $('admout').parentElement.hidden=true;
    $('premgo').onclick=()=>{
      show($('prem').hidden);
      $('premmsg').textContent=$('prem').hidden?'':'Chế độ cục bộ: chưa nối Worker nên mọi thiết lập chỉ áp dụng cho thiết bị này.';
    };
    return;
  }
  $('premgo').onclick=async()=>{
    const m=$('premmsg');
    if(!$('prem').hidden){show(false);return}
    if(!ADM&&LS.get('akam:adm',''))ADM=await sync();
    if(ADM){m.textContent='';$('admlock').hidden=true;show(true);return}
    m.textContent='🔒 Cần có vai trò admin để vào mục Cao cấp.';$('admlock').hidden=false;
  };
  $('admok').onclick=async()=>{
    const c=$('admcode').value.trim(),m=$('premmsg');if(!c)return;
    LS.set('akam:adm',c);
    if(await sync()){ADM=true;$('admcode').value='';$('admlock').hidden=true;m.textContent='';show(true)}
    else{LS.set('akam:adm','');m.textContent='❌ Mã admin không đúng (hoặc chưa kết nối được Worker).'}
  };
  $('admout').onclick=()=>{LS.set('akam:adm','');ADM=false;show(false);$('premmsg').textContent='Đã thoát vai trò admin.'};
  async function put(body,el,ok){
    el.textContent='Đang lưu…';
    try{
      const r=await call('PUT',body);
      if(r.status===401){ADM=false;LS.set('akam:adm','');show(false);$('premmsg').textContent='Phiên admin đã hết hạn, hãy nhập lại mã.';return}
      const j=await r.json().catch(()=>({}));
      el.textContent=r.ok?ok:'❌ '+(j.error||'Lưu thất bại.');
    }catch(e){el.textContent='❌ Không kết nối được Worker.'}
  }
  const post=(path,body)=>fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  // Discord
  $('dsave').onclick=()=>{const u=$('dh').value.trim();if(!DH_RE.test(u)){$('dmsg').textContent='Link webhook không hợp lệ. Link đúng bắt đầu bằng https://discord.com/api/webhooks/';return}$('dh').value='';put({discord:u},$('dmsg'),'✅ Đã liên kết Discord cho mọi người. Bấm “Gửi thử” để kiểm tra.')};
  $('ddel').onclick=()=>put({discord:''},$('dmsg'),'Đã ngắt liên kết Discord.');
  $('dtest').onclick=async()=>{
    $('dmsg').textContent='Đang gửi thử…';
    try{const r=await post('/api/feedback',{text:'✅ Tin thử: Akam Hub đã liên kết với Discord của bạn.'});$('dmsg').textContent=r.ok?'✅ Đã gửi, hãy xem kênh Discord của bạn.':'❌ Chưa gửi được (chưa liên kết hoặc webhook sai).'}
    catch(e){$('dmsg').textContent='❌ Không kết nối được Worker.'}
  };
  // AI
  $('aksave').onclick=()=>{const k=$('ak').value.trim();if(!/^sk-ant-[\w-]{20,}$/.test(k)){$('akmsg').textContent='Key không hợp lệ. Key đúng bắt đầu bằng sk-ant-';return}$('ak').value='';put({ai:k},$('akmsg'),'✅ Đã liên kết AI cho mọi người. Bấm “Thử” để kiểm tra.')};
  $('akdel').onclick=()=>put({ai:''},$('akmsg'),'Đã xóa liên kết AI.');
  $('aktest').onclick=async()=>{
    $('akmsg').textContent='Đang thử…';
    try{const r=await post('/api/chat',{messages:[{role:'user',content:'Say OK'}]});$('akmsg').textContent=r.ok?'✅ AI hoạt động cho mọi người.':'❌ Chưa chạy được (chưa liên kết, key sai hoặc hết hạn mức).'}
    catch(e){$('akmsg').textContent='❌ Không kết nối được Worker.'}
  };
})();

