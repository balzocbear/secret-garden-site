/* =========================================================
   SECRET GARDEN — LE SON
   1) Si tes fichiers mp3 sont dans assets/audio/ (voir « sound » dans js/content.js),
      le site joue TA musique, calée sur le film d'intro, + la voix + l'ambiance du bar.
   2) Sinon, il joue une musique de secours fabriquée par le navigateur (Web Audio).
   - une musique de nuit lente et profonde (basse, kick doux, nappes, notes qui scintillent)
   - des grillons, pour le côté jardin
   - des bruitages : la grille qui s'ouvre, les mots géants, les touches
   Le son démarre quand le visiteur pousse la grille, et le bouton SON le coupe.
   Pour qu'il démarre coupé : mets  soundOn: false  dans js/content.js
   ========================================================= */
(function(){
  const AC = window.AudioContext || window.webkitAudioContext;
  const store = {
    get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
    set(k,v){ try { localStorage.setItem(k,v); } catch(e){} }
  };
  const S = window.SITE || (typeof SITE !== 'undefined' ? SITE : {});
  const api = {
    on: false, ready: false,
    bands(){ return null; },
    start(){}, stop(){}, toggle(){}, sfx(){}, armOnGesture(){}, voice(){},
    hasMusic: false, clock: null
  };
  window.SG_SOUND = api;
  if (!AC) return;

  let ctx, master, direct, lim, mus, music, fx, an, data, NB, rev, timer = null, nextT = 0, step = 0, cricketT = 0;
  const BPM = 120, SIX = 60 / BPM / 4;            /* une double-croche */
  const m2f = n => 440 * Math.pow(2, (n - 69) / 12);
  /* La mineur, couleur « deep house » : Am9 · Fmaj7 · Cmaj7 · G6 */
  const CH = [[57,60,64,67,71], [53,57,60,64,69], [48,55,59,64,67], [55,59,62,64,69]];
  const ROOT = [33, 29, 36, 31];
  const BASS = [0, 3, 6, 10, 14];                  /* où tombe la basse dans la mesure */

  function impulse(sec, decay){
    const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++){ const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random()*2 - 1) * Math.pow(1 - i/len, decay); }
    return b;
  }
  function init(){
    /* « playback » : un tampon audio plus grand, pour que les téléphones ne grésillent pas */
    try { ctx = new AC({ latencyHint: 'playback' }); } catch(e){ ctx = new AC(); }
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 4; comp.attack.value = .01; comp.release.value = .2;
    an = ctx.createAnalyser(); an.fftSize = 128; an.smoothingTimeConstant = .78; data = new Uint8Array(an.frequencyBinCount);
    /* limiteur tout au bout : le son ne peut plus saturer, même quand la voix arrive sur la musique */
    lim = ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .003; lim.release.value = .25;
    master.connect(comp); comp.connect(lim); lim.connect(an); an.connect(ctx.destination);
    direct = ctx.createGain(); direct.gain.value = 0; direct.connect(lim);   /* tes mp3 : sans compresseur, mais limités */
    rev = ctx.createConvolver(); rev.buffer = impulse(2.2, 2.4);
    const revG = ctx.createGain(); revG.gain.value = .5; rev.connect(revG); revG.connect(master);
    music = ctx.createGain(); music.gain.value = .85; music.connect(master);
    const send = ctx.createGain(); send.gain.value = .35; music.connect(send); send.connect(rev);
    fx = ctx.createGain(); fx.gain.value = .9; fx.connect(master); fx.connect(rev);
    const len = ctx.sampleRate; NB = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = NB.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random()*2 - 1;
    api.ready = true;
  }

  /* ---------- les vrais fichiers (mp3) ---------- */
  const SF = S.sound || {};
  const buf = {};
  let files = null, track = null, trackG = null, amb = null, voiceDone = false, trackT0 = 0, trackAt = 0;
  /* le retard du haut-parleur (Bluetooth, téléphone) : on en tient compte pour rester calé sur l'image */
  const lat = () => (ctx && ((ctx.outputLatency || 0) + (ctx.baseLatency || 0))) || 0;
  /* écart (en secondes) entre la musique et le film : sert à les recaler si le film a pris du retard */
  api.drift = function(videoT){
    if (!track || !ctx) return 0;
    return (ctx.currentTime - lat() - trackT0 + trackAt) - (videoT + (+SF.offset || 0));
  };
  function load(){
    if (files) return files;
    const get = k => !SF[k] ? Promise.resolve() :
      fetch(SF[k]).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(a => new Promise((ok, ko) => ctx.decodeAudioData(a, ok, ko)))
        .then(b => { buf[k] = b; }).catch(() => {});
    files = Promise.all(['music', 'voice', 'ambience'].map(get)).then(() => { api.hasMusic = !!buf.music; });
    return files;
  }
  function gainNode(v){ const g = ctx.createGain(); g.gain.value = v; g.connect(direct); return g; }
  function playMusic(fade){
    const b = buf.music, src = ctx.createBufferSource();
    src.buffer = b; src.loop = true;
    src.loopStart = Math.min(+SF.loopStart || 0, b.duration - 1);
    src.loopEnd = Math.min(+SF.loopEnd || b.duration, b.duration);
    /* pendant l'intro, la musique part au même moment que le film ; après, sur le gros son */
    let at = api.clock ? api.clock() : null;
    if (at === null || isNaN(at)) at = src.loopStart; else at += (+SF.offset || 0) + lat() + .03;
    const wait = at < 0 ? -at : 0;                /* le film n'a pas encore commencé */
    at = Math.max(0, Math.min(at, src.loopEnd - .05));
    if (!mus) mus = gainNode(SF.musicVolume ?? .9);   /* un seul réglage de volume musique (garde la baisse sous la voix) */
    /* chaque lecture a son petit fondu : jamais de coupure sèche = jamais de clic */
    const g = ctx.createGain(), t0 = ctx.currentTime + .03 + wait;
    g.gain.setValueAtTime(fade ? 0 : 1, t0); if (fade) g.gain.linearRampToValueAtTime(1, t0 + fade);
    src.connect(g); g.connect(mus);
    src.start(t0, at);
    track = src; trackG = g; trackT0 = t0; trackAt = at;
  }
  function fadeOut(src, g, d){
    if (!src) return;
    const t = ctx.currentTime;
    try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + d); src.stop(t + d + .02); } catch(e){ try { src.stop(); } catch(_){} }
  }
  function playAmb(){
    const src = ctx.createBufferSource(); src.buffer = buf.ambience; src.loop = true;
    const g = gainNode(0); g.gain.linearRampToValueAtTime(SF.ambienceVolume ?? .2, ctx.currentTime + 3);
    src.connect(g); src.start(ctx.currentTime + .02, Math.random() * buf.ambience.duration * .5); amb = src;
  }
  function stopFiles(){
    [track, amb].forEach(s => { try { s && s.stop(); } catch(e){} });
    track = trackG = amb = null;
  }
  /* recaler la musique sur le film (Passer, ou film qui a ramé) : fondu enchaîné de 0,12 s, pas de coupure */
  api.seek = function(t){
    if (!track || !buf.music) return;
    fadeOut(track, trackG, .12);
    track = trackG = null;
    const c = api.clock; api.clock = () => t; playMusic(.12); api.clock = c;
  };
  /* la voix qui chuchote « Secret Garden » : une seule fois par visite */
  api.voice = function(){
    if (!api.on || voiceDone || !buf.voice) return;
    voiceDone = true;
    const src = ctx.createBufferSource(); src.buffer = buf.voice;
    const g = gainNode(SF.voiceVolume ?? 1);
    /* la musique baisse un peu pendant que la voix chuchote */
    if (mus){ const t = ctx.currentTime, v = SF.musicVolume ?? .9, d = buf.voice.duration;
      mus.gain.cancelScheduledValues(t); mus.gain.setValueAtTime(mus.gain.value, t);
      mus.gain.linearRampToValueAtTime(v * (SF.duck ?? .4), t + .12);
      mus.gain.setValueAtTime(v * (SF.duck ?? .4), t + d - .4); mus.gain.linearRampToValueAtTime(v, t + d + .5); }
    if (rev){ const s2 = ctx.createGain(); s2.gain.value = .25; src.connect(s2); s2.connect(rev); }
    src.connect(g); src.start(ctx.currentTime + .05);
  };

  /* ---------- petits instruments ---------- */
  function env(g, t, a, peak, dec){
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  function noise(t, dur, type, freq, q, peak, dest, a = .002){
    const s = ctx.createBufferSource(); s.buffer = NB;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); env(g, t, a, peak, dur);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t, Math.random()*.5); s.stop(t + a + dur + .05);
    return f;
  }
  function kick(t){
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    env(g, t, .004, .55, .38); o.connect(g); g.connect(music); o.start(t); o.stop(t + .45);
  }
  function bass(t, n){
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = m2f(n);
    f.type = 'lowpass'; f.frequency.value = 420;
    env(g, t, .01, .2, .26); o.connect(f); f.connect(g); g.connect(music); o.start(t); o.stop(t + .32);
  }
  function pad(t, chord, dur){
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .8;
    f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(1100, t + dur*.5); f.frequency.linearRampToValueAtTime(420, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + 1.4);
    g.gain.setValueAtTime(.05, t + dur - .4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.4);
    f.connect(g); g.connect(music);
    chord.forEach(n => [-7, 7].forEach(cents => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = m2f(n - 12); o.detune.value = cents;
      o.connect(f); o.start(t); o.stop(t + dur + 1.5);
    }));
  }
  function pluck(t, n){
    const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    o.type = 'sine'; o.frequency.value = m2f(n + 12);
    env(g, t, .005, .05, .9);
    if (p){ p.pan.value = Math.random()*1.6 - .8; o.connect(g); g.connect(p); p.connect(fx); }
    else { o.connect(g); g.connect(fx); }
    o.start(t); o.stop(t + 1);
  }
  function cricket(t){
    for (let k = 0; k < 3; k++){
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 4300 + Math.random()*300;
      env(g, t + k*.07, .004, .012, .04); o.connect(g); g.connect(fx); o.start(t + k*.07); o.stop(t + k*.07 + .06);
    }
  }

  /* ---------- la boucle de musique ---------- */
  function schedule(){
    while (nextT < ctx.currentTime + .15){
      const s = step % 16, bar = Math.floor(step / 16), ci = Math.floor(bar / 2) % 4, intro = step < 64;
      if (step % 32 === 0) pad(nextT, CH[ci], SIX * 32);
      if (!intro || step >= 32){
        if (s % 4 === 0) kick(nextT);
        if (s % 4 === 2) noise(nextT, .05, 'highpass', 8000, .7, .05, music);
        if (s === 4 || s === 12) noise(nextT, .16, 'bandpass', 1700, 1.1, .1, fx);
        if (BASS.includes(s)) bass(nextT, ROOT[ci] + (s === 10 ? 12 : 0));
      }
      if (s % 2 === 0 && Math.random() < .22) pluck(nextT, CH[ci][Math.random()*CH[ci].length | 0]);
      if (nextT > cricketT){ cricket(nextT); cricketT = nextT + 2 + Math.random()*5; }
      nextT += SIX; step++;
    }
  }

  /* ---------- bruitages ---------- */
  const SFX = {
    whoosh(t){
      const f = noise(t, 1.5, 'bandpass', 300, 1.4, .32, fx, .5);
      f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(3200, t + 1.6);
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.8);
      env(g, t, .3, .45, 1.6); o.connect(g); g.connect(fx); o.start(t); o.stop(t + 2.1);
    },
    hit(t){
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + .3);
      env(g, t, .005, .5, .5); o.connect(g); g.connect(fx); o.start(t); o.stop(t + .6);
      noise(t, .45, 'highpass', 5200, .6, .06, fx);
    },
    open(t){
      [69, 72, 76, 79, 83, 86].forEach((n, k) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = m2f(n);
        env(g, t + k*.07, .01, .045, 1.6); o.connect(g); g.connect(fx); o.start(t + k*.07); o.stop(t + k*.07 + 1.7);
      });
    },
    tick(t){
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(2100, t); o.frequency.exponentialRampToValueAtTime(1300, t + .03);
      env(g, t, .002, .025, .04); o.connect(g); g.connect(fx); o.start(t); o.stop(t + .07);
    },
    tap(t){
      [0, 7, 12].forEach((iv, k) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = m2f(76 + iv);
        env(g, t + k*.03, .004, .035, .35); o.connect(g); g.connect(fx); o.start(t + k*.03); o.stop(t + k*.03 + .4);
      });
    }
  };

  /* ---------- commandes ---------- */
  function setBtn(){
    document.querySelectorAll('[data-snd]').forEach(b => b.setAttribute('aria-pressed', api.on ? 'true' : 'false'));
    document.documentElement.classList.toggle('snd-on', api.on);
  }
  api.start = function(force){
    if (!force && store.get('sg-snd') === 'off') { setBtn(); return; }
    if (S.soundOn === false && !force && !store.get('sg-snd')) { setBtn(); return; }
    try {
      if (!ctx) init();
      if (ctx.state !== 'running') ctx.resume();
      if (api.on) return;
      api.on = true;
      const t = ctx.currentTime;
      [master, direct].forEach(g => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); });
      master.gain.linearRampToValueAtTime(.8, t + 1.2);
      direct.gain.linearRampToValueAtTime(.8, t + .6);   /* un peu de marge avant le limiteur */
      setBtn();
      load().then(() => {
        if (!api.on) return;
        if (buf.music){ if (!track) playMusic(); if (buf.ambience && !amb) playAmb(); }
        else if (!timer){ nextT = ctx.currentTime + .05; timer = setInterval(schedule, 30); }
        if (api.onStart) api.onStart();
      });
    } catch (e) { console.error(e); }
  };
  api.stop = function(){
    if (!ctx || !api.on) { api.on = false; setBtn(); return; }
    api.on = false;
    const t = ctx.currentTime;
    [master, direct].forEach(g => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .5); });
    setTimeout(() => { if (!api.on){ clearInterval(timer); timer = null; stopFiles(); ctx.suspend && ctx.suspend(); } }, 600);
    setBtn();
  };
  api.toggle = function(){
    if (api.on){ api.stop(); store.set('sg-snd', 'off'); }
    else { store.set('sg-snd', 'on'); api.start(true); }
  };
  api.sfx = function(name){
    if (!api.on || !ctx || !SFX[name]) return;
    try { SFX[name](ctx.currentTime + .01); } catch (e) {}
  };
  /* niveaux pour les barres d'égaliseur (0 à 1) */
  api.bands = function(n){
    if (!api.on || !an) return null;
    an.getByteFrequencyData(data);
    const out = [], usable = Math.floor(data.length * .7);
    for (let i = 0; i < n; i++){ const k = Math.floor(Math.pow(i / n, 1.4) * usable); out.push(data[k] / 255); }
    return out;
  };
  /* si l'intro est passée (visiteur qui revient), le son démarre à son premier geste */
  api.armOnGesture = function(){
    const go = e => { off(); if (e && e.target && e.target.closest && e.target.closest('[data-snd]')) return; api.start(); };
    const off = () => ['pointerdown', 'keydown'].forEach(ev => removeEventListener(ev, go, true));
    ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, go, true));
  };
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend && ctx.suspend();
    else if (api.on) ctx.resume();
  });
  /* bouton(s) SON */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-snd]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    api.toggle();
  }, true);
  setBtn();
})();
