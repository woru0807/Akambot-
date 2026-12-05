/* SAO TRẮNG BAY LIÊN TỤC */
(() => {
  const c = $('stars'), x = c.getContext('2d');
  let W = 0, H = 0, S = [];
  const rs = () => {
    W = c.width = innerWidth;
    H = c.height = innerHeight;
    S = Array.from({ length: Math.min(130, Math.floor(W * H / 11000)) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: .6 + Math.random() * 1.6,
      v: .25 + Math.random() * .85,
      a: .3 + Math.random() * .7,
      t: Math.random() * 6.28
    }));
  };
  rs();
  addEventListener('resize', rs);
  (function loop() {
    if (document.documentElement.classList.contains('dark')) {
      x.clearRect(0, 0, W, H);
      for (const s of S) {
        s.y -= s.v;
        s.t += .03;
        if (s.y < -4) {
          s.y = H + 4;
          s.x = Math.random() * W;
        }
        x.globalAlpha = s.a * (.65 + .35 * Math.sin(s.t));
        x.fillStyle = '#fff';
        x.beginPath();
        x.arc(s.x, s.y, s.r, 0, 6.28);
        x.fill();
      }
    }
    requestAnimationFrame(loop);
  })();
})();
