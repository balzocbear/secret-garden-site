/* =========================================================
   SECRET GARDEN — LE FONCTIONNEMENT DU SITE
   Tu n'as normalement rien à toucher ici : tout se règle dans js/content.js
   ========================================================= */
{
const S = SITE;
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const SND = window.SG_SOUND || { start(){}, stop(){}, sfx(){}, armOnGesture(){}, on: false };
const html = document.documentElement;
const store = {
  get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
};
const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
/* un mot entre *étoiles* devient l'écriture néon rose */
const fancy = s => esc(s).replace(/\*(.+?)\*/g, '<em class="sc">$1</em>');

/* ---------- LANGUE ---------- */
let lang = store.get('sg-lang') || 'en';
if (!S.text[lang]) lang = 'en';
const T = k => {
  const v = (S.text[lang] && S.text[lang][k]);
  return (v === undefined || v === '' || (Array.isArray(v) && !v.length)) ? S.text.en[k] : v;
};
const L = o => (o && typeof o === 'object') ? (o[lang] || o.en || '') : (o || '');

function applyLang(){
  html.lang = lang;
  $$('[data-t]').forEach(n => { const v = T(n.dataset.t); if (typeof v === 'string') n.textContent = v; });
  $$('[data-h]').forEach(n => { const v = T(n.dataset.h); if (typeof v === 'string') n.innerHTML = fancy(v); });
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false'));
  $('#barLines').innerHTML = T('barLines').map(l => `<li>${esc(l)}</li>`).join('');
  openStatus();
  renderEvents();
}

/* ---------- OUVERT / FERMÉ selon l'heure de Pattaya ---------- */
function openStatus(){
  const box = $('#openSt'); if (!box) return;
  let h;
  try { h = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Bangkok' }).format(new Date()) % 24; }
  catch(e){ h = (new Date().getUTCHours() + 7) % 24; }
  const from = S.openFrom ?? 16, until = S.openUntil ?? 2;
  const open = from > until ? (h >= from || h < until) : (h >= from && h < until);
  box.classList.toggle('is-open', open);
  box.classList.toggle('is-closed', !open);
  $('span', box).textContent = T(open ? 'openNow' : 'closedNow');
}
setInterval(() => safe(openStatus), 60000);

/* ---------- VIDÉO : ne joue que si le fichier existe ---------- */
function setVideo(v, src, onOk){
  if (!v || !src) return;
  v.muted = true; v.defaultMuted = true;
  v.addEventListener('playing', () => { v.classList.add('ok'); onOk && onOk(); }, { once: true });
  v.addEventListener('error', () => v.remove(), { once: true });
  v.src = src;
  const p = v.play(); if (p && p.catch) p.catch(() => {});
}

/* ---------- INTRO ---------- */
function intro(){
  const box = $('#intro');
  if (!box) return;
  $('.in-logo').src = S.logo;
  if (html.classList.contains('in')){ box.remove(); SND.armOnGesture(); return; }
  document.body.classList.add('locked');
  const I = S.intro || {};
  const wide = matchMedia('(orientation:landscape) and (min-width:700px)').matches;
  const src = (wide && I.videoWide) || I.video;
  const poster = (wide && I.posterWide) || I.poster;
  const LF = +I.loopFrom || 0;
  const v = $('.in-vid'), img = $('.in-poster');
  if (poster) img.src = poster;
  let ended = false, filmAt = 0;
  /* l'horloge du film, pour caler la musique dessus (négatif = le film démarre dans X secondes) */
  SND.clock = () => {
    if (!box.isConnected || box.classList.contains('out')) return null;
    if (v.isConnected && box.classList.contains('play')) return v.currentTime;
    if (filmAt) return Math.min(0, (performance.now() - filmAt) / 1000);
    return null;
  };
  /* la fin : logo, ligne, bouton Entrer (+ la voix « Secret Garden » si le son est mis) */
  const showEnd = () => { if (ended) return; ended = true; box.classList.add('end'); SND.voice && SND.voice(); };
  SND.onStart = () => { if (ended) SND.voice && SND.voice(); };
  /* musique de secours : un « boum » sur chaque changement de plan */
  const cuts = (I.cuts || []).map(Number), VA = +((S.sound || {}).voiceAt) || 0;
  let last = 0, dAvg = 0, lastSeek = 0, buffering = false;
  /* pas de film (vidéo absente, bloquée, mode économie) : image fixe + logo */
  const noFilm = () => { if (v.isConnected && v.currentTime > 0) return; box.classList.add('nofilm'); showEnd(); };
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!src){ noFilm(); }
  else {
    v.muted = true; v.defaultMuted = true; v.preload = 'auto';
    v.addEventListener('error', () => { v.remove(); noFilm(); }, { once: true });
    v.addEventListener('playing', () => box.classList.add('play'), { once: true });
    v.addEventListener('waiting', () => { buffering = true; });
    v.addEventListener('playing', () => { buffering = false; dAvg = 0; lastSeek = performance.now() - 2400; });
    /* boucle sur la fin du film (le sourire) une fois le logo arrivé */
    v.addEventListener('ended', () => { v.currentTime = LF; v.play().catch(() => {}); });
    const tick = () => {
      if (!box.isConnected) return;
      const ct = v.currentTime;
      if (SND.on && !SND.hasMusic && ct > last && ct - last < .5) cuts.forEach(c => { if (last < c && ct >= c) SND.sfx('hit'); });
      if (SND.on && VA && last < VA && ct >= VA && ct - last < .5) SND.voice && SND.voice();   /* « Secret… Garden » */
      /* si le film a ramé (réseau), on recale la musique dessus : seulement si l'écart dure
         (moyenne sur ~1 s, plus de 0,25 s), pas pendant que le film charge, et au plus une fois toutes les 3 s */
      if (SND.on && SND.hasMusic && SND.drift && !ended && !v.paused && !v.seeking && !buffering && v.readyState >= 3 && ct < LF - .5){
        dAvg += (SND.drift(ct) - dAvg) * .06;
        const now = performance.now();
        if (Math.abs(dAvg) > .25 && now - lastSeek > 3000){ SND.seek(ct); lastSeek = now; dAvg = 0; }
      } else dAvg = 0;
      last = ct;
      if (v.duration && v.currentTime > v.duration - 0.12){ v.currentTime = LF; }
      if (v.currentTime >= LF - 0.05) showEnd();
      requestAnimationFrame(tick);
    };
    v.src = src;
    const start = () => { const p = v.play(); if (p && p.catch) p.catch(noFilm); requestAnimationFrame(tick); };
    if (reduce){ v.currentTime = LF; start(); showEnd(); }
    else {
      box.classList.add('go');                 /* « Soi 6 · Pattaya » sur fond noir */
      filmAt = performance.now() + 1250;
      setTimeout(start, 1250);                 /* puis le film commence */
      setTimeout(noFilm, 6000);                /* filet de sécurité */
      /* film bloqué (iPhone, réseau) : s'il n'avance plus, on montre l'image fixe + logo + Entrer */
      setTimeout(() => {
        let lastT = -1, still = 0;
        const dog = setInterval(() => {
          if (!box.isConnected || ended) return clearInterval(dog);
          const t = v.isConnected ? v.currentTime : 0;
          still = (t === lastT) ? still + 1 : 0; lastT = t;
          if (still >= 2){ clearInterval(dog); if (v.isConnected){ v.pause(); v.style.opacity = 0; } box.classList.add('nofilm'); showEnd(); }
        }, 1000);
      }, 4000);
      setTimeout(() => { if (!ended) showEnd(); }, 14000);   /* dernier filet : Entrer apparaît quoi qu'il arrive */
    }
  }
  $('#skipBtn').addEventListener('click', () => {
    if (v.isConnected && v.currentTime < LF){ v.currentTime = LF; last = LF; v.play().catch(() => {}); SND.seek && SND.seek(LF); }
    box.classList.add('play'); showEnd();
  });
  $('#enterBtn').addEventListener('click', enterSite);
}
function enterSite(){
  const box = $('#intro'); if (!box || box.classList.contains('out')) return;
  try { sessionStorage.setItem('sg-in', '1'); } catch(e){}
  SND.clock = null;
  SND.start(); if (!(S.sound && S.sound.music)) SND.sfx('whoosh');
  box.classList.add('out');
  html.classList.add('in', 'reveal-hero', 'diving');   /* la plongée dans le bar */
  document.body.classList.remove('locked');
  setTimeout(() => { box.remove(); }, 1300);
  setTimeout(() => html.classList.remove('diving'), 2600);
}

/* ---------- EN-TÊTE ---------- */
function header(){
  $('.dock-logo img').src = S.logo;
  const live = $('#liveBtn');
  if (S.live) live.href = S.live;
  else live.addEventListener('click', e => { e.preventDefault(); toast(T('liveSoon')); });
  const top = $('#top');
  const onScroll = () => top.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang; store.set('sg-lang', lang); applyLang();
  }));
  const links = $$('.dock-nav a:not(.dock-logo), .tabbar a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => io.observe(s));
}
let toastT;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- FONDS ----------
   Écran en hauteur = fond « phone » (9:16), écran en largeur = fond « pc » (16:9).
   Si ton fichier n'est pas encore là, le fond de secours s'affiche. */
function backgrounds(){
  const r = html.style;
  const U = p => `url('${new URL(p, location.href).href}')`;
  const B = S.background || {};
  const pick = (main, fallback, cssVar) => {
    r.setProperty(cssVar, U(fallback || main));
    if (!main || main === fallback) return;
    const im = new Image();
    im.onload = () => r.setProperty(cssVar, U(main));
    im.src = main;
  };
  pick(B.phone, B.phoneFallback, '--bg-m');
  pick(B.pc, B.pcFallback, '--bg-d');
  if (S.hero){ r.setProperty('--hero-m', U(S.hero.bg)); r.setProperty('--hero-d', U(S.hero.bgWide || S.hero.bg)); }
}

/* ---------- PROFONDEUR : le fond et les lumières glissent à des vitesses différentes ---------- */
function parallax(){
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let raf = 0;
  const set = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    html.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(set); };
  addEventListener('scroll', on, { passive: true });
  addEventListener('resize', on);
  set();
}

/* ---------- ACCUEIL ---------- */
function playWhenVisible(v, src){
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ if (!v.src) setVideo(v, src); else v.play().catch(() => {}); }
    else if (v.src) v.pause();
  }), { threshold: .2 });
  io.observe(v);
}
function hero(){
  const H = S.hero || {};
  if (H.poster) $('.hc-poster').src = H.poster;
  const v = $('.hc-vid');
  if (!H.video){ v.remove(); return; }
  playWhenVisible(v, H.video);
}

/* ---------- LE BAR ---------- */
function bar(){
  $('#barPhotos').innerHTML = (S.barPhotos || []).slice(0, 3).map(src =>
    `<figure><img src="${src}" alt="" loading="lazy" decoding="async"></figure>`).join('') +
    '<p class="strip-foot">SECRET GARDEN · SOI 6</p>';
  if (S.barPolaroid) $('#barPolaroid').innerHTML = `<img src="${S.barPolaroid}" alt="" loading="lazy" decoding="async"><p>${esc(S.barPolaroidText || '')}</p>`;
  else $('#barPolaroid').remove();
  $('#barHours').textContent = S.hours;
}

/* ---------- LES FILLES + VISIONNEUSE ---------- */
function girls(){
  const G = S.girls || [];
  $('#girlsGrid').innerHTML = G.map((g, i) =>
    `<button class="g-card reveal" type="button" data-i="${i}" style="--d:${(i % 4) * 70}ms">
       <img src="${g.thumb || g.src}" alt="${esc(g.name || 'Secret Garden')}" loading="lazy" decoding="async">
       <span class="g-frame" aria-hidden="true"></span>
       <span class="g-no">N°${String(i + 1).padStart(2, '0')}</span>
       ${g.name ? `<span class="g-name">${esc(g.name)}</span>` : ''}
     </button>`).join('');
  /* ordinateur : la carte suit doucement la souris ; téléphone : elle s'anime au milieu de l'écran */
  const cards = $$('.g-card');
  if (matchMedia('(hover:hover) and (pointer:fine)').matches){
    cards.forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
        c.style.setProperty('--ox', (50 + x * 30).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
    });
  } else if ('IntersectionObserver' in window){
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on-air', e.isIntersecting)),
      { rootMargin: '-44% 0px -44% 0px' });
    cards.forEach(c => io.observe(c));
  }
  const lb = $('#lb'), img = $('img', lb), cnt = $('.lb-count', lb);
  let cur = 0;
  const show = i => { cur = (i + G.length) % G.length; img.src = G[cur].src; cnt.textContent = `${cur + 1} / ${G.length}`; };
  const open = i => { show(i); lb.hidden = false; document.body.classList.add('locked'); requestAnimationFrame(() => lb.classList.add('open')); };
  const close = () => { lb.classList.remove('open'); document.body.classList.remove('locked'); setTimeout(() => lb.hidden = true, 250); };
  $('#girlsGrid').addEventListener('click', e => { const c = e.target.closest('.g-card'); if (c) open(+c.dataset.i); });
  $('.lb-x', lb).onclick = close;
  $('.prev', lb).onclick = () => show(cur - 1);
  $('.next', lb).onclick = () => show(cur + 1);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  let x0 = null;
  lb.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); x0 = null; });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1);
  });
}

/* ---------- STORIES : bulles, téléphone, visionneuse ---------- */
function stories(){
  const ST = S.stories || [];
  if (!ST.length) return;
  $('#bubbles').innerHTML = ST.map((s, i) =>
    `<button class="bub" type="button" data-i="${i}" aria-label="Story ${i + 1}">
       <span class="bub-ring"><img src="${s.poster}" alt="" loading="lazy" decoding="async"></span>
       <small>${String(i + 1).padStart(2, '0')}</small>
     </button>`).join('');
  /* le téléphone montre la première story en boucle, sans le son */
  $('.ph-poster').src = ST[0].poster;
  playWhenVisible($('.ph-vid'), ST[0].video);

  const sv = $('#sv'), v = $('video', sv), bars = $('.sv-bars', sv), mute = $('.sv-mute', sv);
  $('.sv-av', sv).src = S.logo;
  bars.innerHTML = ST.map(() => '<i><b></b></i>').join('');
  let cur = 0, musicWas = false, muted = false, raf;
  const tick = () => {
    const b = bars.children[cur] && bars.children[cur].firstChild;
    if (b && v.duration) b.style.width = (v.currentTime / v.duration * 100) + '%';
    raf = requestAnimationFrame(tick);
  };
  const play = i => {
    if (i < 0) i = 0;
    if (i >= ST.length) return close();
    cur = i;
    [...bars.children].forEach((n, k) => n.firstChild.style.width = k < cur ? '100%' : '0%');
    v.poster = ST[cur].poster; v.src = ST[cur].video; v.muted = muted;
    v.play().catch(() => { v.muted = muted = true; mute.textContent = '🔇'; v.play().catch(() => {}); });
    $$('.bub').forEach((b, k) => b.classList.toggle('seen', k <= cur || b.classList.contains('seen')));
  };
  const open = i => {
    musicWas = SND.on; if (musicWas) SND.stop();
    sv.hidden = false; document.body.classList.add('locked');
    requestAnimationFrame(() => sv.classList.add('open'));
    play(i); cancelAnimationFrame(raf); tick();
  };
  const close = () => {
    v.pause(); v.removeAttribute('src'); v.load(); cancelAnimationFrame(raf);
    sv.classList.remove('open'); document.body.classList.remove('locked');
    setTimeout(() => sv.hidden = true, 250);
    if (musicWas) SND.start(true);
  };
  v.addEventListener('ended', () => play(cur + 1));
  v.addEventListener('error', () => play(cur + 1));
  $('#bubbles').addEventListener('click', e => { const c = e.target.closest('.bub'); if (c) open(+c.dataset.i); });
  $('.ph-play').addEventListener('click', () => open(0));
  $('.sv-x', sv).onclick = close;
  $('.prev', sv).onclick = () => play(cur - 1);
  $('.next', sv).onclick = () => play(cur + 1);
  mute.onclick = () => { muted = !muted; v.muted = muted; mute.textContent = muted ? '🔇' : '🔊'; };
  sv.addEventListener('click', e => { if (e.target === sv) close(); });
  addEventListener('keydown', e => {
    if (sv.hidden) return;
    if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') play(cur - 1); if (e.key === 'ArrowRight') play(cur + 1);
  });
}

/* ---------- SOIRÉES : un ticket par soirée ---------- */
function renderEvents(){
  $('#events').innerHTML = (S.events || []).map((e, i) =>
    `<article class="ticket reveal in-view${e.hot ? ' hot' : ''}">
       <div class="t-stub"><small>N°${String(i + 1).padStart(2, '0')}</small><b>${esc(L(e.day))}</b><span>${esc(e.time || '')}</span></div>
       <div class="t-main">
         ${e.hot ? '<span class="t-hot">★ Top night</span>' : ''}
         <h3>${esc(L(e.title))}</h3><p>${esc(L(e.text))}</p>
         <span class="t-code" aria-hidden="true"></span>
       </div>
     </article>`).join('');
}

/* ---------- ACCÈS ---------- */
const ICONS = {
  facebook: '<path d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.2V10H7v4h3v7h4v-7h3l1-4h-4V8.6c0-.4.3-.6 1-.6z"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".6"/>',
  tiktok: '<path d="M14 4v10.5a3.5 3.5 0 1 1-3-3.46M14 4c.4 2.4 2 4 4.5 4.2"/>',
  youtube: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.5 9.5v5l4-2.5z"/>',
  x: '<path d="M5 5l14 14M19 5L5 19"/>'
};
function find(){
  $('#addr').textContent = S.address;
  $('#hours').textContent = S.hours;
  if (S.line){ $('#lineRow').hidden = false; $('#line').textContent = S.line; }
  const soc = Object.entries(S.social || {}).filter(([k, u]) => u && ICONS[k]);
  $('#socials').innerHTML = soc.length
    ? soc.map(([k, u]) => `<a class="round" href="${esc(u)}" target="_blank" rel="noopener" aria-label="${k}"><svg viewBox="0 0 24 24">${ICONS[k]}</svg></a>`).join('')
    : Object.keys(ICONS).map(k => `<span class="round off" aria-label="${k}"><svg viewBox="0 0 24 24">${ICONS[k]}</svg></span>`).join('');
  const q = encodeURIComponent(S.mapQuery || 'Soi 6 Pattaya');
  $('#mapLink').href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  $('#mapBtn').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.google.com/maps?q=${q}&output=embed`; f.loading = 'lazy'; f.title = 'Map';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    $('#map').classList.add('loaded'); $('#map').prepend(f); $('#mapBtn').remove();
  });
}

/* ---------- FOOTER : logo néon + feuillage photo ---------- */
function footer(){
  $('.foot-logo').src = S.logo;
  $('#year').textContent = new Date().getFullYear();
  if (S.footerLeaves){
    const f = document.createElement('div');
    f.className = 'foot-frame'; f.setAttribute('aria-hidden', 'true');
    f.style.backgroundImage = `url('${S.footerLeaves}')`;
    $('.foot').prepend(f);
  }
}

/* ---------- APPARITION DOUCE AU DÉFILEMENT ---------- */
function reveals(){
  if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(n => n.classList.add('in-view')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ e.target.classList.add('in-view'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('.reveal:not(.in-view)').forEach(n => io.observe(n));
}

safe(backgrounds);
safe(parallax);
safe(header);
safe(hero);
safe(bar);
safe(girls);
safe(stories);
safe(find);
safe(footer);
safe(applyLang);
safe(reveals);
safe(intro);
}
