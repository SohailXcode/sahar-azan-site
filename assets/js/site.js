/* Small extras only; every page reads fully without this file. */
(() => {
  const top = document.querySelector('.top');
  const edge = () => top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', edge, { passive: true });
  edge();

  // Fade in and rise, once, as things come into view.
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          e.target.classList.add('in');
          seen.unobserve(e.target);
        }
      }
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => seen.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }
  // A keyboard user must never land on something still invisible.
  addEventListener('focusin', (e) => e.target.closest('.reveal')?.classList.add('in'));

  // The Azan's meanings rise in word by word, 90 ms apart (as on the app's Azan screen).
  document.querySelectorAll('.phrases strong').forEach((line) => {
    const words = line.textContent.trim().split(/\s+/);
    line.textContent = '';
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.style.transitionDelay = `${150 + i * 90}ms`;
      span.textContent = word;
      line.append(span, ' ');
    });
  });

  // The little tasbih: counts down from 33, like the app's counter.
  const bead = document.querySelector('.tasbih');
  if (bead) {
    const num = bead.querySelector('b'), sub = bead.querySelector('span'), ring = bead.querySelector('.v');
    const said = document.querySelector('#tasbih-said');
    let left = 33;
    const draw = () => {
      num.textContent = left || '✓';
      sub.textContent = left ? 'left of 33' : '33 said';
      ring.style.strokeDashoffset = (left / 33) * 100;
      ring.style.opacity = left === 33 ? 0 : 1;
      bead.setAttribute('aria-label', left ? `Count. ${left} left of 33` : '33 said. Tap to count again');
    };
    bead.addEventListener('click', () => {
      left = left ? left - 1 : 33;
      draw();
      said.textContent = left === 0 ? '33 said' : left % 11 === 0 && left < 33 ? `${left} left` : '';
    });
    document.querySelector('#tasbih-reset').addEventListener('click', () => { left = 33; draw(); said.textContent = 'Reset'; });
    draw();
  }
})();

// The two hero phones drift apart a little as you scroll, and lean toward the pointer.
// One critically damped spring (response 0.45 s) from the live value, so it can be
// interrupted at any moment; the loop sleeps when everything is at rest.
(() => {
  const stage = document.querySelector('.stage');
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const back = stage.querySelector('.p-back'), front = stage.querySelector('.p-front');
  const k = (2 * Math.PI / 0.45) ** 2, c = 4 * Math.PI / 0.45;
  const v = { x: 0, y: 0, s: 0 }, to = { x: 0, y: 0, s: 0 }, sp = { x: 0, y: 0, s: 0 };
  let frame = 0, last = 0, seen = true;
  const draw = (t) => {
    const dt = Math.min((t - last) / 1000 || 0.016, 0.032);
    last = t;
    let moving = false;
    for (const n in v) {
      sp[n] += (k * (to[n] - v[n]) - c * sp[n]) * dt;
      v[n] += sp[n] * dt;
      if (Math.abs(to[n] - v[n]) > 0.001 || Math.abs(sp[n]) > 0.001) moving = true;
    }
    stage.style.transform = `rotateY(${v.x * 5}deg) rotateX(${-v.y * 3.5}deg)`;
    front.style.translate = `${v.x * 8}px ${-v.s * 46}px`;
    back.style.translate = `${-v.x * 8}px ${v.s * 30}px`;
    frame = moving && seen ? requestAnimationFrame(draw) : 0;
  };
  const wake = () => { if (!frame && seen) { last = performance.now(); frame = requestAnimationFrame(draw); } };
  addEventListener('scroll', () => { to.s = Math.min(scrollY / 700, 1); wake(); }, { passive: true });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { to.x = e.clientX / innerWidth * 2 - 1; to.y = e.clientY / innerHeight * 2 - 1; wake(); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { to.x = 0; to.y = 0; wake(); });
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(stage);
})();
