/* Live conversations around the hero image. */
(() => {
  const talks = [
    ['Emma Clarke', 'p-emma', 'Does this work on sensitive skin?', 'MIRA Skin', 'a-mira', 'It does. Patch test first, thank us later.', 'Ordered two!'],
    ['Tom Reid', 'p-tom', 'What time do you open on Sunday?', 'Forma Coffee', 'a-forma', '8 a.m. Dogs get the window seat.', 'See you at 8:01'],
    ['June Park', 'p-june', 'Are the lilac ones coming back?', 'Tone Studio', 'a-tone', 'Friday, 10 a.m. Keep it between us.', 'Setting three alarms'],
  ];
  const [a, b, c] = document.querySelectorAll('.msg');
  const typing = '<i></i><i></i><i></i>';
  let run = 0, n = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const face = (el, pic) => { el.querySelector('img').src = `assets/img/${pic}.webp`; };
  const put = (el, name, pic, text) => {
    face(el, pic);
    el.classList.remove('typing');
    el.querySelector('b').textContent = name;
    el.querySelector('p').textContent = text;
    el.classList.add('on');
  };
  const type = (el, name, pic) => {
    face(el, pic);
    el.querySelector('b').textContent = name;
    el.querySelector('p').innerHTML = typing;
    el.classList.add('on', 'typing');
  };
  const all = ([u, up, q, brand, bp, r, end]) => { put(a, u, up, q); put(b, brand, bp, r); put(c, u, up, end); };
  async function play(back) {
    const me = ++run;
    const alive = () => me === run;
    if (window.SS.reduce.matches) return all(talks[0]);
    // On a phone the conversation sits under the picture, so it must never leave an empty gap for long.
    const quick = window.SS.compact.matches;
    await wait(back ? 2600 : quick ? 100 : 900);
    if (!alive()) return;
    if (back) { [a, b, c].forEach(m => m.classList.remove('on')); await wait(260); }
    const t = quick ? [250, 650, 450, 550, 5200, 260] : [1300, 1300, 1500, 1000, 4000, 700];
    while (alive()) {
      const [user, up, q, brand, bp, reply, end] = talks[n++ % talks.length];
      const steps = [
        () => put(a, user, up, q), t[0], () => type(b, brand, bp), t[1], () => put(b, brand, bp, reply), t[2],
        () => type(c, user, up), t[3], () => put(c, user, up, end), t[4], () => [a, b, c].forEach(m => m.classList.remove('on')), t[5],
      ];
      for (const s of steps) {
        if (typeof s === 'number') await wait(s);
        else { while (document.hidden && alive()) await wait(500); if (!alive()) return; s(); }
        if (!alive()) return;
      }
    }
  }
  document.addEventListener('slide', e => {
    run++;
    const home = e.detail.id === 'home';
    if (window.SS.compact.matches && n > 0) {
      // the messages stay readable while the page scrolls past them
      if (home) play(true); else all(talks[(n + talks.length - 1) % talks.length]);
      return;
    }
    [a, b, c].forEach(m => m.classList.remove('on', 'typing'));
    if (home || window.SS.compact.matches) play();
  });
})();
