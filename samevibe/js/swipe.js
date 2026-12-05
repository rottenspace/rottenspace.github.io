// Trascinamento delle card stile Tinder (dito o mouse)
export function attachSwipe(card, onDone) {
  if (!card) return;
  let startX = 0, startY = 0, dx = 0, dy = 0, dragging = false, done = false;
  const like = card.querySelector('.like-stamp'), nope = card.querySelector('.nope-stamp');
  const threshold = () => Math.min(120, card.offsetWidth * 0.28);

  const paint = () => {
    card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 18}deg)`;
    const k = Math.min(1, Math.abs(dx) / threshold());
    like.style.opacity = dx > 0 ? k : 0;
    nope.style.opacity = dx < 0 ? k : 0;
  };

  const out = dir => {
    if (done) return;
    done = true;
    const w = window.innerWidth * 1.2;
    card.style.transition = 'transform .35s ease-out, opacity .35s';
    dx = dir === 'right' ? w : -w;
    dy = dy || -30;
    paint();
    card.style.opacity = '0';
    setTimeout(() => onDone(dir), 260);
  };
  card.swipeOut = out;

  card.addEventListener('pointerdown', e => {
    if (done || e.target.closest('button')) return;
    dragging = true; startX = e.clientX; startY = e.clientY; dx = dy = 0;
    card.setPointerCapture(e.pointerId);
    card.style.transition = 'none';
  });
  card.addEventListener('pointermove', e => {
    if (!dragging) return;
    dx = e.clientX - startX; dy = (e.clientY - startY) * 0.4;
    paint();
  });
  const end = e => {
    if (!dragging) return;
    dragging = false;
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) {
      card.style.transform = '';
      card.dispatchEvent(new CustomEvent('tap', { detail: { x: e.clientX } }));
      return;
    }
    if (Math.abs(dx) > threshold()) return out(dx > 0 ? 'right' : 'left');
    card.style.transition = 'transform .25s cubic-bezier(.2,.9,.3,1.3)';
    dx = dy = 0; paint();
  };
  card.addEventListener('pointerup', end);
  card.addEventListener('pointercancel', end);
}
