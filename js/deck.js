/* Desktop: a slide deck, one gesture turns one screen. Phones and tablets: the same screens as an ordinary scrolling page. */
(() => {
  const root = document.documentElement;
  const slides = [...document.querySelectorAll('.slide')];
  const deck = document.querySelector('#deck');
  const dots = document.querySelector('.dots');
  const menu = document.querySelector('.menu');
  const burger = document.querySelector('.burger');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 1099px), (max-aspect-ratio: 1/1)');
  const tints = {
    home: ['#ffc4e2', '#cfe1ff'], why: ['#ffd0e6', '#d9d0ff'], services: ['#d6d3ff', '#ffd3e6'],
    pick: ['#e0d2ff', '#ffd0e4'], work: ['#ffd3e8', '#cfe1ff'], process: ['#ffd9cc', '#dcd4ff'],
    pricing: ['#cbe1ff', '#ffd3e8'], faq: ['#dcd4ff', '#cfe4ff'], contact: ['#ffc4e2', '#d6e2ff'],
  };
  const bg = document.querySelector('.bg');
  const top = document.querySelector('.top');
  const seen = new Set();
  let index = -1;
  let locked = false;
  let timer = 0;

  const SS = window.SS = {
    slides, reduce, compact,
    get index() { return index; },
    go: id => goTo(typeof id === 'number' ? id : slides.findIndex(s => s.id === id), true),
    /* Objects flying out of a point on the screen. */
    burst(x, y, names, count = 8) {
      if (reduce.matches) return;
      for (let i = 0; i < count; i++) {
        const bit = new Image();
        bit.src = `assets/img/${names[i % names.length]}.webp`;
        bit.className = 'bit';
        bit.alt = '';
        const size = 20 + Math.random() * 22;
        bit.style.width = size + 'px';
        document.body.append(bit);
        const a = -Math.PI / 2 + (i / (count - 1) - .5) * 3.6 + (Math.random() - .5) * .4;
        const d = 80 + Math.random() * 100;
        const sx = x - size / 2, sy = y - size / 2;
        const ex = sx + Math.cos(a) * d, ey = sy + Math.sin(a) * d;
        const r = Math.random() * 120 - 60;
        bit.animate([
          { transform: `translate(${sx}px,${sy}px) scale(.2)`, opacity: 1 },
          { transform: `translate(${ex}px,${ey}px) scale(1.1) rotate(${r * .6}deg)`, opacity: 1, offset: .38, easing: 'cubic-bezier(.4,0,.9,.6)' },
          { transform: `translate(${ex + (ex - sx) * .25}px,${ey + 220}px) scale(.6) rotate(${r}deg)`, opacity: 0 },
        ], { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.1,.8,.3,1)' }).finished.then(() => bit.remove(), () => bit.remove());
      }
    },
    squish(el) {
      if (!reduce.matches) el.animate([{ scale: '1 1' }, { scale: '1.14 .82' }, { scale: '.94 1.08' }, { scale: '1.03 .97' }, { scale: '1 1' }], { duration: 620, easing: 'ease-out' });
    },
  };

  slides.forEach((s, i) => {
    s.querySelectorAll('[data-in]').forEach((el, k) => el.style.setProperty('--i', k));
    const a = document.createElement('a');
    a.href = '#' + s.id;
    a.dataset.go = s.id;
    a.setAttribute('aria-label', s.dataset.name);
    a.innerHTML = `<span aria-hidden="true">${s.dataset.name}</span>`;
    dots.append(a);
  });
  const links = [...document.querySelectorAll('[data-go]')];

  function paint(i) {
    tints[slides[i].id].forEach((c, k) => bg.style.setProperty('--t' + (k + 1), c));
  }

  function mark(next) {
    links.forEach(a => {
      const on = a.dataset.go === next.id && a.closest('.dots, .menu');
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }

  /* --- scrolling page --- */
  const reveal = new IntersectionObserver(list => {
    if (compact.matches) list.forEach(e => { if (e.isIntersecting) e.target.dataset.state = 'active'; });
  }, { rootMargin: '0px 0px -14% 0px' });
  function track() {
    if (!compact.matches || !root.classList.contains('js')) return;
    top.classList.toggle('solid', scrollY > 12);
    let i = 0;
    slides.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * .55) i = k; });
    if (i === index) return;
    const prev = index, id = slides[i].id, again = seen.has(id);
    index = i;
    seen.add(id);
    paint(i);
    mark(slides[i]);
    history.replaceState(null, '', i ? '#' + id : location.pathname + location.search);
    document.dispatchEvent(new CustomEvent('slide', { detail: { id, index: i, prev, again } }));
  }
  function travel(i, smooth) {
    const y = i ? slides[i].getBoundingClientRect().top + scrollY - top.offsetHeight + 24 : 0;
    window.scrollTo({ top: y, behavior: smooth && !reduce.matches ? 'smooth' : 'instant' });
  }
  addEventListener('scroll', track, { passive: true });
  function setMode(first) {
    closeMenu();
    if (compact.matches) {
      const i = first ? slides.findIndex(s => '#' + s.id === location.hash) : index;
      clearTimeout(timer);
      slides.forEach(s => { s.inert = false; if (s.dataset.state === 'leaving') delete s.dataset.state; reveal.unobserve(s); reveal.observe(s); });
      root.style.setProperty('--dir', 1);
      if (i > 0) travel(i);
      index = -1;
      track();
    } else {
      const i = first ? slides.findIndex(s => '#' + s.id === location.hash) : index;
      window.scrollTo(0, 0);
      slides.forEach(s => { delete s.dataset.state; });
      index = -1;
      goTo(Math.max(0, i));
    }
  }
  compact.addEventListener('change', () => { if (index >= 0) setMode(); });

  /* --- deck --- */
  function goTo(i, focus) {
    if (compact.matches) {
      if (i < 0 || i >= slides.length) return false;
      travel(i, true);
      if (focus) slides[i].querySelector('[tabindex="-1"]').focus({ preventScroll: true });
      return true;
    }
    if (i < 0 || i >= slides.length || i === index) return false;
    const prev = index;
    const old = slides[prev];
    const next = slides[i];
    clearTimeout(timer);
    slides.forEach(s => { if (s !== old && s !== next) delete s.dataset.state; s.inert = s !== next; });
    root.style.setProperty('--dir', i > prev ? 1 : -1);
    if (old) old.dataset.state = 'leaving';
    delete next.dataset.state;
    void next.offsetWidth;
    next.scrollTop = 0;
    next.dataset.state = 'active';
    index = i;
    paint(i);
    mark(next);
    if (old) {
      locked = !reduce.matches;
      setTimeout(() => { locked = false; }, 650);
      timer = setTimeout(() => { delete old.dataset.state; }, reduce.matches ? 0 : 480);
      if (location.hash !== '#' + next.id) history.replaceState(null, '', '#' + next.id);
    }
    if (focus) next.querySelector('[tabindex="-1"]').focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('slide', { detail: { id: next.id, index: i, prev } }));
    return true;
  }

  function closeMenu() {
    menu.classList.remove('open');
    menu.inert = compact.matches;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
  }
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menu.inert = !open;
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  top.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.key !== 'Escape' || !menu.classList.contains('open')) return;
    e.preventDefault();
    closeMenu();
    burger.focus();
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.menu, .burger')) closeMenu();
    const a = e.target.closest('[data-go]');
    if (!a || index < 0 || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    closeMenu();
    SS.go(a.dataset.go);
  });

  const busy = t => document.querySelector('dialog[open]') || t?.closest?.('.menu.open');
  const local = (t, dy) => {
    const box = t?.closest?.('.chat-log');
    return box && (dy > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 1 : box.scrollTop > 1);
  };
  const canScroll = dy => {
    const s = slides[index];
    if (s.scrollHeight - s.clientHeight < 26) return false; // a few spare pixels are not worth a gesture
    return dy > 0 ? s.scrollTop + s.clientHeight < s.scrollHeight - 2 : s.scrollTop > 1;
  };

  let acc = 0, last = -1e9, spent = false, scrolled = false;
  addEventListener('wheel', e => {
    if (index < 0 || compact.matches || e.ctrlKey || busy(e.target)) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return;
    const now = performance.now(), gap = now - last;
    last = now;
    if (gap > 190) { acc = 0; spent = false; scrolled = false; }
    if (local(e.target, dy)) { scrolled = true; return; }
    if (spent || locked) { spent = true; e.preventDefault(); return; }
    if (canScroll(dy)) {
      scrolled = true;
      if (!slides[index].contains(e.target)) slides[index].scrollTop += dy;
      return;
    }
    e.preventDefault();
    if (scrolled) return;
    if (Math.sign(acc) !== Math.sign(dy)) acc = 0;
    acc += dy;
    if (Math.abs(acc) >= 40) { spent = true; goTo(index + Math.sign(acc)); acc = 0; }
  }, { passive: false });

  addEventListener('keydown', e => {
    if (index < 0 || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || busy(e.target) || e.target.closest?.('input:not([type="checkbox"]), textarea')) return;
    if (e.key === 'Escape') closeMenu();
    if (compact.matches) return;
    if (e.key === 'Home') return void goTo(0, true);
    if (e.key === 'End') return void goTo(slides.length - 1, true);
    const control = e.target.closest?.('a, button, input, [role="tab"]');
    const dir = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !control && !e.shiftKey) ? 1
      : ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && !control) ? -1 : 0;
    if (!dir) return;
    if (local(e.target, dir)) return;
    e.preventDefault();
    if (canScroll(dir)) slides[index].scrollBy({ top: dir * innerHeight * (e.key.startsWith('Arrow') ? .12 : .8), behavior: reduce.matches ? 'instant' : 'smooth' });
    else if (!locked) goTo(index + dir, true);
  });

  let touch = null;
  addEventListener('touchstart', e => {
    touch = null;
    if (index < 0 || compact.matches || e.touches.length > 1 || busy(e.target) || e.target.closest('canvas')) return;
    const t = e.touches[0];
    touch = { x: t.clientX, y: t.clientY, top: !canScroll(-1), end: !canScroll(1), target: e.target, done: false };
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!touch) return;
    if (touch.done) { if (e.cancelable) e.preventDefault(); return; }
    const dy = touch.y - e.touches[0].clientY, dx = touch.x - e.touches[0].clientX;
    if (Math.abs(dy) < 34 || Math.abs(dy) < Math.abs(dx) * 1.3 || locked) return;
    const dir = Math.sign(dy);
    if (local(touch.target, dir) || !(dir > 0 ? touch.end : touch.top) || canScroll(dir)) return;
    if (e.cancelable) e.preventDefault();
    touch.done = true;
    goTo(index + dir);
  }, { passive: false });
  ['touchend', 'touchcancel'].forEach(n => addEventListener(n, () => { touch = null; }, { passive: true }));

  addEventListener('hashchange', () => {
    const i = slides.findIndex(s => '#' + s.id === location.hash);
    if (index >= 0 && i !== index) goTo(i);
  });
  history.scrollRestoration = 'manual';
  // Other scripts subscribe first, then the opening screen is shown.
  document.addEventListener('DOMContentLoaded', () => {
    root.classList.add('js');
    setMode(true);
    // fonts change line breaks, so a deep link is aligned once more
    addEventListener('load', () => { if (compact.matches && location.hash && index > 0) travel(index); });
  });
})();
