/* TRÌNH PHÁT NHẠC */
const au = $('#au'), st = $('#st'), ph = $('#ph'), em = $('#em');
let Q = LS.get('akam:q', []), idx = -1, rep = false, yt = null, ytOk = false, mode = '', tick = null;

window.onYouTubeIframeAPIReady = () => {
  ytOk = true;
  if (idx >= 0 && Q[idx]?.t === 'yt') load(idx, true);
};

function parse(u) {
  u = u.trim();
  if (!u) return null;
  let m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/);
  if (m) return { t: 'yt', id: m[1], url: u, name: 'YouTube · ' + m[1] };
  m = u.match(/open\.spotify\.com\/(track|album|playlist)\/([A-Za-z0-9]+)/);
  if (m) return { t: 'sp', src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, url: u, name: 'Spotify · ' + m[1] };
  if (/soundcloud\.com\/.+\/.+/.test(u))
    return { t: 'sc', src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&auto_play=true&visual=true`, url: u, name: decodeURIComponent(u.split('/').filter(Boolean).pop()) };
  m = u.match(/music\.apple\.com\/([a-z]{2}\/(?:album|song|playlist)\/[^?#]+)/);
  if (m) return { t: 'am', src: `https://embed.music.apple.com/${m[1]}`, url: u, name: 'Apple Music' };
  m = u.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if (m) return { t: 'tt', src: `https://www.tiktok.com/embed/v2/${m[1]}`, url: u, name: 'TikTok · ' + m[1] };
  if (/\.(mp3|wav|ogg|m4a|flac|aac)(\?|#|$)/i.test(u) || /^blob:|^data:audio/i.test(u))
    return { t: 'au', url: u, name: decodeURIComponent(u.split('/').pop().split('?')[0]) || 'Audio' };
  return null;
}

const fmt = s => !isFinite(s) || s < 0 ? '0:00' : Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

function stopAll() {
  clearInterval(tick);
  au.pause();
  au.removeAttribute('src');
  em.innerHTML = '';
  if (yt && yt.destroy) { try { yt.destroy(); } catch {} yt = null; }
  $('#yt').innerHTML = '';
}

function load(i, auto = true) {
  if (i < 0 || i >= Q.length) return;
  idx = i;
  const it = Q[i];
  stopAll();
  ph.style.display = 'none';
  st.classList.toggle('aud', it.t === 'au');
  $('#tt').textContent = it.name;
  $('#src').textContent = it.t.toUpperCase();
  $('#fl').style.width = '0%';
  $('#tm').textContent = '0:00 / 0:00';
  mode = it.t;
  renderQ();

  if (it.t === 'yt') {
    if (!ytOk) { $('#src').textContent = 'Đang tải YouTube...'; return; }
    yt = new YT.Player('yt', {
      videoId: it.id,
      playerVars: { autoplay: auto ? 1 : 0, rel: 0, playsinline: 1 },
      events: {
        onReady: e => {
          e.target.setVolume(+$('#vl').value);
          const d = e.target.getVideoData();
          if (d?.title) { it.name = d.title; $('#tt').textContent = d.title; saveQ(); renderQ(); }
          msUpdate();
        },
        onStateChange: e => {
          $('#pp').textContent = e.data === 1 ? '⏸' : '▶';
          msState(e.data === 1);
          if (e.data === 0) rep ? (yt.seekTo(0), yt.playVideo()) : next();
        }
      }
    });
    tick = setInterval(() => {
      if (!yt?.getCurrentTime) return;
      const c = yt.getCurrentTime(), d = yt.getDuration();
      if (d > 0) {
        $('#fl').style.width = (c / d * 100) + '%';
        $('#tm').textContent = fmt(c) + ' / ' + fmt(d);
      }
    }, 400);
  } else if (it.t === 'au') {
    au.src = it.url;
    au.volume = $('#vl').value / 100;
    if (auto) au.play().catch(() => {});
    msUpdate();
  } else {
    em.innerHTML = `<iframe src="${it.src}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
    $('#pp').textContent = '⏸';
    $('#tm').textContent = 'Điều khiển trong khung';
  }
}

au.ontimeupdate = () => {
  if (au.duration) {
    $('#fl').style.width = (au.currentTime / au.duration * 100) + '%';
    $('#tm').textContent = fmt(au.currentTime) + ' / ' + fmt(au.duration);
  }
};
au.onplay = () => { $('#pp').textContent = '⏸'; msState(true); };
au.onpause = () => { $('#pp').textContent = '▶'; msState(false); };
au.onended = () => rep ? (au.currentTime = 0, au.play()) : next();

function next() { if (Q.length) load((idx + 1) % Q.length, true); }
function prev() { if (Q.length) load((idx - 1 + Q.length) % Q.length, true); }

$('#pp').onclick = () => {
  if (idx < 0 && Q.length) return load(0, true);
  if (mode === 'yt' && yt) yt.getPlayerState() === 1 ? yt.pauseVideo() : yt.playVideo();
  else if (mode === 'au') au.paused ? au.play() : au.pause();
};
$('#nx').onclick = next;
$('#pv').onclick = prev;
$('#rp').onclick = () => { rep = !rep; $('#rp').classList.toggle('on', rep); };
$('#mt').onclick = () => {
  au.muted = !au.muted;
  if (yt?.isMuted) yt.isMuted() ? yt.unMute() : yt.mute();
  $('#mt').textContent = au.muted ? '🔇' : '🔊';
};
$('#vl').oninput = e => {
  au.volume = e.target.value / 100;
  if (yt?.setVolume) yt.setVolume(+e.target.value);
};
$('#sk').onclick = e => {
  const r = e.currentTarget.getBoundingClientRect(), p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  if (mode === 'yt' && yt?.getDuration) yt.seekTo(yt.getDuration() * p, true);
  else if (mode === 'au' && au.duration) au.currentTime = au.duration * p;
};

const saveQ = () => LS.set('akam:q', Q);
function renderQ() {
  $('#qn').textContent = Q.length;
  $('#ql').innerHTML = Q.map((x, i) => `
    <div class="qi ${i === idx ? 'act' : ''}" data-i="${i}">
      <span class="nm">${x.name.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</span>
      <span class="tg">${x.t}</span>
      <button class="rm" data-r="${i}" title="Xoá">✕</button>
    </div>`).join('');
}
$('#ql').onclick = e => {
  const r = e.target.dataset.r;
  if (r !== undefined) {
    Q.splice(+r, 1);
    saveQ();
    if (+r === idx) stopAll(), idx = -1, ph.style.display = '';
    else if (+r < idx) idx--;
    return renderQ();
  }
  const qi = e.target.closest('.qi');
  if (qi) load(+qi.dataset.i, true);
};
$('#cl').onclick = () => {
  Q = [];
  idx = -1;
  saveQ();
  stopAll();
  ph.style.display = '';
  $('#tt').textContent = 'Chưa chọn bài';
  renderQ();
};

$('#f').onsubmit = e => {
  e.preventDefault();
  const it = parse($('#u').value);
  if (!it) return $('#src').textContent = 'Link chưa hỗ trợ';
  Q.push(it);
  saveQ();
  $('#u').value = '';
  load(Q.length - 1, true);
};

/* MediaSession */
function msUpdate() {
  if (!('mediaSession' in navigator) || idx < 0) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: Q[idx].name, artist: 'Akam Hub' });
  navigator.mediaSession.setActionHandler('play', () => $('#pp').click());
  navigator.mediaSession.setActionHandler('pause', () => $('#pp').click());
  navigator.mediaSession.setActionHandler('previoustrack', prev);
  navigator.mediaSession.setActionHandler('nexttrack', next);
}
const msState = p => { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = p ? 'playing' : 'paused'; };
renderQ();
