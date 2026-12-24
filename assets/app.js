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
  var lines = document.querySelectorAll('.live-now');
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
      lines.forEach(function (line) {
      var min = Math.round((Date.now() - new Date(d.updated).getTime()) / 60000);
      var ago = min < 1 ? (sk ? 'práve teraz' : 'just now')
        : min < 120 ? (sk ? 'pred ' + min + nb + 'min' : min + nb + 'min ago')
        : (sk ? 'pred ' + Math.round(min / 60) + nb + 'h' : Math.round(min / 60) + nb + 'h ago');
      line.classList.toggle('stale', min > 30);
      var now = [];
      if (d.now && typeof d.now.pv_w === 'number') now.push((sk ? 'FVE ' : 'Solar ') + fmt.kw(d.now.pv_w));
      if (d.now && typeof d.now.battery_soc === 'number') now.push((sk ? 'batéria ' : 'battery ') + fmt.pct(d.now.battery_soc));
      if (line.closest('.pulse')) now = [];   // v Pulze domu sú tieto čísla priamo v dlaždiciach
      line.querySelector('[data-live-text]').textContent = (min > 30 ? (sk ? 'Naposledy z HA' : 'Last update from HA') : (sk ? 'Naživo z HA' : 'Live from HA'))
        + (now.length && min <= 30 ? ' · ' + now.join(' · ') : '') + ' · ' + ago;
      line.hidden = false;
      });
    })
    .catch(function () {});
})();

// Mesiac po mesiaci: pruhy odkiaľ prišla / kam išla elektrina, peniaze, posúvač nad stĺpcami výroby FVE.
(function () {
  var box = document.querySelector('[data-year]');
  if (!box) return;
  var L = JSON.parse(box.dataset.l || '{}');
  var loc = document.documentElement.lang === 'sk' ? 'sk-SK' : 'en-GB';
  var nb = ' ';
  var f0 = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
  var f2 = new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var mLong = new Intl.DateTimeFormat(loc, { month: 'long', year: 'numeric' });
  var mS = new Intl.DateTimeFormat(loc, { month: 'short' });
  var short = function (d) { return mS.format(d).replace('.', ''); };
  var kwh = function (v) { return f0.format(v || 0) + nb + 'kWh'; };
  var eur = function (v) { return f2.format(Math.abs(v || 0)) + nb + '€'; };
  var date = function (m) { return new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 15); };
  var $ = function (s) { return box.querySelector(s); };
  var range = $('[data-yrange]'), prev = $('[data-yprev]'), next = $('[data-ynext]'), mini = $('[data-ymini]');
  var rows = [], i = 0;
  function bar(el, parts, max) {
    el.innerHTML = parts.map(function (p) {
      var w = max > 0 ? (p.v / max) * 100 : 0;
      return w > 0 ? '<span class="yseg ' + p.c + '" style="width:' + w.toFixed(2) + '%" title="' + p.l + ': ' + kwh(p.v) + '"></span>' : '';
    }).join('');
  }
  function leg(el, parts) {
    el.innerHTML = parts.map(function (p) { return '<span><i class="ykey ' + p.c + '"></i>' + p.l + ' <b>' + p.t + '</b></span>'; }).join('');
  }
  function show(n) {
    i = Math.max(0, Math.min(rows.length - 1, n));
    var r = rows[i];
    $('[data-ymonth]').textContent = mLong.format(date(r.m)) + (r.partial ? ' (' + L.partial + ')' : '');
    var pin = [{ v: r.pv, c: 'k-pv', l: L.pv }, { v: r.buy_kwh, c: 'k-buy', l: L.buy }];
    var pout = [{ v: r.home, c: 'k-home', l: L.home }, { v: r.sell_kwh, c: 'k-sell', l: L.sell }];
    var max = Math.max((r.pv || 0) + (r.buy_kwh || 0), (r.home || 0) + (r.sell_kwh || 0));
    bar($('[data-ybar="in"]'), pin, max); bar($('[data-ybar="out"]'), pout, max);
    pin.concat(pout).forEach(function (p) { p.t = kwh(p.v); });
    leg($('[data-yleg="in"]'), pin); leg($('[data-yleg="out"]'), pout);
    var me = Math.max(r.buy_eur || 0, r.sell_eur || 0);
    $('[data-ymoney]').innerHTML = [[L.buy, r.buy_eur, 'k-buy'], [L.sell, r.sell_eur, 'k-sell']].map(function (x) {
      return '<div class="ym"><span class="ym-l">' + x[0] + '</span><span class="ym-t"><span class="ym-b ' + x[2] + '" style="width:' + (me > 0 ? (x[1] || 0) / me * 100 : 0).toFixed(2) + '%"></span></span><b>' + eur(x[1]) + '</b></div>';
    }).join('');
    var d = (r.sell_eur || 0) - (r.buy_eur || 0);
    $('[data-ydiff]').innerHTML = L.diff + ' <b class="' + (d > 0 ? 'pos' : d < 0 ? 'neg' : '') + '">' + (d > 0 ? '+' : d < 0 ? '−' : '') + eur(d) + '</b>';
    mini.querySelectorAll('button').forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    range.value = i;
    range.setAttribute('aria-valuetext', mLong.format(date(r.m)));
    prev.disabled = i === 0; next.disabled = i === rows.length - 1;
  }
  range.addEventListener('input', function () { show(+range.value); });
  prev.addEventListener('click', function () { show(i - 1); });
  next.addEventListener('click', function () { show(i + 1); });
  liveData.then(function (d) {
    if (!d || !Array.isArray(d.months) || !d.months.length) return;
    rows = d.months.slice(-13);
    range.max = rows.length - 1;
    var mx = Math.max.apply(null, rows.map(function (r) { return r.pv || 0; })) || 1;
    mini.innerHTML = rows.map(function (r, k) {
      return '<button type="button" tabindex="-1" title="' + mLong.format(date(r.m)) + ': ' + kwh(r.pv) + '"><span class="ymb' + (r.partial ? ' part' : '') + '" style="height:calc((100% - 19px) * ' + Math.max(0.03, (r.pv || 0) / mx).toFixed(3) + ')"></span><small>' + short(date(r.m)).slice(0, 3) + '</small></button>';
    }).join('');
    mini.querySelectorAll('button').forEach(function (b, k) { b.addEventListener('click', function () { show(k); }); });
    $('[data-yfirst]').textContent = short(date(rows[0].m)) + ' ' + rows[0].m.slice(0, 4);
    $('[data-ylast]').textContent = short(date(rows[rows.length - 1].m)) + ' ' + rows[rows.length - 1].m.slice(0, 4);
    box.hidden = false;
    show(rows.length - 1);
  });
})();

// Video z YouTube sa načíta až po kliknutí (rýchlejšia stránka, žiadne cookies vopred).
// Kapitoly (:::chapters): čas spustí video od danej chvíle, „v návode ›“ skočí na časť článku
// a pri tej časti článku pribudne tlačidlo „▶ 1:40 vo videu“.
(function () {
  function embed(id, start) {
    return 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0' + (start ? '&start=' + start : '');
  }
  function play(id, start) {
    var a = document.querySelector('a[data-yt="' + id + '"]');
    var f = document.querySelector('iframe[data-yt="' + id + '"]');
    var target = a || f;
    if (!target) return;
    if (a) {
      f = document.createElement('iframe');
      f.dataset.yt = id;
      f.title = 'YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      a.replaceWith(f);
    }
    f.src = embed(id, start);
    return f;
  }
  document.querySelectorAll('a[data-yt]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); play(a.dataset.yt, 0); });
  });
  // Sviatočný pozdrav: tlačidlo odkryje prehrávač pod pozdravom a spustí video.
  document.querySelectorAll('[data-season-video]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      var fig = b.closest('.season').querySelector('.syt'), a = fig && fig.querySelector('[data-yt]');
      if (!a) return;
      e.preventDefault();
      fig.hidden = false;
      var f = play(a.dataset.yt, 0);
      if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
  document.querySelectorAll('ol[data-ch]').forEach(function (ol) {
    var id = ol.dataset.ch;
    function jump(t) {
      var f = play(id, t);
      if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    ol.querySelectorAll('.ch-t').forEach(function (b) {
      var t = +b.dataset.t;
      b.addEventListener('click', function () { jump(t); });
      var li = b.closest('li'), link = li.querySelector('.ch-a');
      var h = link && document.getElementById(link.dataset.anchor);
      if (!h || h.querySelector('.ch-back')) return;
      var c = document.createElement('button');
      c.type = 'button'; c.className = 'ch-back';
      c.textContent = '▶ ' + b.textContent + ' ' + ol.dataset.invideo;
      c.addEventListener('click', function () { jump(t); });
      h.appendChild(c);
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

// Vyhľadávanie (lupa v hlavičke, klávesy / alebo Ctrl+K). Index /search.json sa načíta až pri prvom otvorení.
// Ignoruje diakritiku a veľké písmená, odreže bežné koncovky (kúrenie → kúreni-a, -ím …), všetky slová musia byť v článku.
(function () {
  var dlg = document.querySelector('[data-search]');
  var btn = document.querySelector('[data-search-open]');
  if (!dlg || !btn || typeof dlg.showModal !== 'function' || !window.fetch) return;
  btn.hidden = false;
  var L = JSON.parse(dlg.dataset.l || '{}');
  var input = dlg.querySelector('[data-search-input]');
  var status = dlg.querySelector('[data-search-status]');
  var list = dlg.querySelector('[data-search-list]');
  var sk = document.documentElement.lang === 'sk';
  var docs = null, loading = null, timer = null;

  // Malé písmená bez diakritiky, znak po znaku – pozície ostanú rovnaké ako v pôvodnom texte (kvôli zvýrazneniu).
  function norm(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) { var c = s.charAt(i); o += c.charCodeAt(0) < 128 ? c.toLowerCase() : (c.normalize('NFD').charAt(0).toLowerCase().charAt(0) || c); }
    return o;
  }
  var END_SK = ['ovaniami', 'ovania', 'ovanie', 'eniami', 'iach', 'iami', 'ami', 'ach', 'ovi', 'och', 'ych', 'ymi', 'eho', 'emu', 'ich', 'imi', 'om', 'ou', 'ej', 'ho', 'mu', 'ie', 'ia', 'iu', 'im', 'ov', 'y', 'a', 'e', 'i', 'o', 'u'];
  var END_EN = ['ings', 'ing', 'ies', 'es', 'ed', 's'];
  function stem(w) {
    var ends = sk ? END_SK : END_EN;
    for (var i = 0; i < ends.length; i++) {
      var e = ends[i];
      if (w.length - e.length >= 4 && w.slice(-e.length) === e) return w.slice(0, -e.length);
    }
    return w;
  }
  function terms(q) {
    var seen = {};
    return norm(q).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 2 && !seen[w] && (seen[w] = 1); }).map(stem);
  }
  // Hľadá len od začiatku slova (soc nenájde v „asociácia“).
  function find(hay, t, from) { var i = hay.indexOf(t, from || 0); while (i > 0 && /[a-z0-9]/.test(hay.charAt(i - 1))) i = hay.indexOf(t, i + 1); return i; }
  function has(hay, t) { return find(hay, t) >= 0; }
  function count(hay, t) { var n = 0, i = find(hay, t); while (i >= 0 && n < 20) { n++; i = find(hay, t, i + t.length); } return n; }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // Zvýrazní výskyty hľadaných slov (porovnáva sa normalizovaný text, vypisuje pôvodný).
  function mark(orig, t) {
    var n = norm(orig), marks = [];
    t.forEach(function (w) { var i = find(n, w); while (i >= 0) { marks.push([i, i + w.length]); i = find(n, w, i + w.length); } });
    if (!marks.length) return esc(orig);
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var out = '', pos = 0;
    marks.forEach(function (m) {
      if (m[0] < pos) return;
      // dokonči slovo do konca (kúren → kúrenie)
      var e = m[1]; while (e < orig.length && /[a-z0-9]/.test(n.charAt(e))) e++;
      out += esc(orig.slice(pos, m[0])) + '<mark>' + esc(orig.slice(m[0], e)) + '</mark>'; pos = e;
    });
    return out + esc(orig.slice(pos));
  }
  function snippet(text, t) {
    var n = norm(text), at = -1;
    t.forEach(function (w) { var i = find(n, w); if (i >= 0 && (at < 0 || i < at)) at = i; });
    if (at < 0) return text.length > 170 ? text.slice(0, 170).replace(/\s+\S*$/, '') + ' …' : text;
    var a = Math.max(0, at - 60), b = Math.min(text.length, at + 130);
    if (a > 0) { var sp = text.indexOf(' ', a); a = sp > 0 && sp < at ? sp + 1 : a; }
    if (b < text.length) { var sp2 = text.lastIndexOf(' ', b); b = sp2 > at ? sp2 : b; }
    return (a > 0 ? '… ' : '') + text.slice(a, b) + (b < text.length ? ' …' : '');
  }
  function prep(raw) {
    return raw.map(function (d) {
      return { u: d.u, t: d.t, s: d.s, d: d.d, x: d.x, nt: norm(d.t), nd: norm(d.d + ' ' + d.x), ns: norm(d.s),
        p: d.p.map(function (p) { return { id: p[0], h: p[1], b: p[2], nh: norm(p[1]), nb: norm(p[2]) }; }) };
    });
  }
  function search(q) {
    var t = terms(q);
    if (!t.length) return null;
    var res = [];
    docs.forEach(function (d) {
      var score = 0, ok = true, best = null, bestScore = 0;
      t.forEach(function (w) {
        var hit = 0;
        if (has(d.nt, w)) { score += 30; hit = 1; }
        if (has(d.nd, w)) { score += 8; hit = 1; }
        if (has(d.ns, w)) { score += 3; hit = 1; }
        d.p.forEach(function (p) { var c = count(p.nb, w) + (has(p.nh, w) ? 5 : 0); if (c) { score += Math.min(c, 8); hit = 1; } });
        if (!hit) ok = false;
      });
      if (!ok) return;
      d.p.forEach(function (p) {
        var c = 0; t.forEach(function (w) { c += count(p.nb, w) + (has(p.nh, w) ? 5 : 0); });
        if (c > bestScore) { bestScore = c; best = p; }
      });
      res.push({ d: d, score: score, best: best });
    });
    res.sort(function (a, b) { return b.score - a.score; });
    return { t: t, res: res };
  }
  function plural(n) { var c = L.count || []; return sk ? (n === 1 ? c[0] : n >= 2 && n <= 4 ? c[1] : c[2]) : (n === 1 ? c[0] : c[1]); }
  function render() {
    var q = input.value.trim();
    if (!docs) return;
    var r = search(q);
    if (!r) { list.innerHTML = ''; status.textContent = L.hint; return; }
    status.textContent = r.res.length ? r.res.length + ' ' + plural(r.res.length) : L.none;
    list.innerHTML = r.res.slice(0, 30).map(function (x) {
      var d = x.d, p = x.best;
      var href = d.u + (p && p.id ? '#' + p.id : '');
      var text = p ? p.b : (d.x || d.d);
      if (p && !p.b) text = d.x || d.d;
      return '<li><a href="' + href + '">' + (d.s ? '<span class="s-sec">' + esc(d.s) + '</span>' : '') +
        '<b class="s-t">' + mark(d.t, r.t) + '</b>' + (p && p.h ? '<span class="s-h">' + mark(p.h, r.t) + '</span>' : '') +
        '<span class="s-p">' + mark(snippet(text, r.t), r.t) + '</span></a></li>';
    }).join('');
  }
  function load() {
    if (loading) return loading;
    status.textContent = L.loading;
    loading = fetch(dlg.dataset.index).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { docs = prep(j); render(); })
      .catch(function () { status.textContent = L.error; loading = null; });
    return loading;
  }
  function open() {
    if (dlg.open) return;
    dlg.showModal();
    input.focus(); input.select();
    load();
  }
  btn.addEventListener('click', open);
  dlg.querySelector('[data-search-close]').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { btn.focus(); });
  list.addEventListener('click', function (e) { if (e.target.closest('a')) dlg.close(); });
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 90); });
  dlg.addEventListener('keydown', function (e) {
    var links = list.querySelectorAll('a'), i = Array.prototype.indexOf.call(links, document.activeElement);
    if (e.key === 'ArrowDown' && links.length) { e.preventDefault(); links[Math.min(links.length - 1, i + 1)].focus(); }
    else if (e.key === 'ArrowUp' && links.length) { e.preventDefault(); if (i <= 0) input.focus(); else links[i - 1].focus(); }
    else if (e.key === 'Enter' && document.activeElement === input && links.length) { e.preventDefault(); links[0].click(); }
  });
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K'))) { e.preventDefault(); open(); }
  });
})();

// Sviatočný režim: vypínač osvetlenia (platí na celom webe), tichý ohňostroj a „Náš rok“ z /api/live.
(function () {
  var root = document.documentElement, card = document.querySelector('.season');
  if (!card || !root.dataset.season) return;
  var btn = card.querySelector('[data-lights]'), state = card.querySelector('[data-lights-state]');
  function show() {
    var on = root.dataset.lights !== 'off';
    btn.setAttribute('aria-checked', on ? 'true' : 'false');
    state.textContent = on ? btn.dataset.on : btn.dataset.off;
  }
  show();
  btn.addEventListener('click', function () {
    if (root.dataset.lights === 'off') delete root.dataset.lights; else root.dataset.lights = 'off';
    try { localStorage.setItem('lights', root.dataset.lights === 'off' ? 'off' : 'on'); } catch (e) {}
    show();
  });

  if (root.dataset.season !== 'ny') return;
  var now = new Date(), year = now.getFullYear() + (now.getMonth() > 5 ? 1 : 0), past = year - 1;
  card.querySelector('[data-ny-year]').textContent = year + '!';
  card.querySelector('[data-ny-prev]').textContent = past;

  var sky = card.querySelector('[data-bursts]'), tpl = card.querySelector('.burst');
  var cols = ['#FFD60A', '#FF9F0A', '#40C8E0', '#FF453A', '#30D158'];
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function boom() {
    var g = tpl.cloneNode(true);
    g.setAttribute('class', 'burst new');
    g.style.setProperty('--c', cols[Math.floor(Math.random() * cols.length)]);
    g.setAttribute('transform', 'translate(' + (660 + Math.random() * 420) + ' ' + (40 + Math.random() * 90) + ') scale(' + (0.8 + Math.random() * 0.9) + ')');
    sky.appendChild(g);
    setTimeout(function () { g.remove(); }, 1800);
  }
  card.querySelector('[data-fire]').addEventListener('click', function () {
    for (var i = 0; i < (calm ? 2 : 9); i++) setTimeout(boom, i * 220);
  });

  liveData.then(function (d) {
    var rows = ((d && d.months) || []).filter(function (r) { return r.m.slice(0, 4) === String(past); });
    if (rows.length !== 12) return;   // súčet ukážeme, len keď máme celý rok
    var f = new Intl.NumberFormat(root.lang === 'sk' ? 'sk-SK' : 'en-GB', { maximumFractionDigits: 0, useGrouping: 'always' });
    var ok = true;
    card.querySelectorAll('[data-ny]').forEach(function (el) {
      var sum = 0;
      rows.forEach(function (r) { if (typeof r[el.dataset.ny] !== 'number') ok = false; else sum += r[el.dataset.ny]; });
      el.textContent = f.format(sum) + '\u00a0kWh';
    });
    card.querySelector('[data-ny-stats]').hidden = !ok;
  });
})();
