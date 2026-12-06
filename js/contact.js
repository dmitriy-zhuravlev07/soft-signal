/* Request form. Nothing leaves the page: a valid form ends in a popup. */
(() => {
  if (!window.SS?.popup) return;
  const form = document.querySelector('.ask');
  const { reduce } = window.SS;
  const plan = form.querySelector('.ask-plan');
  const needs = [['Strategy', 'strategy'], ['Shoots', 'camera'], ['Design', 'pencil'], ['Paid ads', 'megaphone'], ['Comments', 'bubble-blue'], ['Everything', 'heart']];
  form.querySelector('.picks').innerHTML = needs.map(([n, pic]) => `<label><input type="checkbox" name="need" value="${n}"><span><img src="assets/img/${pic}-s.webp" alt="" width="160" height="160">${n}</span></label>`).join('');

  // "Everything" and the single services exclude each other
  const boxes = [...form.querySelectorAll('[name="need"]')], all = boxes.at(-1);
  boxes.forEach(b => b.addEventListener('change', () => {
    if (!b.checked) return;
    if (b === all) boxes.forEach(x => { x.checked = x === all; }); else all.checked = false;
  }));

  const rules = {
    brand: v => v ? '' : 'What’s the brand called?',
    to: v => !v ? 'Where should we reply?' : /^@\w{3,}$|^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Use an email or a @username.',
  };
  function check(name) {
    const el = form.elements[name], msg = rules[name](el.value.trim());
    document.querySelector('#e-' + name).textContent = msg;
    if (msg) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'e-' + name); }
    else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
    return !msg;
  }
  Object.keys(rules).forEach(n => {
    form.elements[n].addEventListener('blur', () => { if (form.elements[n].value.trim()) check(n); });
    form.elements[n].addEventListener('input', () => { if (form.elements[n].hasAttribute('aria-invalid')) check(n); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(rules).filter(n => !check(n));
    if (bad.length) return form.elements[bad[0]].focus();
    const btn = form.querySelector('[type="submit"]');
    const to = form.elements.to.value.trim();
    const done = () => { window.SS.popup('lead', { to }, btn); form.reset(); drop(); };
    if (reduce.matches) return done();
    const r = btn.getBoundingClientRect();
    const p = new Image();
    p.src = 'assets/img/plane.webp'; p.alt = ''; p.className = 'bit'; p.style.width = '84px';
    document.body.append(p);
    p.animate([
      { transform: `translate(${r.left + r.width / 2 - 42}px,${r.top - 10}px) scale(.4)`, opacity: 0 },
      { opacity: 1, offset: .15 },
      { transform: `translate(${Math.min(innerWidth - 60, r.right + 60)}px,-120px) scale(1.1)`, opacity: 1 },
    ], { duration: 950, easing: 'cubic-bezier(.5,0,.6,1)' }).finished.then(() => { p.remove(); done(); }, () => p.remove());
  });
  function drop() { plan.hidden = true; form.classList.remove('has-plan'); }
  plan.querySelector('button').addEventListener('click', drop);
  document.addEventListener('plan', () => {
    plan.querySelector('span').textContent = `Your plan: ${window.SS.plan.text}. ${window.SS.plan.total} a month.`;
    plan.hidden = false;
    form.classList.add('has-plan');
  });
  // Keep the form disabled until the local submit handler is in place.
  form.querySelectorAll('[disabled]').forEach(control => { control.disabled = false; });
})();
