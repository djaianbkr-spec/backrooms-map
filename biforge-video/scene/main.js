/* Rendu 100 % déterministe : tout l'état visuel est une fonction pure du temps t (render(t)). */
(() => {
const C = window.CFG, T = C.T;
// Time-warp : segments [début scène, fin scène, vitesse]. La vidéo démarre directement sur le site (sans intro logo).
const WARP = [[0,2.6,1.15],[2.6,5.3,1.45],[5.3,7.15,2.6],[7.15,9.55,2.6],[9.55,11.4,2.3],[11.4,19.8,2.7],[19.8,22.9,2.7],[22.9,25.6,2.5],[25.6,30.6,1.7],[30.6,34.6,2.0]];
const WARPV = []; { let v = 0; for (const [a, b, k] of WARP) { WARPV.push([a, b, k, v]); v += (b - a) / k; } window.DURATION = +v.toFixed(4); }
const warp = vt => { for (const [a, b, k, v0] of WARPV) { const d = (b - a) / k; if (vt <= v0 + d) return a + (vt - v0) * k; } return C.DURATION; };
let SPEED = 1;
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const setSweep = (node, prog) => { node.style.opacity = (prog > 0 && prog < 1) ? 1 : 0; const p = -30 + prog * 160; const g = `linear-gradient(105deg,transparent ${p - 20}%,#000 ${p}%,transparent ${p + 20}%)`; node.style.webkitMaskImage = g; node.style.maskImage = g; };
const E = n => gsap.parseEase(n);
const e_expoOut = E('expo.out'), e_p3io = E('power3.inOut'), e_p2io = E('power2.inOut'), e_p3in = E('power3.in'),
      e_p3out = E('power3.out'), e_back = E('back.out(1.25)'), e_sine = E('sine.inOut'), e_p4out = E('power4.out');
const seg = (t, a, b, ez) => { const p = clamp((t - a) / (b - a)); return ez ? ez(p) : p; };

/* ---------- construction ---------- */
const strip = $('strip');
C.pages.forEach((p, i) => {
  const d = document.createElement('div'); d.className = 'pg'; d.style.top = (i * 844) + 'px';
  const im = new Image(); im.src = p.img; d.appendChild(im); strip.appendChild(d);
});
const logoB = $('logoA').cloneNode(true); logoB.id = 'logoB'; $('logoA').after(logoB);
const mbSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
mbSvg.setAttribute('width', 0); mbSvg.setAttribute('height', 0); mbSvg.style.position = 'absolute';
mbSvg.innerHTML = '<filter id="mb" x="-5%" y="-40%" width="110%" height="180%" color-interpolation-filters="sRGB"><feGaussianBlur id="mbg" stdDeviation="0 0"/></filter>';
document.body.appendChild(mbSvg);
const mbg = mbSvg.querySelector('#mbg');
const ripplesEl = $('ripples'); const RIPPLES = [];
const cursor = $('cursor');

/* ---------- frappe naturelle (déterministe) ---------- */
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function schedule(text) {
  const t = [0]; let acc = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]; let d = 0.05 + hash(i + 1) * 0.07;
    if (ch === ' ') d *= 0.8;
    const prev = text[i - 1];
    if (prev === '.' || prev === '?' || prev === '!') d += 0.34;
    else if (prev === ',') d += 0.16;
    if (prev === '\n') d += (text[i - 2] === '\n' ? 0.12 : 0.30);
    if (hash(i * 3.7) > 0.93) d += 0.12; // petite hésitation
    acc += d; t.push(acc);
  }
  return { cum: t, total: acc };
}
const SUBJ = schedule(C.subject), BODY = schedule(C.body);
function typedCount(sch, p) { // p ∈ [0,1] → nombre de caractères
  const x = p * sch.total; const c = sch.cum; let lo = 0, hi = c.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (c[m] <= x) lo = m; else hi = m - 1; }
  return lo;
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ---------- caméra ---------- */
const SX = 1500 / 1920; // facteur capture → fenêtre navigateur
const toStage = (x, y) => [210 + x * SX, 144 + y * SX];
function viewFor(px, py, s, sx = 960, sy = 540) { return { s, x: -s * (px - 960) + (sx - 960), y: -s * (py - 540) + (sy - 540) }; }
const lerpView = (a, b, k) => ({ s: lerp(a.s, b.s, k), x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const viewCover = viewFor(960, 566, 1.3); const V0 = viewCover;
const pageViews = C.pages.map(p => { const [px, py] = toStage(p.focus.x, p.focus.y); return viewFor(px, py, p.focus.s); });
const emailC = [C.email.x + C.email.w / 2, C.email.y + C.email.h / 2];
const [epx, epy] = toStage(emailC[0], emailC[1]);
const EMAIL_SCALE = 1.5;
const viewEmail = viewFor(epx, epy, EMAIL_SCALE, 960, 520);
const EMAIL_SCREEN = [960, 520]; // où se trouve le centre de l'adresse à l'écran quand la caméra y est
function camAt(t) {
  let v = V0;
  // arrivée sur chaque page
  const arr = C.pages.map(p => p.at + 0.25);
  for (let i = 0; i < pageViews.length; i++) {
    const prev = i ? pageViews[i - 1] : V0;
    const k = seg(t, arr[i] - 1.7, arr[i], e_p2io);
    if (t >= arr[i] - 1.7) v = lerpView(prev, pageViews[i], k);
    // lente poussée pendant le « dwell »
    if (t >= arr[i] && (i === pageViews.length - 1 || t < arr[i + 1] - 1.7)) {
      const d = clamp((t - arr[i]) / 1.6); v = { s: v.s * (1 + 0.025 * d), x: v.x, y: v.y };
    }
  }
  const lastDwell = lerpView(v, v, 0);
  if (t >= T.camToEmail) {
    const k = seg(t, T.camToEmail, T.camToEmailEnd, e_p3io);
    const from = viewCover;
    const f2 = { s: from.s * 1.025, x: from.x, y: from.y };
    v = lerpView(f2, viewEmail, k);
    if (t > T.camToEmailEnd) { const d = clamp((t - T.camToEmailEnd) / 3); v = { s: v.s * (1 + 0.02 * d), x: v.x, y: v.y }; }
  }
  if (t >= T.mailOut) {
    const k = seg(t, T.mailOut, T.mailOutEnd + 0.6, e_p3io);
    const from = { s: viewEmail.s * 1.02, x: viewEmail.x, y: viewEmail.y };
    v = lerpView(from, { s: 0.96, x: 0, y: 0 }, k);
  }
  return v;
}

/* ---------- défilement de la bande de captures ---------- */
function scrollPos(t) {
  let pos = 0;
  for (let i = 1; i < C.pages.length; i++) pos += seg(t, C.pages[i].at - C.moveDur, C.pages[i].at, e_p3io);
  return pos;
}

/* ---------- curseur ---------- */
const CP = [ // [t, x, y]  (coordonnées écran)
  [T.cursorShow - 0.4, 1560, 960], [T.cursorShow, 1500, 930],
  [T.cursorAtEmail - 0.35, 1020, 560], [T.cursorAtEmail, 990, 532], [T.click1, 986, 530],
  [T.click1 + 0.3, 1000, 560],
  [T.subjClick - 0.75, 1010, 520], [T.subjClick, 840, 261],
  [T.bodyClick - 0.7, 860, 380], [T.bodyClick, 960, 660],
  [T.sendMove, 1000, 640], [T.sendClick - 0.05, 1458, 132], [T.sendClick, 1458, 132],
  [T.sendClick + 0.9, 1470, 330], [T.notifClick - 1.1, 1500, 240], [T.notifClick, 1570, 108],
  [T.notifClick + 0.6, 1560, 190],
];
function cursorAt(t) {
  if (t <= CP[0][0]) return [CP[0][1], CP[0][2]];
  for (let i = 0; i < CP.length - 1; i++) {
    const a = CP[i], b = CP[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const k = (b[0] - a[0]) < 1e-6 ? 1 : e_p2io((t - a[0]) / (b[0] - a[0]));
      const dx = b[1] - a[1], dy = b[2] - a[2], dist = Math.hypot(dx, dy);
      const arc = Math.sin(Math.PI * k) * Math.min(60, dist * 0.09);
      return [lerp(a[1], b[1], k) + (-dy / (dist || 1)) * arc, lerp(a[2], b[2], k) + (dx / (dist || 1)) * arc];
    }
  }
  const l = CP[CP.length - 1]; return [l[1], l[2]];
}
const CLICKS = [T.click1, T.subjClick, T.bodyClick, T.sendClick, T.notifClick];
function ensureRipples() { while (RIPPLES.length < CLICKS.length) { const r = document.createElement('div'); r.className = 'ripple'; ripplesEl.appendChild(r); RIPPLES.push(r); } }
ensureRipples();

/* ---------- vague visqueuse vers la page contact ---------- */
function waveClip(w, t) {
  const W = 1500, H = 844, n = 160; const pts = [];
  const base = (H + 190) - w * (H + 420);
  pts.push(`0px ${H + 20}px`);
  for (let i = 0; i <= n; i++) {
    const x = (W / n) * i;
    const amp = Math.sin(Math.PI * clamp(w * 1.04)) * 1.0;
    const wob = (34 * Math.sin(x / 120 + t * 2.6) + 20 * Math.sin(x / 47 - t * 2.1) + 9 * Math.sin(x / 19 + t * 3.3)) * amp;
    const drip = Math.pow(Math.max(0, Math.sin(x / 53 + 1.3 + Math.sin(x / 170) * 2)), 4) * 90 * amp;
    pts.push(`${x.toFixed(1)}px ${(base + wob + drip).toFixed(1)}px`);
  }
  pts.push(`${W}px ${H + 20}px`);
  return `polygon(${pts.join(',')})`;
}

/* ---------- RENDU ---------- */
const el = {
  cam: $('cam'), browser: $('browser'), strip, contact: $('contact'), contactImg: $('contactImg'), flash: $('flash'),
  glow: $('glow'), logoA: $('logoA'), logoB, dim: $('dim'), compose: $('compose'), subj: $('subj'), cTitle: $('cTitle'),
  body: $('body'), sendBtn: $('sendBtn'), main: $('mailMain'), notif: $('notif'), plane: $('plane'),
  eGlow: $('emailGlow'), eHit: $('emailHit'), nBody: $('nBody'), rBody: $('rBody'), rDate: $('rDate'), mReplyP: $('mReplyP'),
  caretS: $('caretS'), shine: $('shine')
};
// éléments de la réponse
C.reply.paragraphs.forEach(p => { const e = document.createElement('p'); e.textContent = p; el.rBody.appendChild(e); });
const rPars = [...el.rBody.children];
el.rDate.textContent = C.reply.date;
el.nBody.textContent = C.reply.paragraphs[1];
el.mReplyP.textContent = C.reply.paragraphs.slice(1, 3).join(' ');
// zone de l'adresse dans la fenêtre navigateur
{
  const e = C.email, x = e.x * SX, y = e.y * SX, w = e.w * SX, h = e.h * SX;
  Object.assign(el.eGlow.style, { left: (x - 26) + 'px', top: (y - 6) + 'px', width: (w + 52) + 'px', height: (h + 12) + 'px' });
  Object.assign(el.eHit.style, { left: x + 'px', top: (y + h - 14) + 'px', width: w + 'px', height: '2px' });
}

function render(t) {
  /* --- INTRO --- */
  const pin = seg(t, T.logoIn, T.logoIn + 1.7, e_expoOut);
  const lo = seg(t, T.logoOut, T.logoOut + 0.95, e_p3in);
  const push = 1 + 0.045 * seg(t, 0, T.logoOut + 1, E('sine.out'));
  let ls = (0.9 + 0.1 * pin) * push * (1 - 0.38 * lo);
  const lblur = (1 - pin) * 26 + lo * 16;
  el.logoA.style.opacity = (pin * (1 - lo)).toFixed(4);
  el.logoA.style.transform = `translateY(${(-lo * 70).toFixed(2)}px) scale(${ls.toFixed(4)})`;
  el.logoA.style.filter = lblur > 0.15 ? `blur(${lblur.toFixed(2)}px)` : 'none';
  el.logoA.style.display = (t > T.logoOut + 1.1) ? 'none' : 'block';
  const sw = seg(t, T.sweep, T.sweep + 1.4, e_sine);
  setSweep(el.logoA.querySelector('.sweep'), sw);
  el.glow.style.opacity = (0.9 * pin * (1 - lo) * (0.8 + 0.2 * Math.sin(t * 2))).toFixed(3);

  /* --- NAVIGATEUR --- */
  const pe = seg(t, T.browserIn, T.browserIn + 1.6, e_expoOut);
  const cam = camAt(t);
  el.cam.style.transform = `translate(${cam.x.toFixed(2)}px,${cam.y.toFixed(2)}px) scale(${cam.s.toFixed(5)})`;

  // profondeur quand la messagerie passe devant
  const dOpen = seg(t, T.mailOpen, T.mailOpenEnd, e_p3out);
  const dClose = seg(t, T.mailOut, T.mailOutEnd, e_p3io);
  const depth = dOpen * (1 - dClose * 0.85);
  // outro
  const ou = seg(t, T.outroLogo - 0.3, T.outroLogo + 1.6, e_p3io);
  const bScale = (0.86 + 0.14 * pe) * (1 - 0.06 * depth) * (1 - 0.10 * ou);
  const bBlur = (1 - pe) * 10 + depth * 13 + ou * 9;
  el.browser.style.transformOrigin = '50% 100%';
  el.browser.style.transform = `translateY(${((1 - pe) * 230).toFixed(2)}px) rotateX(${((1 - pe) * 26).toFixed(2)}deg) scale(${bScale.toFixed(4)})`;
  el.browser.style.opacity = (Math.pow(pe, 0.6) * (1 - 0.85 * ou)).toFixed(4);
  el.browser.style.filter = `blur(${bBlur.toFixed(2)}px) brightness(${(1 - 0.05 * depth).toFixed(3)})`;

  // bande de captures (flou directionnel proportionnel à la vitesse)
  const pos = scrollPos(t), pos2 = scrollPos(t - 1 / 240);
  const vel = Math.abs(pos - pos2) * 240 * 844 * SPEED; // px/s (vidéo)
  strip.style.transform = `translate3d(0,${(-pos * 844).toFixed(2)}px,0)`;
  const mb = Math.min(22, vel / 120);
  if (mb > 0.4) { mbg.setAttribute('stdDeviation', `0 ${mb.toFixed(2)}`); strip.style.filter = 'url(#mb)'; } else strip.style.filter = 'none';
  // petite parallaxe interne : l'image principale se décale légèrement par rapport au cadre pendant le mouvement
  const imgs = strip.querySelectorAll('img');
  const lead = pos - Math.round(pos);
  imgs.forEach((im, i) => { im.style.transform = `translateY(${((i - pos) * -0 + (pos - i) * 18 * Math.max(-1, Math.min(1, (pos - i)))).toFixed(2)}px) scale(1.012)`; });

  // transition vers la page contact
  const w = seg(t, T.waveStart, T.waveEnd, e_p2io);
  if (t < T.waveStart - 0.1) { el.contact.style.visibility = 'hidden'; }
  else {
    el.contact.style.visibility = 'visible';
    el.contact.style.clipPath = w >= 1 ? 'none' : waveClip(w, t);
    const cs = 1.14 - 0.14 * seg(t, T.waveStart, T.waveEnd + 1.6, E('power2.out'));
    el.contactImg.style.transform = `scale(${cs.toFixed(4)})`;
    el.flash.style.opacity = (Math.sin(Math.PI * clamp(w * 1.1)) * 0.9).toFixed(3);
    strip.style.opacity = (1 - 0.6 * w).toFixed(3);
  }

  // survol + clic sur l'adresse
  const hov = seg(t, T.cursorAtEmail - 0.1, T.cursorAtEmail + 0.35, e_p3out);
  const clk = seg(t, T.click1, T.click1 + 0.5, e_p3out);
  el.eGlow.style.background = `rgba(255,255,255,${(0.07 * hov + 0.12 * (1 - clk) * (t >= T.click1 ? 1 : 0)).toFixed(3)})`;
  el.eGlow.style.boxShadow = `0 0 ${(40 * hov).toFixed(1)}px rgba(255,255,255,${(0.10 * hov).toFixed(3)}), inset 0 0 0 1px rgba(255,255,255,${(0.16 * hov).toFixed(3)})`;
  el.eGlow.style.backdropFilter = `blur(${(3 * hov).toFixed(1)}px)`;
  el.eHit.style.borderBottomColor = `rgba(255,255,255,${(0.85 * hov).toFixed(3)})`;

  /* --- COMPOSITION --- */
  const co = seg(t, T.mailOpen, T.mailOpenEnd, e_expoOut);
  const sd1 = seg(t, T.sendClick, T.sendClick + 0.45, e_p3in);
  const sd2 = seg(t, T.sendClick + 0.3, T.sendEnd, e_p3in);
  let cScale = (0.88 + 0.12 * co) * (1 - 0.05 * sd1) * (1 - 0.42 * sd2);
  let cy = (1 - co) * 70 + Math.sin(t * 1.2) * 3 * co - sd2 * 430;
  let cx = sd2 * 360;
  const cOp = co * (1 - clamp((sd2 - 0.55) / 0.45));
  const cBlur = (1 - co) * 16 + sd2 * 8;
  el.compose.style.opacity = cOp.toFixed(4);
  el.compose.style.transform = `translate(${cx.toFixed(2)}px,${cy.toFixed(2)}px) rotateX(${((1 - co) * 10).toFixed(2)}deg) rotate(${(-sd2 * 7).toFixed(2)}deg) scale(${cScale.toFixed(4)})`;
  el.compose.style.filter = cBlur > 0.2 ? `blur(${cBlur.toFixed(2)}px)` : 'none';
  el.compose.style.visibility = cOp <= 0.001 ? 'hidden' : 'visible';

  // textes tapés
  const sN = typedCount(SUBJ, seg(t, T.subjType, T.subjTypeEnd));
  const bN = typedCount(BODY, seg(t, T.bodyType, T.bodyTypeEnd));
  const typingS = t >= T.subjType && t < T.subjTypeEnd + 0.15, typingB = t >= T.bodyType && t < T.bodyTypeEnd + 0.15;
  const blink = ((t * 1.15) % 1) < 0.58;
  const caret = '<span class="caret"></span>';
  const subjFocus = t >= T.subjClick && t < T.bodyClick, bodyFocus = t >= T.bodyClick && t < T.sendClick;
  el.subj.innerHTML = esc(C.subject.slice(0, sN)) + ((subjFocus && (typingS || blink)) ? caret : '');
  el.cTitle.textContent = sN > 0 ? C.subject.slice(0, sN) : 'Nouveau message';
  el.body.innerHTML = esc(C.body.slice(0, bN)) + ((bodyFocus && (typingB || blink)) ? caret : '');
  const flds = el.compose.querySelectorAll('.fld');
  flds[1].style.background = subjFocus ? 'linear-gradient(90deg,rgba(90,150,255,.14),transparent 70%)' : 'transparent';
  el.body.style.boxShadow = bodyFocus ? 'inset 0 2px 0 rgba(90,150,255,.35)' : 'none';
  // bouton d'envoi
  const press = seg(t, T.sendClick - 0.04, T.sendClick + 0.06) * (1 - seg(t, T.sendClick + 0.06, T.sendClick + 0.3));
  const near = seg(t, T.sendMove + 0.2, T.sendClick - 0.05, e_p2io);
  el.sendBtn.style.transform = `scale(${(1 + 0.04 * near - 0.07 * press).toFixed(4)})`;
  el.sendBtn.style.boxShadow = `0 ${6 + 8 * near}px ${18 + 14 * near}px rgba(46,125,240,${0.45 + 0.25 * near}),inset 0 1px 0 rgba(255,255,255,.35)`;

  // avion en papier
  const pk = seg(t, T.sendClick + 0.28, T.sendEnd + 0.2, e_p3in);
  if (pk > 0 && pk < 1) {
    const x0 = 1460, y0 = 140, x1 = 2150, y1 = -220;
    const px = lerp(x0, x1, pk), py = lerp(y0, y1, pk) - Math.sin(Math.PI * pk) * 90;
    const sc = lerp(0.7, 1.35, pk);
    el.plane.style.opacity = Math.min(1, pk * 6).toFixed(3);
    el.plane.style.transform = `translate(${px - 45}px,${py - 45}px) rotate(${(-28 + pk * -6).toFixed(1)}deg) scale(${sc.toFixed(3)})`;
    el.plane.style.filter = `drop-shadow(0 0 18px rgba(120,170,255,.9)) blur(${(pk * 2.5).toFixed(2)}px)`;
  } else el.plane.style.opacity = 0;

  /* --- NOTIFICATION --- */
  const ni = seg(t, T.notifIn, T.notifIn + 1.0, e_back);
  const nOut = seg(t, T.notifClick + 0.12, T.notifClick + 0.55, e_p3in);
  const nPress = seg(t, T.notifClick - 0.04, T.notifClick + 0.08) * (1 - seg(t, T.notifClick + 0.08, T.notifClick + 0.3));
  el.notif.style.opacity = (clamp(ni * 1.4) * (1 - nOut)).toFixed(4);
  el.notif.style.transform = `translate(${((1 - ni) * 620).toFixed(1)}px,${(-nOut * 14).toFixed(1)}px) scale(${((0.94 + 0.06 * ni) * (1 - 0.03 * nPress) * (1 - 0.1 * nOut)).toFixed(4)})`;
  el.notif.style.visibility = (t < T.notifIn - 0.05 || nOut >= 1) ? 'hidden' : 'visible';

  /* --- MAIL PRINCIPAL / RÉPONSE --- */
  const mo = seg(t, T.mainOpen, T.mainOpenEnd, e_expoOut);
  const mc = seg(t, T.mailOut, T.mailOutEnd, e_p3io);
  el.main.style.transformOrigin = '88% 6%';
  el.main.style.opacity = (clamp(mo * 1.6) * (1 - clamp(mc * 1.15))).toFixed(4);
  el.main.style.transform = `translate(0,${(mc * 40).toFixed(2)}px) scale(${((0.42 + 0.58 * mo) * (1 - 0.14 * mc)).toFixed(4)}) rotateX(${(mc * 8).toFixed(2)}deg)`;
  const mBlur = (1 - mo) * 18 + mc * 16;
  el.main.style.filter = mBlur > 0.2 ? `blur(${mBlur.toFixed(2)}px)` : 'none';
  el.main.style.visibility = (mo <= 0 || mc >= 1) ? 'hidden' : 'visible';
  const nP = rPars.length;
  rPars.forEach((p, k) => {
    const a = T.readStart + (k / nP) * (T.readEnd - T.readStart), r = seg(t, a, a + 0.7, e_p3out);
    p.style.opacity = r.toFixed(3); p.style.transform = `translateY(${((1 - r) * 16).toFixed(2)}px)`;
    p.style.filter = r < 1 ? `blur(${((1 - r) * 8).toFixed(2)}px)` : 'none';
  });
  $('mReply').style.opacity = seg(t, T.mainOpen + 0.1, T.mainOpen + 0.7);

  /* --- fond sombre derrière les fenêtres --- */
  el.dim.style.background = `rgba(246,247,250,${(0.42 * depth + 0.25 * ou).toFixed(3)})`;

  /* --- OUTRO --- */
  const oi = seg(t, T.outroLogo, T.outroLogo + 1.9, e_expoOut);
  const osw = seg(t, T.outroLogo + 0.9, T.outroLogo + 2.3, e_p3io);
  const breathe = 1 + 0.012 * Math.sin(Math.max(0, t - T.outroLogo - 1.5) * 1.4);
  const fin = seg(t, C.DURATION - 0.7, C.DURATION, E('sine.inOut'));
  el.logoB.style.opacity = (oi * (1 - fin)).toFixed(4);
  el.logoB.style.transform = `scale(${((1.07 - 0.07 * oi + 0.03 * seg(t, T.outroLogo, C.DURATION)) * breathe * 0.82).toFixed(4)})`;
  el.logoB.style.filter = (1 - oi) * 24 > 0.15 ? `blur(${((1 - oi) * 24).toFixed(2)}px)` : 'none';
  el.logoB.style.display = t < T.outroLogo - 0.1 ? 'none' : 'block';
  setSweep(el.logoB.querySelector('.sweep'), osw);
  if (t >= T.outroLogo - 0.1) el.glow.style.opacity = (0.9 * oi * (1 - fin) * (0.85 + 0.15 * Math.sin(t * 1.6))).toFixed(3);

  /* --- curseur + clics --- */
  const [cxp, cyp] = cursorAt(t);
  const cvis = seg(t, T.cursorShow - 0.35, T.cursorShow + 0.2) * (1 - seg(t, T.notifClick + 0.7, T.notifClick + 1.2));
  const idle = t > T.bodyClick && t < T.sendMove ? Math.sin(t * 0.8) * 3 : 0;
  cursor.style.opacity = cvis.toFixed(3);
  const clickNow = CLICKS.some(c => t >= c - 0.05 && t < c + 0.14);
  cursor.style.transform = `translate(${(cxp + idle).toFixed(2)}px,${(cyp + idle * 0.6).toFixed(2)}px) scale(${clickNow ? 0.86 : 1})`;
  CLICKS.forEach((c, i) => {
    const r = RIPPLES[i], k = seg(t, c, c + 0.75, e_p3out);
    const pt = CP.find(p => p[0] === c) || CP[0];
    r.style.left = pt[1] + 'px'; r.style.top = pt[2] + 'px';
    r.style.opacity = (k > 0 && k < 1 ? (1 - k) * 0.95 : 0).toFixed(3);
    r.style.transform = `scale(${(1 + k * 3.2).toFixed(3)})`;
  });
}

window.__render = render;
window.seek = vt => { SPEED = (warp(vt + 1/480) - warp(vt)) * 480; render(warp(vt)); };
window.__ready = async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
  render(0);
};
render(0);
})();
