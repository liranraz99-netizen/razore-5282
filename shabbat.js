/* shabbat.js – "שבת שלום" overlay. Self-contained, no external requests.
   Shabbat window (Asia/Jerusalem): Friday sunset − 40 min until Saturday sunset + 40 min.
   Sunset: NOAA solar algorithm for Jerusalem (31.778N, 35.235E). Test: ?shabbat-test=1 */
(function () {
  'use strict';
  var LAT = 31.778, LON = 35.235, TZ = 'Asia/Jerusalem';
  var rad = Math.PI / 180, deg = 180 / Math.PI;

  // Sunset in minutes after 00:00 UTC for a calendar date (NOAA algorithm).
  function sunsetUTC(y, m, d) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    var jdn = d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
    var t = (jdn - LON / 360 - 2451545) / 36525; // around local solar noon
    var L0 = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360;
    var M = 357.52911 + t * (35999.05029 - 0.0001537 * t);
    var e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
    var C = Math.sin(M * rad) * (1.914602 - t * (0.004817 + 0.000014 * t)) +
            Math.sin(2 * M * rad) * (0.019993 - 0.000101 * t) + Math.sin(3 * M * rad) * 0.000289;
    var om = 125.04 - 1934.136 * t;
    var lam = L0 + C - 0.00569 - 0.00478 * Math.sin(om * rad);
    var eps0 = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60;
    var eps = eps0 + 0.00256 * Math.cos(om * rad);
    var decl = Math.asin(Math.sin(eps * rad) * Math.sin(lam * rad));
    var yv = Math.pow(Math.tan(eps * rad / 2), 2);
    var eot = 4 * deg * (yv * Math.sin(2 * L0 * rad) - 2 * e * Math.sin(M * rad) +
              4 * e * yv * Math.sin(M * rad) * Math.cos(2 * L0 * rad) -
              0.5 * yv * yv * Math.sin(4 * L0 * rad) - 1.25 * e * e * Math.sin(2 * M * rad));
    var ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(decl)) -
             Math.tan(LAT * rad) * Math.tan(decl)) * deg;
    return 720 - 4 * LON - eot + 4 * ha;
  }

  // Jerusalem wall-clock parts for an instant, via Intl.
  function jlm(date) {
    var p = {}, parts = new Intl.DateTimeFormat('en-US', {
      timeZone: TZ, hourCycle: 'h23', weekday: 'short',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'
    }).formatToParts(date);
    for (var i = 0; i < parts.length; i++) p[parts[i].type] = parts[i].value;
    var y = +p.year, m = +p.month, d = +p.day, h = +p.hour % 24, mi = +p.minute;
    var off = Math.round((Date.UTC(y, m - 1, d, h, mi) - Math.floor(date.getTime() / 60000) * 60000) / 60000);
    return { y: y, m: m, d: d, wd: p.weekday, min: h * 60 + mi, off: off };
  }

  function sunsetLocal(date) { var j = jlm(date); return { j: j, ss: sunsetUTC(j.y, j.m, j.d) + j.off }; }

  function isShabbat(date) {
    var s = sunsetLocal(date || new Date());
    if (s.j.wd === 'Fri') return s.j.min >= s.ss - 40;
    if (s.j.wd === 'Sat') return s.j.min < s.ss + 40;
    return false;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { isShabbat: isShabbat, sunsetLocal: sunsetLocal };
  if (typeof document === 'undefined') return;

  var me = document.currentScript || document.querySelector('script[src*="shabbat.js"]');
  var bg = (me && me.getAttribute('data-bg')) || '#1D2421';
  var name = (me && me.getAttribute('data-name')) || document.title.split(/[|·–]/)[0].trim();
  var test = /[?&]shabbat-test=1(&|$)/.test(location.search);
  var box = null, prevOverflow = '', inerted = [];

  function show() {
    if (box) return;
    box = document.createElement('div');
    box.id = 'shabbat-overlay';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'shabbat-title');
    box.setAttribute('aria-describedby', 'shabbat-desc');
    box.setAttribute('lang', 'he');
    box.setAttribute('dir', 'rtl');
    box.tabIndex = -1;
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;' +
      'align-items:center;justify-content:center;gap:1rem;padding:2rem 1.25rem;box-sizing:border-box;' +
      'background:' + bg + ';color:#fff;text-align:center;font-family:Heebo,Assistant,Rubik,Arial,sans-serif;outline:none;';
    var h = document.createElement('h2');
    h.id = 'shabbat-title';
    h.textContent = 'שבת שלום';
    h.style.cssText = 'margin:0;font-size:clamp(2.5rem,9vw,4.5rem);font-weight:700;line-height:1.15;color:#fff;';
    var p = document.createElement('p');
    p.id = 'shabbat-desc';
    p.textContent = 'האתר שב לפעילות במוצאי שבת.';
    p.style.cssText = 'margin:0;font-size:clamp(1.125rem,3.5vw,1.5rem);line-height:1.6;color:#fff;';
    var n = document.createElement('p');
    n.textContent = name;
    n.style.cssText = 'margin:.5rem 0 0;padding-top:1rem;border-top:2px solid rgba(255,255,255,.6);font-size:1.125rem;color:#fff;';
    box.appendChild(h); box.appendChild(p); box.appendChild(n);
    var kids = document.body.children;
    for (var i = 0; i < kids.length; i++) {
      if (!kids[i].hasAttribute('inert') && kids[i].tagName !== 'SCRIPT') { kids[i].setAttribute('inert', ''); inerted.push(kids[i]); }
    }
    document.body.appendChild(box);
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    try { box.focus({ preventScroll: true }); } catch (e) { box.focus(); }
  }

  function hide() {
    if (!box) return;
    box.parentNode.removeChild(box); box = null;
    for (var i = 0; i < inerted.length; i++) inerted[i].removeAttribute('inert');
    inerted = [];
    document.body.style.overflow = prevOverflow;
  }

  function check() { (test || isShabbat(new Date())) ? show() : hide(); }

  function start() { check(); setInterval(check, 60000); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
