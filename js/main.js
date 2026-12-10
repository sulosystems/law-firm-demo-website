(() => {
  /* ------------------------------------------------------------------
     Tempo: set a real business slug to use the live Tempo pop-up.
     Left empty, the page runs a built-in stand-in that looks and behaves
     like the Tempo booking pop-up, so the demo works with no setup.
  ------------------------------------------------------------------ */
  const TEMPO = { slug: '', origin: 'https://tempo.sulosystems.com' };

  const SERVICES = [
    { group: 'First Conversation', items: [
      { id: 'intro', name: 'Introductory call', price: 0, mins: 30, note: 'Free 20-minute chat to see if we are a fit' },
      { id: 'family', name: 'Family law consultation', price: 250, mins: 60, note: 'Separation, parenting, support, property' },
      { id: 'review', name: 'Second-opinion review', price: 300, mins: 60, note: 'We read your documents and advise' },
    ]},
    { group: 'Wills & Property', items: [
      { id: 'will', name: 'Will & power of attorney', price: 450, mins: 60, note: 'Fixed fee, drafted and signed' },
      { id: 'purchase', name: 'Home purchase or sale', price: 1400, from: true, mins: 60, note: 'Fixed fee, disbursements extra' },
      { id: 'signing', name: 'Document signing', price: 60, mins: 30, note: 'Commissioning and certified copies' },
    ]},
    { group: 'Business', items: [
      { id: 'incorp', name: 'Incorporation', price: 950, mins: 60, note: 'Set up, minute book and resolutions' },
      { id: 'shareholder', name: 'Shareholder agreement', price: 1800, from: true, mins: 60, note: 'Plain-language, owner-friendly' },
      { id: 'lease', name: 'Commercial lease review', price: 650, mins: 60, note: 'Risks flagged before you sign' },
    ]},
  ];
  const STAFF = [
    { id: 'any', name: 'First available lawyer', role: 'We will match you with the soonest suitable lawyer' },
    { id: 'eleanor', name: 'Eleanor Hartwell', role: 'Partner · family law and estates' },
    { id: 'daniel', name: 'Daniel Reid', role: 'Partner · real estate and business' },
    { id: 'amara', name: 'Amara Okafor', role: 'Associate · wills, estates and corporate' },
  ];
  const byId = (id) => SERVICES.flatMap((g) => g.items).find((s) => s.id === id);
  const money = (n, from) => (n === 0 ? 'Free' : (from ? 'From ' : '') + '$' + n.toLocaleString('en-US'));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Services menu ---------------- */
  const menu = document.getElementById('menu');
  if (menu) {
    menu.innerHTML = SERVICES.map((g) => `
      <div class="menu__col"><h3>${g.group}</h3>
      ${g.items.map((s) => `
        <button class="menu__item" type="button" data-tempo-open data-tempo-service="${s.id}">
          <span class="menu__name">${s.name}</span><span class="menu__price">${money(s.price, s.from)}</span>
          <span class="menu__meta">${s.note}</span>
        </button>`).join('')}
      </div>`).join('');
  }

  /* ---------------- Scroll stage ---------------- */
  const scenes = [...document.querySelectorAll('.scene')];
  const acts = [...document.querySelectorAll('.act')];
  const rail = document.querySelector('.rail');

  const loadScene = (scene) => {
    if (scene.firstElementChild) return scene.firstElementChild;
    const img = new Image();
    img.alt = ''; img.decoding = 'async';
    img.src = `images/${scene.dataset.img}.webp`;
    scene.appendChild(img);
    return img;
  };

  acts.forEach((act) => act.querySelectorAll('.reveal').forEach((el, i) => el.style.setProperty('--i', i)));

  const letters = document.querySelector('.letters');
  if (letters) {
    const text = letters.textContent;
    letters.textContent = '';
    [...text].forEach((ch, n) => {
      const s = document.createElement('span');
      s.textContent = ch === ' ' ? ' ' : ch; s.style.setProperty('--n', n); s.setAttribute('aria-hidden', 'true');
      letters.appendChild(s);
    });
  }

  const dots = acts.map((act) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', act.dataset.label);
    b.innerHTML = `<span>${act.dataset.label}</span><i></i>`;
    b.addEventListener('click', () => act.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
    rail.appendChild(b);
    return b;
  });

  let current = -1;
  const setActive = (i) => {
    if (i === current) return;
    current = i;
    const act = acts[i];
    const sceneIndex = Number(act.dataset.scene);
    acts.forEach((a, n) => a.classList.toggle('is-active', n === i));
    dots.forEach((d, n) => {
      d.classList.toggle('is-active', n === i);
      if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    [sceneIndex - 1, sceneIndex, sceneIndex + 1].forEach((n) => scenes[n] && loadScene(scenes[n]));
    scenes.forEach((s, n) => s.classList.toggle('is-active', n === sceneIndex));
    body.dataset.tone = act.classList.contains('act--reserve') || act.classList.contains('act--services') ? 'deep' : '';
  };
  let ticking = false;
  const measure = () => {
    ticking = false;
    const mid = innerHeight * 0.55;
    let best = 0;
    for (let i = 0; i < acts.length; i++) if (acts[i].getBoundingClientRect().top <= mid) best = i;
    setActive(best);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(measure); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  const hero = loadScene(scenes[0]);
  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    measure();
    body.classList.remove('is-loading');
    body.classList.add('is-open');
    setTimeout(() => { body.classList.add('is-done'); scenes.forEach(loadScene); }, reduce ? 600 : 4200);
  };
  const started = performance.now();
  const ready = () => setTimeout(open, Math.max(0, (reduce ? 300 : 2300) - (performance.now() - started)));
  if (hero.complete && hero.naturalWidth) ready();
  else { hero.addEventListener('load', ready, { once: true }); hero.addEventListener('error', ready, { once: true }); }
  setTimeout(open, 6000);

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------------- Real Tempo embed ---------------- */
  if (TEMPO.slug) {
    const s = document.createElement('script');
    s.src = `${TEMPO.origin}/embed.js`; s.async = true;
    s.setAttribute('data-slug', TEMPO.slug); s.setAttribute('data-theme', 'dark');
    document.head.appendChild(s);
    addEventListener('tempo:booked', () => toast('New booking', 'A client just booked a consultation'));
    return;
  }

  /* ---------------- Built-in Tempo-style pop-up ---------------- */
  const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const HOURS = { 0: null, 1: [9, 17], 2: [9, 17], 3: [9, 17], 4: [9, 17], 5: [9, 17], 6: null };
  const dateKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hash = (str) => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  const fmtTime = (mins) => { const h = Math.floor(mins / 60), m = mins % 60; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  const longDate = (d) => `${DAY[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;

  const upcomingDays = () => {
    const out = []; const d = new Date(); d.setHours(0, 0, 0, 0);
    for (let i = 1; out.length < 12 && i < 40; i++) {
      const x = new Date(d); x.setDate(d.getDate() + i);
      if (HOURS[x.getDay()]) out.push(x);
    }
    return out;
  };
  const slotsFor = (date, svc, staff) => {
    const [a, b] = HOURS[date.getDay()];
    const out = [];
    for (let t = a * 60; t + svc.mins <= b * 60; t += 30) {
      if (hash(`${dateKey(date)}|${t}|${staff}|${svc.id}`) > 0.36) out.push(t);
    }
    return out;
  };

  let tp = null; let st = null; let lastFocus = null;
  const STEPS = ['service', 'staff', 'time', 'details', 'done'];

  const render = () => {
    const step = STEPS[st.step];
    const svc = st.service && byId(st.service);
    const stf = STAFF.find((s) => s.id === st.staff);
    const side = tp.querySelector('.tp__sum');
    side.innerHTML = `
      <div class="tp__row ${svc ? '' : 'tp__row--empty'}"><small>Service</small><b>${svc ? esc(svc.name) : 'Not chosen yet'}</b>${svc ? `<span>${svc.mins} min · ${money(svc.price, svc.from)}</span>` : ''}</div>
      <div class="tp__row ${stf ? '' : 'tp__row--empty'}"><small>With</small><b>${stf ? esc(stf.name) : 'Not chosen yet'}</b></div>
      <div class="tp__row ${st.date && st.time != null ? '' : 'tp__row--empty'}"><small>When</small><b>${st.date && st.time != null ? longDate(st.date) : 'Not chosen yet'}</b>${st.date && st.time != null ? `<span>${fmtTime(st.time)}</span>` : ''}</div>`;
    tp.querySelectorAll('.tp__steps i').forEach((el, n) => el.classList.toggle('on', n <= Math.min(st.step, 3)));
    tp.querySelector('.tp__steps').hidden = step === 'done';

    const main = tp.querySelector('.tp__body');
    const title = tp.querySelector('.tp__title');
    const lede = tp.querySelector('.tp__lede');
    const next = tp.querySelector('.tp__next');
    const back = tp.querySelector('.tp__back');
    const foot = tp.querySelector('.tp__foot');
    back.hidden = st.step === 0 || step === 'done';
    foot.hidden = step === 'done';
    next.textContent = step === 'details' ? 'Confirm booking' : 'Continue';

    if (step === 'service') {
      title.textContent = 'Choose a service'; lede.textContent = 'What would you like to book?';
      main.innerHTML = SERVICES.map((g) => `<div class="tp__group">${g.group}</div><div class="tp__list">${g.items.map((s) =>
        `<button type="button" class="tp__opt ${st.service === s.id ? 'is-sel' : ''}" data-svc="${s.id}"><b>${esc(s.name)}</b><em>${money(s.price, s.from)}</em><span>${s.mins} min · ${esc(s.note)}</span></button>`).join('')}</div>`).join('');
      next.disabled = !st.service;
    } else if (step === 'staff') {
      title.textContent = 'Which lawyer?'; lede.textContent = 'Choose a lawyer, or take the soonest available time.';
      main.innerHTML = `<div class="tp__list">${STAFF.map((s) =>
        `<button type="button" class="tp__opt ${st.staff === s.id ? 'is-sel' : ''}" data-staff="${s.id}"><b>${esc(s.name)}</b><span>${esc(s.role)}</span></button>`).join('')}</div>`;
      next.disabled = !st.staff;
    } else if (step === 'time') {
      title.textContent = 'Pick a time'; lede.textContent = `${svc.name} · ${svc.mins} min`;
      const days = upcomingDays();
      if (!st.date) st.date = days[0];
      const slots = slotsFor(st.date, svc, st.staff);
      main.innerHTML = `<div class="tp__days">${days.map((d) =>
        `<button type="button" class="tp__day ${dateKey(d) === dateKey(st.date) ? 'is-sel' : ''}" data-day="${dateKey(d)}"><small>${DAY[d.getDay()]}</small><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></button>`).join('')}</div>
        ${slots.length ? `<div class="tp__slots">${slots.map((t) => `<button type="button" class="tp__slot ${st.time === t ? 'is-sel' : ''}" data-time="${t}">${fmtTime(t)}</button>`).join('')}</div>` : '<p class="tp__none">Fully booked that day. Try another date.</p>'}`;
      next.disabled = st.time == null;
    } else if (step === 'details') {
      title.textContent = 'Your details'; lede.textContent = `${longDate(st.date)} at ${fmtTime(st.time)} with ${stf.name}`;
      main.innerHTML = `<form class="tp__form" novalidate>
        <div class="tp__f"><label>How would you like to meet?</label>
          <div class="tp__chips">${['In office', 'Video call', 'Phone'].map((f) => `<button type="button" class="tp__chip ${(st.format || 'Video call') === f ? 'is-sel' : ''}" data-format="${f}">${f}</button>`).join('')}</div></div>
        <div class="tp__2">
          <div class="tp__f"><label for="tp-name">Full name</label><input id="tp-name" autocomplete="name" value="${esc(st.name || '')}" required></div>
          <div class="tp__f"><label for="tp-email">Email</label><input id="tp-email" type="email" autocomplete="email" value="${esc(st.email || '')}" required></div>
        </div>
        <div class="tp__f"><label for="tp-phone">Mobile (optional)</label><input id="tp-phone" type="tel" autocomplete="tel" value="${esc(st.phone || '')}"></div>
        <div class="tp__f"><label for="tp-matter">What is this about? (a sentence or two)</label><textarea id="tp-matter" rows="3" placeholder="For example: buying a first home in March, or updating a will after a move.">${esc(st.matter || '')}</textarea></div>
        <label class="tp__check"><input type="checkbox" id="tp-sms" ${st.sms ? 'checked' : ''}><span>Text me a reminder the day before. Message and data rates may apply; reply STOP to opt out.</span></label>
        <p class="tp__fine">Please keep details brief and avoid sensitive information here. Booking does not create a lawyer-client relationship until the firm confirms it can act.</p>
      </form>`;
      next.disabled = false;
    } else {
      title.textContent = ''; lede.textContent = '';
      main.innerHTML = `<div class="tp__done">
        <div class="tp__tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
        <h3>You are booked in, ${esc((st.name || '').split(' ')[0] || 'there')}</h3>
        <p>A confirmation is on its way${st.email ? ' to ' + esc(st.email) : ''}${st.format === 'Video call' ? ', with your video link' : ''}${st.sms && st.phone ? ' and a reminder text the day before' : ''}. You can reschedule or cancel from the link inside.</p>
        <div class="tp__card"><b>${esc(svc.name)}</b><span>${longDate(st.date)} at ${fmtTime(st.time)}</span><span>with ${esc(stf.name)} · ${esc(st.format || 'Video call')}</span><span>${money(svc.price, svc.from)}</span></div>
        <button type="button" class="tp__ics">Add to calendar</button>
        <button type="button" class="tp__next" data-close>Done</button>
      </div>`;
    }
    main.scrollTop = 0;
  };

  const go = (n) => { st.step = n; render(); };

  const confirm = () => {
    const f = tp.querySelector('.tp__form');
    const name = f.querySelector('#tp-name'); const email = f.querySelector('#tp-email');
    st.name = name.value.trim(); st.email = email.value.trim();
    st.phone = f.querySelector('#tp-phone').value.trim(); st.sms = f.querySelector('#tp-sms').checked; st.matter = f.querySelector('#tp-matter').value.trim(); st.format = st.format || 'Video call';
    const badName = st.name.length < 2; const badEmail = !email.checkValidity() || !st.email;
    name.classList.toggle('is-bad', badName); email.classList.toggle('is-bad', badEmail);
    if (badName) { name.focus(); return; } if (badEmail) { email.focus(); return; }
    go(4);
    const svc = byId(st.service);
    setTimeout(() => toast('New consultation · Tempo', `${st.name} · ${svc.name} · ${DAY[st.date.getDay()]} ${fmtTime(st.time)} · ${st.format}`), 900);
    dispatchEvent(new CustomEvent('tempo:booked', { detail: { service: st.service } }));
  };

  const ics = () => {
    const svc = byId(st.service);
    const s = new Date(st.date); s.setHours(0, st.time, 0, 0);
    const e = new Date(s.getTime() + svc.mins * 60000);
    const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hartwell Reid//Tempo demo//EN', 'BEGIN:VEVENT', `UID:${Date.now()}@hartwellreid.example`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(e)}`, `SUMMARY:${svc.name} · Hartwell & Reid`, 'LOCATION:140 Whitmore Street\\, Suite 900', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'hartwell-reid-consultation.ics';
    document.body.appendChild(a); a.click(); a.remove();
  };

  const close = () => {
    if (!tp) return;
    const el = tp; tp = null;
    el.classList.remove('is-in');
    document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    setTimeout(() => el.remove(), 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab' || !tp) return;
    const f = [...tp.querySelectorAll('button:not([disabled]):not([hidden]), input, [href]')].filter((x) => x.offsetParent);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const openTempo = (serviceId) => {
    if (tp) return;
    lastFocus = document.activeElement;
    st = { step: 0, service: byId(serviceId) ? serviceId : null, staff: null, date: null, time: null };
    if (st.service) st.step = 1;
    tp = document.createElement('div');
    tp.className = 'tp';
    tp.innerHTML = `
      <div class="tp__modal" role="dialog" aria-modal="true" aria-label="Book a consultation with Hartwell &amp; Reid">
        <button class="tp__close" type="button" aria-label="Close" data-close>&times;</button>
        <aside class="tp__side">
          <div class="tp__biz"><div class="tp__logo">H&amp;R</div><div><div class="tp__bizname">Hartwell &amp; Reid LLP</div><div class="tp__bizsub">Family · Property · Estates</div></div></div>
          <div class="tp__sum"></div>
          <div class="tp__by">Booking by <b>Tempo</b></div>
        </aside>
        <section class="tp__main">
          <div class="tp__steps"><i></i><i></i><i></i><i></i></div>
          <h3 class="tp__title"></h3><p class="tp__lede"></p>
          <div class="tp__body"></div>
          <div class="tp__foot"><button type="button" class="tp__back">‹ Back</button><button type="button" class="tp__next" disabled>Continue</button></div>
        </section>
      </div>`;
    document.body.appendChild(tp);
    document.documentElement.style.overflow = 'hidden';
    render();
    requestAnimationFrame(() => tp.classList.add('is-in'));
    document.addEventListener('keydown', onKey);
    setTimeout(() => (tp && tp.querySelector('.tp__opt, .tp__close') || {}).focus?.(), 60);

    tp.addEventListener('click', (e) => {
      const t = e.target;
      if (t === tp || t.closest('[data-close]')) { close(); return; }
      const svcBtn = t.closest('[data-svc]'); if (svcBtn) { st.service = svcBtn.dataset.svc; st.time = null; render(); return; }
      const stfBtn = t.closest('[data-staff]'); if (stfBtn) { st.staff = stfBtn.dataset.staff; st.time = null; render(); return; }
      const dayBtn = t.closest('[data-day]'); if (dayBtn) { st.date = upcomingDays().find((d) => dateKey(d) === dayBtn.dataset.day); st.time = null; render(); return; }
      const fmtBtn = t.closest('[data-format]'); if (fmtBtn) { st.format = fmtBtn.dataset.format; tp.querySelectorAll('.tp__chip').forEach((c) => c.classList.toggle('is-sel', c === fmtBtn)); return; }
      const slotBtn = t.closest('[data-time]'); if (slotBtn) { st.time = Number(slotBtn.dataset.time); render(); return; }
      if (t.closest('.tp__ics')) { ics(); return; }
      if (t.closest('.tp__back')) { go(st.step - 1); return; }
      if (t.closest('.tp__foot .tp__next')) { if (STEPS[st.step] === 'details') confirm(); else go(st.step + 1); }
    });
    tp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.tp__form input')) { e.preventDefault(); confirm(); } });
  };

  function toast(kicker, text) {
    const wrap = document.querySelector('.toasts');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<div class="toast__icon">T</div><div class="toast__k">${esc(kicker)}</div><div class="toast__t">${esc(text)}</div>`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-in'));
    setTimeout(() => { el.classList.remove('is-in'); setTimeout(() => el.remove(), 500); }, 6500);
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tempo-open]');
    if (!b) return;
    e.preventDefault();
    openTempo(b.dataset.tempoService);
  });
})();
