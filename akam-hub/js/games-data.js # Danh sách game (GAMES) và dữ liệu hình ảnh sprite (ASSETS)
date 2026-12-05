/* KHO GAME + DỮ LIỆU HÌNH ẢNH */
const ANIME_COVER = `data:image/svg+xml;utf8,` + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05081a"/><stop offset="1" stop-color="#172554"/></linearGradient>
    <linearGradient id="ac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#a855f7"/></linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#sky)"/>
  <circle cx="520" cy="76" r="34" fill="#fef9c3" opacity=".9"/>
  <path d="M0 290 L110 215 L210 270 L330 200 L450 265 L560 210 L640 260 L640 360 L0 360Z" fill="#0f172a"/>
  <rect x="0" y="292" width="640" height="68" fill="#1e293b"/>
  <rect x="0" y="292" width="640" height="5" fill="url(#ac)"/>
  <g fill="#f8fafc" font-family="monospace" font-weight="bold" text-anchor="middle">
    <text x="320" y="138" font-size="44" letter-spacing="4">ANIME ATTACK</text>
    <text x="320" y="170" font-size="15" fill="#7dd3fc" letter-spacing="3">2D PIXEL FIGHTER · 1V1 / 2V2</text>
  </g>
</svg>`);

const GAMES = [
  {
    id: 'anime-attack',
    name: 'Anime Attack',
    desc: 'Đối kháng 2D Pixel Art · 1v1 / 2v2 · 11 nhân vật One Piece với bộ chiêu thức & thức tỉnh riêng.',
    cover: ANIME_COVER,
    launch: () => $('aa-ov').classList.add('open')
  }
];

$('ggrid').innerHTML = GAMES.map((g, i) => `
  <div class="gc">
    <div class="gc-img"><img src="${g.cover}" alt="${g.name}"></div>
    <div class="gc-bd">
      <h3>${g.name}</h3>
      <p>${g.desc}</p>
      <button class="btn pr full" onclick="GAMES[${i}].launch()">Chơi ngay</button>
    </div>
  </div>`).join('');

/* Dán tiếp phần object ASSETS của game Anime Attack vào bên dưới */
const ASSETS = {
  // ...
};
