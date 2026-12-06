/* Five cards in a row; the chosen one opens and shows one fact, three deliverables and a price. */
(() => {
  const data = [
    ['Strategy', 'strategy', '30', 'days', 'planned before the<br>first post goes out', ['Audience and competitors', 'Tone of voice', 'Monthly content plan'], '$600', 'a month, manager included', '#ffd9eb'],
    ['Content shoots', 'camera', '26', 'pieces', 'of content from<br>one day on set', ['Location and casting', 'Our own crew', '20 photos, 6 reels'], '$900', 'a shoot day', '#e4dbff'],
    ['Design and copy', 'pencil', '1', 'voice', 'in every post,<br>carousel and caption', ['A feed design that’s yours', 'Carousels and stories', 'Captions people finish'], '$700', 'a month', '#ffe3d6'],
    ['Paid ads', 'megaphone', '4', 'tests', 'a month, and the best<br>one gets the budget', ['Setup and targeting', 'New creatives weekly', 'A two-minute report'], '$500', 'a month, plus budget', '#d5e8ff'],
    ['Comments and DMs', 'bubble-blue', '52', 'min', 'average reply time,<br>written as you', ['Weekdays, 9 to 9', 'Your voice, not a script', 'Tricky ones go to you'], '$450', 'a month', '#ffdfee'],
  ];
  const box = document.querySelector('.sv');
  box.innerHTML = data.map(([name, pic, n, unit, text, list, price, per, c], i) => `<article class="svc" style="--c:${c}">
    <button class="svc-tab" type="button" aria-expanded="false" aria-controls="svc-${i}"><span>${name}</span><span><i aria-hidden="true">+</i>${price}</span></button>
    <img class="svc-obj" src="assets/img/${pic}.webp" alt="" width="640" height="640">
    <div class="svc-in" id="svc-${i}"><h3 tabindex="-1">${name}</h3><p class="svc-fact">${n}<small>${unit}</small></p><p class="svc-text">${text}</p>
      <ul>${list.map(t => `<li><svg aria-hidden="true"><use href="#tick"/></svg>${t}</li>`).join('')}</ul>
      <div class="svc-foot"><span>${i ? 'From ' : ''}${price}<small>${per}</small></span><button class="btn" type="button" data-popup="manager">Ask about this</button></div></div>
  </article>`).join('');
  const cards = [...box.children], tabs = cards.map(c => c.querySelector('.svc-tab'));
  const { compact, reduce } = window.SS;
  function open(i, focus, first) {
    cards.forEach((c, k) => {
      c.classList.toggle('open', k === i);
      tabs[k].setAttribute('aria-expanded', k === i);
      tabs[k].tabIndex = k === i && !compact.matches ? -1 : 0;
    });
    if (focus && !compact.matches) cards[i].querySelector('h3').focus({ preventScroll: true });
    if (!first && compact.matches) setTimeout(() => {
      const y = cards[i].getBoundingClientRect().top;
      if (y < 76 || y > innerHeight * .6) window.scrollBy({ top: y - 92, behavior: reduce.matches ? 'instant' : 'smooth' });
    }, reduce.matches ? 0 : 520);
  }
  tabs.forEach((t, i) => t.addEventListener('click', e => open(i, e.detail === 0)));
  open(0, false, true);
})();
