/* Small objects floating in the side margins: [side, y %, size rem, rotation, picture, shift rem, far]. */
(() => {
  const sets = {
    home: [['l', 23, 3.6, -14, 'bookmark', -.6, 1], ['l', 84, 4.8, 10, 'heart', .4], ['r', 20, 4, 12, 'story', .5, 1], ['r', 82, 5, -8, 'plane', -.4]],
    why: [['l', 20, 4.2, -10, 'plane', .2], ['l', 80, 3.4, 12, 'story', -.6, 1], ['r', 19, 3.6, 10, 'heart', .6, 1], ['r', 80, 4.6, -8, 'bookmark', 0]],
    services: [['l', 26, 4.4, 12, 'heart', 0], ['l', 78, 3.4, -12, 'cursor', -.5, 1], ['r', 20, 3.8, 8, 'bubble-pink', .4, 1], ['r', 83, 4.6, -10, 'play', -.2]],
    pick: [['l', 22, 4.8, -12, 'heart', .2], ['l', 76, 3.6, 10, 'bubble-blue', -.6, 1], ['r', 20, 3.4, 14, 'play', .6, 1], ['r', 82, 4.6, 8, 'bookmark', 0]],
    work: [['l', 18, 3.4, 12, 'heart', -.5, 1], ['l', 85, 4.6, -10, 'story', .2], ['r', 21, 4.4, 10, 'cursor', 0], ['r', 83, 3.6, -12, 'bubble-pink', .5, 1]],
    process: [['l', 22, 4.6, -8, 'calendar', 0], ['l', 82, 3.6, 12, 'heart', -.5, 1], ['r', 20, 3.6, 10, 'bookmark', .5, 1], ['r', 83, 4.8, -8, 'story', 0]],
    pricing: [['l', 24, 3.6, 10, 'cursor', -.5, 1], ['l', 80, 4.8, -10, 'bubble-pink', .2], ['r', 20, 4.4, 10, 'heart', 0], ['r', 84, 3.6, -12, 'plane', .5, 1]],
    faq: [['l', 22, 3.4, -12, 'bookmark', -.6, 1], ['l', 86, 3.8, 12, 'story', -.2, 1], ['r', 19, 3.6, 10, 'cursor', .6, 1], ['r', 85, 3.8, -8, 'camera', .2, 1]],
    contact: [['l', 22, 4.4, -12, 'heart', 0], ['l', 76, 3.4, 10, 'bubble-blue', -.6, 1], ['r', 78, 4.4, -10, 'megaphone', .2]],
  };
  for (const [id, list] of Object.entries(sets)) {
    const slide = document.getElementById(id);
    list.forEach(([side, y, w, r, pic, dx, far], i) => {
      const el = new Image();
      el.src = `assets/img/${pic}-s.webp`;
      el.alt = '';
      el.className = `deco deco-${side}${far ? ' far' : ''}`;
      el.style.cssText = `--y:${y}%;--w:${w}rem;--r:${r}deg;--dx:${dx}rem;--t:${7 + i * .9}s;--d:${-i * 2.1}s`;
      slide.prepend(el);
    });
  }
})();
