/* Sahar: the details as tabs, and the privacy promise as a scene you scroll clear.
   Extras only: without JavaScript both sections read as plain lists. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

  // ── One telling of each feature: the extra points sit under it in the pinned list ──
  const details = document.querySelector('.details');
  if (details) {
    const points = {
      'The Azan': ['Android: the full Azan, even locked', 'iPhone: opening Takbir, tap for the full Azan', 'Azan, notification or silent'],
      'Prayer times': ['Never shown early', 'Hijri calendar', 'Nafl times', 'Private tracker', 'Android widget'],
      'Quran': ['Uthmani or IndoPak', 'English and Urdu', 'Bookmarks and goals', 'Light, sepia, night'],
      'Duas': ['With transliteration', 'English, Urdu, Hindi', 'Search and feelings'],
      'Dhikr': ['Tasbih counter', 'Morning and evening adhkar'],
      'Qibla': ['Needs a phone with a compass', 'Worked out on your phone'],
      'Ramadan': ['Sehri and Iftar times', 'Shareable timetable', 'Gentle Sehri wake-up'],
      'Languages': ['Fifteen languages', 'Right to left where needed'],
    };
    document.querySelectorAll('.show ol > li').forEach((li) => {
      const list = points[li.querySelector('.name').textContent];
      if (list) li.querySelector('.body-text > div').append(el(`<ul class="chips">${list.map((t) => `<li>${t}</li>`).join('')}</ul>`));
    });
    details.remove();
  }

  // ── The privacy promise: scroll the noise away ──────────────────
  const sec = document.getElementById('privacy');
  if (!sec) return;
  const wrap = sec.querySelector('.wrap');
  const eyebrow = wrap.querySelector(':scope > .eyebrow'), h2 = wrap.querySelector('h2'), grid = wrap.querySelector('.grid4');

  const icons = [
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/><path class="slash" d="M3 3l18 18"/>',
    '<path class="drop" d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/><ellipse class="ring" cx="12" cy="21" rx="6" ry="1.600"/>',
    '<path d="M4 20V11M10 20V5M16 20v-7M22 20H2"/><path class="slash" d="M3 3l18 18"/>',
    '<path d="M10.500 3.500a1.500 1.500 0 0 1 3 0V9l8 5v2l-8-2.500V19l2.500 2v1L12 21l-4 1v-1l2.500-2v-5.500L2.500 16v-2l8-5Z"/>',
  ];
  [...grid.children].forEach((li, i) => {
    li.prepend(el(`<svg class="mark" viewBox="0 0 24 24" aria-hidden="true">${icons[i]}</svg>`));
    li.querySelectorAll('.mark *').forEach((p) => p.setAttribute('pathLength', '1'));
    li.addEventListener('pointermove', (e) => { const r = li.getBoundingClientRect(); li.style.setProperty('--mx', `${e.clientX - r.left}px`); li.style.setProperty('--my', `${e.clientY - r.top}px`); });
  });
  grid.classList.add('vows');

  if (calm) return;

  // What other screens ask of you (made-up, generic ones).
  const noise = [
    ['AD', 'Limited offer!', 'Install now', -30, -27, -9], ['?', 'Allow app to track you?', 'Allow', 26, -31, 7],
    ['@', 'Sign up to continue', 'Create account', -36, 4, 6], ['◎', 'Share your precise location', 'Always', 34, 2, -6],
    ['AD', 'Video starts in 5…', 'Skip', -24, 28, -5], ['★', 'Rate us 5 stars!', 'Rate', 28, 27, 9],
    ['✉', 'Subscribe to our offers', 'Subscribe', -4, -38, 3], ['AD', 'You have won a prize', 'Claim', 4, 36, -3],
  ];
  const scene = el('<div class="clear"><div class="clear-pin"><svg class="gate-line" viewBox="0 0 500 570" aria-hidden="true"><path pathLength="1" d="M20 560V270C20 150 105 105 180 72C215 56 238 38 250 14C262 38 285 56 320 72C395 105 480 150 480 270V560"/><path class="in" pathLength="1" d="M44 560V270C44 162 119 124 187 96C215 80 238 62 250 44C262 62 285 80 313 96C381 124 456 162 456 270V560"/></svg><div class="halo" aria-hidden="true"></div><div class="noise" aria-hidden="true"></div><p class="scroll-hint" aria-hidden="true">Scroll to clear it all away</p></div></div>');
  const pin = scene.firstChild, box = pin.querySelector('.noise'), hint = pin.querySelector('.scroll-hint');
  const pieces = noise.map(([badge, text, action, x, y, r], i) => {
    const n = el(`<div class="junk" style="--x:${x};--y:${y};--r:${r}deg;--i:${i}"><div><b>${badge}</b><span>${text}</span><em>${action}</em></div></div>`);
    box.append(n);
    return { n, x, y, r };
  });
  const words = [];
  h2.querySelectorAll('span').forEach((line) => {
    const parts = line.textContent.trim().split(/\s+/);
    line.textContent = '';
    parts.forEach((w) => { const s = el(`<i>${w}</i>`); words.push(s); line.append(s, ' '); });
  });
  // Four lines, each with its own weight: the two refusals, then whose prayers they are.
  const lines = [[0, 2, 'no'], [2, 4, 'no'], [4, 7, 'soft'], [7, 9, 'own']].map(([a, b, kind]) => {
    const line = el(`<span class="l ${kind}"></span>`);
    words.slice(a, b).forEach((w) => line.append(w, ' '));
    return line;
  });
  if (words.length === 9) {
    h2.replaceChildren(...lines);
    lines[3].append(el('<svg class="swash" viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M6 20C90 6 190 4 250 12S340 24 394 8"/></svg>'));
  }
  h2.classList.remove('reveal'); eyebrow.classList.remove('reveal');
  const text = el('<div class="clear-text"></div>');
  text.append(eyebrow, h2);
  pin.append(text);
  const night = el('<div class="nightfall" aria-hidden="true"></div>');
  pin.prepend(night);
  const swash = pin.querySelector('.swash path');
  wrap.before(scene);
  sec.classList.add('cleared');
  const paths = [...pin.querySelectorAll('.gate-line path')], halo = pin.querySelector('.halo');

  const clamp = (v) => Math.min(Math.max(v, 0), 1);
  const ease = (t) => t * t * (3 - 2 * t);
  let seen = false, queued = false;
  const draw = () => {
    queued = false;
    const r = scene.getBoundingClientRect();
    const p = clamp((68 - r.top) / (r.height - (innerHeight - 68)));
    // Nothing of the scene shows under the hero: the pop-ups arrive only as it takes the screen.
    const here = ease(clamp((innerHeight * .5 - r.top) / (innerHeight * .5 - 68)));
    box.style.opacity = here;
    hint.style.visibility = here > .6 ? '' : 'hidden';
    // Each interruption is swept outward in turn.
    pieces.forEach((q, i) => {
      const t = ease(clamp((p - .04 - i * .055) / .22));
      q.n.style.transform = `translate(${q.x * t * 2.2}vw, ${q.y * t * 1.9 - t * 6}vh) rotate(${q.r * t * 4}deg) scale(${1 - .45 * t})`;
      q.n.style.opacity = 1 - t;
    });
    // As they leave, the arch is drawn and the promise lights up, word by word.
    paths.forEach((path, i) => { path.style.strokeDashoffset = 1 - ease(clamp((p - .18 - i * .08) / .5)); });
    // Night opens from the middle, so the words have the darkest sky to shine on.
    const open = ease(clamp((p - .1) / .3));
    night.style.clipPath = `circle(${open * 130}% at 50% 50%)`;
    pin.classList.toggle('lit', open > .3);
    // Each word comes into focus and settles, one after another.
    words.forEach((w, i) => {
      const t = ease(clamp((p - .24 - i * (.48 / words.length)) / .14));
      w.style.opacity = .08 + .92 * t;
      w.style.transform = `translateY(${(1 - t) * .3}em) scale(${1 + (1 - t) * .22})`;
      w.style.filter = t > .99 ? '' : `blur(${(1 - t) * 10}px)`;
    });
    if (swash) swash.style.strokeDashoffset = 1 - ease(clamp((p - .76) / .14));
    halo.style.opacity = ease(clamp((p - .55) / .35));
    halo.style.transform = `scale(${.6 + .4 * ease(clamp((p - .55) / .4))})`;
    hint.style.opacity = 1 - clamp(p / .1);
    pin.classList.toggle('done', p > .86);
  };
  const ask = () => { if (!queued && seen) { queued = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; ask(); }, { rootMargin: '20% 0px' }).observe(scene);
  draw();
  // The four vows draw their signs when they arrive.
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { grid.classList.add('drawn'); o.disconnect(); } }, { threshold: .25 });
  o.observe(grid);
})();

// "Share the barakah": the phone's or browser's own share sheet; where there is none, the link is copied.
(() => {
  const b = document.querySelector('.share-btn');
  if (!b) return;
  const said = b.parentElement.querySelector('.shared');
  const data = { title: 'Sahar', text: 'Sahar: the Azan, prayer times, Quran and Qibla. No ads, no tracking.', url: 'https://saharazan.com/' };
  b.addEventListener('click', async () => {
    said.textContent = '';
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); said.textContent = 'Link copied. Send it to someone you care about.'; }
    } catch (e) {
      if (e.name !== 'AbortError') said.textContent = 'Share this link: saharazan.com';
    }
  });
})();
