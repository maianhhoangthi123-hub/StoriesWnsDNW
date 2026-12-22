// Lướt (điện thoại) hoặc rê chuột (máy tính) đến truyện nào thì truyện đó phóng to, hiện tên và tag
(() => {
  const SEL = '.item-card, .d-card, .d-poster, .d-mini';
  let current = null, waiting = false;
  function focus(card) {
    if (card === current) return;
    if (current) { current.classList.remove('fx-on'); current.querySelector('.fx-info')?.remove(); }
    current = card;
    const story = card && data.stories.find(s => same(s.id, card.dataset.id));
    if (!story) return;
    const info = document.createElement('div');
    info.className = 'fx-info';
    const name = document.createElement('b');
    name.textContent = story.title;
    info.append(name);
    (story.tags || []).forEach(t => { const tag = document.createElement('span'); tag.textContent = t; info.append(tag); });
    (card.querySelector('.item-cover, .d-info') || card).append(info);
    card.classList.add('fx-on');
  }
  function pick() {
    waiting = false;
    const mid = innerHeight / 2;
    // Các thẻ đang nằm ngang giữa màn hình; cùng một hàng thì lần lượt theo đà lướt
    const row = [...document.querySelectorAll(SEL)].filter(c => {
      const r = c.getBoundingClientRect();
      return r.width && r.top <= mid && r.bottom > mid && r.right > 0 && r.left < innerWidth;
    });
    if (!row.length) return focus(null);
    const r = row[0].getBoundingClientRect();
    focus(row[Math.min(row.length - 1, Math.floor((mid - r.top) / r.height * row.length))]);
  }
  if (matchMedia('(hover: hover)').matches) {
    document.addEventListener('mouseover', e => focus(e.target.closest(SEL)));
  } else {
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(pick); } }, { capture: true, passive: true });
  }
})();
