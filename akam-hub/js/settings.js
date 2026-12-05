/* CÀI ĐẶT + CAO CẤP + GÓP Ý */
function setDark(on) {
  document.documentElement.classList.toggle('dark', on);
  LS.set('akam:dark', on ? 1 : 0);
  $('dark-tog').checked = on;
}
setDark(LS.get('akam:dark', 1) === 1);

/* Tải cấu hình công khai từ Worker (Webhook, Google ID, YT Key) */
async function loadCfg() {
  if (!API) return;
  try {
    const r = await fetch(API + '/api/config');
    if (!r.ok) return;
    const c = await r.json();
    if (c.googleId) GOOGLE_ID = c.googleId;
    if (c.ytKey) YT_KEY = c.ytKey;
    if (c.hasWebhook) $('prem-st').textContent = 'Đã kết nối Discord';
  } catch {}
}
loadCfg();

let admTok = sessionStorage.getItem('akam:adm') || '';
function togPrem() {
  const b = $('prem');
  b.style.display = b.style.display === 'none' ? 'block' : 'none';
  if (admTok) {
    $('adm-lock').style.display = 'none';
    $('adm-box').style.display = 'block';
  }
}
async function admLogin() {
  const pw = $('adm-p').value;
  if (!pw) return;
  if (API) {
    const r = await fetch(API + '/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', pw })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return say('adm-msg', d.err || 'Sai mật khẩu');
    admTok = d.token;
    sessionStorage.setItem('akam:adm', admTok);
    $('adm-wh').value = d.webhook || '';
    $('adm-gid').value = d.googleId || GOOGLE_ID;
    $('adm-yt').value = d.ytKey || YT_KEY;
    $('adm-lock').style.display = 'none';
    $('adm-box').style.display = 'block';
    return;
  }
  if (pw === 'akam2026') {
    admTok = 'local';
    $('adm-gid').value = GOOGLE_ID;
    $('adm-yt').value = YT_KEY;
    $('adm-lock').style.display = 'none';
    $('adm-box').style.display = 'block';
  } else say('adm-msg', 'Sai mật khẩu');
}
async function admSave() {
  const webhook = $('adm-wh').value.trim(), googleId = $('adm-gid').value.trim(), ytKey = $('adm-yt').value.trim();
  if (API) {
    const r = await fetch(API + '/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + admTok },
      body: JSON.stringify({ action: 'save', webhook, googleId, ytKey })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return say('adm-save-msg', d.err || 'Lỗi lưu');
    GOOGLE_ID = googleId;
    YT_KEY = ytKey;
    return say('adm-save-msg', 'Đã lưu! Mọi người vào web đều dùng cấu hình này.', true);
  }
  GOOGLE_ID = googleId;
  YT_KEY = ytKey;
  say('adm-save-msg', 'Đã lưu tạm trên máy này (gắn Worker để lưu toàn trang).', true);
}
async function admTest() {
  await postDiscord('Kiểm tra kết nối', 'Admin', 'Tin nhắn thử từ Akam Hub → Cao cấp.');
  say('adm-save-msg', 'Đã gửi thử tin nhắn tới Discord.', true);
}

async function postDiscord(topic, name, body) {
  if (API) {
    const r = await fetch(API + '/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, name, body, user: USER?.email || '' })
    });
    return r.ok;
  }
  const wh = $('adm-wh')?.value?.trim() || HOOK;
  if (!wh) return false;
  const r = await fetch(wh, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      embeds: [{
        title: '📩 Góp ý: ' + topic,
        description: body,
        color: 3718904,
        fields: [{ name: 'Người gửi', value: name || 'Ẩn danh', inline: true }],
        timestamp: new Date().toISOString()
      }]
    })
  });
  return r.ok;
}
async function sendFb(e) {
  e.preventDefault();
  const btn = $('fb-btn');
  btn.disabled = true;
  const ok = await postDiscord($('fb-t').value, $('fb-n').value.trim() || USER?.name || 'Ẩn danh', $('fb-b').value.trim());
  btn.disabled = false;
  if (ok) {
    $('fb-b').value = '';
    say('fb-msg', 'Đã gửi góp ý thành công! Cảm ơn bạn.', true);
  } else say('fb-msg', 'Chưa cấu hình Discord Webhook (vào Cài đặt → Cao cấp).');
}
