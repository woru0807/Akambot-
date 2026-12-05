/* TÀI KHOẢN (Email/Mật khẩu + Google + Quên mật khẩu) */
let USER = LS.get('akam:u', null), TOKEN = LS.get('akam:tk', ''), fgCode = '';

function aOpen() {
  $('auth').classList.add('open');
  aView(USER ? 'v-me' : 'v-in');
}
function aClose() {
  $('auth').classList.remove('open');
}
function aView(id) {
  ['v-in', 'v-up', 'v-fg', 'v-me'].forEach(v => $(v).style.display = v === id ? 'block' : 'none');
  ['in-msg', 'up-msg', 'fg-msg'].forEach(m => { $(m).textContent = ''; $(m).className = 'amsg'; });
  if (id === 'v-in') initG();
}
function togP(id, b) {
  const i = $(id);
  i.type = i.type === 'password' ? 'text' : 'password';
  b.textContent = i.type === 'password' ? 'Hiện' : 'Ẩn';
}
function say(id, t, ok = false) {
  const e = $(id);
  e.textContent = t;
  e.className = 'amsg' + (ok ? ' ok' : '');
}

async function hashPw(pw, salt) {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, k, 256);
  return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
}

function setUser(u, tk = '') {
  USER = u;
  TOKEN = tk;
  LS.set('akam:u', u);
  LS.set('akam:tk', tk);
  syncUserUI();
}
function syncUserUI() {
  const av = $('uav'), nm = $('unm'), sa = $('set-acc');
  if (USER) {
    nm.textContent = USER.name;
    av.innerHTML = USER.pic ? `<img src="${USER.pic}" alt="">` : (USER.name[0] || 'A').toUpperCase();
    sa.textContent = `${USER.name} (${USER.email})`;
    $('me-n').textContent = USER.name;
    $('me-e').textContent = USER.email;
    $('me-badge').textContent = USER.provider === 'google' ? 'Đăng nhập bằng Google' : 'Tài khoản Email';
    $('me-av').innerHTML = USER.pic ? `<img src="${USER.pic}" alt="">` : (USER.name[0] || 'A').toUpperCase();
  } else {
    nm.textContent = 'Đăng nhập';
    av.textContent = '?';
    sa.textContent = 'Chưa đăng nhập';
  }
}

async function apiPost(path, body) {
  if (!API) return null;
  const r = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}) },
    body: JSON.stringify(body)
  });
  return { ok: r.ok, data: await r.json().catch(() => ({})) };
}

async function aUp(e) {
  e.preventDefault();
  const name = $('up-n').value.trim(), email = $('up-e').value.trim().toLowerCase(), pw = $('up-p').value;
  if (API) {
    const res = await apiPost('/api/register', { name, email, pw });
    if (!res) return say('up-msg', 'Không kết nối được server');
    if (!res.ok) return say('up-msg', res.data.err || 'Đăng ký thất bại');
    setUser(res.data.user, res.data.token);
    return aClose();
  }
  const db = LS.get('akam:users', {});
  if (db[email]) return say('up-msg', 'Email này đã được đăng ký.');
  const salt = crypto.randomUUID(), hash = await hashPw(pw, salt);
  db[email] = { name, email, salt, hash, provider: 'email' };
  LS.set('akam:users', db);
  setUser({ name, email, provider: 'email' });
  aClose();
}

async function aIn(e) {
  e.preventDefault();
  const email = $('in-e').value.trim().toLowerCase(), pw = $('in-p').value;
  if (API) {
    const res = await apiPost('/api/login', { email, pw });
    if (!res) return say('in-msg', 'Không kết nối được server');
    if (!res.ok) return say('in-msg', res.data.err || 'Sai email hoặc mật khẩu');
    setUser(res.data.user, res.data.token);
    return aClose();
  }
  const u = LS.get('akam:users', {})[email];
  if (!u || await hashPw(pw, u.salt) !== u.hash) return say('in-msg', 'Sai email hoặc mật khẩu.');
  setUser({ name: u.name, email: u.email, provider: 'email' });
  aClose();
}

async function aFg(e) {
  e.preventDefault();
  const email = $('fg-e').value.trim().toLowerCase();
  if (API) {
    const res = await apiPost('/api/forgot', { email });
    if (!res?.ok) return say('fg-msg', res?.data?.err || 'Không gửi được mã');
    $('fg2').style.display = 'block';
    return say('fg-msg', 'Đã gửi mã 6 số vào email của bạn.', true);
  }
  const db = LS.get('akam:users', {});
  if (!db[email]) return say('fg-msg', 'Không tìm thấy tài khoản với email này.');
  fgCode = String(Math.floor(100000 + Math.random() * 900000));
  $('fg2').style.display = 'block';
  say('fg-msg', 'Chế độ offline — mã xác thực của bạn: ' + fgCode, true);
}

async function aRs(e) {
  e.preventDefault();
  const email = $('fg-e').value.trim().toLowerCase(), code = $('fg-c').value.trim(), pw = $('fg-p').value;
  if (API) {
    const res = await apiPost('/api/reset', { email, code, pw });
    if (!res?.ok) return say('fg-msg', res?.data?.err || 'Mã không đúng');
    $('fg2').style.display = 'none';
    aView('v-in');
    return say('in-msg', 'Đã đặt lại mật khẩu, mời đăng nhập.', true);
  }
  if (code !== fgCode) return say('fg-msg', 'Mã xác thực không đúng.');
  const db = LS.get('akam:users', {}), salt = crypto.randomUUID();
  db[email].salt = salt;
  db[email].hash = await hashPw(pw, salt);
  LS.set('akam:users', db);
  fgCode = '';
  $('fg2').style.display = 'none';
  aView('v-in');
  say('in-msg', 'Đã đổi mật khẩu thành công!', true);
}

function aOut() {
  setUser(null, '');
  aClose();
}

/* Google Sign-In */
let gReady = false;
function initG() {
  if (!GOOGLE_ID) { $('g-btn').style.display = 'none'; return; }
  $('g-btn').style.display = 'flex';
  if (!window.google?.accounts?.id) {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = renderG;
    document.head.appendChild(s);
  } else renderG();
}
function renderG() {
  if (!window.google?.accounts?.id) return;
  if (!gReady) {
    google.accounts.id.initialize({ client_id: GOOGLE_ID, callback: onGoogle });
    gReady = true;
  }
  $('g-btn').innerHTML = '';
  google.accounts.id.renderButton($('g-btn'), { theme: 'outline', size: 'large', width: 340, text: 'continue_with', shape: 'pill' });
  $('g-fb').style.display = 'none';
}
function gFallback() {
  if (window.google?.accounts?.id && gReady) return google.accounts.id.prompt();
  say('in-msg', 'Google chưa sẵn sàng — kiểm tra lại mạng hoặc thử sau vài giây.');
}
async function onGoogle(resp) {
  if (API) {
    const res = await apiPost('/api/google', { credential: resp.credential });
    if (!res?.ok) return say('in-msg', res?.data?.err || 'Lỗi xác thực Google');
    setUser(res.data.user, res.data.token);
    return aClose();
  }
  const p = JSON.parse(atob(resp.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  setUser({ name: p.name, email: p.email, pic: p.picture, provider: 'google' });
  aClose();
}
syncUserUI();
