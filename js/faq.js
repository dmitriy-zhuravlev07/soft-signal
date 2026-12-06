/* FAQ as a conversation: the questions are the keyboard. */
(() => {
  const data = [
    ['Is there a contract?', 'Month to month. Tell us before the 25th if you want to stop, and that’s it.'],
    ['Who owns the content?', 'You do, raw files included. If we part ways, everything goes to your drive.'],
    ['Which networks do you run?', 'Instagram, TikTok, Pinterest and LinkedIn. We’ll tell you if one of them isn’t worth it.'],
    ['What do you need from us?', 'One person who can say yes, about two hours a week, and your product on shoot day.'],
    ['Can we start small?', 'Six posts, one reel and ten stories come to $1,200 a month. That’s a fine place to start, and most brands grow from there.'],
    ['Do you promise results?', 'We promise the work and the dates. After three months we look at saves, replies and sales, and you decide.'],
  ];
  const root = document.querySelector('#faq');
  const list = root.querySelector('.faq-list'), log = root.querySelector('.chat-log');
  const { reduce } = window.SS;
  let queue = Promise.resolve(), started = false, left = data.length;
  const wait = ms => new Promise(r => setTimeout(r, reduce.matches ? 0 : ms));

  list.innerHTML = data.map(([q]) => `<button type="button">${q}</button>`).join('');
  const buttons = [...list.children];

  function line(html, who) {
    const el = document.createElement('div');
    el.className = 'line ' + who;
    el.innerHTML = (who.startsWith('us') ? '<img src="assets/img/logo.webp" alt="" width="240" height="205">' : '') + `<p>${html}</p>`;
    log.append(el);
    log.scrollTo({ top: log.scrollHeight, behavior: reduce.matches ? 'instant' : 'smooth' });
    return el;
  }
  // Questions asked in a hurry are answered one after another.
  const reply = text => { queue = queue.then(async () => {
    const dots = line('<i></i><i></i><i></i>', 'us wait');
    await wait(500 + Math.min(600, text.length * 5));
    dots.remove();
    line(text, 'us');
  }); };
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    line(data[i][0], 'you');
    reply(data[i][1]);
    if (!b.classList.contains('asked') && --left === 0) reply('That’s everything people ask us. <a href="#contact" data-go="contact">Shall we start?</a>');
    b.classList.add('asked');
  }));
  // a small scroll indicator in the site's material; it can be dragged
  const bar = root.querySelector('.scr'), thumb = bar.firstElementChild;
  function thumbAt() {
    const over = log.scrollHeight - log.clientHeight;
    bar.hidden = over < 4;
    if (bar.hidden) return;
    const H = bar.clientHeight, size = Math.max(30, H * log.clientHeight / log.scrollHeight);
    thumb.style.height = size + 'px';
    thumb.style.transform = `translateY(${(H - size) * log.scrollTop / over}px)`;
  }
  log.addEventListener('scroll', thumbAt, { passive: true });
  new MutationObserver(thumbAt).observe(log, { childList: true, subtree: true });
  thumb.addEventListener('pointerdown', e => {
    e.preventDefault();
    thumb.setPointerCapture(e.pointerId);
    const y0 = e.clientY, s0 = log.scrollTop;
    const move = m => { log.scrollTop = s0 + (m.clientY - y0) * (log.scrollHeight - log.clientHeight) / (bar.clientHeight - thumb.offsetHeight); };
    thumb.addEventListener('pointermove', move);
    thumb.addEventListener('lostpointercapture', () => thumb.removeEventListener('pointermove', move), { once: true });
  });
  new ResizeObserver(() => { log.scrollTop = log.scrollHeight; thumbAt(); }).observe(log);
  document.addEventListener('slide', e => {
    if (e.detail.id !== 'faq' || started) return;
    started = true;
    setTimeout(() => { reply('Hi! What would you like to know?'); reply('Tap any question below, I’ll answer right away.'); }, reduce.matches ? 0 : 600);
  });
})();
