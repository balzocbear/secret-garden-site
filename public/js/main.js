/* =====================================================================
   SECRET GARDEN · Soi 6 — le moteur du site (pas besoin d'y toucher)
   Le contenu (textes, photos, horaires, liens) est dans js/content.js
   Règles Android : pas d'IntersectionObserver, pas d'images lazy, pas d'ancres #,
   pas de flou. Tout se fait avec un seul suivi du scroll.
   ===================================================================== */
(() => {
const C = window.SG, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const safe = f => { try { f(); } catch (e) { console.warn(e); } };
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const WIDE = () => matchMedia('(min-aspect-ratio:1/1)').matches;
let lang = (() => { try { const s = localStorage.getItem('sg-lang'); if (C.text[s]) return s; } catch (e) {}
  const n = (navigator.language || 'en').slice(0, 2); return C.text[n] ? n : 'en'; })();
const T = k => (C.text[lang] || C.text.en)[k] ?? C.text.en[k] ?? '';
const fancy = s => esc(s).replace(/\*(.+?)\*/g, '<span class="g">$1</span>');
const tbc = on => on ? ` <span class="tbc">${esc(T('tbc'))}</span>` : '';
const I = C.info || {};

/* ---------- langue ---------- */
function applyLang(){
  document.documentElement.lang = lang;
  $$('[data-t]').forEach(el => el.textContent = T(el.dataset.t));
  $$('[data-h]').forEach(el => el.innerHTML = fancy(T(el.dataset.h)));
  $$('[data-lang]').forEach(b => b.classList.toggle('act', b.dataset.lang === lang));
  $('#barLines').innerHTML = (T('barLines') || []).map(l => `<p>${esc(l)}</p>`).join('');
  $$('.lang-cur').forEach(el => el.textContent = lang.toUpperCase());
  const hrs = `${esc(I.open)} – ${esc(I.close)}`;
  $('#barHours').innerHTML = hrs + tbc(I.hoursTodo);
  $('#hours').innerHTML = hrs + tbc(I.hoursTodo);
  $('#addr').innerHTML = esc(I.address) + tbc(I.todo);
  safe(openStatus); safe(renderSocials);
}
$$('[data-lang]').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.lang; try { localStorage.setItem('sg-lang', lang); } catch (e) {} applyLang(); langMenu(false);
}));
function langMenu(open){ const m = $('.lang-menu'), b = $('.lang-btn'); if (!m) return; m.hidden = !open; b.setAttribute('aria-expanded', open); }
$('.lang-btn').addEventListener('click', e => { e.stopPropagation(); langMenu($('.lang-menu').hidden); });
document.addEventListener('click', e => { if (!e.target.closest('.lang-dd')) langMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') langMenu(false); });

/* ---------- liens internes (sans ancre #) ---------- */
function go(id){
  const el = document.getElementById(id); if (!el) return;
  const top = id === 'home' ? 0 : el.getBoundingClientRect().top + scrollY - (innerWidth < 860 ? 12 : 84);
  scrollTo({ top, behavior: CALM ? 'auto' : 'smooth' });
}
document.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (a){ e.preventDefault(); go(a.dataset.go); } });
document.addEventListener('keydown', e => { const a = e.target.closest && e.target.closest('[data-go]'); if (a && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); go(a.dataset.go); } });

/* ---------- ouvert / fermé (heure de Bangkok) ---------- */
const mins = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + (m || 0); };
function openStatus(){
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const now = +p.find(x => x.type === 'hour').value * 60 + +p.find(x => x.type === 'minute').value;
  const o = mins(I.open), c = mins(I.close);
  const open = c > o ? (now >= o && now < c) : (now >= o || now < c);
  const el = $('#status'); el.classList.toggle('closed', !open);
  const hh = String(Math.floor(now / 60)).padStart(2, '0') + ':' + String(now % 60).padStart(2, '0');
  $('span', el).innerHTML = (open ? `${esc(T('openNow'))} · ${esc(T('closesAt'))} ${esc(I.close)}` : `${esc(T('closedNow'))} · ${esc(T('opensAt'))} ${esc(I.open)}`)
    + ` <small class="tz">${esc(T('thaiTime'))} ${hh}</small>` + tbc(I.hoursTodo);
}
setInterval(() => safe(openStatus), 60000);

/* ---------- son : musique, grésillement néon, voix, petits effets ---------- */
const S = C.sound || {}, SND = { on: false };
const mk = (src, vol, loop) => src ? Object.assign(new Audio(src), { loop: !!loop, preload: 'auto', volume: vol }) : null;
const music = mk(S.music, S.musicVolume ?? .7, true);
const buzz = mk(S.buzz, S.buzzVolume ?? .55);
const voice = mk(S.voice, S.voiceVolume ?? .9);
const playFx = a => { if (!a || !SND.on) return; try { a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
let AC = null;
function sfx(kind){
  if (!SND.on || S.sfx === false) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime, out = AC.createGain(); out.gain.value = S.sfxVolume ?? .6; out.connect(AC.destination);
    const tone = (f1, f2, len, peak, type = 'sine') => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type;
      o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + len);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .05); };
    if (kind === 'tap'){ tone(1320, 1980, .08, .12); }
    else if (kind === 'open'){ tone(220, 70, .35, .5); tone(880, 1320, .12, .1); }
    else if (kind === 'chime'){ [1568, 2093, 2637].forEach((f, i) => setTimeout(() => sfx('_c' + f), i * 70)); }
    else if (kind.startsWith('_c')){ tone(+kind.slice(2), +kind.slice(2), .5, .12); }
  } catch (e) {}
}
/* vidéo ouverte : la musique du site se tait et on entend la vidéo */
const svOpen = () => !$('#sv').hidden;
function setSound(on){
  SND.on = on;
  $$('[data-snd]').forEach(b => b.setAttribute('aria-pressed', on));
  $('.sv-vid').muted = !on;
  if (music){ if (on && !svOpen()) music.play().catch(() => {}); else music.pause(); }
  if (!on){ [buzz, voice].forEach(a => a && a.pause()); }
}
$$('[data-snd]').forEach(b => b.addEventListener('click', () => {
  setSound(!SND.on);
  /* on rallume le son : l'enseigne visible se rallume avec son grésillement */
  if (SND.on && !svOpen()){ const box = $('#intro'); ignite(box && box.isConnected ? $('.in-sign') : $('.hero-sign')); }
}));
document.addEventListener('visibilitychange', () => {
  if (svOpen()){ const v = $('.sv-vid'); if (document.hidden) v.pause(); else v.play().catch(() => {}); return; }
  if (SND.on && music) (document.hidden ? music.pause() : music.play().catch(() => {})); });
document.addEventListener('click', e => {
  const el = e.target.closest('a,button'); if (!el || el.matches('[data-snd]') || el.closest('#enterBtn')) return;
  sfx(el.closest('.bub,#phone') ? 'chime' : el.closest('.gcard,.bento figure,.btn') ? 'open' : 'tap');
}, true);

/* ---------- EFFET WAOUH 1 : l'enseigne néon qui grésille et s'allume ---------- */
function signs(){ $$('.sign img').forEach(i => { i.src = C.logo; }); }
function ignite(el, withSound = true){
  if (!el) return;
  el.classList.remove('lit', 'igniting'); void el.offsetWidth;          /* relance l'animation */
  if (CALM){ el.classList.add('lit'); return; }
  el.classList.add('igniting');
  if (withSound) playFx(buzz);
  clearTimeout(el._t); el._t = setTimeout(() => { el.classList.remove('igniting'); el.classList.add('lit'); }, 1350);
}

/* ---------- intro ---------- */
function intro(){
  const box = $('#intro'), v = $('.in-vid', box), sign = $('.in-sign', box);
  if (document.documentElement.classList.contains('in')){ box.remove(); return false; }
  document.body.style.overflow = 'hidden';
  let ended = false;
  const showEnd = () => { if (ended) return; ended = true; box.classList.add('end'); ignite(sign); };
  const wide = WIDE();
  const src = (wide && C.intro.videoWide) || C.intro.video;
  const poster = (wide && C.intro.posterWide) || C.intro.poster;
  const noFilm = () => { if (v.isConnected && v.currentTime > 0 && !v.paused) return; if (v.isConnected) v.pause(); showEnd(); };
  if (poster) v.poster = poster;
  if (!src){ v.remove(); setTimeout(showEnd, 900); }
  else {
    v.muted = true; v.defaultMuted = true; v.loop = true;
    v.addEventListener('error', () => { noFilm(); }, { once: true });
    v.addEventListener('playing', () => { box.classList.add('play'); }, { once: true });
    v.src = src;
    const p = v.play(); if (p && p.catch) p.catch(noFilm);
    setTimeout(() => { if (!(v.currentTime > 0)) noFilm(); }, 6000);
    setTimeout(showEnd, 2600);                                          /* l'enseigne s'allume sur le film */
  }
  $('#skipBtn').addEventListener('click', showEnd);
  let sndTouched = false;
  $('[data-snd]', box).addEventListener('click', () => { sndTouched = true; });
  /* la porte 20+ vient d'être acceptée : c'est un vrai clic, donc la musique peut partir avec le film */
  addEventListener('age-ok', () => { if (!sndTouched && C.sound && box.isConnected){ setSound(true); if (ended) ignite(sign); } });
  $('#enterBtn').addEventListener('click', () => {
    if (!sndTouched || SND.on) setSound(true);
    box.classList.add('out'); document.body.style.overflow = '';
    try { sessionStorage.setItem('sg-in', '1'); } catch (e) {}
    setTimeout(() => { playFx(voice); }, 250);
    setTimeout(() => { ignite($('.hero-sign')); tiltPermission(); }, 450); /* dans la page, l'enseigne s'allume à son tour */
    setTimeout(() => { if (v.isConnected) v.pause(); box.remove(); }, 1000);
  });
  return true;
}

/* ---------- EFFET WAOUH 2 : accueil en relief (doigt, souris, penchement du téléphone) ---------- */
const TL = { tx: 0, ty: 0, x: 0, y: 0, gyro: false, base: null, drag: null, run: false };
function hero(){
  const H = C.hero || {};
  const img = $('.hero-bg'); img.src = (WIDE() && H.bgWide) || H.bg || H.bgWide;
  $('#heroCards').innerHTML = (H.photos || []).slice(0, 3).map((s, i) => `<div class="hcard c${i + 1}"><img src="${esc(s)}" alt=""></div>`).join('');
  if (H.tilt === false || CALM){ $('#tiltHint').remove(); return; }
  const scene = $('#scene'), hero = $('#home');
  const setT = (x, y) => { TL.tx = Math.max(-1, Math.min(1, x)); TL.ty = Math.max(-1, Math.min(1, y)); kick(); };
  /* souris (ordi) */
  hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || TL.gyro) return;
    const r = hero.getBoundingClientRect(); setT((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
  hero.addEventListener('pointerleave', () => { if (!TL.gyro) setT(0, 0); });
  /* doigt (téléphone) : on glisse, ça bouge ; on lâche, ça revient */
  hero.addEventListener('touchstart', e => { if (TL.gyro) return; const t = e.touches[0]; TL.drag = { x: t.clientX, y: t.clientY }; }, { passive: true });
  hero.addEventListener('touchmove', e => { if (TL.gyro || !TL.drag) return; const t = e.touches[0];
    setT((t.clientX - TL.drag.x) / (innerWidth * .35), (t.clientY - TL.drag.y) / (innerHeight * .5)); }, { passive: true });
  hero.addEventListener('touchend', () => { TL.drag = null; if (!TL.gyro) setT(0, 0); }, { passive: true });
  /* penchement du téléphone (Android direct ; iPhone après l'autorisation demandée au clic sur Enter) */
  addEventListener('deviceorientation', onTilt);
  /* petit mouvement tout seul au début, pour montrer que ça bouge */
  setTimeout(() => { if (TL.tx === 0 && TL.ty === 0 && !TL.gyro){ setT(.5, -.25); setTimeout(() => { if (!TL.gyro) setT(0, 0); }, 900); } }, document.getElementById('intro') ? 2200 : 900);
  scene.classList.add('tilt');
}
function onTilt(e){
  if (e.gamma == null || e.beta == null) return;
  if (!TL.base) TL.base = { b: e.beta, g: e.gamma };
  if (!TL.gyro){ TL.gyro = true; const h = $('#tiltHint'); if (h) h.classList.add('show'); setTimeout(() => h && h.classList.remove('show'), 3500); }
  TL.base.b += (e.beta - TL.base.b) * .01; TL.base.g += (e.gamma - TL.base.g) * .01;   /* recentre doucement */
  TL.tx = Math.max(-1, Math.min(1, (e.gamma - TL.base.g) / 18));
  TL.ty = Math.max(-1, Math.min(1, (e.beta - TL.base.b) / 18));
  kick();
}
function tiltPermission(){
  const D = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === 'function' && (C.hero || {}).tilt !== false && !CALM)
    D.requestPermission().then(r => { if (r === 'granted') addEventListener('deviceorientation', onTilt); }).catch(() => {});
}
const LAYERS = [['.l-sign', 12, 1, .18], ['.l-cards', 40, 1, -.08]];   /* le fond ne bouge plus : il est fixe */
function kick(){ if (!TL.run){ TL.run = true; requestAnimationFrame(tiltLoop); } }
function tiltLoop(){
  TL.x += (TL.tx - TL.x) * .08; TL.y += (TL.ty - TL.y) * .08;
  const sy = Math.min(scrollY, innerHeight);
  LAYERS.forEach(([sel, d, sc, k]) => { const el = $(sel); if (!el) return;
    el.style.transform = `translate3d(${(-TL.x * d).toFixed(2)}px,${(-TL.y * d + sy * k).toFixed(2)}px,0) scale(${sc})`; });
  if (Math.abs(TL.tx - TL.x) > .002 || Math.abs(TL.ty - TL.y) > .002) requestAnimationFrame(tiltLoop); else TL.run = false;
}

/* ---------- fond de la page ---------- */
function background(){
  const b = C.background || {}; if (!b.phone && !b.pc) return;
  const set = () => { const s = (WIDE() ? b.pc : b.phone) || b.pc || b.phone; $('.bg-img').style.backgroundImage = `url("${s}")`; };
  set(); matchMedia('(min-aspect-ratio:1/1)').addEventListener('change', set);
}

/* ---------- photos ---------- */
const girls = (C.girls || []).map(g => g.src);
function photos(){
  $('.pill-logo img').src = C.logo;
  const fl = $('.foot-leaves'); if (C.footerLeaves) fl.src = C.footerLeaves; else fl.remove();
  const bar = C.barPhotos || [];
  if (!bar.length){ $('#barPhotos').remove(); $('#bar .bar-in').classList.add('solo'); }
  else $('#barPhotos').innerHTML = bar.map((s, i) => `<figure data-i="${i}"><img src="${esc(s)}" alt=""></figure>`).join('');
  $$('#barPhotos figure').forEach(f => f.addEventListener('click', () => lb(bar, +f.dataset.i)));
  $('#girlsGrid').innerHTML = (C.girls || []).map((g, i) => `<button class="gcard reveal" type="button" data-i="${i}" aria-label="Photo ${i + 1}">
    <div class="ph"><img src="${esc(g.thumb || g.src)}" alt=""></div>
    <span class="num">#${String(i + 1).padStart(2, '0')}</span>
    <span class="hrt" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>
    ${g.name ? `<span class="nm">${esc(g.name)}</span>` : ''}</button>`).join('');
  $$('#girlsGrid .gcard').forEach(b => b.addEventListener('click', () => lb(girls, +b.dataset.i)));
  if (I.live){ const l = $('#liveBtn'); l.href = I.live; l.hidden = false; }
}

/* bouton retour du téléphone : il ferme la visionneuse ouverte au lieu de quitter le site */
const BK = { on: false, skip: 0 };
const layerOpen = () => { if (!BK.on){ BK.on = true; history.pushState({ sg: 1 }, ''); } };
const layerClosed = fromBack => { if (!BK.on) return; BK.on = false; if (fromBack !== true){ BK.skip++; history.back(); } };
addEventListener('popstate', () => { if (BK.skip){ BK.skip--; return; } if (!$('#lb').hidden) lbClose(true); if (!$('#sv').hidden) svClose(true); });

/* visionneuse photos */
const LB = { list: [], i: 0 };
function lb(list, i){ layerOpen(); LB.list = list; LB.i = i; $('#lb').hidden = false; document.body.style.overflow = 'hidden'; lbShow(); }
function lbShow(){ const n = LB.list.length; LB.i = (LB.i + n) % n; $('#lb img').src = LB.list[LB.i]; $('.lb-count').textContent = `${LB.i + 1} / ${n}`; }
function lbClose(fromBack){ layerClosed(fromBack); $('#lb').hidden = true; document.body.style.overflow = ''; }
$('.lb-x').addEventListener('click', lbClose);
$('#lb').addEventListener('click', e => { if (e.target.id === 'lb') lbClose(); });
$('.lb-nav.prev').addEventListener('click', () => { LB.i--; lbShow(); });
$('.lb-nav.next').addEventListener('click', () => { LB.i++; lbShow(); });
let tx = 0;
$('#lb').addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
$('#lb').addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50){ LB.i += d < 0 ? 1 : -1; lbShow(); } });

/* ---------- vidéos ---------- */
const ST = C.stories || [];
function stories(){
  $('#bubbles').innerHTML = ST.map((s, i) => `<button class="bub" type="button" data-i="${i}"><span class="ring"><img src="${esc(s.poster || '')}" alt=""></span>${esc(s.label || '')}</button>`).join('');
  $$('#bubbles .bub').forEach(b => b.addEventListener('click', () => sv(+b.dataset.i)));
  const ph = $('.ph-img');
  if (ST[0]){ ph.poster = ST[0].poster || ''; ph.src = ST[0].video; ph.muted = true; }
  $('.ph-av').src = C.logo; $('.sv-av').src = C.logo;
  $('.ph-name').textContent = I.handle || ''; $('.sv-name').textContent = I.handle || '';
  $('#phone').addEventListener('click', () => sv(0));
  $('.sv-bars').innerHTML = ST.map(() => '<i><b></b></i>').join('');
}
const SV = { i: 0, raf: 0 };
function sv(i){ layerOpen(); $('#sv').hidden = false; document.body.style.overflow = 'hidden'; if (music) music.pause(); svGo(i); }
function svGo(i){
  if (i < 0) i = 0;
  if (i >= ST.length) return svClose();
  SV.i = i; const s = ST[i], vid = $('.sv-vid');
  $$('.sv-bars b').forEach((b, k) => b.style.width = k < i ? '100%' : '0%');
  cancelAnimationFrame(SV.raf); vid.pause();
  $('.sv-img').hidden = true; vid.poster = s.poster || ''; vid.src = s.video; vid.currentTime = 0; vid.muted = !SND.on;
  vid.play().catch(e => { if (e.name === 'NotAllowedError' && !vid.muted && svOpen() && SV.i === i){ vid.muted = true; vid.play().catch(() => {}); } });   /* son refusé par le téléphone : on joue en muet */
  SV.last = -1; SV.still = 0; SV.tick = performance.now();
  const step = now => {
    const bar = $$('.sv-bars b')[SV.i], p = vid.duration ? vid.currentTime / vid.duration : 0;
    if (now - SV.tick > 1000){ SV.tick = now; SV.still = vid.currentTime === SV.last ? SV.still + 1 : 0; SV.last = vid.currentTime; if (SV.still >= 3) return svGo(SV.i + 1); }
    if (bar) bar.style.width = Math.min(100, p * 100) + '%';
    if (p >= 1 || vid.ended) return svGo(SV.i + 1);
    SV.raf = requestAnimationFrame(step);
  };
  SV.raf = requestAnimationFrame(step);
}
function svClose(fromBack){ layerClosed(fromBack); cancelAnimationFrame(SV.raf); $('.sv-vid').pause(); $('#sv').hidden = true; document.body.style.overflow = ''; if (SND.on && music) music.play().catch(() => {}); }
$('.sv-x').addEventListener('click', svClose);
$('.sv-zone.prev').addEventListener('click', () => svGo(SV.i - 1));
$('.sv-zone.next').addEventListener('click', () => svGo(SV.i + 1));
$('.sv-vid').addEventListener('error', () => { if (!$('#sv').hidden) svGo(SV.i + 1); });
document.addEventListener('keydown', e => {
  if (!$('#lb').hidden){ if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowRight'){ LB.i++; lbShow(); } if (e.key === 'ArrowLeft'){ LB.i--; lbShow(); } }
  if (!$('#sv').hidden){ if (e.key === 'Escape') svClose(); if (e.key === 'ArrowRight') svGo(SV.i + 1); if (e.key === 'ArrowLeft') svGo(SV.i - 1); }
});

/* ---------- accès ---------- */
const ICON = {
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v6h4v-6h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1"/></svg>',
  tt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 3 2.5 4.8 5.5 5"/></svg>',
  yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l5-2.8z"/></svg>'
};
function renderSocials(){
  const list = (I.socials || []).filter(s => s.url && s.url !== '#');
  $('#socials').innerHTML = list.map(s => `<a class="soc ${esc(s.icon || '')}" href="${esc(s.url)}" target="_blank" rel="noopener">${ICON[s.icon] || ''}<span>${esc(s.name)}</span></a>`).join('');
  $('.follow').hidden = !list.length;
}
function map(){
  $('#mapLink').href = I.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(I.mapQuery || 'Soi 6 Pattaya')}`;
  /* carte néon dessinée : rien d'externe */
  $('#mapFrame').innerHTML = `<svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMid slice" aria-label="Map: Secret Garden on Soi 6, Pattaya" role="img">
  <defs>
    <pattern id="mGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,143,208,.08)" stroke-width="1"/></pattern>
  </defs>
  <rect width="400" height="420" fill="#14061a"/>
  <rect width="400" height="420" fill="url(#mGrid)"/>
  <path d="M0 0H52C44 80 58 160 46 240C38 320 54 380 48 420H0Z" fill="#0d2a3e"/>
  <text x="22" y="235" transform="rotate(-90 22 235)" fill="#6fb7d8" opacity=".7" font-size="12" font-weight="800" letter-spacing="3">PATTAYA BAY</text>
  <g fill="none" stroke-linecap="round">
    <path d="M78 0V420" stroke="rgba(182,255,122,.45)" stroke-width="7"/>
    <path d="M330 0V420" stroke="rgba(182,255,122,.45)" stroke-width="9"/>
    <path d="M78 70H330M78 300H330M78 380H330" stroke="rgba(255,255,255,.16)" stroke-width="4"/>
    <path d="M150 300V420M250 70V0" stroke="rgba(255,255,255,.1)" stroke-width="3"/>
    <path d="M78 190H330" stroke="#ff3fa4" stroke-width="12" opacity=".25"/>
    <path d="M78 190H330" stroke="#ff3fa4" stroke-width="7"/>
  </g>
  <g font-weight="800" font-size="11" letter-spacing="1.5">
    <text x="90" y="88" fill="#b6ff7a" transform="rotate(90 90 88)">BEACH RD</text>
    <text x="344" y="88" fill="#b6ff7a" transform="rotate(90 344 88)">SECOND RD</text>
    <text x="250" y="62" fill="rgba(255,255,255,.45)">SOI 5</text>
    <text x="250" y="292" fill="rgba(255,255,255,.45)">SOI 7</text>
    <text x="250" y="372" fill="rgba(255,255,255,.35)">SOI 8</text>
    <text x="96" y="214" fill="#ff8fd0" font-size="13">SOI 6 · ซอย 6</text>
  </g>
  <g transform="translate(205 190)">
    <circle r="16" fill="rgba(255,63,164,.3)"><animate attributeName="r" values="10;26;10" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0;.8" dur="2s" repeatCount="indefinite"/></circle>
    <circle r="7" fill="#fff" stroke="#ff3fa4" stroke-width="3"/>
    <rect x="-70" y="-52" width="140" height="30" rx="15" fill="#ff3fa4"/>
    <text y="-33" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="900" letter-spacing=".5">SECRET GARDEN</text>
  </g>
</svg>`;
}

/* ---------- un seul suivi du scroll : apparitions, menu actif, vidéos, relief ---------- */
function scroller(){
  const links = $$('.pill [data-go]:not(.pill-logo), .tabbar [data-go]');
  const secs = $$('main section[id]');
  const ph = $('.ph-img'), foot = $('.foot-sign');
  let cur = '', footLit = false, ticking = false;
  const check = () => {
    ticking = false;
    const H = innerHeight;
    $$('.reveal:not(.on)').forEach(el => { if (el.getBoundingClientRect().top < H * .92) el.classList.add('on'); });
    let id = 'home';
    secs.forEach(s => { if (s.getBoundingClientRect().top < H * .45) id = s.id; });
    if (id !== cur){ cur = id; links.forEach(a => a.classList.toggle('act', a.dataset.go === id)); }
    if (ph && ph.src){ const r = ph.getBoundingClientRect(), vis = r.top < H && r.bottom > 0; if (vis && ph.paused) ph.play().catch(() => {}); else if (!vis && !ph.paused) ph.pause(); }
    if (!footLit && foot && foot.getBoundingClientRect().top < H * .85){ footLit = true; ignite(foot, false); }
    document.documentElement.classList.toggle('scrolled', scrollY > 40);
    document.documentElement.classList.toggle('past', scrollY > H * .6);
    if (scrollY < H * 1.1) kick();
  };
  const onScroll = () => { if (!ticking){ ticking = true; requestAnimationFrame(check); } };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  check(); setTimeout(check, 400);
}

$('#year').textContent = new Date().getFullYear();
safe(signs); safe(background); safe(photos); safe(stories); safe(map); safe(applyLang); safe(hero);
let hasIntro = false; safe(() => { hasIntro = intro(); });
if (!hasIntro) setTimeout(() => ignite($('.hero-sign'), false), 300);
safe(scroller);
})();
