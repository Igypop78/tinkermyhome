// Prepínač témy (vypínač v logu) a kopírovanie kódu.
(function () {
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  function current() { return root.dataset.theme || (media.matches ? 'dark' : 'light'); }
  function setMeta(theme) {
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.setAttribute('content', theme === 'dark' ? '#000000' : '#F2F2F7'); });
  }
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.setAttribute('aria-pressed', current() === 'dark' ? 'true' : 'false');
    b.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      setMeta(next);
      b.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
    });
  });
  if (root.dataset.theme) setMeta(root.dataset.theme);

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var label = btn.textContent;
    var done = document.documentElement.lang === 'sk' ? 'Skopírované' : 'Copied';
    btn.addEventListener('click', function () {
      var code = btn.closest('.code').querySelector('code').innerText;
      navigator.clipboard.writeText(code).then(function () {
        btn.textContent = done;
        setTimeout(function () { btn.textContent = label; }, 1600);
      });
    });
  });
})();

// Živé čísla z Home Assistanta (/api/live) – jedno načítanie pre kartu aj graf 12 mesiacov.
var liveData = (document.querySelector('[data-v], [data-year]') && window.fetch)
  ? fetch('/api/live', { headers: { accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  : Promise.resolve(null);

// Karta „Ako funguje môj dom“.
(function () {
  var els = document.querySelectorAll('[data-v]');
  var line = document.querySelector('.live-now');
  if (!els.length || !window.fetch) return;
  var sk = document.documentElement.lang === 'sk';
  var loc = sk ? 'sk-SK' : 'en-GB';
  var f1 = new Intl.NumberFormat(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var f2 = new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var f0 = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
  var nb = '\u00a0';
  var fmt = {
    eur: function (v) { return (v < 0 ? '−' : '') + f2.format(Math.abs(v)) + nb + '€'; },
    eurs: function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + f2.format(Math.abs(v)) + nb + '€'; },
    kwh: function (v) { return (v >= 100 ? f0.format(v) : f1.format(v)) + nb + 'kWh'; },
    pct: function (v) { return f0.format(v) + nb + '%'; },
    kw: function (v) { return f1.format(v / 1000) + nb + 'kW'; }
  };
  function pick(d, path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, d); }
  liveData
    .then(function (d) {
      if (!d || !d.updated) return;
      els.forEach(function (el) {
        var v = pick(d, el.dataset.v);
        if (typeof v === 'number' && fmt[el.dataset.fmt]) {
          el.textContent = fmt[el.dataset.fmt](v);
          if (el.dataset.fmt === 'eurs') el.classList.toggle('neg', v < 0), el.classList.toggle('pos', v > 0);
        }
      });
      if (!line) return;
      var min = Math.round((Date.now() - new Date(d.updated).getTime()) / 60000);
      var ago = min < 1 ? (sk ? 'práve teraz' : 'just now')
        : min < 120 ? (sk ? 'pred ' + min + nb + 'min' : min + nb + 'min ago')
        : (sk ? 'pred ' + Math.round(min / 60) + nb + 'h' : Math.round(min / 60) + nb + 'h ago');
      line.classList.toggle('stale', min > 30);
      var now = [];
      if (d.now && typeof d.now.pv_w === 'number') now.push((sk ? 'FVE ' : 'Solar ') + fmt.kw(d.now.pv_w));
      if (d.now && typeof d.now.battery_soc === 'number') now.push((sk ? 'batéria ' : 'battery ') + fmt.pct(d.now.battery_soc));
      line.querySelector('[data-live-text]').textContent = (min > 30 ? (sk ? 'Naposledy z HA' : 'Last update from HA') : (sk ? 'Naživo z HA' : 'Live from HA'))
        + (now.length && min <= 30 ? ' · ' + now.join(' · ') : '') + ' · ' + ago;
      line.hidden = false;
    })
    .catch(function () {});
})();

// Posledných 12 mesiacov: nákup/predaj (kWh alebo €), výroba FVE a spotreba domu ako čiary (len kWh).
(function () {
  var box = document.querySelector('[data-year]');
  if (!box) return;
  var L = JSON.parse(box.dataset.l || '{}');
  var sk = document.documentElement.lang === 'sk';
  var loc = sk ? 'sk-SK' : 'en-GB';
  var nb = ' ';
  var f0 = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
  var f2 = new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var mShort = new Intl.DateTimeFormat(loc, { month: 'short' });
  var mLong = new Intl.DateTimeFormat(loc, { month: 'long', year: 'numeric' });
  var kwh = function (v) { return f0.format(v) + nb + 'kWh'; };
  var eur = function (v) { return f0.format(v) + nb + '€'; };
  var eur2 = function (v) { return f2.format(v) + nb + '€'; };
  var unit = 'kwh', rows = [];
  var chart = box.querySelector('[data-ychart]');
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function date(m) { return new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 15); }
  function label(r) { var t = mShort.format(date(r.m)).replace('.', ''); return r.m.slice(5) === '01' ? t + ' ' + r.m.slice(2, 4) : t; }
  function nice(v) { var p = Math.pow(10, Math.floor(Math.log10(v || 1))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }

  function legend() {
    var items = [['buy', 'k-buy'], ['sell', 'k-sell']];
    if (unit === 'kwh') items.push(['pv', 'k-pv line'], ['home', 'k-home line dash']);
    box.querySelector('[data-ylegend]').innerHTML = items.map(function (i) {
      return '<span><i class="ykey ' + i[1] + '" aria-hidden="true"></i>' + L[i[0]] + '</span>';
    }).join('');
  }

  function draw() {
    chart.textContent = '';
    if (!rows.length) return;
    var W = Math.max(300, chart.clientWidth || 600), H = W < 520 ? 240 : 280;
    var pad = { l: 46, r: 8, t: 12, b: 28 };
    var iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    var bk = unit === 'kwh' ? 'buy_kwh' : 'buy_eur', sk2 = unit === 'kwh' ? 'sell_kwh' : 'sell_eur';
    var max = 0;
    rows.forEach(function (r) {
      max = Math.max(max, r[bk] || 0, r[sk2] || 0);
      if (unit === 'kwh' && !r.partial) max = Math.max(max, r.pv || 0, r.home || 0);
    });
    var step = nice(max / 4), top = Math.ceil(max / step) * step || step;
    var y = function (v) { return pad.t + ih - (v / top) * ih; };
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'aria-hidden': 'true' }, chart);
    var defs = el('defs', {}, svg);
    ['buy', 'sell'].forEach(function (k) {
      var pt = el('pattern', { id: 'yh-' + k, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
      el('rect', { width: 6, height: 6, class: 'yb-' + k, opacity: .35 }, pt);
      el('line', { x1: 0, y1: 0, x2: 0, y2: 6, class: 'ys-' + k, 'stroke-width': 3 }, pt);
    });
    for (var v = 0; v <= top + 1e-9; v += step) {
      el('line', { x1: pad.l, x2: W - pad.r, y1: y(v), y2: y(v), class: v ? 'ygrid' : 'yaxis' }, svg);
      el('text', { x: pad.l - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'ytick' }, svg).textContent = unit === 'kwh' ? f0.format(v) : f0.format(v) + nb + '€';
    }
    var n = rows.length, cw = iw / n, bw = Math.min(16, Math.max(4, (cw - 10) / 2)), gap = 2;
    var hov = el('g', {}, svg);
    rows.forEach(function (r, i) {
      var cx = pad.l + cw * i + cw / 2;
      [[bk, 'buy', cx - gap / 2 - bw], [sk2, 'sell', cx + gap / 2]].forEach(function (b) {
        var val = r[b[0]] || 0, h = Math.max(0, y(0) - y(val));
        if (h <= 0) return;
        var rr = Math.min(4, bw / 2, h);
        var x = b[2], yy = y(val);
        el('path', { d: 'M' + x + ',' + y(0) + 'V' + (yy + rr) + 'Q' + x + ',' + yy + ' ' + (x + rr) + ',' + yy + 'H' + (x + bw - rr) + 'Q' + (x + bw) + ',' + yy + ' ' + (x + bw) + ',' + (yy + rr) + 'V' + y(0) + 'Z',
          class: 'yb-' + b[1], fill: r.partial ? 'url(#yh-' + b[1] + ')' : null }, svg);
      });
      var tx = el('text', { x: cx, y: H - 8, 'text-anchor': 'middle', class: 'ytick' + (r.partial ? ' ypart' : '') }, svg);
      tx.textContent = (W < 520 && i % 2 && i !== n - 1) ? '' : label(r) + (r.partial ? '*' : '');
    });
    if (unit === 'kwh') {
      [['pv', 'yl-pv', ''], ['home', 'yl-home', '5 4']].forEach(function (s) {
        // bežiaci mesiac nie je celý – čiara by klamlivo padla k nule, preto končí pri poslednom celom mesiaci
        var pts = rows.map(function (r, i) { return { r: r, x: pad.l + cw * i + cw / 2 }; }).filter(function (p) { return !p.r.partial; });
        el('path', { d: pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x + ',' + y(p.r[s[0]] || 0); }).join(''), class: s[1], fill: 'none', 'stroke-dasharray': s[2] || null }, svg);
        pts.forEach(function (p) { el('circle', { cx: p.x, cy: y(p.r[s[0]] || 0), r: 4, class: s[1] + 'd' }, svg); });
      });
    }
    // hover: celý stĺpec mesiaca je cieľ, tooltip so všetkými číslami
    var tip = box.querySelector('.ytip') || box.querySelector('.ychart').appendChild(document.createElement('div'));
    tip.className = 'ytip'; tip.hidden = true;
    var hl = el('rect', { y: pad.t, height: ih, width: cw, class: 'yhl', opacity: 0 }, hov);
    rows.forEach(function (r, i) {
      var t = el('rect', { x: pad.l + cw * i, y: pad.t, width: cw, height: ih + pad.b, fill: 'transparent' }, svg);
      function show() {
        hl.setAttribute('x', pad.l + cw * i); hl.setAttribute('opacity', 1);
        tip.innerHTML = '<b>' + mLong.format(date(r.m)) + (r.partial ? ' (' + L.partial + ')' : '') + '</b>'
          + '<span><i class="ykey k-buy"></i>' + L.buy + '<em>' + kwh(r.buy_kwh) + ' · ' + eur2(r.buy_eur) + '</em></span>'
          + '<span><i class="ykey k-sell"></i>' + L.sell + '<em>' + kwh(r.sell_kwh) + ' · ' + eur2(r.sell_eur) + '</em></span>'
          + '<span><i class="ykey k-pv line"></i>' + L.pv + '<em>' + kwh(r.pv) + '</em></span>'
          + '<span><i class="ykey k-home line dash"></i>' + L.home + '<em>' + kwh(r.home) + '</em></span>';
        tip.hidden = false;
        var x = pad.l + cw * i + cw / 2, tw = tip.offsetWidth;
        tip.style.left = Math.max(0, Math.min(W - tw, x - tw / 2)) + 'px';
      }
      function hide() { hl.setAttribute('opacity', 0); tip.hidden = true; }
      t.addEventListener('mouseenter', show); t.addEventListener('mouseleave', hide);
      t.addEventListener('click', show);
    });
  }

  function table() {
    var h = '<thead><tr><th>' + L.month + '</th><th>' + L.buy + '</th><th>' + L.sell + '</th><th>' + L.pv + '</th><th>' + L.home + '</th></tr></thead><tbody>';
    rows.slice().reverse().forEach(function (r) {
      h += '<tr><th>' + mLong.format(date(r.m)) + (r.partial ? ' (' + L.partial + ')' : '') + '</th><td>' + kwh(r.buy_kwh) + '<br><small>' + eur2(r.buy_eur) + '</small></td><td>'
        + kwh(r.sell_kwh) + '<br><small>' + eur2(r.sell_eur) + '</small></td><td>' + kwh(r.pv) + '</td><td>' + kwh(r.home) + '</td></tr>';
    });
    box.querySelector('[data-ytable]').innerHTML = h + '</tbody>';
  }

  function totals() {
    var full = rows.filter(function (r) { return !r.partial; }).slice(-12);
    var sum = function (k) { return full.reduce(function (a, r) { return a + (r[k] || 0); }, 0); };
    var set = function (sel, txt) { var e = box.querySelector(sel); if (e) e.textContent = txt; };
    set('[data-ytot="pv"]', kwh(sum('pv')));
    set('[data-ytot="buy"]', kwh(sum('buy_kwh'))); set('[data-ytot-eur="buy"]', eur(sum('buy_eur')));
    set('[data-ytot="sell"]', kwh(sum('sell_kwh'))); set('[data-ytot-eur="sell"]', eur(sum('sell_eur')));
    set('[data-ytot="home"]', kwh(sum('home')));
  }

  box.querySelectorAll('[data-unit]').forEach(function (b) {
    b.addEventListener('click', function () {
      unit = b.dataset.unit;
      box.querySelectorAll('[data-unit]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      legend(); draw();
    });
  });
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(draw, 150); });
  liveData.then(function (d) {
    if (!d || !Array.isArray(d.months) || !d.months.length) return;
    rows = d.months.slice(-13);
    box.hidden = false;
    legend(); totals(); table(); draw();
    var last = rows[rows.length - 1], note = box.querySelector('[data-ynote]');
    if (last.partial && note) { note.textContent = '* ' + mLong.format(date(last.m)) + ' – ' + L.partial + (sk ? ' (mesiac ešte beží)' : ' (month still running)'); note.hidden = false; }
  });
})();

// Video z YouTube sa načíta až po kliknutí (rýchlejšia stránka, žiadne cookies vopred).
(function () {
  document.querySelectorAll('a[data-yt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0';
      f.title = 'YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      a.replaceWith(f);
    });
  });
})();

// Anketa v článku (/api/poll/<id>). Jeden hlas na prehliadač, výsledky po hlasovaní.
(function () {
  document.querySelectorAll('form.poll[data-poll]').forEach(function (f) {
    var id = f.dataset.poll, key = 'poll:' + id;
    var msg = f.querySelector('[data-poll-msg]'), show = f.querySelector('[data-poll-show]');
    var btns = f.querySelectorAll('.poll-opt');
    var mine = null;
    try { mine = localStorage.getItem(key); } catch (e) {}
    function render(d) {
      if (!d || !d.counts) return;
      var total = d.total || 0;
      btns.forEach(function (b) {
        var n = d.counts[b.dataset.opt] || 0, p = total ? Math.round(n * 100 / total) : 0;
        b.querySelector('.poll-bar').style.width = p + '%';
        b.querySelector('.poll-pct').textContent = p + '\u00a0%';
        b.classList.toggle('mine', b.dataset.opt === mine);
      });
      f.classList.add('done');
      msg.textContent = (mine ? f.dataset.lThanks + ' ' : '') + total + '\u00a0' + f.dataset.lVotes;
      show.hidden = true;
    }
    function load() { return fetch('/api/poll/' + id).then(function (r) { return r.ok ? r.json() : null; }).then(render).catch(function () {}); }
    if (mine) { f.classList.add('voted'); load(); }
    show.addEventListener('click', load);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (mine) return;
        fetch('/api/poll/' + id, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ option: b.dataset.opt }) })
          .then(function (r) { return r.ok || r.status === 429 ? r.json() : Promise.reject(); })
          .then(function (d) {
            mine = b.dataset.opt;
            try { localStorage.setItem(key, mine); } catch (e) {}
            f.classList.add('voted');
            render(d);
          })
          .catch(function () { msg.textContent = f.dataset.lError; });
      });
    });
  });
})();

// Zdieľanie článku: natívne zdieľanie (mobil) a kopírovanie odkazu.
(function () {
  var box = document.querySelector('[data-share-url]');
  if (!box) return;
  var url = box.dataset.shareUrl, title = box.dataset.shareTitle;
  var nat = box.querySelector('[data-share-native]');
  if (nat && navigator.share) {
    nat.hidden = false;
    nat.addEventListener('click', function () { navigator.share({ title: title, url: url }).catch(function () {}); });
  }
  var cp = box.querySelector('[data-copy-link]');
  if (cp && navigator.clipboard) {
    var label = cp.textContent;
    cp.addEventListener('click', function () {
      navigator.clipboard.writeText(url).then(function () {
        cp.textContent = cp.dataset.done;
        setTimeout(function () { cp.textContent = label; }, 1600);
      });
    });
  }
})();

(function () {
  var box = document.querySelector('[data-carousel]');
  if (!box) return;
  var track = box.querySelector('[data-track]');
  var slides = track.children, n = slides.length;
  if (n < 2) return;
  var dots = box.querySelectorAll('[data-dot]'), cur = box.querySelector('[data-cur]');
  var i = 0, timer = null, stopped = false;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(k) { k = (k + n) % n; track.scrollTo({ left: slides[k].offsetLeft - track.offsetLeft, behavior: still ? 'auto' : 'smooth' }); }
  function mark(k) {
    if (k === i) return; i = k;
    if (cur) cur.textContent = i + 1;
    for (var d = 0; d < dots.length; d++) dots[d].setAttribute('aria-current', d === i ? 'true' : 'false');
  }
  track.addEventListener('scroll', function () { mark(Math.round(track.scrollLeft / track.clientWidth)); }, { passive: true });
  function stop() { stopped = true; clearInterval(timer); }
  box.querySelector('[data-prev]').addEventListener('click', function () { stop(); go(i - 1); });
  box.querySelector('[data-next]').addEventListener('click', function () { stop(); go(i + 1); });
  for (var d = 0; d < dots.length; d++) dots[d].addEventListener('click', function (e) { stop(); go(+e.currentTarget.dataset.dot); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(i - 1); }
  });
  ['pointerdown', 'wheel', 'touchstart'].forEach(function (ev) { track.addEventListener(ev, stop, { passive: true }); });
  var hover = false;
  box.addEventListener('mouseenter', function () { hover = true; });
  box.addEventListener('mouseleave', function () { hover = false; });
  if (!still) timer = setInterval(function () { if (!stopped && !hover && !document.hidden) go(i + 1); }, 7000);
})();
