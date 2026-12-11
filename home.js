const EN = (document.documentElement.lang||'').startsWith('en');
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header + progress
  const hdr = $('.hdr'), prog = $('.progress');
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle('scrolled', y > 40);
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    steps();
    parallax();
  };

  // Mobile menu
  const burger = $('.burger'), mnav = $('.mnav');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    mnav.hidden = open;
    document.body.style.overflow = open ? '' : 'hidden';
  });
  $$('.mnav a').forEach(a => a.addEventListener('click', () => {
    burger.setAttribute('aria-expanded', 'false'); mnav.hidden = true; document.body.style.overflow = '';
  }));

  // Reveal
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (el.closest('.eq-grid,.steps,.acc') ? (i % 4) * 90 : 0) + 'ms'; io.observe(el); });

  // Steps line + truck
  const sw = $('.steps-wrap'), fill = $('.steps-fill'), truck = $('.steps-truck');
  function steps() {
    if (!sw) return;
    const r = sw.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    const H = r.height - 20;
    fill.style.height = p * H + 'px';
    truck.style.transform = `translateY(${p * (H - 44)}px)`;
  }

  // Parallax on realisation image
  const pImg = $('.real-media img'), real = $('.real');
  function parallax() {
    if (reduce || !pImg || innerWidth < 820) return;
    const r = real.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    pImg.style.transform = `translateY(${-8 + p * 12}%)`;
  }

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Split-flap departure board
  const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÉ-’';
  const flips = $$('.flip');
  flips.forEach(f => {
    const t = f.dataset.text; f.textContent = '';
    f.setAttribute('aria-label', t);
    [...t].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = c === ' ' ? '\u00a0' : c; f.appendChild(s); });
  });
  function flipIn(f, delay) {
    if (reduce) return;
    $$('.ch', f).forEach((s, i) => {
      const target = s.textContent; let n = 0; const max = 6 + i * 2;
      setTimeout(() => {
        const id = setInterval(() => {
          s.textContent = n++ >= max ? target : CH[Math.floor(Math.random() * CH.length)];
          if (n > max) clearInterval(id);
        }, 45);
      }, delay);
    });
  }
  const bo = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { $$('.flip', e.target).forEach((f, i) => flipIn(f, i * 120)); bo.unobserve(e.target); }
  }), { threshold: 0.3 });
  const board = $('.board'); if (board) bo.observe(board);
  $$('.board-row').forEach(r => r.addEventListener('mouseenter', () => $$('.flip', r).forEach(f => flipIn(f, 0))));

  // Multi-step form
  const form = $('#qform');
  const stepsEls = $$('.qf-step', form), next = $('.qf-next', form), back = $('.qf-back', form), send = $('.qf-send', form);
  const bar = $('.qf-bar span', form), count = $('.qf-count b', form), err = $('.qf-err', form);
  let cur = 0;
  function show(i) {
    cur = i;
    stepsEls.forEach((s, k) => s.classList.toggle('active', k === i));
    bar.style.width = ((i + 1) / 3 * 100) + '%';
    count.textContent = '0' + (i + 1);
    back.hidden = i === 0; next.hidden = i === 2; send.hidden = i !== 2; err.textContent = '';
  }
  function valid(i) {
    let ok = true;
    $$('[required]', stepsEls[i]).forEach(f => {
      const bad = f.type === 'checkbox' ? !f.checked : !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle('invalid', bad && f.type !== 'checkbox');
      if (bad) ok = false;
    });
    if (!ok) err.textContent = (EN?'Please fill in the required fields.':'Merci de remplir les champs requis.');
    return ok;
  }
  next.addEventListener('click', () => { if (valid(cur)) show(cur + 1); });
  back.addEventListener('click', () => show(cur - 1));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!valid(2)) return;
    send.disabled = true; send.textContent = (EN?'Sending…':'Envoi…');
    try {
      const data = new URLSearchParams(new FormData(form)).toString();
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data });
      if (!res.ok) throw new Error(res.status);
    } catch (_) {
      send.disabled = false; send.textContent = (EN?'Send my request →':'Envoyer ma demande →');
      err.textContent = (EN?'Sending failed. Please try again or call us at 450-436-0852.':'L’envoi n’a pas fonctionné. Réessayez ou appelez-nous au 450-436-0852.');
      return;
    }
    if (window.gtag) gtag('event','conversion',{'send_to':'AW-18520093102/llKqCJmGusodEK7jiP9E','value':1.0,'currency':'CAD'});
    stepsEls.forEach(s => s.classList.remove('active'));
    $('.qf-top', form).hidden = true; $('.qf-nav', form).hidden = true;
    $('.qf-done', form).hidden = false;
  });

  // Route board → prefill form
  $$('.board-row').forEach(r => r.addEventListener('click', () => {
    if (r.dataset.from) $('#f-depart').value = r.dataset.from;
    if (r.dataset.to) $('#f-dest').value = r.dataset.to;
    show(0);
  }));

  // Pause hero video if reduced motion
  const v = $('.hero-video'); if (reduce && v) { v.removeAttribute('autoplay'); v.pause(); }
})();
