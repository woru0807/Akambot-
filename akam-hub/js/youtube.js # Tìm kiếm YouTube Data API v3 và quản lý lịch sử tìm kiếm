/* TÌM NHẠC YOUTUBE */
let ysc = LS.get('akam:ysc', {}), yh = LS.get('akam:yh', []);

function esc(s) {
  return String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
}

function renderSR(items) {
  $('#sres').innerHTML = items.map((x, i) => `
    <div class="sr" data-i="${i}">
      <img src="${esc(x.thumb)}" alt="">
      <div class="inf"><b>${esc(x.title)}</b><span>${esc(x.ch)}</span></div>
      <button class="add" data-a="${i}" title="Thêm vào danh sách">+</button>
    </div>`).join('');
  $('#sres')._items = items;
}

function showHistory() {
  if (!yh.length) return;
  $('#sres').innerHTML = `<div class="muted" style="font-size:12px">Tìm gần đây: ` +
    yh.map(q => `<button class="btn sm" style="margin:2px" onclick="$('#sq').value='${esc(q)}';ytSearch('${esc(q)}')">${esc(q)}</button>`).join('') + `</div>`;
}

async function ytSearch(q) {
  q = q.trim();
  if (!q) return;
  const dir = parse(q);
  if (dir) {
    Q.push(dir);
    saveQ();
    $('#sq').value = '';
    return load(Q.length - 1, true);
  }
  yh = [q, ...yh.filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 6);
  LS.set('akam:yh', yh);
  const k = q.toLowerCase();
  if (ysc[k]) {
    $('#src').textContent = 'Kết quả đã lưu';
    return renderSR(ysc[k]);
  }
  $('#src').textContent = 'Đang tìm...';
  $('#sbtn').disabled = true;
  try {
    let items = null;
    if (API) {
      const r = await fetch(API + '/api/yt?q=' + encodeURIComponent(q));
      const d = await r.json();
      if (r.ok && d.items) items = d.items;
    }
    if (!items && YT_KEY) {
      const r = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&maxResults=8&q=${encodeURIComponent(q)}&key=${encodeURIComponent(YT_KEY)}`);
      const d = await r.json();
      if (d.items) items = d.items.map(v => ({
        id: v.id.videoId,
        title: v.snippet.title,
        ch: v.snippet.channelTitle,
        thumb: v.snippet.thumbnails.medium.url
      }));
    }
    if (!items) {
      $('#src').textContent = 'Chưa gắn YT API key (vào Cài đặt → Cao cấp)';
      return;
    }
    ysc[k] = items;
    LS.set('akam:ysc', ysc);
    $('#src').textContent = `Tìm thấy ${items.length} kết quả`;
    renderSR(items);
  } catch {
    $('#src').textContent = 'Lỗi tìm kiếm';
  } finally {
    $('#sbtn').disabled = false;
  }
}

$('#sbtn').onclick = () => ytSearch($('#sq').value);
$('#sq').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ytSearch($('#sq').value); } };
$('#sq').onfocus = () => { if (!$('#sq').value && !$('#sres')._items) showHistory(); };
$('#sres').onclick = e => {
  const items = $('#sres')._items;
  if (!items) return;
  const a = e.target.dataset.a;
  if (a !== undefined) {
    const v = items[+a];
    Q.push({ t: 'yt', id: v.id, url: 'https://youtu.be/' + v.id, name: v.title });
    saveQ();
    renderQ();
    $('#src').textContent = 'Đã thêm: ' + v.title;
    return;
  }
  const row = e.target.closest('.sr');
  if (row) {
    const v = items[+row.dataset.i];
    Q.push({ t: 'yt', id: v.id, url: 'https://youtu.be/' + v.id, name: v.title });
    saveQ();
    load(Q.length - 1, true);
  }
};
