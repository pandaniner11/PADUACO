/* Padua Co seasonal theme.
 * Christmas: Dec 1 to Dec 30 (falling snow + Santa hat on the logo).
 * New Year: Dec 31 to Jan 2 (fireworks + a "Happy New Year" tag on the logo).
 * Dates use Puerto Rico time (UTC-4, no daylight saving). Off the rest of the year.
 * Preview any look with ?theme=christmas, ?theme=newyeareve, ?theme=newyear or ?theme=off.
 * Original CSS/SVG/canvas art. No external requests. Never blocks clicks.
 */
(function () {
  'use strict';

  // ---- Which theme today ----
  function prNow() {
    var d = new Date(Date.now() - 4 * 3600 * 1000); // Puerto Rico = UTC-4 all year
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, day: d.getUTCDate() };
  }
  function pick() {
    var forced = null;
    try { forced = new URLSearchParams(location.search).get('theme'); } catch (e) {}
    var t = prNow();
    if (forced === 'off') return null;
    if (forced === 'christmas') return { kind: 'christmas' };
    if (forced === 'newyeareve') return { kind: 'newyear', eve: true, year: t.m === 12 ? t.y + 1 : t.y };
    if (forced === 'newyear') return { kind: 'newyear', eve: false, year: t.m === 12 ? t.y + 1 : t.y };
    if (t.m === 12 && t.day <= 30) return { kind: 'christmas' };
    if (t.m === 12 && t.day === 31) return { kind: 'newyear', eve: true, year: t.y + 1 };
    if (t.m === 1 && t.day <= 2) return { kind: 'newyear', eve: false, year: t.y };
    return null;
  }

  var theme = pick();
  if (!theme) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var path = location.pathname.replace(/\.html$/, '');
  // Pages with forms get a lighter effect that stays near the top of the screen.
  var formPage = /\/(review|calculator|checklist)$/.test(path);
  var small = window.innerWidth < 700;

  // ---- Styles ----
  var css = '' +
    '.pc-logo-wrap{position:relative;display:inline-block;line-height:0}' +
    '.pc-hat{position:absolute;pointer-events:none;width:46%;max-width:none;left:-9%;top:-30%;' +
      'transform:rotate(-24deg);transform-origin:50% 100%;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}' +
    '.pc-ny{position:absolute;pointer-events:none;right:-6px;top:-13px;transform:rotate(-5deg);' +
      'background:linear-gradient(135deg,#D9B53A,#B59410);color:#181818;font:700 10px/1 Georgia,"Times New Roman",serif;' +
      'letter-spacing:.04em;white-space:nowrap;padding:4px 8px;border-radius:999px;' +
      'box-shadow:0 2px 6px rgba(0,0,0,.35)}' +
    '.pc-hat svg{display:block;width:100%;height:auto}' +
    '.pc-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000}' +
    '@media (max-width:480px){.pc-ny{font-size:9px;padding:3px 6px;top:-11px}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // ---- Logo decoration ----
  var HAT_SVG = '<svg viewBox="0 0 64 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M8 44 C14 26 26 8 44 6 C52 5 58 10 60 18 C56 14 50 13 46 16 C40 22 44 34 52 44 Z" fill="#C8102E"/>' +
    '<path d="M44 6 C52 5 58 10 60 18 C56 14 50 13 46 16 C45 13 44 9 44 6 Z" fill="#9E0B23"/>' +
    '<circle cx="58" cy="22" r="6" fill="#FFFFFF"/>' +
    '<rect x="3" y="40" width="54" height="12" rx="6" fill="#FFFFFF"/>' +
    '<rect x="3" y="46" width="54" height="6" rx="3" fill="#E9E4DA"/>' +
    '</svg>';

  function decorateLogo() {
    var img = document.querySelector('nav img[src*="logo-white"]');
    if (!img || img.parentNode.classList.contains('pc-logo-wrap')) return;
    var wrap = document.createElement('span');
    wrap.className = 'pc-logo-wrap';
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    if (theme.kind === 'christmas') {
      // Width is relative to the logo's height-based circle (the round seal on the left).
      var hat = document.createElement('span');
      hat.className = 'pc-hat';
      hat.innerHTML = HAT_SVG;
      wrap.appendChild(hat);
      var size = function () {
        var h = img.getBoundingClientRect().height || 36;
        hat.style.width = (h * 0.95) + 'px';
        hat.style.left = (-h * 0.22) + 'px';
        hat.style.top = (-h * 0.42) + 'px';
      };
      if (img.complete) size(); else img.addEventListener('load', size);
      window.addEventListener('resize', size);
    } else {
      var tag = document.createElement('span');
      tag.className = 'pc-ny';
      tag.textContent = theme.eve ? "Happy New Year's Eve!" : 'Happy New Year ' + theme.year + '!';
      wrap.appendChild(tag);
    }
  }

  // ---- Canvas effects ----
  function makeCanvas() {
    var c = document.createElement('canvas');
    c.className = 'pc-fx';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    function fit() {
      c.width = Math.round(window.innerWidth * dpr);
      c.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    fit();
    window.addEventListener('resize', fit);
    return { c: c, ctx: ctx };
  }

  function snow() {
    var k = makeCanvas(), ctx = k.ctx;
    var n = small ? 35 : 80;
    if (formPage) n = Math.round(n * 0.5);
    var flakes = [];
    function flake(top) {
      var W = window.innerWidth, H = window.innerHeight;
      return {
        x: Math.random() * W,
        y: top ? -10 : Math.random() * H,
        r: 1 + Math.random() * 2.6,
        vy: 0.35 + Math.random() * 0.9,
        sway: Math.random() * Math.PI * 2,
        a: 0.55 + Math.random() * 0.4
      };
    }
    for (var i = 0; i < n; i++) flakes.push(flake(false));
    function frame() {
      var W = window.innerWidth, H = window.innerHeight;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += 0.012;
        f.y += f.vy;
        f.x += Math.sin(f.sway) * 0.45;
        if (f.y > H + 10) flakes[i] = f = flake(true);
        // faint outline so flakes still show on light sections
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r + 0.8, 0, 6.2832);
        ctx.fillStyle = 'rgba(90,110,130,' + (f.a * 0.25) + ')';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')';
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function fireworks() {
    var k = makeCanvas(), ctx = k.ctx;
    var COLORS = ['#D9B53A', '#F5E6A8', '#FF5A5F', '#5AC8FA', '#7CFC9A', '#FFFFFF', '#C77DFF'];
    var rockets = [], sparks = [];
    var maxH = formPage ? 0.35 : 0.55; // bursts stay in the upper part of the screen
    var gap = formPage ? 2600 : (small ? 1700 : 1100);
    var last = 0;
    function launch() {
      var W = window.innerWidth, H = window.innerHeight;
      rockets.push({
        x: W * (0.12 + Math.random() * 0.76),
        y: H + 5,
        ty: H * (0.08 + Math.random() * (maxH - 0.08)),
        vy: -(H / 75) - Math.random() * 2,
        color: COLORS[(Math.random() * COLORS.length) | 0]
      });
    }
    function burst(r) {
      var count = small ? 28 : 46;
      for (var i = 0; i < count; i++) {
        var ang = (i / count) * 6.2832 + Math.random() * 0.2;
        var sp = 1.2 + Math.random() * 2.4;
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, color: Math.random() < 0.2 ? '#FFFFFF' : r.color });
      }
    }
    function frame(t) {
      var W = window.innerWidth, H = window.innerHeight;
      if (!document.hidden && t - last > gap) { launch(); last = t; }
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i];
        r.y += r.vy;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.6, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,240,200,.9)';
        ctx.fill();
        if (r.y <= r.ty) { burst(r); rockets.splice(i, 1); }
      }
      for (var j = sparks.length - 1; j >= 0; j--) {
        var s = sparks[j];
        s.vx *= 0.975; s.vy = s.vy * 0.975 + 0.035;
        s.x += s.vx; s.y += s.vy;
        s.life -= 0.013;
        if (s.life <= 0) { sparks.splice(j, 1); continue; }
        ctx.globalAlpha = Math.max(s.life, 0) * 0.9;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.8, 0, 6.2832);
        ctx.fillStyle = s.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function start() {
    decorateLogo();
    if (reduce) return; // keep the logo touch, skip the motion
    if (theme.kind === 'christmas') snow(); else fireworks();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
