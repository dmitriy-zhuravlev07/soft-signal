/* Perspective cards: they lean a little towards the pointer. Figures count up once per visit. */
(() => {
  const { reduce } = window.SS;
  const root = document.querySelector('#why');
  root.querySelectorAll('.fc').forEach(box => {
    const card = box.firstElementChild;
    box.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || reduce.matches) return;
      const r = box.getBoundingClientRect();
      card.style.setProperty('--hy', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
      card.style.setProperty('--hx', (.5 - (e.clientY - r.top) / r.height) * 7 + 'deg');
    });
    box.addEventListener('pointerleave', () => { card.style.removeProperty('--hy'); card.style.removeProperty('--hx'); });
  });
  const nums = [...root.querySelectorAll('[data-n]')];
  let raf = 0;
  document.addEventListener('slide', e => {
    if (e.detail.id !== 'why' || e.detail.again || reduce.matches) return;
    const t0 = performance.now() + 450;
    const show = k => nums.forEach(n => { n.textContent = Math.round(n.dataset.n * k).toLocaleString('en-US') + (n.dataset.s || ''); });
    const run = now => {
      const t = Math.min(1, Math.max(0, (now - t0) / 1300));
      show(1 - (1 - t) ** 4);
      if (t < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
  });
})();
