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


    /* ---------- عدّاد عام على الشاشة الرئيسية: إجمالي الزيارات ---------- */
    var PUB = 'https://nahla-stats.mmsshop2009.workers.dev/pub';
    var wrapC = null, vBox = null, pubData = null;

    function arDigits(str) {
      var map = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669', out = '';
      str = String(str);
      for (var i = 0; i < str.length; i++) {
        var ch = str.charAt(i);
        out += (ch >= '0' && ch <= '9') ? map.charAt(+ch) : ch;
      }
      return out;
    }
    function fmtNum(n) {
      try { return arDigits(Number(n).toLocaleString('en-US').replace(/,/g, '\u066c')); }
      catch (e) { return arDigits(n); }
    }

    function ensureWrap() {
      if (wrapC) return wrapC;
      try {
        var st = document.createElement('style');
        st.textContent = '.sb-pub{position:fixed;display:none;flex-direction:column;align-items:center;' +
          'justify-content:center;z-index:20;pointer-events:none;background:#fff7e8;overflow:hidden;' +
          'box-sizing:content-box}' +
          '.sb-pub-l{font-family:CairoFoot,system-ui,sans-serif;font-weight:800;color:#58687d;' +
          'line-height:1.1;white-space:nowrap}' +
          '.sb-pub-v{font-family:CairoFoot,system-ui,sans-serif;font-weight:800;color:#0d3260;' +
          'line-height:1.12;white-space:nowrap}';
        document.head.appendChild(st);
        wrapC = document.createElement('div');
        wrapC.className = 'sb-pub';
        var l = document.createElement('span'); l.className = 'sb-pub-l';
        l.textContent = '\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0632\u064a\u0627\u0631\u0627\u062a';
        var v = document.createElement('span'); v.className = 'sb-pub-v'; v.textContent = '\u2014';
        wrapC.appendChild(l); wrapC.appendChild(v);
        document.body.appendChild(wrapC);
        vBox = { l: l, v: v };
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
        w.style.left = (r.left + 128 * k) + 'px';
        w.style.top = (r.top + 342 * k) + 'px';
        w.style.width = (150 * k) + 'px';
        w.style.height = (38 * k) + 'px';
        w.style.border = Math.max(1, 2 * k) + 'px solid #e3b558';
        w.style.borderRadius = (11 * k) + 'px';
        w.style.boxShadow = '0 ' + (3 * k) + 'px ' + (8 * k) + 'px rgba(8,26,54,.30)';
        vBox.l.style.fontSize = Math.max(7, 9 * k) + 'px';
        vBox.l.style.letterSpacing = (-0.3 * k) + 'px';
        var vb = Math.max(12, 22 * k);
        if (pubData) applyPub(vb);
        else vBox.v.style.fontSize = vb + 'px';
      } catch (e) {}
    }

    function applyPub(vb) {
      try {
        vBox.v.textContent = (pubData.v === null || pubData.v === undefined) ? '\u2014' : fmtNum(pubData.v);
        fit(vBox.v, vb, Math.max(8, vb * 0.55));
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
            if (typeof d.v !== 'number') return;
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
