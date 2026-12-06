/* Nothing on this site is sent anywhere: every "real" action ends in a friendly popup. */
(() => {
  const pop = document.querySelector('.pop');
  const texts = {
    manager: ['bubble-pink', 'A manager would pick up here', 'On a live site you would now be chatting with a Soft Signal manager. This is a portfolio project, so there is nobody on the other end.'],
    social: ['heart', 'This would open {net}', 'On a live site this button leads to our {net} profile. The agency is made up, so the profile is too.'],
    lead: ['plane', 'Your request would be sent now', 'On a live site it would land in our CRM and a manager would write to {to}. This is a portfolio project: nothing was sent or saved.'],
  };
  window.SS.popup = (kind, data = {}, from) => {
    const [img, title, text] = texts[kind];
    const fill = s => s.replace(/\{(\w+)\}/g, (_, k) => data[k] ?? '');
    pop.querySelector('img').src = `assets/img/${img}.webp`;
    pop.querySelector('h2').textContent = fill(title);
    pop.querySelector('p').textContent = fill(text);
    if (from) {
      const r = from.getBoundingClientRect();
      pop.style.setProperty('--px', r.left + r.width / 2 - innerWidth / 2 + 'px');
      pop.style.setProperty('--py', r.top + r.height / 2 - innerHeight / 2 + 'px');
    }
    pop.showModal();
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-popup]');
    if (b) window.SS.popup(b.dataset.popup, b.dataset, b);
  });
  pop.addEventListener('click', e => {
    const r = pop.getBoundingClientRect();
    if (e.target === pop && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) pop.close();
  });
})();
