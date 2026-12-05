/* ĐIỀU HƯỚNG & MENU 3 GẠCH */
const PAGES = ['sanh', 'nhac', 'game', 'ai', 'caidat', 'gopy'];

function openD() {
  $('drawer').classList.add('open');
  $('ov').classList.add('open');
}

function closeD() {
  $('drawer').classList.remove('open');
  $('ov').classList.remove('open');
}

function route() {
  const h = (location.hash || '#sanh').slice(1);
  const p = PAGES.includes(h) ? h : 'sanh';
  document.querySelectorAll('.pg').forEach(el => el.classList.toggle('act', el.id === 'p-' + p));
  document.querySelectorAll('[data-p]').forEach(a => a.classList.toggle('act', a.dataset.p === p));
  closeD();
}
addEventListener('hashchange', route);
route();
