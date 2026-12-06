/* A ball glides along the track; every stop lights up as it passes. One eased movement, no bounces. */
(() => {
  const data = [
    [.125, 'bubble-pink', 'Day 1', 'We talk', 'A 40-minute call. You leave with a list of what to fix first.'],
    [.375, 'board', 'Day 4', 'You see the direction', 'Moodboard, tone of voice and nine sample posts.'],
    [.625, 'camera', 'Day 9', 'We shoot', 'One day on set, one month of content.'],
    [.875, 'plane', 'Day 14', 'First post goes out', 'You approve it, we publish it and stay for the comments.'],
  ];
  const track = document.querySelector('.track');
  const path = track.querySelector('.tube-fill'), svg = path.ownerSVGElement;
  const ball = track.querySelector('.ball'), list = track.querySelector('.stops');
  const { reduce, compact } = window.SS;
  const total = path.getTotalLength(), root = document.documentElement;
  list.innerHTML = data.map(([, img, day, t, p]) => `<li class="stop"><button type="button" aria-label="Go to ${day}"><img src="assets/img/${img}.webp" alt="" width="460" height="460"></button><b>${day}</b><h3>${t}</h3><p>${p}</p></li>`).join('');
  const stops = [...list.children];
  path.style.strokeDasharray = total;

  // The curve is sampled once, so a frame costs two array reads.
  const N = 600;
  const pts = Array.from({ length: N + 1 }, (_, i) => { const p = path.getPointAtLength(total * i / N); return [p.x, p.y]; });
  const marks = data.map(d => pts.findIndex(p => p[0] >= d[0] * 1248) / N);
  let t = 0, raf = 0, k = 1;

  function place() {
    if (compact.matches) return follow();
    const f = t * N, i = Math.min(N - 1, f | 0), m = f - i;
    {
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * m, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * m;
      ball.style.transform = `translate3d(${(x * k).toFixed(2)}px,${(y * k).toFixed(2)}px,0)`;
      path.style.strokeDashoffset = (total * (1 - t)).toFixed(2);
    }
    stops.forEach((s, n) => s.classList.toggle('on', t >= marks[n] - .012));
  }
  // On a scrolling page the ball follows the reader.
  function follow() {
    const box = track.getBoundingClientRect();
    const nodes = stops.map(s => s.offsetTop + s.offsetHeight / 2);
    const y = reduce.matches ? nodes[3] : Math.max(nodes[0], Math.min(nodes[3], innerHeight * .6 - box.top));
    ball.style.transform = `translate3d(.92rem, ${y.toFixed(1)}px, 0)`;
    track.style.setProperty('--fill', `${Math.max(0, y - parseFloat(getComputedStyle(root).fontSize) * 3)}px`);
    stops.forEach((s, n) => s.classList.toggle('on', y >= nodes[n] - 26));
  }
  addEventListener('scroll', () => { if (compact.matches && window.SS.slides[window.SS.index]?.id.match(/work|process|pricing/)) follow(); }, { passive: true });
  function layout() {
    if (compact.matches) return follow();
    k = (svg.clientWidth || track.clientWidth) / 1248;
    stops.forEach((s, n) => {
      s.style.left = data[n][0] * 100 + '%';
      s.style.top = `calc(${(pts[Math.round(marks[n] * N)][1] / 1248 * 100).toFixed(3)}cqw + 1.7rem)`;
    });
    place();
  }
  function glide(to, ms) {
    cancelAnimationFrame(raf);
    if (reduce.matches) { t = to; place(); return; }
    const from = t, t0 = performance.now();
    const run = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / ms));
      // gentle start and finish, steady in between
      const e = p < .18 ? p * p / (2 * .18 * .82) : p > .82 ? 1 - (1 - p) ** 2 / (2 * .18 * .82) : (p - .09) / .82;
      t = from + (to - from) * e;
      place();
      if (p < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
  }
  stops.forEach((s, n) => s.querySelector('button').addEventListener('click', () => compact.matches || glide(marks[n], 450 + Math.abs(marks[n] - t) * 1700)));
  let wait = 0;
  document.addEventListener('slide', e => {
    clearTimeout(wait);
    cancelAnimationFrame(raf);
    if (e.detail.id !== 'process') return;
    if (compact.matches) return follow();
    t = 0;
    layout();
    wait = setTimeout(() => { layout(); glide(1, 3300); }, reduce.matches ? 0 : 550);
  });
  addEventListener('resize', layout);
  layout();
})();
