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

// Mesiac po mesiaci: jeden mesiac (nákup/predaj kWh a €, výroba FVE, spotreba), posúvač 12 mesiacov dozadu.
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
  var mShort = { format: function (d) { return mS.format(d).replace('.', '') + ' ' + d.getFullYear(); } };
  var kwh = function (v) { return f0.format(v || 0) + nb + 'kWh'; };
  var eur = function (v) { return f2.format(v || 0) + nb + '€'; };
  var date = function (m) { return new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 15); };
  var range = box.querySelector('[data-yrange]'), prev = box.querySelector('[data-yprev]'), next = box.querySelector('[data-ynext]');
  var rows = [], i = 0;
  function set(sel, txt) { var e = box.querySelector(sel); if (e) e.textContent = txt; }
  function show(n) {
    i = Math.max(0, Math.min(rows.length - 1, n));
    var r = rows[i];
    set('[data-ymonth]', mLong.format(date(r.m)) + (r.partial ? ' (' + L.partial + ')' : ''));
    set('[data-ym="pv"]', kwh(r.pv));
    set('[data-ym="buy"]', kwh(r.buy_kwh)); set('[data-ym-eur="buy"]', eur(r.buy_eur));
    set('[data-ym="sell"]', kwh(r.sell_kwh)); set('[data-ym-eur="sell"]', eur(r.sell_eur));
    set('[data-ym="home"]', kwh(r.home));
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
    set('[data-yfirst]', mShort.format(date(rows[0].m)));
    set('[data-ylast]', mShort.format(date(rows[rows.length - 1].m)));
    box.hidden = false;
    show(rows.length - 1);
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
