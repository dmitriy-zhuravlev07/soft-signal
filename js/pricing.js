/* Price builder: everything you add drops into the box. */
(() => {
  const items = [
    { id: 'posts', img: 'post', name: 'Posts', note: '$50 each', price: 50, max: 20, step: 2, r: 34, per: 1 },
    { id: 'reels', img: 'play', name: 'Reels', note: '$150 each', price: 150, max: 10, step: 1, r: 46, per: 1 },
    { id: 'stories', img: 'story', name: 'Stories', note: '$15 each', price: 15, max: 40, step: 5, r: 31, per: 2.5 },
    { id: 'ads', img: 'megaphone', name: 'Paid ads', note: '$500 a month, plus ad budget', price: 500, toggle: 1, r: 66, per: 1 },
    { id: 'replies', img: 'bubble-blue', name: 'Comments and DMs', note: '$450 a month', price: 450, toggle: 1, r: 66, per: 1 },
  ];
  const base = 600; // strategy and account manager, always included
  const presets = { Light: [6, 1, 10, 0, 0], Steady: [12, 3, 20, 0, 1], Full: [16, 6, 30, 1, 1] };
  const state = [...presets.Light];
  const root = document.querySelector('#pricing');
  const rows = root.querySelector('.pr-rows'), pre = root.querySelector('.seg'), sum = root.querySelector('.pr-sum');
  const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
  const { reduce } = window.SS;
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const total = () => base + items.reduce((s, it, i) => s + state[i] * it.price, 0);

  pre.innerHTML = Object.keys(presets).map(n => `<button type="button">${n}</button>`).join('');
  rows.innerHTML = items.map(it => `<div class="pr-row"><img src="assets/img/${it.img}-s.webp" alt="" width="160" height="160"><div><b id="pr-${it.id}">${it.name}</b><small>${it.note}</small></div>${it.toggle
    ? `<button class="switch" type="button" role="switch" aria-labelledby="pr-${it.id}"></button>`
    : `<div class="stepper" role="group" aria-labelledby="pr-${it.id}"><button type="button" aria-label="Fewer ${it.name.toLowerCase()}">−</button><output></output><button type="button" aria-label="More ${it.name.toLowerCase()}">+</button></div>`}</div>`).join('');

  /* --- physics: circles in a box --- */
  const imgs = items.map(it => { const im = new Image(); im.src = `assets/img/${it.img}.webp`; return im; });
  let W = 0, H = 0, k = 1, bodies = [], raf = 0, quiet = 0, visible = false, pointer = null;
  const want = i => Math.ceil(state[i] / items[i].per);

  // objects shrink a little when the box gets full
  const fit = () => {
    const area = items.reduce((s, it, i) => s + want(i) * Math.PI * (it.r * k) ** 2, 0);
    return Math.min(1, Math.sqrt(.54 * W * (H - 170 * k) / (area || 1)));
  };
  let f = 1;

  function sync(stagger) {
    f = fit();
    items.forEach((it, i) => {
      const mine = bodies.filter(b => b.i === i && !b.out);
      const need = want(i);
      for (let n = mine.length; n < need; n++) {
        const r = it.r * k * f;
        bodies.push({ i, r, x: W * (.12 + (bodies.length * .381966 % 1) * .76), y: -r - Math.random() * 60 - (stagger ? Math.random() * H * 1.1 : 0), vx: (Math.random() - .5) * 60, vy: 0, a: (Math.random() - .5) * .8, va: (Math.random() - .5) * 2 });
      }
      for (let n = mine.length - 1; n >= need; n--) { mine[n].out = 1; mine[n].vy = -380; }
    });
    wake();
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || (w === W && h === H)) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    bodies.forEach(b => { if (W) { b.x *= w / W; b.y *= h / H; } });
    W = w; H = h; k = Math.min(w / 520, h / 560) * 1.12;
    f = fit();
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wake();
  }
  function physics(dt) {
    const pad = 20 * k, live = [];
    for (const b of bodies) {
      b.px = b.x; b.py = b.y;
      b.vy += 1500 * dt;
      if (pointer && !b.out && performance.now() - pointer.t < 400) {
        const dx = b.x - pointer.x, dy = b.y - pointer.y, d = Math.hypot(dx, dy) || 1, reach = b.r + 26;
        if (d < reach) { const p = (reach - d) * .22; b.x += dx / d * p; b.y += dy / d * p; }
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.out) { b.r *= .94; continue; }
      b.r += (items[b.i].r * k * f - b.r) * .12;
      b.touch = 0; b.roll = 0;
      live.push(b);
    }
    for (let n = 0; n < 8; n++) {
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
        const a = live[i], b = live[j], dx = b.x - a.x, dy = b.y - a.y, sum = a.r + b.r;
        if (Math.abs(dx) > sum || Math.abs(dy) > sum) continue;
        const d = Math.hypot(dx, dy) || .01, o = sum - d;
        if (o <= 0) continue;
        const nx = dx / d, ny = dy / d, wa = b.r * b.r / (a.r * a.r + b.r * b.r), m = o * .9;
        a.x -= nx * m * wa; a.y -= ny * m * wa; b.x += nx * m * (1 - wa); b.y += ny * m * (1 - wa);
        if (!n) {
          const slip = ((b.vx - a.vx) * -ny + (b.vy - a.vy) * nx) / sum;
          a.touch++; b.touch++; a.roll += slip; b.roll += slip;
        }
      }
      for (const b of live) {
        if (b.x < b.r + pad) b.x = b.r + pad;
        if (b.x > W - b.r - pad) b.x = W - b.r - pad;
        if (b.y > H - b.r - pad) { b.y = H - b.r - pad; if (!n) { b.touch++; b.roll += b.vx / b.r; } }
      }
    }
    let energy = 0;
    for (const b of live) {
      const vy = b.vy;
      b.vx = (b.x - b.px) / dt; b.vy = (b.y - b.py) / dt;
      if (vy > 260 && b.y >= H - b.r - pad - .5) b.vy = -vy * .22; // a small bounce off the floor
      const speed = Math.hypot(b.vx, b.vy), cap = 1400;
      if (speed > cap) { b.vx *= cap / speed; b.vy *= cap / speed; }
      if (b.touch) {
        b.vx *= speed < 18 ? .9 : .988; if (speed < 18) b.vy *= .9;
        b.va += (Math.max(-5, Math.min(5, b.roll / b.touch)) - b.va) * .22;
        if (speed < 16) b.va *= .7;
      } else b.va *= .995;
      if (Math.abs(b.va) < .02) b.va = 0;
      b.a += b.va * dt;
      energy = Math.max(energy, speed * dt, Math.abs(b.va) * b.r * dt);
    }
    bodies = bodies.filter(b => !b.out || b.r > 4);
    return bodies.some(b => b.out) ? 9 : energy;
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const b of bodies) {
      const im = imgs[b.i];
      if (!im.naturalWidth) continue;
      const s = b.r * 2.12 / Math.max(im.naturalWidth, im.naturalHeight);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.a);
      ctx.drawImage(im, -im.naturalWidth * s / 2, -im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s);
      ctx.restore();
    }
  }
  let last = 0;
  function frame(now) {
    const dt = Math.min(.033, (now - last) / 1000 || .016);
    last = now;
    const e = Math.max(physics(dt / 2), physics(dt / 2));
    draw();
    const idle = !pointer || now - pointer.t > 400;
    quiet = e < .3 && idle ? quiet + 1 : 0;
    raf = visible && quiet < 24 ? requestAnimationFrame(frame) : 0;
  }
  function wake() {
    quiet = 0;
    if (reduce.matches && W) {
      for (let i = 0; i < 900; i++) physics(.008);
      draw();
    } else if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  imgs.forEach(im => im.addEventListener('load', () => { if (visible && !raf) draw(); }));
  const stage = canvas.parentElement;
  stage.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
    if (!reduce.matches) wake();
  });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(n => stage.addEventListener(n, () => { pointer = null; }));

  /* --- controls --- */
  let shown = total(), tween = 0;
  function count() {
    cancelAnimationFrame(tween);
    const from = shown, to = total(), t0 = performance.now();
    if (reduce.matches) { shown = to; sum.textContent = money(to); return; }
    const run = now => {
      const t = Math.min(1, (now - t0) / 500);
      shown = from + (to - from) * (1 - (1 - t) ** 3);
      sum.textContent = money(shown);
      if (t < 1) tween = requestAnimationFrame(run);
    };
    tween = requestAnimationFrame(run);
  }
  function render() {
    [...rows.children].slice(0, items.length).forEach((row, i) => {
      const it = items[i];
      if (it.toggle) row.querySelector('.switch').setAttribute('aria-checked', !!state[i]);
      else {
        row.querySelector('output').textContent = state[i];
        const [minus, plus] = row.querySelectorAll('button');
        minus.disabled = state[i] <= 0; plus.disabled = state[i] >= it.max;
      }
    });
    [...pre.children].forEach(b => b.setAttribute('aria-pressed', presets[b.textContent].every((v, i) => v === state[i])));
    count();
    const selected = items.flatMap((it, i) => {
      if (!state[i]) return [];
      return it.toggle
        ? [it.name.replace('Paid', 'paid').replace('Comments', 'comments')]
        : [`${state[i]} ${it.name.toLowerCase()}`];
    });
    window.SS.plan = {
      total: money(total()),
      text: selected.join(', ') || 'strategy and your own manager',
    };
  }
  [...rows.children].slice(0, items.length).forEach((row, i) => {
    const it = items[i];
    const set = v => { state[i] = Math.max(0, Math.min(it.max ?? 1, v)); render(); sync(); };
    if (it.toggle) row.querySelector('.switch').addEventListener('click', () => set(state[i] ? 0 : 1));
    else row.querySelectorAll('button').forEach((b, n) => b.addEventListener('click', () => set(state[i] + (n ? it.step : -it.step))));
  });
  pre.addEventListener('click', e => {
    const p = presets[e.target.textContent];
    if (!p || e.target === pre) return;
    p.forEach((v, i) => { state[i] = v; });
    render(); sync();
  });
  root.querySelector('[data-take]').addEventListener('click', () => {
    document.dispatchEvent(new Event('plan'));
    window.SS.go('contact');
  });
  document.addEventListener('slide', e => {
    visible = e.detail.id === 'pricing';
    if (!visible) return;
    resize();
    if (e.detail.again) return wake();
    bodies = [];
    setTimeout(() => { if (visible) sync(true); }, reduce.matches ? 0 : 450);
  });
  addEventListener('resize', () => { if (visible) resize(); });
  render();
})();
