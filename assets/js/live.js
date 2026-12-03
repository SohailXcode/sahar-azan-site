/* Sahar: theme switch, the live phone screens, the scrolling tour and the inked Arabic words.
   Everything here is extra: without JavaScript the page shows the app's captures.
   Texts in D are copied from the app (Quran: Tanzil; duas: lib/duas/dua_texts.dart). */
(() => {
  const D = {"verse": ["تَبَٰرَكَ", "ٱلَّذِى", "بِيَدِهِ", "ٱلْمُلْكُ", "وَهُوَ", "عَلَىٰ", "كُلِّ", "شَىْءٍ", "قَدِيرٌ"], "meaning": "Blessed be He in Whose hands is Dominion; and He over all things hath Power", "duas": [{"feel": "Worried", "ar": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ", "en": "O Allah, I seek refuge in You from worry and sadness, from weakness and laziness, from miserliness and cowardice, from the burden of debt and from being overpowered by people.", "src": "Bukhari"}, {"feel": "Grateful", "ar": "الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ", "en": "Praise be to Allah, by whose favour good things are completed.", "src": "Ibn Majah 3803"}, {"feel": "Angry", "ar": "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ", "en": "I seek refuge in Allah from Satan, the outcast.", "src": "Bukhari 3282"}]};
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Light and dark ──────────────────────────────────────────────
  const pictures = () => document.querySelectorAll('picture source').forEach((s) => {
    s.media = root.dataset.theme === 'dark' ? 'all' : 'not all';
  });
  pictures();
  const toggle = document.querySelector('.theme');
  const label = () => toggle && toggle.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Use light mode' : 'Use dark mode');
  label();
  toggle?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => { root.dataset.theme = next; try { localStorage.setItem('theme', next); } catch {} pictures(); label(); };
    if (calm || !document.startViewTransition) return apply();
    // The new theme opens from the button, the way it was asked for.
    const r = toggle.getBoundingClientRect();
    root.style.setProperty('--tx', `${r.left + r.width / 2}px`);
    root.style.setProperty('--ty', `${r.top + r.height / 2}px`);
    document.startViewTransition(apply);
  });

  if (!document.querySelector('.hero')) return;

  // ── The live screens ────────────────────────────────────────────
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const ar = (t, c = '') => `<p class="ar ${c}" lang="ar" dir="rtl">${t}</p>`;
  const times = [['Fajr', '5:35 AM'], ['Sunrise', '6:51 AM'], ['Dhuhr', '12:25 PM'], ['Asr', '4:22 PM'], ['Maghrib', '5:57 PM'], ['Isha', '7:15 PM']];
  const phrases = [['اللّٰهُ أَكْبَرُ', 'Allah is the Greatest'], ['أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰه', 'No god but Allah'], ['أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰه', 'Muhammad is His Messenger'], ['حَيَّ عَلَى الصَّلَاة', 'Come to prayer'], ['حَيَّ عَلَى الْفَلَاح', 'Come to success']];
  const mat = '<svg class="mat" viewBox="0 0 120 170" aria-hidden="true"><g class="roll"><rect x="4" y="4" width="112" height="162" rx="4" fill="#56643F"/><rect x="11" y="11" width="98" height="148" fill="none" stroke="#D2CF9A" stroke-width="1"/><path d="M26 160V82C26 52 52 46 60 32C68 46 94 52 94 82V160Z" fill="#3F4B2E" stroke="#D2CF9A" stroke-width="1.2"/><circle cx="60" cy="62" r="2.4" fill="#D2CF9A"/></g></svg>';
  const sky = (night) => `<svg class="sky" viewBox="0 0 300 130" aria-hidden="true"><path d="M18 108C60 12 240 12 282 108" fill="none" stroke="currentColor" stroke-dasharray="3 6" opacity=".45"/><circle class="orb" r="${night ? 8 : 10}" fill="${night ? '#F4E3B0' : '#F2D48A'}"/><path d="M0 112C70 92 120 116 190 104S270 96 300 108V130H0Z" fill="currentColor" opacity=".35"/><path d="M168 108V90c0-18 34-18 34 0v18ZM158 108V70l3-6 3 6v38ZM206 108V70l3-6 3 6v38Z" fill="currentColor" opacity=".8"/></svg>`;
  const clock = (s) => `${Math.floor(s / 3600)} h ${Math.floor(s / 60) % 60} min ${String(s % 60).padStart(2, '0')} s`;
  const every = (ms, fn) => { const id = setInterval(fn, ms); return () => clearInterval(id); };

  const screens = {
    azan: {
      device: 'android', theme: '',
      label: 'The Azan screen: each phrase in Arabic with its meaning, while a prayer mat unrolls',
      html: `<div class="s-azan-live"><p class="h">Maghrib · 5:57 PM</p><div class="say">${ar(phrases[0][0])}<h4></h4></div>${mat}<div class="btns"><span>Mute</span><span class="on">Stop</span></div></div>`,
      run(s) {
        let i = 0;
        const say = s.querySelector('.say'), a = say.querySelector('.ar'), h = say.querySelector('h4'), roll = s.querySelector('.roll');
        const show = () => {
          const [x, m] = phrases[i];
          a.textContent = x;
          h.innerHTML = m.split(' ').map((w, j) => `<span style="--i:${j}">${w}</span>`).join(' ');
          say.classList.remove('go'); void say.offsetWidth; say.classList.add('go');
          roll.style.transform = `scaleY(${(i + 1) / phrases.length})`;
          i = (i + 1) % phrases.length;
        };
        show();
        return calm ? null : every(2600, show);
      },
    },
    today: {
      device: 'iphone', theme: '',
      label: 'Today: the next prayer with a live countdown, the sun on its path and the day’s times',
      html: `<div class="s-today"><p class="k">NEXT PRAYER</p><div class="row big"><b>Maghrib</b><b>5:57</b></div><p class="chip">in <b class="count">1 h 7 min 12 s</b></p>${sky()}<p class="date"><b>Today \u00b7 Thu 3 Dec</b>23 Jumada II 1448</p><ul>${times.map(([n, t]) => `<li class="${n === 'Maghrib' ? 'on' : ''}"><span>${n}</span><span>${t}</span></li>`).join('')}</ul><p class="tabs"><span class="on">Today</span><span>Qibla</span><span>Quran</span><span>More</span></p></div>`,
      run(s) {
        let left = 4032;
        const c = s.querySelector('.count'), orb = s.querySelector('.orb'), path = s.querySelector('.sky path');
        let p = .72;
        const put = () => { const q = path.getPointAtLength(path.getTotalLength() * p); orb.setAttribute('cx', q.x); orb.setAttribute('cy', q.y); };
        put();
        return calm ? null : every(1000, () => { left = left > 0 ? left - 1 : 4032; c.textContent = clock(left); p = p > .97 ? .72 : p + .006; put(); });
      },
    },
    quran: {
      device: 'iphone', theme: '',
      label: 'Quran: Surah Al-Mulk, each word lighting up as it is recited',
      html: `<div class="s-quran"><p class="k">Al-Mulk · 67:1</p><div class="frame">${ar('سورة الملك')}</div><p class="ar verse" lang="ar" dir="rtl">${D.verse.map((w) => `<span>${w}</span>`).join(' ')}</p><p class="tr">${D.meaning}</p><div class="player"><i></i><span>Listening</span><b></b></div></div>`,
      run(s) {
        const w = [...s.querySelectorAll('.verse span')], bar = s.querySelector('.player b');
        let i = 0;
        const step = () => { w.forEach((x, j) => { x.className = j < i ? 'done' : j === i ? 'now' : ''; }); bar.style.transform = `scaleX(${(i + 1) / w.length})`; i = (i + 1) % (w.length + 1); };
        step();
        return calm ? null : every(820, step);
      },
    },
    duas: {
      device: 'android', theme: '',
      label: 'Duas: choose how you are feeling and a dua for it appears',
      html: `<div class="s-duas"><h4>How are you feeling?</h4><div class="feel">${D.duas.map((d) => `<span>${d.feel}</span>`).join('')}</div><div class="dua"></div></div>`,
      run(s) {
        const chips = [...s.querySelectorAll('.feel span')], box = s.querySelector('.dua');
        let i = 0;
        const show = () => {
          const d = D.duas[i];
          chips.forEach((c, j) => c.classList.toggle('on', j === i));
          box.innerHTML = `${ar(d.ar)}<p>${d.en}</p><small>${d.src}</small>`;
          box.classList.remove('go'); void box.offsetWidth; box.classList.add('go');
          i = (i + 1) % D.duas.length;
        };
        show();
        return calm ? null : every(3600, show);
      },
    },
    qibla: {
      device: 'iphone', theme: '',
      label: 'Qibla: the compass turns until you face the Qibla',
      html: `<div class="s-qibla"><h4>Qibla</h4><p class="k">Makkah · 281°</p><p class="msg">Turn right</p><svg viewBox="0 0 200 200" aria-hidden="true"><g class="dial"><circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" opacity=".35"/><circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" stroke-width="8" stroke-dasharray="1 11" opacity=".4"/><g transform="translate(100 34)"><circle r="17" class="kaaba"/><path d="M-8-5 0-9l8 4V7l-8 3-8-3Z M-8-2 0 1l8-3" fill="none" stroke="#FFF8EA" stroke-width="1.4"/></g></g><circle cx="100" cy="100" r="4" fill="currentColor"/><path d="M100 2v14" stroke="currentColor" stroke-width="3"/></svg></div>`,
      run(s) {
        const dial = s.querySelector('.dial'), msg = s.querySelector('.msg'), box = s.querySelector('.s-qibla');
        let facing = false;
        const turn = () => { facing = !facing; dial.style.transform = `rotate(${facing ? 0 : -74}deg)`; msg.textContent = facing ? 'You are facing the Qibla' : 'Turn right'; box.classList.toggle('facing', facing); };
        dial.style.transform = 'rotate(-74deg)';
        if (calm) { turn(); return null; }
        const first = setTimeout(turn, 700), stop = every(3200, turn);
        return () => { clearTimeout(first); stop(); };
      },
    },
    ramadan: {
      device: 'android', theme: ' s-night',
      label: 'Ramadan: a countdown to Iftar under a sky of lanterns',
      html: `<div class="s-ram"><svg class="lamps" viewBox="0 0 300 120" aria-hidden="true">${[[60, 52], [150, 82], [240, 40]].map(([x, y], i) => `<g class="lamp" style="--i:${i};transform-origin:${x}px 0"><path d="M${x} 0V${y}" stroke="#D9B66A"/><path d="M${x - 11} ${y}h22l5 16-16 16-16-16Z" fill="#D9B66A"/></g>`).join('')}</svg><p class="k">IFTAR · MAGHRIB</p><h4>Iftar</h4><p class="t">6:38 PM</p><p class="chip">in <b class="count">0 h 24 min 09 s</b></p><ul><li><span>Sehri ends</span><span>5:41 AM</span></li><li class="on"><span>Iftar</span><span>6:38 PM</span></li><li><span>Taraweeh</span><span>Reminder</span></li></ul></div>`,
      run(s) {
        let left = 1449;
        const c = s.querySelector('.count');
        return calm ? null : every(1000, () => { left = left > 0 ? left - 1 : 1449; c.textContent = clock(left); });
      },
    },
  };

  // ── One iPhone, pinned: scrolling changes only what is on its screen ──
  const more = {
    dhikr: {
      theme: '', label: 'Dhikr: a tasbih counter counting to 33',
      html: '<div class="s-dhikr"><h4>Dhikr</h4><p class="ar" lang="ar" dir="rtl">سُبْحَانَ اللّٰه</p><div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" pathLength="100"/></svg><b>0</b><small>of 33</small></div><p class="hint">Tap anywhere to count</p></div>',
      run(s) {
        const n = s.querySelector('.ring b'), v = s.querySelector('.v'), box = s.querySelector('.ring');
        let i = 0;
        const put = () => { n.textContent = i; v.style.strokeDashoffset = 100 - (i / 33) * 100; };
        if (calm) { i = 21; put(); return null; }
        put();
        return every(420, () => { i = i >= 33 ? 0 : i + 1; put(); box.classList.remove('tap'); void box.offsetWidth; box.classList.add('tap'); });
      },
    },
    languages: {
      theme: '', label: 'Language: fifteen languages, each in its own script',
      html: '<div class="s-lang"><h4>Language</h4><div class="view"><ul></ul></div></div>',
      run(s) {
        const ul = s.querySelector('ul'), li = [...ul.children];
        let i = 0;
        const put = () => { li.forEach((x, j) => x.classList.toggle('on', j === i)); ul.style.transform = `translateY(${-Math.max(0, Math.min(i - 4, li.length - 9)) * 100 / li.length}%)`; };
        put();
        return calm ? null : every(1100, () => { i = (i + 1) % li.length; put(); });
      },
    },
  };
  Object.assign(screens, more);
  const langs = [...document.querySelectorAll('.langs li')].map((l) => { const b = l.querySelector('b'); return `<li><b lang="${b.lang}" dir="${b.dir}">${b.textContent}</b><small>${l.querySelector('small').textContent}</small></li>`; }).join('');
  screens.languages.html = screens.languages.html.replace('<ul></ul>', `<ul>${langs}</ul>`);

  const steps = [
    ['azan', 'azan', 'The Azan', 'الأذان'],
    ['times', 'today', 'Prayer times', 'الصلاة'],
    ['quran', 'quran', 'Quran', 'القرآن'],
    ['duas', 'duas', 'Duas', 'الدعاء'],
    ['dhikr', 'dhikr', 'Dhikr', 'الذكر'],
    ['qibla', 'qibla', 'Qibla', 'القبلة'],
    ['ramadan', 'ramadan', 'Ramadan', 'رمضان'],
    ['languages', 'languages', 'Languages', 'اللغة'],
  ];
  const sec = Object.fromEntries(steps.map(([id]) => [id, document.getElementById(id)]));
  if (steps.some(([id]) => id !== 'dhikr' && !sec[id])) return;
  const bar = document.querySelector('.phone .sb').outerHTML;
  const n = steps.length;

  const show = el(`<section class="show" aria-labelledby="show-h" style="--n:${n}"><div class="pin"><span class="ink" aria-hidden="true" lang="ar"></span><div class="wrap">
    <header><p class="eyebrow">Features</p><h2 id="show-h">Your day<br>with Sahar</h2><p class="count" aria-hidden="true"><b>01</b> / ${String(n).padStart(2, '0')}</p></header>
    <div class="device"><figure class="phone iphone"><div class="body"><span class="island"></span>${bar}<div class="live"></div></div></figure></div>
    <ol></ol></div></div></section>`);
  const list = show.querySelector('ol'), glass = show.querySelector('.live'), device = show.querySelector('.phone');
  const ink = show.querySelector('.ink'), count = show.querySelector('.count b');

  // Words come from the page's own sections; nothing is written twice or lost.
  const details = el('<section class="sec details" aria-labelledby="det-h"><div class="wrap"><p class="eyebrow">In detail</p><h2 id="det-h">Everything it does.</h2><div class="cards"></div></div></section>');
  const cards = details.querySelector('.cards');
  const keep = (x) => { x.classList.remove('reveal'); x.querySelectorAll('.reveal').forEach((y) => y.classList.remove('reveal')); return x; };
  const pages = steps.map(([id, name, title, word], i) => {
    const from = sec[id === 'dhikr' ? 'duas' : id];
    const head = id === 'dhikr' ? 'Count, calmly.' : from.querySelector('h2').textContent;
    const lead = id === 'dhikr' ? 'Morning, evening, after-prayer and before-sleep adhkar, and a tasbih counter.'
      : (from.querySelector('.lead') || from.querySelector('.note')).textContent;
    const li = el(`<li><button type="button"><span class="name">${title}</span><i aria-hidden="true"><b></b></i></button><div class="body-text"><div><h3>${head}</h3><p>${lead}</p></div></div></li>`);
    li.querySelector('button').addEventListener('click', () => go(i));
    list.append(li);
    const s = screens[name];
    const page = el(`<div class="page${s.theme}" role="img" aria-label="${s.label}"><div class="live" aria-hidden="true">${s.html}</div></div>`);
    glass.append(page);

    const parts = id === 'dhikr' ? [from.querySelector('.tasbih-card')].filter(Boolean)
      : [...from.querySelectorAll('.platforms, ul.rows, .phrases, .duo, ul.langs, .note')].filter((x) => !x.closest('.visual, .pair'));
    if (parts.length) {
      const card = el(`<article id="${id}"><h3>${title}</h3></article>`);
      parts.forEach((x) => { card.append(keep(x)); x.querySelectorAll?.('.phrases li, .phrases .eyebrow').forEach((y) => y.classList.add('in')); if (x.classList.contains('phrases')) x.classList.add('in'); });
      if (id === 'azan' || id === 'languages') card.classList.add('wide');
      cards.append(card);
    }
    return { li, page, name, word, fill: li.querySelector('b') };
  });
  sec.azan.before(show);
  show.after(details);
  Object.values(sec).forEach((s) => s?.remove());

  let at = -1, stop = null, seen = false, queued = false;
  const geometry = () => { const top = show.getBoundingClientRect().top + scrollY - 68; return { top, run: show.offsetHeight - (innerHeight - 68) }; };
  const run = () => {
    stop?.(); stop = null;
    if (at < 0 || !seen || document.hidden) return;
    const p = pages[at];
    stop = screens[p.name].run(p.page) || null;
  };
  const turn = (i) => {
    if (i === at) return;
    at = i;
    pages.forEach((p, j) => {
      p.page.classList.toggle('on', j === i);
      p.page.classList.toggle('before', j < i);
      p.page.setAttribute('aria-hidden', String(j !== i));
      p.li.classList.toggle('on', j === i);
      p.li.querySelector('button').toggleAttribute('aria-current', j === i);
    });
    // The status bar and camera take the colours of the screen below them.
    device.className = `phone iphone${screens[pages[i].name].theme}`;
    show.classList.toggle('dusk', pages[i].name === 'ramadan');
    count.textContent = String(i + 1).padStart(2, '0');
    ink.textContent = pages[i].word;
    ink.classList.remove('drawn'); void ink.offsetWidth; ink.classList.add('drawn');
    run();
  };
  const read = () => {
    queued = false;
    const g = geometry();
    const p = Math.min(Math.max((scrollY - g.top) / g.run, 0), .9999) * n;
    const i = Math.floor(p);
    turn(i);
    pages[i].fill.style.transform = `scaleX(${p - i})`;
  };
  const go = (i) => { const g = geometry(); scrollTo({ top: g.top + g.run * ((i + .12) / n), behavior: calm ? 'auto' : 'smooth' }); };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(read); } }, { passive: true });
  addEventListener('resize', read);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(show);
  document.addEventListener('visibilitychange', run);
  // Menu links land on the feature in the pinned phone.
  const jump = (hash) => { const i = steps.findIndex(([id]) => `#${id}` === hash); if (i < 0) return false; go(i); return true; };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && jump(a.hash)) { e.preventDefault(); history.replaceState(null, '', a.hash); }
  });
  read();
  if (location.hash) requestAnimationFrame(() => jump(location.hash));

  // ── Arabic words, inked right to left behind their sections ─────
  const story = document.getElementById('story');
  if (story) {
    story.classList.add('has-ink');
    story.prepend(el('<span class="ink" aria-hidden="true" lang="ar">سحر</span>'));
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { story.querySelector(':scope > .ink').classList.add('drawn'); o.disconnect(); } }, { rootMargin: '0px 0px -30% 0px' });
    o.observe(story);
  }
})();
