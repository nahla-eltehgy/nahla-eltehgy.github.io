/* نحلة التهجي — عدّاد مجهول للاستخدام. لا أسماء، لا أصوات، لا نتائج.
   لا يعطّل التطبيق أبدًا: أي خطأ هنا يُسكت نفسه. */
(function () {
  'use strict';
  try {
    var EP = 'https://nahla-stats.mmsshop2009.workers.dev/c';
    var SECS = {
      'المعاهد العادية': 1,
      'المعاهد النموذجية': 1,
      'ومضة من الوحي': 1,
      'القوائم الإضافية': 1
    };
    var t0 = Date.now();
    var sid = null;
    var lastSec = null;

    function dayKey() {
      var d = new Date();
      return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    }
    function rnd() {
      var s = '', a = 'abcdefghijklmnopqrstuvwxyz0123456789', i;
      for (i = 0; i < 18; i++) s += a.charAt(Math.floor(Math.random() * a.length));
      return s;
    }
    function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

    try {
      var saved = read('sb.a');
      if (saved) {
        var o = JSON.parse(saved);
        if (o && o.d === dayKey() && o.i && o.i.length >= 8) sid = o.i;
      }
    } catch (e) {}
    if (!sid) {
      sid = rnd();
      store('sb.a', JSON.stringify({ d: dayKey(), i: sid }));
    }

    function queue(body) {
      try {
        var raw = read('sb.q'), a = [];
        try { a = JSON.parse(raw || '[]') || []; } catch (e2) { a = []; }
        if (a.length > 40) a = [];
        a.push(body);
        store('sb.q', JSON.stringify(a));
      } catch (e) {}
    }

    function raw(body) {
      try {
        if (!window.fetch) return false;
        fetch(EP, { method: 'POST', body: body, keepalive: true, mode: 'cors' })
          .then(function (r) { if (!r || !r.ok) queue(body); })
          .catch(function () { queue(body); });
        return true;
      } catch (e) { return false; }
    }

    function send(o) {
      try {
        o.sid = sid;
        o.ms = Math.round(Date.now() - t0);
        var body = JSON.stringify(o);
        if (!raw(body)) queue(body);
      } catch (e) {}
    }

    function retry() {
      try {
        var rawq = read('sb.q');
        if (!rawq) return;
        var a = [];
        try { a = JSON.parse(rawq) || []; } catch (e) { a = []; }
        store('sb.q', '[]');
        for (var i = 0; i < a.length && i < 25; i++) {
          try { raw(a[i]); } catch (e) {}
        }
      } catch (e) {}
    }

    function screenNow() {
      try {
        var root = document.querySelector('.sb-root');
        if (!root) return null;
        if ((root.className || '').indexOf('is-home') >= 0) return { k: 'home' };
        var h1 = document.querySelector('main.sb-navy header .sb-navy-title h1');
        if (!h1) return null;
        var name = (h1.textContent || '').trim();
        if (SECS[name]) return { k: 'sec', s: name };
        var sp = document.querySelector('main.sb-navy header .sb-navy-title p span[dir="ltr"]');
        var lst = sp ? (sp.textContent || '').trim() : '';
        if (lst) return { k: 'list', l: lst };
        return { k: 'other' };
      } catch (e) { return null; }
    }

    var last = '';
    function check() {
      try {
        var s = screenNow();
        if (!s) return;
        var key = s.k + '|' + (s.s || s.l || '');
        if (key === last) return;
        last = key;
        if (s.k === 'sec') {
          lastSec = s.s;
          send({ ev: 'sec', sec: s.s });
        } else if (s.k === 'list') {
          send({ ev: 'list', lst: s.l, sec: lastSec });
        }
      } catch (e) {}
    }


    /* ---------- عدّادات عامة على الشاشة الرئيسية (زيارات ووقت) ---------- */
    var PUB = 'https://nahla-stats.mmsshop2009.workers.dev/pub';
    var wrapC = null, vBox = null, tBox = null, pubData = null;

    function arDigits(str) {
      var map = '٠١٢٣٤٥٦٧٨٩', out = '';
      str = String(str);
      for (var i = 0; i < str.length; i++) {
        var ch = str.charAt(i);
        out += (ch >= '0' && ch <= '9') ? map.charAt(+ch) : ch;
      }
      return out;
    }
    function fmtNum(n) {
      try { return arDigits(Number(n).toLocaleString('en-US').replace(/,/g, '٬')); }
      catch (e) { return arDigits(n); }
    }
    function fmtDur(sec) {
      sec = Math.round(sec || 0);
      if (sec < 60) return 'أقل من دقيقة';
      var m = Math.round(sec / 60);
      if (m < 60) return arDigits(m) + ' دقيقة';
      var h = Math.floor(m / 60), mm = m % 60;
      return mm ? arDigits(h) + ' ساعة و' + arDigits(mm) + ' دقيقة' : arDigits(h) + ' ساعة';
    }

    function ensureWrap() {
      if (wrapC) return wrapC;
      try {
        var st = document.createElement('style');
        st.textContent = '.sb-pub{position:fixed;display:none;justify-content:center;gap:6px;z-index:20;pointer-events:none;font-family:inherit}' +
          '.sb-pub-b{flex:1 1 0;min-width:0;background:#fff6e5;border:2px solid #e6ba5f;border-radius:10px;' +
          'display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;' +
          'box-shadow:0 2px 6px rgba(6,22,48,.35);padding:2px 4px}' +
          '.sb-pub-l{color:#5c6b80;font-weight:700;line-height:1.15;white-space:nowrap}' +
          '.sb-pub-v{color:#0e3466;font-weight:900;line-height:1.15;white-space:nowrap}';
        document.head.appendChild(st);
        wrapC = document.createElement('div');
        wrapC.className = 'sb-pub';
        var mk = function (label) {
          var b = document.createElement('div'); b.className = 'sb-pub-b';
          var l = document.createElement('span'); l.className = 'sb-pub-l'; l.textContent = label;
          var v = document.createElement('span'); v.className = 'sb-pub-v'; v.textContent = '—';
          b.appendChild(l); b.appendChild(v); wrapC.appendChild(b);
          return { b: b, l: l, v: v };
        };
        var a1 = mk('إجمالي الزيارات');
        var a2 = mk('إجمالي الوقت');
        document.body.appendChild(wrapC);
        vBox = a1; tBox = a2;
        window.addEventListener('resize', placeC);
        window.addEventListener('orientationchange', placeC);
        return wrapC;
      } catch (e) { return null; }
    }

    function fit(el, maxPx, minPx) {
      var px = maxPx;
      el.style.fontSize = px + 'px';
      var guard = 0;
      while (el.scrollWidth > el.clientWidth + 1 && px > minPx && guard < 14) {
        px -= 1; el.style.fontSize = px + 'px'; guard++;
      }
    }

    function placeC() {
      try {
        var frame = document.querySelector('.sb-home-frame');
        var w = ensureWrap();
        if (!w) return;
        if (!frame) { w.style.display = 'none'; return; }
        var r = frame.getBoundingClientRect();
        if (!r.width) { w.style.display = 'none'; return; }
        var k = r.width / 390;
        w.style.display = 'flex';
        w.style.left = (r.left + 104 * k) + 'px';
        w.style.top = (r.top + 324 * k) + 'px';
        w.style.width = (206 * k) + 'px';
        w.style.height = (54 * k) + 'px';
        var lb = Math.max(7, 10 * k), vb = Math.max(12, 19 * k);
        var boxes = [vBox, tBox];
        for (var i = 0; i < boxes.length; i++) {
          boxes[i].l.style.fontSize = lb + 'px';
          boxes[i].b.style.borderRadius = (10 * k) + 'px';
          boxes[i].b.style.borderWidth = Math.max(1, 2 * k) + 'px';
        }
        if (pubData) applyPub(vb);
        else { vBox.v.style.fontSize = vb + 'px'; tBox.v.style.fontSize = vb + 'px'; }
      } catch (e) {}
    }

    function applyPub(vb) {
      try {
        vBox.v.textContent = (pubData.v === null || pubData.v === undefined) ? '—' : fmtNum(pubData.v);
        tBox.v.textContent = (pubData.t === null || pubData.t === undefined) ? '—' : fmtDur(pubData.t);
        fit(vBox.v, vb, Math.max(8, vb * 0.55));
        fit(tBox.v, vb, Math.max(8, vb * 0.55));
      } catch (e) {}
    }

    function loadPub() {
      try {
        if (!window.fetch) return;
        var done = false;
        setTimeout(function () { done = true; }, 7000);
        fetch(PUB, { cache: 'no-store' })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (done || !d) return;
            if (typeof d.v !== 'number' && typeof d.t !== 'number') return;
            pubData = d;
            placeC();
          })
          .catch(function () {});
      } catch (e) {}
    }

    function tickPub() {
      try { placeC(); } catch (e) {}
    }

    var timer = null;
    function kick() {
      if (timer) return;
      timer = setTimeout(function () { timer = null; check(); }, 600);
    }

    try {
      retry();
      send({ ev: 'start' });
      setTimeout(check, 900);
      if (window.MutationObserver) {
        new MutationObserver(kick).observe(document.documentElement, { childList: true, subtree: true });
      }
      setInterval(check, 5000);
      setInterval(tickPub, 1200);
      setTimeout(function () { loadPub(); tickPub(); }, 700);
      setInterval(function () {
        try {
          if (document.visibilityState === 'visible') send({ ev: 'beat' });
        } catch (e) {}
      }, 60000);
      function bye() {
        try {
          if (document.visibilityState === 'hidden') send({ ev: 'end' });
        } catch (e) {}
      }
      document.addEventListener('visibilitychange', bye);
      window.addEventListener('pagehide', function () { try { send({ ev: 'end' }); } catch (e) {} });
    } catch (e) {}
  } catch (e) {}
})();
