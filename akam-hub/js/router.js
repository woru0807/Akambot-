/* ---------- Điều hướng ---------- */
const PAGES=["sanh","nhac","game","ai","caidat","gopy"];
function route(){
  const h=location.hash.slice(1),p=PAGES.includes(h)?h:"sanh";
  PAGES.forEach(n=>{$("p-"+n).hidden=n!==p});
  document.querySelectorAll("[data-p]").forEach(a=>a.classList.toggle("on",a.dataset.p===p));
  if(p==="ai")$("chat").scrollTop=$("chat").scrollHeight;
}
addEventListener("hashchange",route);

