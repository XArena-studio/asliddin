{
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const L = 'lavhalar/';
  const rasm = w => `${L}${w.lavha}.jpg`;
  const havola = q => q.yt ? `https://youtu.be/${q.yt}` : `https://www.instagram.com/reel/${q.ig}/`;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const el = (tag, props = {}, ...kids) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids);
    return e;
  };
  let sahna = null;

  /* ---------- Til: havoladagi ?til=ru, keyin oxirgi tanlov, keyin o'zbekcha ---------- */
  const TILLAR = ['uz', 'ru', 'en'];
  const xotira = v => { try { return v ? localStorage.setItem('til', v) : localStorage.getItem('til'); } catch { return null; } };
  let til = Math.max(0, TILLAR.indexOf([new URLSearchParams(location.search).get('til'), xotira()].find(t => TILLAR.includes(t))));
  const T = (x, joy = {}) => {
    const s = (Array.isArray(x) ? x[til] ?? x[0] : x).replace(/\{(\w+)\}/g, (_, k) => joy[k]);
    return til === 1 ? s.replace(/(^|\s)([а-яё\d]{1,2}) /gi, '$1$2\u00a0') : s; // ruschada "в", "от" kabi so'zlar qator oxirida qolmaydi
  };
  const matnlar = [];
  const matn = yoz => { matnlar.push(yoz); yoz(); }; // til almashganda qayta yoziladi

  matn(() => {
    root.lang = TILLAR[til];
    document.title = T(MATN.sarlavha);
    document.querySelector('meta[name=description]').content = T(MATN.tavsif);
    document.querySelectorAll('[data-m]').forEach(e => { e.textContent = T(MATN[e.dataset.m]); });
    document.querySelectorAll('[data-l]').forEach(e => { e.setAttribute('aria-label', T(MATN[e.dataset.l])); });
    [...$('til').children].forEach((b, i) => b.setAttribute('aria-pressed', i === til));
  });

  // index.html papkadan ikki marta bosib ochilganda brauzer lavhalarni 3D ga bermaydi:
  // shunda ularning lavhalar/fayl ichidagi nusxasi ishlatiladi. Internetda bu kerak emas.
  const manba = location.protocol !== 'file:' ? async url => url : url => new Promise((ok, xato) => {
    const nom = url.slice(L.length);
    window.LAVHA_FAYL ??= {};
    document.head.append(el('script', { src: `${L}fayl/${nom}.js`, onerror: xato, onload: () => fetch(LAVHA_FAYL[nom]).then(x => x.blob()).then(b => { delete LAVHA_FAYL[nom]; ok(URL.createObjectURL(b)); }, xato) }));
  });

  /* ---------- Ishlar bo'limlari ---------- */
  ISHLAR.forEach((w, i) => {
    const h2 = el('h2'), tur = el('b'), izoh = el('span');
    const btn = el('a', { className: 'btn', href: havola(w.qismlar[0]) }), n = w.qismlar.length;
    matn(() => {
      h2.textContent = T(w.nom);
      tur.textContent = `${T(w.tur)}. `;
      izoh.textContent = T(w.izoh);
      btn.textContent = n > 1 ? T(MATN.videolarniKor, { n }) : T(MATN.videoniKor);
    });
    const s = el('section', { className: 'stop work' },
      el('div', { className: 'in' },
        el('img', { src: rasm(w), alt: '', loading: 'lazy' }),
        h2,
        el('div', { className: 'meta' }, el('p', {}, tur, izoh), btn)));
    s.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      ochish(i);
    });
    $('ishlar').append(s);
  });

  /* ---------- Xizmatlar: har biri o'z namunasiga olib boradi ---------- */
  XIZMATLAR.forEach(x => {
    const i = ISHLAR.findIndex(w => w.lavha === x.ish);
    const b = el('button', { type: 'button', onclick: () => bor(i + 2) }), dt = el('dt');
    matn(() => { b.textContent = dt.textContent = T(x.nom); });
    $('xizmat').append(el('li', {}, b));
    $('rollar').append(dt, el('dd', { textContent: 'Asliddin' }));
  });

  /* ---------- Aloqa ---------- */
  const links = [
    ['Telegram', ALOQA.telegram, v => `https://t.me/${v}`],
    ['Telefon', ALOQA.telefon, v => `tel:${v.replace(/[^+\d]/g, '')}`],
    ['Instagram', ALOQA.instagram, v => `https://www.instagram.com/${v}`],
    ['Email', ALOQA.email, v => `mailto:${v}`],
  ];
  links.filter(l => l[1]).forEach(([nom, v, url]) => $('contact').append(
    el('a', { className: 'btn', href: url(v), textContent: nom === 'Telefon' ? v : nom, ...(nom === 'Telegram' && { target: '_blank', rel: 'noopener' }) })));

  /* ---------- Scroll va to'xtash nuqtalari ---------- */
  const stops = [...document.querySelectorAll('.stop')], inner = stops.map(s => s.firstElementChild);
  const LAST = stops.length - 1;
  let C = [];
  const olcha = () => {
    const vh = innerHeight, max = root.scrollHeight - vh;
    C = stops.map((s, i) => i === 0 ? 0 : i === LAST ? max : s.getBoundingClientRect().top + scrollY + (s.offsetHeight - vh) / 2);
  };
  const pOf = y => {
    let i = 0;
    while (i < LAST - 1 && y >= C[i + 1]) i++;
    return i + clamp((y - C[i]) / (C[i + 1] - C[i]));
  };
  const yOf = p => { const i = Math.min(LAST - 1, Math.floor(p)); return C[i] + (C[i + 1] - C[i]) * (p - i); };
  const bor = (p, behavior = 'smooth') => scrollTo({ top: yOf(clamp(p, 0, LAST)), behavior });

  /* ---------- Montaj tasmasi: butun saytni suradi ---------- */
  const tl = $('tl'), head = $('head');
  const nomlar = ['Asliddin', MATN.haqimda, ...ISHLAR.map(w => w.nom), MATN.aloqa];
  const clips = nomlar.map((nom, i) => {
    const w = ISHLAR[i - 2];
    const c = el('i');
    if (!w) matn(() => { c.textContent = T(i === 0 ? MATN.bosh : i === 1 ? nom : MATN.aloqaTasma); });
    c.style.flex = `${i === 0 || i === LAST ? .5 : 1} 1 0`;
    if (w) c.style.backgroundImage = `url(${rasm(w)})`;
    $('clips').append(c);
    return c;
  });
  tl.setAttribute('aria-valuemax', nomlar.length);
  let width = 0, now = -1;
  matn(() => { if (now >= 0) tl.setAttribute('aria-valuetext', T(nomlar[now])); });
  const chiz = p => {
    head.style.transform = `translateX(${p / LAST * width}px)`;
    const s = p * 12, f = n => String(Math.floor(n)).padStart(2, '0');
    $('tc').textContent = `${f(s / 60)}:${f(s % 60)}:${f(s % 1 * 25)}`;
    const i = Math.round(p);
    if (i !== now) {
      now = i;
      clips.forEach((c, k) => c.classList.toggle('on', k === i));
      tl.setAttribute('aria-valuenow', i + 1);
      tl.setAttribute('aria-valuetext', T(nomlar[i]));
    }
    if (sahna) $('soya').style.opacity = clamp(p, .3, 1);
    if (sahna) inner.forEach((e, k) => {
      const a = 1 - clamp((Math.abs(p - k) - .16) / .16);
      e.style.opacity = a;
      e.style.transform = a < 1 ? `translateY(${clamp(k - p, -1, 1) * 90}px)` : '';
      stops[k].classList.toggle('off', a < .5);
    });
  };
  let drag = false;
  const seek = e => { const r = tl.getBoundingClientRect(); bor(clamp((e.clientX - r.left) / r.width) * LAST, 'instant'); };
  tl.addEventListener('pointerdown', e => { drag = true; tl.setPointerCapture(e.pointerId); seek(e); });
  tl.addEventListener('pointermove', e => { if (drag) seek(e); });
  for (const ev of ['pointerup', 'pointercancel']) tl.addEventListener(ev, () => {
    if (drag) bor(Math.round(pOf(scrollY))); // eng yaqin kadrga "yopishadi"
    drag = false;
  });
  tl.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    bor(Math.round(pOf(scrollY)) + step);
  });
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    bor({ bosh: 0, haqimda: 1, ishlar: 2, aloqa: LAST }[id]);
    history.replaceState(null, '', `#${id}`);
  }));

  /* ---------- Til tugmasi ---------- */
  const tilga = async i => {
    if (i === til) return;
    // kirill harflari kelguncha biroz kutamiz, aks holda matn boshqa shriftda lipillaydi
    const shrift = f => document.fonts.load(f, i === 1 ? 'Жя' : 'Aa');
    await Promise.race([Promise.all(['500 40px "Sofia Sans Extra Condensed"', '800 40px "Sofia Sans Extra Condensed"', '400 17px "Sofia Sans"', '600 17px "Sofia Sans"'].map(shrift)).catch(() => {}), new Promise(r => setTimeout(r, 900))]);
    const p = pOf(scrollY);
    til = i;
    xotira(TILLAR[i]);
    matnlar.forEach(yoz => yoz());
    const u = new URL(location);
    if (i) u.searchParams.set('til', TILLAR[i]); else u.searchParams.delete('til');
    try { history.replaceState(null, '', u); } catch {}
    olcha();
    bor(p, 'instant'); // matn uzayib-qisqarsa ham o'sha joyda qolamiz
  };
  const tilTugma = $('til'), tilOch = v => tilTugma.classList.toggle('och', v);
  tilTugma.addEventListener('click', e => {
    const i = [...tilTugma.children].indexOf(e.target.closest('button'));
    if (i < 0) return;
    if (i === til) tilOch(); else { tilOch(false); tilga(i); } // telefonda bitta tugma turadi, bosilsa qolganlari ochiladi
  });
  addEventListener('pointerdown', e => { if (!tilTugma.contains(e.target)) tilOch(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') tilOch(false); });

  const yangila = () => { const p = pOf(scrollY); if (sahna) sahna.borish(p); else chiz(p); };
  addEventListener('scroll', yangila, { passive: true });
  const sizeWatch = new ResizeObserver(() => { width = tl.clientWidth; olcha(); yangila(); });
  sizeWatch.observe(tl);
  sizeWatch.observe($('main'));

  /* ---------- Kinozal ---------- */
  const kino = $('kino');
  let current = 0, ochilmoqda = false;
  const qator = $('screen'), qoliq = matchMedia('(pointer: coarse)').matches;
  let qism = -1, harakat = 0;
  const poster = q => q.yt ? `https://i.ytimg.com/vi/${q.yt}/maxresdefault.jpg` : `${L}toliq/${q.fayl}.jpg`;
  const qoy = k => { // k-qism o'ynaydi, qolganlari rasm bo'lib turadi
    if (k === qism) return;
    qism = k;
    const w = ISHLAR[current], q = w.qismlar[k];
    [...qator.children].forEach((f, n) => {
      const x = w.qismlar[n];
      f.classList.toggle('on', n === k);
      if (n !== k) {
        if (!f.querySelector('button')) f.replaceChildren(el('button', { type: 'button', ariaLabel: T(MATN.kor, { nom: T(x.nom) }), onclick: () => qoy(n) }, el('img', { src: poster(x), alt: '' })));
      } else if (x.yt) f.replaceChildren(el('iframe', {
        src: `https://www.youtube-nocookie.com/embed/${x.yt}?autoplay=1&rel=0${x.bosh ? `&start=${x.bosh}` : ''}`,
        title: `${T(w.nom)}: ${T(x.nom)}`,
        allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
        allowFullscreen: true,
        referrerPolicy: 'strict-origin-when-cross-origin',
      }));
      else {
        const v = el('video', { src: `${L}toliq/${x.fayl}.mp4`, poster: poster(x), controls: true, playsInline: true, onended: () => { if (n + 1 < w.qismlar.length) qoy(n + 1); } });
        f.replaceChildren(v);
        v.play().catch(() => {}); // brauzer ruxsat bermasa, tugmasi bor
      }
    });
    [...$('qismlar').children].forEach((b, n) => b.setAttribute('aria-pressed', n === k));
    $('yt').href = havola(q);
    $('yt').textContent = q.yt ? 'YouTube' : 'Instagram';
    const f = qator.children[k];
    harakat = performance.now() + 700;
    qator.scrollTo({ left: f.offsetLeft - (qator.clientWidth - f.offsetWidth) / 2, behavior: 'smooth' });
  };
  // telefonda surib o'tkazilganda o'rtadagi qism o'ynaydi
  let surish = 0;
  if (qoliq) qator.addEventListener('scroll', () => {
    clearTimeout(surish);
    surish = setTimeout(() => {
      if (performance.now() < harakat || !kino.open) return;
      const m = qator.scrollLeft + qator.clientWidth / 2, d = [...qator.children].map(f => Math.abs(f.offsetLeft + f.offsetWidth / 2 - m));
      qoy(d.indexOf(Math.min(...d)));
    }, 160);
  }, { passive: true });
  const show = i => {
    current = (i + ISHLAR.length) % ISHLAR.length;
    const w = ISHLAR[current];
    $('kino-nom').textContent = T(w.nom);
    qism = -1;
    qator.style.setProperty('--n', w.qismlar.length);
    qator.classList.toggle('bir', w.qismlar.length === 1);
    qator.replaceChildren(...w.qismlar.map(q => el('div', { className: q.tik ? 'qism tik' : 'qism' })));
    $('qismlar').replaceChildren(...(w.qismlar.length > 1 ? w.qismlar.map((q, k) => el('button', { type: 'button', textContent: T(q.nom), onclick: () => qoy(k) })) : []));
    if (!kino.open) {
      kino.showModal();
      $('close').focus(); // fokus YouTube ichida qolsa, Escape ishlamaydi
    }
    qoy(0);
  };
  const ochish = async i => {
    if (ochilmoqda || kino.open) return;
    ochilmoqda = true;
    if (sahna) { // kamera kadr ichiga kirib boradi, keyin video boshlanadi
      root.classList.add('kinoga');
      await Promise.race([sahna.yaqinlash(i + 2), new Promise(r => setTimeout(r, 1500))]);
      sahna.pauza(true);
    }
    show(i);
    ochilmoqda = false;
  };
  $('prev').onclick = () => show(current - 1);
  $('next').onclick = () => show(current + 1);
  $('close').onclick = () => kino.close();
  kino.addEventListener('cancel', () => $('screen').replaceChildren()); // Escape: ovoz darhol o'chadi
  kino.addEventListener('close', () => {
    $('screen').replaceChildren();
    root.classList.remove('kinoga');
    if (!sahna) return;
    if (Math.round(pOf(scrollY)) !== current + 2) { bor(current + 2, 'instant'); sahna.sakra(current + 2); }
    sahna.pauza(false);
    sahna.qaytish();
  });

  /* ---------- 3D sahnani ishga tushirish ---------- */
  const tekis = () => { // 3D ishlamasa yoki harakat cheklangan bo'lsa: oddiy, to'liq sahifa
    sahna = null;
    root.classList.remove('uch');
    root.classList.add('tekis', 'tayyor');
    inner.forEach(e => { e.style.opacity = e.style.transform = ''; });
    stops.forEach(s => s.classList.remove('off'));
    olcha(); yangila();
  };
  if (!root.classList.contains('uch')) tekis();
  else {
    SAHNA($('sahna'), {
      ishlar: ISHLAR.map(w => ({ rasm: rasm(w), video: `${L}${w.lavha}.mp4` })),
      atlas: { rasm: `${L}atlas.jpg`, video: `${L}atlas.mp4`, kichik: `${L}atlas-kichik.mp4` },
      manba,
      onProgress: v => {
        $('yuk-chiziq').style.transform = `scaleX(${v})`;
        $('yuk-tc').textContent = `00:${String(Math.round(v * 24)).padStart(2, '0')}`;
      },
      onFrame: chiz,
    }).then(s => {
      sahna = s;
      olcha();
      s.sakra(pOf(scrollY));
      s.boshla();
      root.classList.add('tayyor');
    }).catch(err => { console.warn('3D ochilmadi:', err); tekis(); });
  }
}
