
/* ===== Danh sách game: thêm game mới ở đây (title, sub, url = trang game, img = ảnh bìa nếu có) ===== */
const GAMES=[
 {title:"Anime Attack",sub:"⚔ Đối kháng 1v1",url:"anime-attack.html"}
];
(function(){
 const g=document.getElementById("ggrid"); if(!g) return;
 const esc=t=>String(t).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
 g.innerHTML=GAMES.map((x,i)=>`<div class="gc" data-i="${i}"><div class="gt">${x.img?`<img src="${x.img}" alt="${esc(x.title)}">`:esc(x.title)}</div><div class="gi"><b>${esc(x.title)}</b><span>${esc(x.sub||"▶ Chơi ngay")}</span></div></div>`).join("");
 g.addEventListener("click",e=>{const c=e.target.closest(".gc");if(!c)return;const x=GAMES[+c.dataset.i];if(x.open)x.open();else if(x.url)window.open(x.url,"_blank","noopener")});
})();
