/* NOVA AI */
const MODES = [
  ['chat', 'Trò chuyện', 'Bạn là Nova AI trên Akam Hub — thân thiện, thông minh, trả lời ngắn gọn đúng trọng tâm.'],
  ['lyric', 'Viết lời nhạc', 'Bạn là nhạc sĩ viết lời bài hát giàu cảm xúc, có vần điệu rõ ràng (Verse, Chorus, Bridge).'],
  ['study', 'Học tập', 'Bạn là gia sư kiên nhẫn, giải thích từng bước dễ hiểu kèm ví dụ minh hoạ.'],
  ['code', 'Lập trình', 'Bạn là kỹ sư phần mềm, viết code sạch, ngắn gọn, có chú thích rõ ràng.']
];
const LANGS = [
  ['vi-VN', 'Tiếng Việt'],
  ['en-US', 'English'],
  ['ja-JP', '日本語'],
  ['ko-KR', '한국어'],
  ['zh-CN', '中文'],
  ['fr-FR', 'Français']
];
let curMode = MODES[0], hist = LS.get('akam:ai', []), ttsOn = false;

$('#modes').innerHTML = MODES.map((m, i) => `<button class="${i ? '' : 'act'}" data-i="${i}">${m[1]}</button>`).join('');
$('#modes').onclick = e => {
  const i = e.target.dataset.i;
  if (i === undefined) return;
  curMode = MODES[+i];
  document.querySelectorAll('#modes button').forEach((b, k) => b.classList.toggle('act', k === +i));
};
$('#lang').innerHTML = LANGS.map(l => `<option value="${l[0]}">${l[1]}</option>`).join('');
$('#tts').onclick = () => {
  ttsOn = !ttsOn;
  $('#tts').textContent = ttsOn ? '🔊 Đọc' : '🔇 Đọc';
  if (!ttsOn && 'speechSynthesis' in window) speechSynthesis.cancel();
};

function md(t) {
  let s = t.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  s = s.replace(/```[\w]*\n?([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  s = s.replace(/(?:^|\n)[-*] (.+)/g, '<li>$1</li>');
  s = s.replace(/(<li>[\s\S]+?<\/li>)/g, '<ul>$1</ul>');
  return s.replace(/\n/g, '<br>');
}

function addMsg(role, text) {
  const d = document.createElement('div');
  d.className = 'msg ' + role;
  d.innerHTML = role === 'b' ? md(text) : md(text);
  $('#chat').appendChild(d);
  $('#chat').scrollTop = $('#chat').scrollHeight;
  return d;
}

function speak(t) {
  if (!ttsOn || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t.replace(/```[\s\S]*?```/g, '').replace(/[*#`]/g, ''));
  u.lang = $('#lang').value;
  speechSynthesis.speak(u);
}

if (hist.length) hist.forEach(m => addMsg(m.r, m.c));
else addMsg('b', 'Xin chào! Mình là **Nova AI**. Chọn chế độ phía trên rồi hỏi mình bất cứ điều gì nhé.');

$('#clr').onclick = () => {
  hist = [];
  LS.set('akam:ai', []);
  $('#chat').innerHTML = '';
  addMsg('b', 'Đã xoá lịch sử. Mình có thể giúp gì cho bạn?');
};

async function ask(prompt) {
  const langName = $('#lang').selectedOptions[0].text;
  const sys = `${curMode[2]} Trả lời bằng ${langName}.`;
  const msgs = [{ role: 'system', content: sys }, ...hist.slice(-8).map(m => ({ role: m.r === 'u' ? 'user' : 'assistant', content: m.c })), { role: 'user', content: prompt }];
  try {
    const r = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai', messages: msgs })
    });
    if (r.ok) {
      const d = await r.json();
      const out = d?.choices?.[0]?.message?.content;
      if (out) return out.trim();
    }
  } catch {}
  try {
    const r = await fetch('https://text.pollinations.ai/' + encodeURIComponent(sys + '\n\nNgười dùng: ' + prompt));
    if (r.ok) {
      const t = await r.text();
      if (t) return t.trim();
    }
  } catch {}
  return 'Xin lỗi, kết nối tới Nova AI đang gián đoạn. Bạn thử gửi lại sau vài giây nhé.';
}

$('#af').onsubmit = async e => {
  e.preventDefault();
  const q = $('#ai-in').value.trim();
  if (!q) return;
  $('#ai-in').value = '';
  $('#ai-go').disabled = true;
  addMsg('u', q);
  hist.push({ r: 'u', c: q });
  const wait = addMsg('b', '');
  wait.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
  const ans = await ask(q);
  wait.innerHTML = md(ans);
  hist.push({ r: 'b', c: ans });
  LS.set('akam:ai', hist.slice(-30));
  speak(ans);
  $('#ai-go').disabled = false;
  $('#ai-in').focus();
};
