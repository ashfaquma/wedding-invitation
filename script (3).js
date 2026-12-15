/* ===== CUSTOMISE HERE ===== */
const CONFIG = {
  groom: "Ashfaqu MA",
  bride: "Fathima Sahva",
  dateText: "06 February 2027",
  timeText: "11:00 AM",
  venue: "Nehru Memorial Town Hall, Mattancherry",
  target: "2027-02-06T11:00:00+05:30",   // countdown target (IST)
  lat: 9.956667, lng: 76.253333,
  youtubeId: "ivrumxRUz_Y",               // YouTube video used as music (leave "" to disable)
  music: "",                              // e.g. "audio/nasheed.mp3"
  photo: "images/couple.jpg",             // couple portrait (first page)
  venuePhoto: "images/venue.jpg"          // venue photo (Location section)
};

const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='600' height='750'><rect width='600' height='750' fill='#E8DDCA'/><text x='300' y='375' text-anchor='middle' font-size='64' fill='#C6A66B'>&#10022;</text></svg>");
const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Fill text from CONFIG */
document.querySelectorAll('[data-bind]').forEach(el => el.textContent = CONFIG[el.dataset.bind]);

/* Venue photo */
$('#venuePhoto').src = CONFIG.venuePhoto;
$('#venuePhoto').onerror = e => { e.target.onerror = null; e.target.src = PLACEHOLDER; };

/* Directions link */
$('#directions').href = `https://www.google.com/maps/dir/?api=1&destination=${CONFIG.lat},${CONFIG.lng}`;

/* Couple portrait */
$('#couplePhoto').src = CONFIG.photo;
$('#couplePhoto').onerror = e => { e.target.onerror = null; e.target.src = PLACEHOLDER; };


/* Golden particles on a canvas */
function particles(canvas, count = 45) {
  if (reduced) return;
  const ctx = canvas.getContext('2d');
  let w, h;
  const size = () => { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; };
  size(); addEventListener('resize', size);
  const ps = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + .5, v: Math.random() * .0004 + .0001, a: Math.random() }));
  (function draw() {
    ctx.clearRect(0, 0, w, h);
    ps.forEach(p => {
      p.y -= p.v; if (p.y < 0) p.y = 1;
      ctx.globalAlpha = .3 + .5 * Math.abs(Math.sin(p.y * 9 + p.a * 6));
      ctx.fillStyle = '#C6A66B';
      ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r, 0, 7); ctx.fill();
    });
    requestAnimationFrame(draw);
  })();
}
particles($('#particles')); particles($('#particles2'), 30);

/* Intro: letter-by-letter title, then envelope sequence on click */
const kick = $('.intro-kicker'), kt = kick.textContent;
kick.setAttribute('aria-label', kt); kick.textContent = '';
[...kt].forEach((ch, i) => {
  const s = document.createElement('span');
  s.className = 'ch'; s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true');
  s.textContent = ch === ' ' ? '\u00a0' : ch;
  kick.append(s);
});
function burst() {
  const env = $('#envelope');
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('i'), a = Math.random() * 6.283, d = 70 + Math.random() * 140;
    s.className = 'spark';
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    s.style.animationDelay = Math.random() * .15 + 's';
    env.append(s);
  }
}
const openInvite = () => {
  if (document.getElementById('envelope').dataset.opened) return;
  $('#envelope').dataset.opened = '1';
  const intro = $('#intro');
  loadYT();
  intro.classList.add('opening');
  $('#envelope').classList.add('open');
  if (!reduced) burst();
  setTimeout(() => intro.classList.add('leaving'), reduced ? 0 : 2100);
  setTimeout(() => {
    intro.classList.add('done');
    document.body.classList.remove('locked');
    startReveals();
  }, reduced ? 100 : 2900);
};
$('#envelope').onclick = openInvite;
$('#envelope').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openInvite(); } };

/* Scroll-triggered reveals */
const io = new IntersectionObserver((entries) => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .15 });
const startReveals = () => document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* Parallax decorations */
if (!reduced) addEventListener('scroll', () => {
  document.querySelectorAll('[data-parallax]').forEach(el => {
    el.style.translate = `0 ${scrollY * el.dataset.parallax * -0.3}px`;
  });
}, { passive: true });

/* Countdown */
const target = new Date(CONFIG.target).getTime();
const cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
function set(el, v) {
  if (el.textContent !== String(v)) { el.textContent = v; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
}
function tick() {
  const diff = target - Date.now();
  if (diff <= 0) { $('#count').hidden = true; $('#cd-done').hidden = false; return clearInterval(timer); }
  set(cd.d, Math.floor(diff / 864e5));
  set(cd.h, Math.floor(diff % 864e5 / 36e5));
  set(cd.m, Math.floor(diff % 36e5 / 6e4));
  set(cd.s, Math.floor(diff % 6e4 / 1e3));
}
const timer = setInterval(tick, 1000); tick();

/* Mobile menu */
const burger = $('#burger'), menu = $('#menu');
burger.onclick = () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
};
menu.onclick = e => { if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); } };

/* Optional music (never autoplays). Uses CONFIG.music if set, else a soft built-in pad */
const audio = $('#audio'), mBtn = $('#music');
let ctx, pad, on = false;
function startPad() {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (!pad) {
    const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    [110, 164.81, 220, 277.18, 329.63].forEach((f, k) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f; g.gain.value = .12 / (k + 1) ** .4;
      l.frequency.value = .08 + k * .03; lg.gain.value = g.gain.value * .6;
      l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(master); o.start(); l.start();
    });
    pad = master;
  }
  ctx.resume(); pad.gain.cancelScheduledValues(ctx.currentTime); pad.gain.linearRampToValueAtTime(.5, ctx.currentTime + 2);
}
const stopPad = () => pad && pad.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
if (CONFIG.music) audio.src = CONFIG.music;
/* YouTube music: hidden player, controlled by the floating button */
let yt, ytReady = false;
function setBtn() {
  mBtn.setAttribute('aria-pressed', on);
  mBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
}
function loadYT() {
  if (!CONFIG.youtubeId || window.__ytLoading) return;
  window.__ytLoading = true;
  const box = document.createElement('div'); box.id = 'yt';
  box.style.cssText = 'position:fixed;width:1px;height:1px;left:-9999px;opacity:0;pointer-events:none';
  document.body.append(box);
  window.onYouTubeIframeAPIReady = () => {
    yt = new YT.Player('yt', {
      videoId: CONFIG.youtubeId,
      playerVars: { controls: 0, loop: 1, playlist: CONFIG.youtubeId, playsinline: 1 },
      events: {
        onReady: () => { ytReady = true; if (on) yt.playVideo(); },
        onError: () => { on = false; setBtn(); }      // e.g. embedding disabled for this video
      }
    });
  };
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
  document.head.append(s);
}
mBtn.onclick = () => {
  on = !on;
  if (CONFIG.youtubeId) {
    loadYT();
    if (ytReady) on ? yt.playVideo() : yt.pauseVideo();
  } else if (CONFIG.music) on ? audio.play() : audio.pause();
  else on ? startPad() : stopPad();
  setBtn();
};

/* Floral corner ornaments on framed cards */
document.querySelectorAll('.event,.frame').forEach(card =>
  ['tl','tr','bl','br'].forEach(p => card.insertAdjacentHTML('beforeend',
    `<svg class="corner ${p}" viewBox="0 0 100 100" aria-hidden="true"><use href="#corner"/></svg>`)));

/* Extra movement: twinkling stars, falling petals, scroll progress bar */
function spawn(section, cls, n, setup) {
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i');
    el.className = 'fx ' + cls(i);
    setup(el, i);
    section.prepend(el);
  }
}
if (!reduced) {
  const hero = $('#home'), fin = $('.final');
  spawn(hero, () => 'tw', 24, el => {
    el.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 60}%;--d:${2 + Math.random() * 3}s;--dl:-${Math.random() * 4}s`;
  });
  [hero, fin].forEach(s => spawn(s, i => 'petal' + (i % 3 ? '' : ' m'), 12, el => {
    el.style.cssText = `--x:${Math.random() * 100}%;--dx:${-80 + Math.random() * 160}px;--t:${12 + Math.random() * 10}s;--dl:-${Math.random() * 14}s;scale:${.7 + Math.random() * .8}`;
  }));
  const bar = $('#bar');
  addEventListener('scroll', () => {
    bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`;
  }, { passive: true });
}
