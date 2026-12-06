(() => {
  // tiles: [image, height in rem, object-position, reel] or {t: text, h, bg, c}
  const data = [
    { name: 'MIRA Skin', kind: 'Skincare', c: '#d9558f',
      pic: 'a-mira', nums: ['36', '12.4K', '180'],
      ask: 'We need to sell a serum without sounding like an ad.', idea: 'One minute for you', reply: 'A quiet morning ritual, told by a different customer every week.',
      facts: [['3.1×', 'more saves per post'], ['+4.2K', 'followers'], ['36', 'posts in 3 months']],
      tiles: [['mira-1', 13, '50% 40%', 1], { t: 'One minute. For you.', h: 8, bg: '#ffd5e6', c: '#8d2458' }, ['mira-2', 9, '70% 50%'], ['mira-2', 8, '15% 60%'], ['mira-3', 12, '50% 50%', 1], { t: 'Ask us about SPF', h: 7, bg: '#c9356f', c: '#fff' }] },
    { name: 'Forma Coffee', kind: 'Coffee shop', c: '#5d6fd1',
      pic: 'a-forma', nums: ['24', '8.1K', '212'],
      ask: 'Weekday mornings are empty. Can Instagram fix that?', idea: 'The regulars’ menu', reply: 'Each week one guest’s drink goes on the menu under their name.',
      facts: [['+46%', 'weekday visits'], ['+2.9K', 'followers'], ['11', 'drinks named']],
      tiles: [['forma-1', 9, '62% 50%'], ['forma-3', 12, '50% 50%', 1], { t: 'This week: The Tom', h: 8, bg: '#dfe3ff', c: '#33408f' }, { t: '8 a.m. Bring the dog.', h: 8, bg: '#4a5cc4', c: '#fff' }, ['forma-2', 13, '50% 50%', 1], ['forma-1', 8, '20% 40%']] },
    { name: 'Tone Studio', kind: 'Sneakers', c: '#7b54c9',
      pic: 'a-tone', nums: ['40', '21K', '96'],
      ask: 'We’re launching a sneaker and can’t afford a celebrity.', idea: 'Forty pairs', reply: 'Lent to people next door, with a film camera in every box.',
      facts: [['9 days', 'to sell out'], ['+7.5K', 'followers'], ['40', 'photo diaries']],
      tiles: [['tone-2', 8, '50% 50%', 1], ['tone-1', 13, '60% 30%'], { t: 'Pair 07: Ana', h: 8, bg: '#e7dcff', c: '#4a2d92' }, ['tone-3', 12, '50% 50%', 1], { t: 'Friday, 10 a.m.', h: 8, bg: '#2c1b52', c: '#e9dcff' }, ['tone-2', 8, '20% 60%']] },
  ];
  const tabsEl = document.querySelector('#work .seg');
  const phones = document.querySelector('.phones');
  const box = document.querySelector('.work-cases');
  const { reduce } = window.SS;
  let at = -1;

  tabsEl.innerHTML = data.map((d, i) => `<button type="button" role="tab" id="wk-${i}" aria-controls="wc-${i}">${d.name}</button>`).join('');
  phones.innerHTML = data.map(d => `<div class="phone" style="--c:${d.c}"><div class="screen"><div class="sys"><span>9:41</span><svg aria-hidden="true"><use href="#i-sys"/></svg></div><div class="feed"><div class="feed-head"><img src="assets/img/${d.pic}.webp" width="160" height="160" alt=""><div><b>${d.name}</b><span>${d.kind}</span></div></div><div class="feed-nums">${['posts', 'followers', 'following'].map((n, k) => `<span><b>${d.nums[k]}</b>${n}</span>`).join('')}</div><div class="tiles">${d.tiles.map(t => Array.isArray(t)
    ? `<div class="tile${t[3] ? ' reel' : ''}" style="height:${t[1]}em"><img src="assets/img/${t[0]}.webp" alt="" loading="lazy" width="500" height="600" style="object-position:${t[2]}"></div>`
    : `<div class="tile" style="height:${t.h}em;background:${t.bg};color:${t.c}"><p>${t.t}</p></div>`).join('')}</div></div><div class="bar">${['home', 'find', 'plus', 'reel'].map(n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`).join('')}<img src="assets/img/${d.pic}.webp" width="160" height="160" alt=""></div></div></div>`).join('');
  // All three stories are in the page at once, one on top of another, so switching never changes the layout.
  box.innerHTML = data.map((d, i) => `<div class="work-case" id="wc-${i}" role="tabpanel" aria-labelledby="wk-${i}">
    <div class="turn turn-them"><img src="assets/img/${d.pic}.webp" alt="" width="160" height="160"><p>${d.ask}</p></div>
    <div class="turn turn-us"><p><b>${d.idea}</b>${d.reply}</p><img src="assets/img/logo.webp" alt="" width="240" height="205"></div>
    <dl class="facts">${d.facts.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl></div>`).join('');
  const tabs = [...tabsEl.children], els = [...phones.children], cases = [...box.children];

  function select(i) {
    i = (i + 3) % 3;
    if (i === at) return;
    at = i;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    els.forEach((p, k) => { const pos = (k - i + 3) % 3; p.dataset.pos = pos === 2 ? -1 : pos; p.inert = pos !== 0; });
    cases.forEach((c, k) => c.classList.toggle('on', k === i));
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => select(i)));
  tabsEl.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    select(at + d); tabs[at].focus();
  });

  let drag = null, moved = false;
  phones.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; moved = false; });
  phones.addEventListener('pointermove', e => {
    const r = phones.getBoundingClientRect();
    const front = els[at];
    if (e.pointerType === 'mouse' && !reduce.matches) {
      front.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg');
      front.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 8 + 'deg');
    }
    if (drag && Math.abs(e.clientX - drag.x) > 46 && Math.abs(e.clientX - drag.x) > Math.abs(e.clientY - drag.y)) {
      moved = true;
      select(at + (e.clientX < drag.x ? 1 : -1));
      drag = null;
    }
  });
  phones.addEventListener('pointerleave', () => els.forEach(p => { p.style.removeProperty('--ry'); p.style.removeProperty('--rx'); }));
  addEventListener('pointerup', () => { drag = null; });
  addEventListener('pointercancel', () => { drag = null; });
  phones.addEventListener('click', e => {
    if (moved) return;
    // inert phones do not receive the click themselves, so compare positions
    const r = phones.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (x > .72) select(at + 1); else if (x < .28) select(at - 1);
  });
  select(0);
})();
