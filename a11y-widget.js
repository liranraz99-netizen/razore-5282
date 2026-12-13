/*! a11y-widget.js v1.0 — Razore Group accessibility menu (self-contained, no external requests, no tracking).
 * Based on the sheco.co.il widget, upgraded for IS 5568 / WCAG 2.1-2.2 AA.
 * Usage: <script src="a11y-widget.js" defer data-statement="accessibility.html"></script>
 * Preferences are stored only in this browser (localStorage key "a11yw-prefs").
 * Styles are applied through constructable stylesheets (CSSOM), so it works under a strict CSP (style-src 'self').
 */
(function () {
  'use strict';
  if (window.__a11yw) return; window.__a11yw = 1;
  var doc = document, root = doc.documentElement;
  var me = doc.currentScript || doc.querySelector('script[src*="a11y-widget"]');
  var KEY = 'a11yw-prefs';
  var STEPS = [0.9, 1, 1.1, 1.2, 1.35, 1.5]; // font level -1..4 (index = level + 1)
  var TOGGLES = ['contrast', 'links', 'headings', 'font', 'spacing', 'cursor', 'motion'];
  var T = {
    he: { open: 'תפריט נגישות', title: 'נגישות', close: 'סגירת תפריט הנגישות', up: 'הגדלת טקסט', down: 'הקטנת טקסט', size: 'גודל טקסט', contrast: 'ניגודיות גבוהה', links: 'הדגשת קישורים', headings: 'הדגשת כותרות', font: 'גופן קריא', spacing: 'ריווח שורות ואותיות', cursor: 'סמן עכבר גדול', motion: 'עצירת אנימציות', reset: 'איפוס', statement: 'הצהרת נגישות', saved: 'ההעדפות נשמרות בדפדפן שלך בלבד.', resetDone: 'ההגדרות אופסו' },
    en: { open: 'Accessibility menu', title: 'Accessibility', close: 'Close accessibility menu', up: 'Larger text', down: 'Smaller text', size: 'Text size', contrast: 'High contrast', links: 'Highlight links', headings: 'Highlight headings', font: 'Readable font', spacing: 'Line and letter spacing', cursor: 'Large cursor', motion: 'Stop animations', reset: 'Reset', statement: 'Accessibility statement', saved: 'Preferences are saved in your browser only.', resetDone: 'Settings were reset' },
    ru: { open: 'Меню доступности', title: 'Доступность', close: 'Закрыть меню доступности', up: 'Увеличить текст', down: 'Уменьшить текст', size: 'Размер текста', contrast: 'Высокая контрастность', links: 'Выделить ссылки', headings: 'Выделить заголовки', font: 'Удобочитаемый шрифт', spacing: 'Межстрочный интервал', cursor: 'Крупный курсор', motion: 'Остановить анимацию', reset: 'Сбросить', statement: 'Заявление о доступности', saved: 'Настройки хранятся только в вашем браузере.', resetDone: 'Настройки сброшены' },
    fr: { open: 'Menu d’accessibilité', title: 'Accessibilité', close: 'Fermer le menu d’accessibilité', up: 'Agrandir le texte', down: 'Réduire le texte', size: 'Taille du texte', contrast: 'Contraste élevé', links: 'Souligner les liens', headings: 'Souligner les titres', font: 'Police lisible', spacing: 'Espacement du texte', cursor: 'Grand curseur', motion: 'Arrêter les animations', reset: 'Réinitialiser', statement: 'Déclaration d’accessibilité', saved: 'Vos préférences restent dans votre navigateur.', resetDone: 'Réglages réinitialisés' },
    de: { open: 'Menü Barrierefreiheit', title: 'Barrierefreiheit', close: 'Menü Barrierefreiheit schließen', up: 'Text vergrößern', down: 'Text verkleinern', size: 'Textgröße', contrast: 'Hoher Kontrast', links: 'Links hervorheben', headings: 'Überschriften hervorheben', font: 'Lesbare Schrift', spacing: 'Zeilen- und Zeichenabstand', cursor: 'Großer Mauszeiger', motion: 'Animationen stoppen', reset: 'Zurücksetzen', statement: 'Erklärung zur Barrierefreiheit', saved: 'Einstellungen werden nur in Ihrem Browser gespeichert.', resetDone: 'Einstellungen zurückgesetzt' },
    ar: { open: 'قائمة إمكانية الوصول', title: 'إمكانية الوصول', close: 'إغلاق القائمة', up: 'تكبير النص', down: 'تصغير النص', size: 'حجم النص', contrast: 'تباين عالٍ', links: 'إبراز الروابط', headings: 'إبراز العناوين', font: 'خط مقروء', spacing: 'تباعد الأسطر', cursor: 'مؤشر كبير', motion: 'إيقاف الحركة', reset: 'إعادة الضبط', statement: 'بيان إمكانية الوصول', saved: 'تُحفظ التفضيلات في متصفحك فقط.', resetDone: 'تمت إعادة الضبط' }
  };
  var ICONS = {
    up: '<path d="M4 18 8.5 6h1L14 18M5.6 14h6.8M17 9V3M14 6h6"/>',
    down: '<path d="M4 18 8.5 6h1L14 18M5.6 14h6.8M14 6h6"/>',
    contrast: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',
    links: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    headings: '<path d="M5 4v16M15 4v16M5 12h10M19 8v12"/>',
    font: '<path d="M5 20 10 4h1l5 16M7 14h7M17 20h3"/>',
    spacing: '<path d="M10 6h10M10 12h10M10 18h10M5 4v16M3 6l2-2 2 2M3 18l2 2 2-2"/>',
    cursor: '<path d="M6 3l12 9-5.5 1.2L15 20l-2.6 1.2-2.6-6.6L6 18z"/>',
    motion: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    reset: '<path d="M4 4v6h6M4.6 15a8 8 0 1 0 1.9-8.3L4 10"/>',
    statement: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>'
  };
  function svg(name, cls) { return '<svg class="' + (cls || 'ic') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>'; }

  /* ---------- preferences ---------- */
  function load() { var p = null; try { p = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} p = p && typeof p === 'object' ? p : {}; p.size = Math.max(-1, Math.min(4, +p.size || 0)); TOGGLES.forEach(function (k) { p[k] = !!p[k]; }); return p; }
  function save() { try { var any = state.size !== 0 || TOGGLES.some(function (k) { return state[k]; }); if (any) localStorage.setItem(KEY, JSON.stringify(state)); else localStorage.removeItem(KEY); } catch (e) {} }
  var state = load();

  /* ---------- page stylesheet (applied to the site, outside the widget) ---------- */
  var HOST = 'a11yw-host';
  var NOT = ':not(#' + HOST + ')';
  var NOT2 = NOT + ':not(#a11yw-x)'; // extra id weight so specific rules beat the generic contrast rule
  var CUR = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2740%27 height=%2740%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M4 2l15 11.3-6.8 1.4 3.9 7.3-3.2 1.5-3.8-7.4L4 21z%27 fill=%27%23000%27 stroke=%27%23fff%27 stroke-width=%271.6%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") 4 2, auto';
  var pageCss = [
    STEPS.map(function (z, i) { return i === 1 ? '' : 'html.a11yw-fs' + (i - 1) + ' body>*' + NOT + '{zoom:' + z + '}'; }).join(''),
    'html.a11yw-contrast,html.a11yw-contrast body{background:#000!important;color:#fff!important}',
    'html.a11yw-contrast body *' + NOT + ':not(svg):not(svg *):not(img):not(video):not(picture):not(canvas){background-color:#000!important;background-image:none!important;color:#fff!important;border-color:#fff!important;text-shadow:none!important;box-shadow:none!important}',
    'html.a11yw-contrast body a' + NOT2 + ',html.a11yw-contrast body a *' + NOT2 + ':not(svg):not(svg *){color:#ffe600!important}',
    'html.a11yw-contrast body :is(button,input,select,textarea)' + NOT2 + '{border:1px solid #fff!important}',
    'html.a11yw-contrast body ::placeholder{color:#d0d0d0!important;opacity:1}',
    'html.a11yw-contrast body :focus-visible{outline:3px solid #ffe600!important;outline-offset:2px!important}',
    'html.a11yw-links body a' + NOT2 + ':not(#a11yw-y){text-decoration:underline!important;text-decoration-thickness:2px!important;text-underline-offset:3px!important;background-color:#ffe600!important;color:#000!important;outline:1px solid #000!important}',
    'html.a11yw-links body a *' + NOT2 + ':not(#a11yw-y):not(svg):not(svg *){color:#000!important}',
    'html.a11yw-headings body :is(h1,h2,h3,h4,h5,h6,[role=heading]){outline:2px dashed currentColor!important;outline-offset:4px!important;text-decoration:underline!important;text-decoration-thickness:2px!important;text-underline-offset:5px!important}',
    'html.a11yw-font body *' + NOT + ':not(svg):not(svg *):not(code):not(pre):not(kbd){font-family:Arial,"Helvetica Neue",Helvetica,"Segoe UI",Tahoma,sans-serif!important}',
    'html.a11yw-spacing body *' + NOT + ':not(svg):not(svg *){line-height:1.8!important;letter-spacing:.06em!important;word-spacing:.16em!important}',
    'html.a11yw-spacing body p{margin-block-end:1.5em!important}',
    'html.a11yw-cursor,html.a11yw-cursor body *' + NOT + '{cursor:' + CUR + '!important}',
    'html.a11yw-motion *,html.a11yw-motion *::before,html.a11yw-motion *::after{animation-duration:.001ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001ms!important;transition-delay:0s!important;scroll-behavior:auto!important}',
    'body.menu-open #' + HOST + ',body.nav-open #' + HOST + ',html.nav-open #' + HOST + '{display:none!important}',
    '@media print{#' + HOST + '{display:none!important}}'
  ].join('\n');

  /* ---------- widget stylesheet (inside the shadow root) ---------- */
  var C = { bg: '#0B3D91', fg: '#FFFFFF', ink: '#14171F', muted: '#3D4452', line: '#8A93A3', soft: '#EEF3FC', on: '#0B3D91', focus: '#0B3D91' };
  var widgetCss = [
    ':host{all:initial;position:fixed;z-index:2147483000;bottom:var(--a11yw-b,20px);inset-inline-end:var(--a11yw-s,20px);font-family:system-ui,-apple-system,"Segoe UI",Arial,"Noto Sans Hebrew",sans-serif;font-size:16px;line-height:1.4;color:' + C.ink + '}',
    '*,*::before,*::after{box-sizing:border-box}',
    '.fab{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;cursor:pointer;background:' + C.bg + ';color:' + C.fg + ';border:2px solid #fff;box-shadow:0 0 0 2px ' + C.bg + ',0 6px 18px rgba(0,0,0,.28);padding:0;margin:0;-webkit-tap-highlight-color:transparent}',
    '.fab svg{width:30px;height:30px}',
    '.fab:hover{background:#082C6B}',
    'button:focus-visible,a:focus-visible{outline:3px solid ' + C.focus + ';outline-offset:3px;box-shadow:0 0 0 6px #fff}',
    '.fab:focus-visible{outline:3px solid #FFBF47;outline-offset:3px;box-shadow:0 0 0 2px ' + C.bg + ',0 0 0 9px #000}',
    '.panel{position:absolute;bottom:68px;inset-inline-end:0;width:330px;max-width:calc(100vw - 24px);max-height:var(--a11yw-mh,70vh);overflow:auto;overscroll-behavior:contain;background:#fff;color:' + C.ink + ';border:1px solid ' + C.line + ';border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.28);padding:14px}',
    '.panel[hidden]{display:none}',
    '.hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}',
    'h2{font-size:18px;font-weight:700;margin:0;color:' + C.ink + '}',
    '.x{width:44px;height:44px;border-radius:10px;border:1px solid ' + C.line + ';background:#fff;color:' + C.ink + ';display:grid;place-items:center;cursor:pointer;padding:0;font:inherit}',
    '.x svg{width:20px;height:20px}',
    '.size{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}',
    '.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.opt{font:inherit;font-size:14.5px;font-weight:600;min-height:48px;min-width:44px;padding:8px 10px;display:flex;align-items:center;gap:8px;text-align:start;border:1px solid ' + C.line + ';border-radius:10px;background:#F7F8FA;color:' + C.ink + ';cursor:pointer;width:100%;line-height:1.25}',
    '.opt .ic{width:22px;height:22px;flex:none}',
    '.opt:hover{border-color:' + C.on + ';background:' + C.soft + '}',
    '.opt[aria-pressed="true"]{background:' + C.on + ';color:#fff;border-color:' + C.on + '}',
    '.opt[aria-pressed="true"]::after{content:"\\2713";margin-inline-start:auto;font-weight:800}',
    '.opt:disabled{opacity:1;color:' + C.muted + ';background:#ECEEF2;cursor:not-allowed}',
    '.status{font-size:14px;color:' + C.muted + ';margin:2px 0 8px;min-height:1.4em}',
    '.ft{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}',
    '.ft .opt{width:auto;flex:1 1 auto}',
    'a.opt{text-decoration:underline;text-underline-offset:3px;color:' + C.on + ';background:#fff}',
    'a.opt:hover{color:#082C6B}',
    '.note{font-size:13px;color:' + C.muted + ';margin:10px 0 0}',
    '@media (max-width:480px){:host{bottom:var(--a11yw-b,14px);inset-inline-end:var(--a11yw-s,12px)}.fab{width:50px;height:50px}.fab svg{width:27px;height:27px}.panel{bottom:60px;width:calc(100vw - 24px)}.opt{font-size:14px}}',
    '@media (prefers-reduced-motion:no-preference){.fab{transition:background-color .15s,transform .15s}.fab:active{transform:scale(.96)}.panel{animation:in .14s ease-out}@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}}',
    '@media (forced-colors:active){.fab,.opt,.x,.panel{border:2px solid ButtonText}.opt[aria-pressed="true"]{outline:3px solid Highlight}}'
  ].join('\n');

  function sheet(css) {
    try { var s = new CSSStyleSheet(); s.replaceSync(css); return s; } catch (e) { return null; }
  }
  function adopt(target, css, fallbackParent) {
    var s = sheet(css);
    if (s && 'adoptedStyleSheets' in target) { target.adoptedStyleSheets = target.adoptedStyleSheets.concat([s]); return; }
    var el = doc.createElement('style'); el.textContent = css; fallbackParent.appendChild(el); // fallback (requires style-src 'unsafe-inline')
  }

  /* ---------- apply ---------- */
  function apply() {
    for (var i = -1; i <= 4; i++) root.classList.toggle('a11yw-fs' + i, state.size === i && i !== 0);
    TOGGLES.forEach(function (k) { root.classList.toggle('a11yw-' + k, state[k]); });
    if (doc.body) doc.body.classList.toggle('a11y-motion', state.motion); // legacy hook used by sheco.co.il hero animation
    try { doc.dispatchEvent(new CustomEvent('sheco:motion', { detail: state.motion })); doc.dispatchEvent(new CustomEvent('a11yw:change', { detail: state })); } catch (e) {}
    if (state.motion) doc.querySelectorAll('video').forEach(function (v) { if (!v.paused) { v.dataset.a11ywPaused = '1'; try { v.pause(); } catch (e) {} } });
  }
  adopt(doc, pageCss, doc.head || root);
  apply();

  function lang() {
    var l = (root.getAttribute('lang') || 'he').toLowerCase().slice(0, 2);
    return T[l] ? l : (l === 'iw' ? 'he' : 'en');
  }
  function dirOf(l) { return l === 'he' || l === 'ar' ? 'rtl' : 'ltr'; }

  var host = null;
  function statementHref() {
    var s = me && me.getAttribute('data-statement');
    if (s) return s;
    var re = /הצהרת נגישות|accessibility statement|déclaration d.accessibilité|barrierefreiheit|доступност|إمكانية الوصول|נגישות$/i;
    var all = Array.prototype.filter.call(doc.querySelectorAll('a[href]'), function (x) { return !host || !host.contains(x); });
    var match = function (x) { return re.test((x.textContent || '').trim()) || /accessib|negish/i.test(x.getAttribute('href')); };
    var vis = function (x) { return x.getClientRects().length > 0; };
    var a = all.filter(match).filter(vis)[0] || all.filter(match)[0];
    return a ? a.getAttribute('href') : '';
  }

  function build() {
    if (doc.getElementById(HOST)) return;
    host = doc.createElement('div'); host.id = HOST;
    var sr = host.attachShadow({ mode: 'open' });
    adopt(sr, widgetCss, sr);
    var wrap = doc.createElement('div'); sr.appendChild(wrap);
    var stHref = '';
    var L, opened = false, lastFocus = null;

    function render() {
      var l = lang(); L = T[l]; stHref = statementHref();
      host.setAttribute('lang', l); host.setAttribute('dir', dirOf(l));
      wrap.setAttribute('lang', l); wrap.setAttribute('dir', dirOf(l));
      var tg = TOGGLES.map(function (k) { return '<button type="button" class="opt" data-k="' + k + '" aria-pressed="false">' + svg(k) + '<span>' + L[k] + '</span></button>'; }).join('');
      wrap.innerHTML =
        '<button type="button" class="fab" id="a11yw-toggle" aria-expanded="false" aria-controls="a11yw-panel" aria-label="' + L.open + '" title="' + L.open + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.2" r="1.9" fill="currentColor" stroke="none"/><path d="M4 8.8c5.3 1.3 10.7 1.3 16 0"/><path d="M12 9.6v4.6l-3.4 6.4M12 14.2l3.4 6.4"/></svg></button>' +
        '<div class="panel" id="a11yw-panel" role="dialog" aria-modal="false" aria-labelledby="a11yw-title" hidden>' +
        '<div class="hd"><h2 id="a11yw-title">' + L.title + '</h2><button type="button" class="x" data-act="close" aria-label="' + L.close + '"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
        '<div class="size" role="group" aria-label="' + L.size + '"><button type="button" class="opt" data-act="up">' + svg('up') + '<span>' + L.up + '</span></button><button type="button" class="opt" data-act="down">' + svg('down') + '<span>' + L.down + '</span></button></div>' +
        '<p class="status" role="status" aria-live="polite" aria-atomic="true"></p>' +
        '<div class="grid">' + tg + '</div>' +
        '<div class="ft"><button type="button" class="opt" data-act="reset">' + svg('reset') + '<span>' + L.reset + '</span></button>' +
        (stHref ? '<a class="opt" href="' + stHref.replace(/"/g, '&quot;') + '">' + svg('statement') + '<span>' + L.statement + '</span></a>' : '') + '</div>' +
        '<p class="note">' + L.saved + '</p></div>';
      sync();
    }
    function $(s) { return wrap.querySelector(s); }
    function pct() { return Math.round(STEPS[state.size + 1] * 100) + '%'; }
    function sync(msg) {
      wrap.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!state[b.getAttribute('data-k')])); });
      var up = $('[data-act="up"]'), dn = $('[data-act="down"]');
      if (up) up.disabled = state.size >= 4; if (dn) dn.disabled = state.size <= -1;
      var st = $('.status'); if (st) st.textContent = msg || (L.size + ': ' + pct());
    }
    function open() {
      opened = true; lastFocus = doc.activeElement;
      $('#a11yw-panel').hidden = false; $('#a11yw-toggle').setAttribute('aria-expanded', 'true');
      place();
      var first = $('#a11yw-panel .opt:not(:disabled)'); if (first) first.focus();
    }
    function close(refocus) {
      if (!opened) return; opened = false;
      $('#a11yw-panel').hidden = true; $('#a11yw-toggle').setAttribute('aria-expanded', 'false');
      if (refocus !== false) $('#a11yw-toggle').focus();
    }
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.id === 'a11yw-toggle') { opened ? close() : open(); return; }
      var act = b.getAttribute('data-act'), k = b.getAttribute('data-k'), msg;
      if (act === 'close') { close(); return; }
      if (act === 'up') state.size = Math.min(4, state.size + 1);
      else if (act === 'down') state.size = Math.max(-1, state.size - 1);
      else if (act === 'reset') { state.size = 0; TOGGLES.forEach(function (t) { state[t] = false; }); msg = L.resetDone; doc.querySelectorAll('video[data-a11yw-paused]').forEach(function (v) { delete v.dataset.a11ywPaused; }); }
      else if (k) state[k] = !state[k];
      apply(); save();
      var keepFocus = b.disabled ? $('#a11yw-panel .size .opt:not(:disabled)') : null;
      sync(msg);
      if (keepFocus) keepFocus.focus();
      place();
    });
    sr.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && opened) { e.stopPropagation(); close(); }
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && opened) close(); });
    doc.addEventListener('click', function (e) { if (opened && !host.contains(e.target)) close(false); }, true);
    host.addEventListener('focusout', function () { setTimeout(function () { if (opened && !host.contains(doc.activeElement) && doc.activeElement !== host && doc.activeElement && doc.activeElement !== doc.body) close(false); }, 0); });

    /* ---------- placement: avoid WhatsApp / call buttons / cookie bars / sticky bars ---------- */
    var base = function () { return innerWidth <= 480 ? 14 : 20; };
    function fixedAncestor(el) {
      for (var n = el; n && n !== doc.body && n !== root; n = n.parentElement) {
        if (n === host) return null;
        var p = getComputedStyle(n).position;
        if (p === 'fixed' || p === 'sticky') return n;
      }
      return null;
    }
    function place() {
      var b = base(), tries = 0, btn = $('#a11yw-toggle'); if (!btn) return;
      host.style.setProperty('--a11yw-b', b + 'px');
      while (tries++ < 6) {
        var r = btn.getBoundingClientRect(), hit = null;
        var pts = [[r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2], [r.left + r.width / 2, r.top + r.height / 2]];
        for (var i = 0; i < pts.length && !hit; i++) {
          var els = doc.elementsFromPoint(pts[i][0], pts[i][1]) || [];
          for (var j = 0; j < els.length; j++) { if (els[j] === host || host.contains(els[j])) continue; var f = fixedAncestor(els[j]); if (f) { var fr = f.getBoundingClientRect(); if (fr.top > innerHeight * 0.4) { hit = fr; break; } } }
        }
        if (!hit) break;
        b = Math.round(innerHeight - hit.top + 10);
        if (b > innerHeight * 0.55) { b = base(); break; }
        host.style.setProperty('--a11yw-b', b + 'px');
      }
      host.style.setProperty('--a11yw-mh', Math.max(220, innerHeight - b - 90) + 'px');
    }
    var raf = 0; function schedule() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; place(); }); }
    addEventListener('resize', schedule, { passive: true });
    addEventListener('scroll', schedule, { passive: true });
    doc.addEventListener('click', function () { setTimeout(schedule, 350); }); // e.g. cookie banner dismissed

    render();
    doc.body.appendChild(host);
    place(); [400, 1200, 3000].forEach(function (t) { setTimeout(place, t); });
    // re-label when the page language changes (multilingual single-page sites)
    var lastLang = lang();
    new MutationObserver(function () { var l = lang(); if (l !== lastLang) { lastLang = l; var wasOpen = opened; render(); opened = false; if (wasOpen) open(); } }).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }
  if (doc.body) build(); else doc.addEventListener('DOMContentLoaded', build);
})();
