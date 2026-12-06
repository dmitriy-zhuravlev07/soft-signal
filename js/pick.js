/* Mini-game: three rounds, two posts each. */
(() => {
  const rounds = [
    { brand: 'MIRA Skin', pic: 'a-mira', place: 'Skincare', c: '#f48cc9', best: 1, why: 'A hand gives the bottle scale and a story. The other one is a catalogue page: pretty, and gone in half a second.',
      posts: [['mira-2', 'Our new serum is here.'], ['mira-1', 'One minute for you. The rest can wait.', '50% 24%']] },
    { brand: 'Forma Coffee', pic: 'a-forma', place: 'Coffee shop', c: '#8f9df0', best: 0, why: 'Close enough to hear the ice. From further away it’s a table that happens to have coffee on it.',
      posts: [['forma-3', 'Listen closely.'], ['forma-1', 'Try our iced latte this summer.']] },
    { brand: 'Tone Studio', pic: 'a-tone', place: 'Sneakers', c: '#ad96f5', best: 1, why: 'Somebody is having a day in these. The floating one looks expensive and says nothing.',
      posts: [['tone-2', 'Engineered for movement.'], ['tone-3', 'Took the stairs. All of them.', '50% 92%']] },
  ];
  const ends = [
    ['Zero. Interesting.', 'You may be exactly the client we’re looking for.'],
    ['One out of three', 'It’s harder than it looks. That’s our whole job.'],
    ['Two out of three', 'Good eye. Want to see what we’d do with the third?'],
    ['Three out of three', 'Are you looking for a job? We’re only half joking.'],
  ];
  const root = document.querySelector('#pick');
  const $ = s => root.querySelector(s);
  const table = $('.pick-table');
  const cards = [$('.post-l'), $('.post-r')];
  const why = $('.pick-why'), end = $('.pick-end'), next = $('[data-next]');
  const steps = [...root.querySelectorAll('.pick-steps li')];
  const { burst, reduce } = window.SS;
  let n = 0, score = 0, results = [];

  function deal() {
    const r = rounds[n];
    cards.forEach((card, i) => {
      const [src, text, op = '50% 50%'] = r.posts[i];
      card.className = 'post ' + (i ? 'post-r' : 'post-l');
      card.disabled = false;
      card.setAttribute('aria-label', `Pick this post: ${text}`);
      card.innerHTML = `<span class="post-top" style="--c:${r.c}"><img src="assets/img/${r.pic}.webp" width="160" height="160" alt=""><span><b>${r.brand}</b><small>${r.place}</small></span><u></u></span><span class="post-pic"><img src="assets/img/${src}.webp" width="800" height="1000" alt="" style="--op:${op}"><em>I’d stop for this</em><span class="mark"></span></span><span class="post-act" aria-hidden="true">${['heart', 'chat', 'send', 'save'].map(n => `<svg><use href="#i-${n}"/></svg>`).join('')}</span><span class="post-cap"><b>${r.brand}</b> ${text}</span>`;
      if (!reduce.matches) card.animate([{ transform: 'translateY(1.6rem)', opacity: 0 }, {}], { duration: 600, delay: i * 80, fill: 'backwards', easing: 'cubic-bezier(.2,.75,.2,1)' });
    });
    end.hidden = true;
    table.classList.remove('over', 'told');
    steps.forEach((s, i) => { s.className = i < n ? results[i] : i === n ? 'now' : ''; });
  }
  // on a scrolling page the next pair starts from its top
  function lift() {
    if (!window.SS.compact.matches) return;
    const y = table.getBoundingClientRect().top;
    if (y < 80) window.scrollBy({ top: y - 110, behavior: reduce.matches ? 'instant' : 'smooth' });
  }
  function choose(side) {
    const r = rounds[n], ok = side === r.best;
    if (ok) score++;
    results[n] = ok ? 'yes' : 'no';
    const mark = (card, icon, text) => { card.querySelector('.mark').innerHTML = `<svg aria-hidden="true"><use href="#${icon}"/></svg>${text}`; };
    cards.forEach((c, i) => {
      c.disabled = true;
      c.classList.add(i === r.best ? 'win' : i === side ? 'miss' : 'dim');
      if (i === r.best) mark(c, 'tick', ok ? 'Your pick' : 'Works harder');
      else if (i === side) mark(c, 'cross', 'Your pick');
    });
    why.classList.toggle('bad', !ok);
    why.querySelector('use').setAttribute('href', ok ? '#tick' : '#cross');
    why.querySelector('h3').textContent = ok ? 'Right, we’d bet on it too' : 'Not this time';
    why.querySelector('p').textContent = r.why;
    next.textContent = n < 2 ? 'Next pair' : 'See your score';
    steps[n].className = results[n];
    table.classList.add('told');
    if (ok) {
      const b = cards[side].getBoundingClientRect();
      burst(b.left + b.width / 2, b.top + b.height * .4, ['heart', 'bookmark'], 7);
    }
    if (window.SS.compact.matches) {
      const r = next.getBoundingClientRect();
      if (r.bottom > innerHeight - 20) window.scrollBy({ top: r.bottom - innerHeight + 36, behavior: reduce.matches ? 'instant' : 'smooth' });
    }
    next.focus({ preventScroll: true });
  }
  next.addEventListener('click', () => {
    cards.forEach(c => c.classList.add('out'));
    table.classList.remove('told');
    n++;
    setTimeout(() => {
      if (n < rounds.length) { deal(); return lift(); }
      end.querySelector('h3').textContent = ends[score][0];
      end.querySelector('p').textContent = ends[score][1];
      end.hidden = false;
      table.classList.add('over');
      lift();
      steps.forEach((s, i) => { s.className = results[i]; });
      const b = end.getBoundingClientRect();
      if (score > 1) burst(b.left + b.width / 2, b.top, ['heart'], 8);
    }, reduce.matches ? 0 : 320);
  });
  $('[data-again]').addEventListener('click', () => { n = 0; score = 0; results = []; deal(); lift(); });
  cards.forEach((c, i) => c.addEventListener('click', () => choose(i)));
  deal();
})();
