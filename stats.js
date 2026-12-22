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
