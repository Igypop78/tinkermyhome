// Generátor webu TinkerMyHome. Bez závislostí: `node build.mjs` → priečinok dist/.
// Obsah: content/<jazyk>/**/*.md (front matter – pozri CLAUDE.md).

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { markdown, frontMatter, esc, inline } from './lib/markdown.mjs';
import { seasonCard, seasonHead } from './lib/season.mjs';
import { site, sections, planned, projects, liveTiles, levels, t as T } from './site.config.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const DIST = path.join(ROOT, 'dist');
const CHECK = process.argv.includes('--check');
const DRAFTS = process.argv.includes('--drafts');

// ---------- pomocné ----------
const read = (p) => fs.readFileSync(p, 'utf8');
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith('.md') ? [path.join(dir, d.name)] : []);
}
function write(rel, content) {
  const p = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const d of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, d.name), t = path.join(dst, d.name);
    d.isDirectory() ? copyDir(s, t) : fs.copyFileSync(s, t);
  }
}
const hash = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);
const fmtDate = (d, lang) => new Date(d + 'T12:00:00Z').toLocaleDateString(lang === 'sk' ? 'sk-SK' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const prefix = (lang) => (lang === site.defaultLang ? '' : `/${lang}`);
const sec = (key) => sections.find((s) => s.key === key);
const secUrl = (key, lang) => `${prefix(lang)}/${sec(key)[lang].slug}/`;

const ICONS = {
  book: 'M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM8 7h8M8 11h6',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8z',
  home: 'M3 11 12 3l9 8M5 9.5V21h14V9.5M10 21v-6h4v6',
  chip: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 3.5a4 4 0 0 1 0 7M18 14a6 6 0 0 1 4 5.6V21',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  server: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  wifi: 'M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  play: 'M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9l5 3-5 3z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  rss: 'M5 5a14 14 0 0 1 14 14M5 11a8 8 0 0 1 8 8M6 18h.01',
  github: 'M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.3c3-.3 6-1.5 6-6.6a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.1-.3-3.6 1.4a12.4 12.4 0 0 0-6.5 0C6 1.1 4.9 1.4 4.9 1.4a4.8 4.8 0 0 0-.1 3.6A5.2 5.2 0 0 0 3.4 8.6c0 5.1 3 6.3 6 6.6a3 3 0 0 0-.9 2.3V21',
};
const icon = (name, size = 19, stroke = 2) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name] || ICONS.book}"/></svg>`;
const chevron = '<svg class="chev" width="9" height="15" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 1.5 7.5 7.5 1.5 13.5"/></svg>';
const PHOTO = fs.existsSync(path.join(ROOT, 'assets/igy.jpg')) ? '/assets/igy.jpg' : null;
const avatar = (size) => PHOTO
  ? `<img class="avatar" src="${PHOTO}" alt="" width="${size}" height="${size}" style="width:${size}px;height:${size}px">`
  : `<span class="avatar" aria-hidden="true" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px">Ig</span>`;
const SUB_URL = site.youtube + '?sub_confirmation=1';
const ytThumb = (id, q = 'hqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`;
// Dátum (YYYY-MM-DD, voliteľne s časom HH:MM) → ISO 8601 s časovou zónou Bratislavy (+01:00 / +02:00 v lete) – Google to chce pri uploadDate/datePublished.
const isoDateTime = (date, time = '12:00') => {
  const m = String(date || '').match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2})(?::\d{2})?)?/);
  if (!m) return undefined;
  const t = m[2] || String(time || '12:00').slice(0, 5);
  const utc = new Date(`${m[1]}T${t}:00Z`);
  const tzName = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Bratislava', timeZoneName: 'shortOffset' }).formatToParts(utc).find((x) => x.type === 'timeZoneName')?.value || 'GMT+1';
  const off = Number((tzName.match(/GMT([+-]\d+)/) || [, '1'])[1]);
  return `${m[1]}T${t}:00${off >= 0 ? '+' : '-'}${String(Math.abs(off)).padStart(2, '0')}:00`;
};
const isoDur = (len) => { const p = String(len || '').split(':').map(Number); if (!p.length || p.some(isNaN)) return undefined; const [s = 0, m = 0, h = 0] = p.reverse(); return `PT${h ? h + 'H' : ''}${m ? m + 'M' : ''}${s}S`; };
const person = { '@type': 'Person', name: site.author, url: site.url + '/o-mne/', sameAs: [site.youtube, site.github] };
// autor článku: Igy, alebo čitateľ zo `site.authors` (front matter `author:`)
const authorOf = (d) => d.author ? site.authors[d.author] : null;
const authorPerson = (d) => { const a = authorOf(d); return a ? { '@type': 'Person', name: a.name, ...(a.github || a.linkedin ? { url: a.github || a.linkedin, sameAs: [a.github, a.linkedin].filter(Boolean) } : {}) } : person; };
const authorAvatar = (a, size) => `<img class="avatar" src="${a.photo}" alt="" width="${size}" height="${size}" style="width:${size}px;height:${size}px">`;
const levelChip = (lvl, lang) => levels[lvl] ? `<span class="lvl ${levels[lvl].cls}">${levels[lvl][lang]}</span>` : '';

// ---------- obsah ----------
const docs = [];
const POLLS = {}; // ankety: id → kľúče možností (Worker podľa nich overuje hlasy)
for (const lang of site.langs) {
  for (const file of walk(path.join(ROOT, 'content', lang))) {
    const { data, body } = frontMatter(read(file));
    if (data.draft && !DRAFTS) continue;
    const rel = path.relative(ROOT, file);
    for (const k of ['title', 'slug']) if (!data[k]) throw new Error(`${rel}: chýba "${k}"`);
    const type = data.type || 'article';
    if (type === 'article') {
      for (const k of ['id', 'section', 'date', 'description']) if (!data[k]) throw new Error(`${rel}: chýba "${k}"`);
      if (!sec(data.section)) throw new Error(`${rel}: neznáma sekcia "${data.section}"`);
      // also: ďalšie sekcie, kde sa článok zobrazí (adresa ostáva v hlavnej sekcii)
      data.also = String(data.also || '').split(',').map((x) => x.trim()).filter(Boolean);
      for (const a of data.also) if (!sec(a)) throw new Error(`${rel}: neznáma sekcia v also "${a}"`);
      if (data.author && !(site.authors || {})[data.author]) throw new Error(`${rel}: neznámy autor "${data.author}" (doplň do site.authors)`);
    }
    const md = markdown(body, { chapters: { title: T[lang].chapters, toGuide: T[lang].toGuide, inVideo: T[lang].inVideo }, copyLabel: T[lang].copy, linesLabel: T[lang].lines, avatar: avatar(28), poll: T[lang].poll });
    for (const pl of md.polls) {
      const prev = POLLS[pl.id];
      if (prev && prev.join() !== pl.options.join()) throw new Error(`${rel}: anketa ${pl.id} má iné možnosti ako v druhom jazyku`);
      POLLS[pl.id] = pl.options;
    }
    const words = body.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
    const url = type === 'page' ? `${prefix(lang)}/${data.slug}/` : `${secUrl(data.section, lang)}${data.slug}/`;
    const vm = [...body.matchAll(/^::youtube\s+([\w-]{6,20})\s*(.*)$/gm)];
    const videos = vm.map((m) => m[1]);
    const videoCaps = Object.fromEntries(vm.map((m) => [m[1], m[2].split(/\s+[–-]\s+/)[0].replace(/\s*\(.*?\)\s*$/, '').replace(/\s+(vo videu|in the video)$/i, '').trim()]));
    const video = videos[0] || null;
    docs.push({ ...data, video, videos, videoCaps, type, lang, url, html: md.html, toc: md.toc, faqs: md.faqs, minutes: Math.max(1, Math.round(words / 200)), file: rel });
  }
}
const articles = (lang) => docs.filter((d) => d.type === 'article' && d.lang === lang).sort((a, b) => `${b.date} ${b.time || ''}`.localeCompare(`${a.date} ${a.time || ''}`));
const findById = (id, lang) => docs.find((d) => d.id === id && d.lang === lang);
const translationOf = (d) => {
  const other = site.langs.find((l) => l !== d.lang);
  if (d.id) { const x = findById(d.id, other); if (x) return x.url; }
  if (d.type === 'page' && d.pair) { const x = docs.find((p) => p.lang === other && p.slug === d.pair); if (x) return x.url; }
  return null;
};

// cesta „Začni tu“ – plánované kroky + vydané články
function startPath(lang) {
  return planned.filter((p) => p.section === 'start').sort((a, b) => a.step - b.step).map((p) => {
    const d = findById(p.id, lang);
    return { step: p.step, title: d ? d.title : p[lang], url: d ? d.url : null, level: p.level };
  });
}
const plannedFor = (key, lang) => planned.filter((p) => p.section === key && !findById(p.id, lang));

// ---------- šablóny ----------
const CSS = read(path.join(ROOT, 'assets/style.css'));
const JS = read(path.join(ROOT, 'assets/app.js'));
const V = hash(CSS + JS);
const FAV = hash(read(path.join(ROOT, 'assets/favicon.svg')));

function layout({ lang, title, description, url, alt, active, body, ogType = 'website', jsonld, image }) {
  const img = image ? (image.startsWith('http') ? image : site.url + image) : site.url + '/img/og-default.jpg';
  const L = T[lang];
  const full = title ? `${title} · ${site.name}` : `${site.name} – ${L.tagline}`;
  const other = site.langs.find((l) => l !== lang);
  const altUrl = alt || T[other].home;
  const nav = sections.map((s) =>
    `<a href="${secUrl(s.key, lang)}"${active === s.key ? ' class="on" aria-current="page"' : ''}>${esc(s[lang].name)}</a>`).join('');
  return `<!doctype html>
<html lang="${L.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description || L.siteDesc)}">
<link rel="canonical" href="${site.url}${url}">
<link rel="alternate" hreflang="${lang}" href="${site.url}${url}">
${alt ? `<link rel="alternate" hreflang="${other}" href="${site.url}${alt}">` : ''}
<link rel="alternate" type="application/rss+xml" title="${site.name}" href="${prefix(lang)}/feed.xml">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title || site.name)}">
<meta property="og:description" content="${esc(description || L.siteDesc)}">
<meta property="og:url" content="${site.url}${url}">
<meta property="og:locale" content="${L.locale}">
<meta property="og:image" content="${esc(img)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(img)}">
<meta name="theme-color" content="#F2F2F7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
${site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}">` : ''}
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/favicon.svg?v=${FAV}" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&amp;text=tinkermyhome&amp;display=swap">
<link rel="stylesheet" href="/assets/style.css?v=${V}">
<script>(function(){try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}})();</script>
<script>${seasonHead(site.season)}</script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">${lang === 'sk' ? 'Preskočiť na obsah' : 'Skip to content'}</a>
<div class="garland" aria-hidden="true"></div>
<header class="top wrap">
<div class="bar">
<div class="brand">
<button class="switch" type="button" data-theme-toggle aria-label="${esc(L.theme)}">
<svg width="40" height="40" viewBox="0 0 64 64" fill="none" aria-hidden="true">
<path d="M8 28 L32 9 L56 28" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path class="snowcap" d="M6 25 Q5 21.500 8 19.500 L29 3.500 Q32 1.500 35 3.500 L56 19.500 Q59 21.500 58 25 Q55 26 53 22.500 Q48 23 46 17.500 Q41 18 38.500 12 Q32 6 25.500 12 Q23 18 18 17.500 Q16 23 11 22.500 Q9 26 6 25 Z"/>
<rect class="track" x="12" y="35" width="40" height="22" rx="11"/><circle class="knob" cx="41" cy="46" r="8"/></svg>
</button>
<a class="wordmark" href="${L.home}">tinker<span>my</span>home</a>
</div>
<div class="tools">
<button class="sbtn" type="button" data-search-open aria-label="${esc(L.search.open)}" title="${esc(L.search.open)} (/)" hidden>${icon('search', 20, 2.2)}</button>
<div class="seg" role="group" aria-label="${esc(L.language)}">
${site.langs.map((l) => l === lang
    ? `<span aria-current="true">${l.toUpperCase()}</span>`
    : `<a href="${altUrl}" hreflang="${l}" lang="${l}">${l.toUpperCase()}</a>`).join('')}
</div>
</div>
</div>
<nav class="pills" aria-label="${esc(L.menu)}">${nav}</nav>
</header>
<main id="main">
${body}
</main>
<footer class="foot wrap">
<span>${site.url.replace('https://', '')} · ${site.author} · © ${site.year}</span>
<span class="links">
<a href="${lang === 'sk' ? '/o-mne/' : '/en/about/'}">${L.about}</a>
<a href="${lang === 'sk' ? '/caste-otazky/' : '/en/faq/'}">${L.faq}</a>
<a href="${SUB_URL}" rel="noopener">${L.youtube}</a>
<a href="${site.github}" rel="noopener">GitHub</a>
<a href="${prefix(lang)}/feed.xml">${L.rss}</a>
</span>
</footer>
<dialog class="search" data-search data-index="${prefix(lang)}/search.json" data-l="${esc(JSON.stringify(L.search))}" aria-label="${esc(L.search.open)}">
<div class="s-box"><div class="s-field">${icon('search', 18, 2.2)}<input type="search" data-search-input placeholder="${esc(L.search.ph)}" aria-label="${esc(L.search.open)}" autocomplete="off" enterkeyhint="search" spellcheck="false"><button type="button" class="s-close" data-search-close>${esc(L.search.close)}</button></div>
<p class="s-status" data-search-status aria-live="polite">${esc(L.search.hint)}</p>
<ol class="s-list" data-search-list></ol></div>
</dialog>
<script src="/assets/app.js?v=${V}" defer></script>
${site.cfAnalyticsToken ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: site.cfAnalyticsToken })}'></script>` : ''}
</body>
</html>
`;
}

// titulka karty: vlastná fotka (cover:) → miniatúra videa → vygenerovaná „Linka“
function seeded(str) { let h = parseInt(hash(str), 16) || 1; return () => ((h = (h * 1103515245 + 12345) % 2147483648) / 2147483648); }
function linkaCover(seed, s) {
  const r = seeded(seed), W = 400, H = 170, cx = 200 + Math.round((r() - .5) * 120), cy = 85;
  const c = s.color, lines = [], dots = [];
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const left = i % 2 === 0, y0 = 22 + Math.round(r() * 126), x0 = left ? -4 : W + 4;
    const xm = left ? Math.round(30 + r() * (cx - 90)) : Math.round(cx + 60 + r() * (W - cx - 90));
    const ex = left ? cx - 30 : cx + 30, ey = cy + Math.round((r() - .5) * 30);
    lines.push(`<path d="M${x0} ${y0}H${xm}V${ey}H${ex}" />`);
    dots.push(`<circle cx="${xm}" cy="${y0}" r="3.2"/>`);
  }
  for (let i = 0; i < 26; i++) dots.push(`<circle cx="${Math.round(r() * W)}" cy="${Math.round(r() * H)}" r="1" opacity=".25"/>`);
  return `<svg class="linka" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="${W}" height="${H}" fill="#0f1114"/>
<g fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round" opacity=".85">${lines.join('')}</g>
<g fill="${c}">${dots.join('')}</g>
<circle cx="${cx}" cy="${cy}" r="34" fill="#0f1114" stroke="${c}" stroke-width="2"/>
<circle cx="${cx}" cy="${cy}" r="44" fill="none" stroke="${c}" stroke-width="1" opacity=".3"/>
<g transform="translate(${cx - 18} ${cy - 18}) scale(1.5)" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[s.icon] || ICONS.book}"/></g>
</svg>`;
}
function cover(d, s, { noVideo = false } = {}) {
  if (d.cover) return `<span class="cover photo"><img src="${esc(d.cover)}" alt="" loading="lazy"></span>`;
  if (d.video && !noVideo) return `<span class="cover photo"><img src="https://i.ytimg.com/vi/${d.video}/hqdefault.jpg" alt="" loading="lazy"><span class="yt-badge">${icon('play', 16, 2)}</span></span>`;
  return `<span class="cover gen">${linkaCover(d.id || d.slug || d.en || '', s)}</span>`;
}
function articleCard(d, lang, opt) {
  const s = sec(d.section);
  return `<a class="card post" href="${d.url}">
${cover(d, s, opt)}
<span class="body"><span class="meta"><span>${esc(s[lang].name)}${authorOf(d) ? ` · ${esc(authorOf(d).name)}` : ''}</span>${levelChip(d.level, lang)}</span>
<span class="title">${esc(d.title)}</span></span></a>`;
}
function plannedCard(p, lang) {
  const s = sec(p.section);
  return `<div class="card post planned">
${cover(p, s)}
<span class="body"><span class="meta"><span>${esc(s[lang].name)} · ${T[lang].soon}</span>${levelChip(p.level, lang)}</span>
<span class="title">${esc(p[lang])}</span></span></div>`;
}
function row({ href, title, sub, color, iconName, badge }) {
  const inner = `<span class="ico" style="background:${color}">${icon(iconName)}</span>
<span class="txt"><span class="t">${esc(title)}</span>${sub ? `<span class="s">${esc(sub)}</span>` : ''}</span>
${badge ? `<span class="badge">${esc(badge)}</span>` : ''}${href ? chevron : ''}`;
  return href ? `<a class="row" href="${href}">${inner}</a>` : `<div class="row dim">${inner}</div>`;
}
function projectRows(lang) {
  const L = T[lang];
  return projects.map((p) => {
    const repo = p.url.split('/').slice(-2);
    const hacs = p.hacs ? `<a class="get" href="https://my.home-assistant.io/redirect/hacs_repository/?owner=${repo[0]}&amp;repository=${repo[1]}&amp;category=${p.hacs}" target="_blank" rel="noopener" title="${esc(L.hacsTitle)}">${L.hacsBtn}</a>` : '';
    return `<div class="row prow">
<span class="ico big" style="background:${p.color}">${icon(p.icon, 28, 1.8)}</span>
<a class="txt stretch" href="${p.url}" rel="noopener"><span class="t">${esc(lang === 'en' && p.nameEn ? p.nameEn : p.name)}</span><span class="s">${esc(p[lang])}</span></a>
<span class="pacts">${hacs}<a class="get gh" href="${p.url}" rel="noopener" aria-label="GitHub ${esc(p.name)}">${icon('github', 18, 2)}</a></span></div>`;
  }).join('');
}

// Úvod: kompaktný „Pulz domu“ (ako widget v iOS) – rovnaké /api/live ako tmavý pás.
function pulseCard(lang) {
  const P = T[lang].pulse;
  const tile = (v, fmt, label, cls = '', sub) => `<div class="pt${cls}"><b data-v="${v}" data-fmt="${fmt}">–</b><span>${esc(label)}</span>${sub ? `<small>${esc(sub[0])} <b data-v="${sub[1]}" data-fmt="${sub[2]}">–</b></small>` : ''}</div>`;
  return `<div class="pulse" aria-labelledby="pulse-h">
<div class="phead"><span class="pdot" aria-hidden="true"></span><h2 id="pulse-h">${esc(P.title)}</h2><span class="pwhen live-now" hidden><span class="dot" aria-hidden="true"></span><span data-live-text></span></span></div>
<div class="pgrid">${tile('now.pv_w', 'kw', P.pv, ' sun', [P.today, 'today.pv_kwh', 'kwh'])}${tile('now.battery_soc', 'pct', P.soc, ' bat')}${tile('today.balance_eur', 'eurs', P.bal, '', [P.month, 'month.balance_eur', 'eurs'])}${tile('today.autonomy', 'pct', P.auto, '', [P.month, 'month.autonomy', 'pct'])}</div>
<p class="pnote">${esc(P.how)}</p>
<a class="pmore" href="${secUrl('home', lang)}">${esc(P.more)} ${chevron}</a>
</div>`;
}

// Článok, v ktorom je video (prvý podľa dátumu).
function articleWithVideo(id, lang) { return articles(lang).find((d) => (d.videos || []).includes(id)); }
function vlen(id) { return (site.videos || {})[id]?.len || (site.latestVideo?.id === id ? site.latestVideo.len : ''); }

// Úvod: veľká karta najnovšieho videa + odkaz na návod.
function videoCard(lang) {
  const v = site.latestVideo; if (!v) return '';
  const V = T[lang].vid;
  const a = articleWithVideo(v.id, lang);
  return `<div class="vcard">
<figure class="yt"><a class="yt-play" href="https://www.youtube.com/watch?v=${v.id}" data-yt="${v.id}" rel="noopener" target="_blank"><img src="https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg" alt="${esc(v[lang])}" loading="lazy"><span class="yt-btn" aria-hidden="true"></span><span class="vbadge"><span class="rdot" aria-hidden="true"></span>${esc(V.badge)} · ${v.len}</span></a></figure>
<div class="vbody"><h2>${esc(v[lang])}</h2>
<div class="vacts">${a ? `<a class="btn" href="${a.url}">${esc(V.guide)}</a>` : ''}<a class="btn soft" href="${SUB_URL}" target="_blank" rel="noopener">${icon('play', 18, 2)}<span>${esc(T[lang].subBtn)}</span></a></div></div>
</div>`;
}

// Úvod: pás všetkých videí, každé s článkom (video + návod).
function videoStrip(lang) {
  const V = T[lang].vid;
  const ids = Object.keys(site.videos || {}).sort((x, y) => (site.videos[y].date || '').localeCompare(site.videos[x].date || ''));
  const cards = ids.map((id) => { const a = articleWithVideo(id, lang); return a ? `<a class="vs" href="${a.url}">
<span class="cover photo"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy"><span class="vlen">${vlen(id)}</span></span>
<span class="vs-b"><span class="cap">${esc(sec(a.section)[lang].name)} · ${esc(V.both)}</span><b>${esc(a.videos.length > 1 && a.videoCaps[id] ? a.videoCaps[id] : a.title)}</b></span></a>` : ''; }).join('');
  return `<div class="shead"><h2>${esc(V.strip)}</h2><p>${esc(V.stripSub)}</p></div>
<div class="vstrip" tabindex="0">${cards}<a class="vs vs-ch" href="${site.youtube}" target="_blank" rel="noopener"><span class="ico big" style="background:#FF0000">${icon('play', 28, 1.8)}</span><b>${esc(V.channel)}</b><span>@TinkerMyHome</span></a></div>`;
}

// Karta „Ako funguje náš dom“ so živými číslami z HA (úvod aj sekcia Môj dom).
function liveBand(lang, withCta) {
  const L = T[lang];
  const text = withCta ? L.tourText : L.liveText;
  return `<div class="band">
<div><span class="eyebrow">${withCta ? L.tourEyebrow : L.liveEyebrow}</span><h2>${L.tourTitle}</h2><p>${text}</p>${withCta ? `<a class="btn alt" href="${secUrl('home', lang)}">${L.tourCta}</a>` : ''}</div>
<div class="live-wrap"><div class="tiles">${liveTiles[lang].map((f) => `<div class="tile"${f.title ? ` title="${esc(f.title)}"` : ''}><b data-v="${f.v}" data-fmt="${f.fmt}">–</b><span>${esc(f.label)}</span><small>${esc(f.sub)} <b data-v="${f.sv}" data-fmt="${f.sfmt || f.fmt}">–</b></small></div>`).join('')}</div>
<p class="live-now" hidden><span class="dot" aria-hidden="true"></span><span data-live-text></span></p></div>
</div>`;
}

// Jeden mesiac graficky (odkiaľ prišla elektrina / kam išla, peniaze) + posúvač 12 mesiacov dozadu nad stĺpcami výroby FVE.
// Dáta z /api/live (pole months), kreslí assets/app.js.
function yearBand(lang) {
  const Y = T[lang].year;
  const l = { partial: Y.partial, buy: Y.buy, sell: Y.sell, pv: Y.pv, home: Y.home, diff: Y.diff, mini: Y.mini };
  return `<div class="year" data-year data-l="${esc(JSON.stringify(l))}" hidden>
<div class="yhead"><h2>${esc(Y.title)}</h2><p>${esc(Y.sub)}</p></div>
<div class="ynav"><button type="button" class="farr" data-yprev aria-label="${esc(Y.prev)}">‹</button><b class="ymonth" data-ymonth aria-live="polite">–</b><button type="button" class="farr" data-ynext aria-label="${esc(Y.next)}">›</button></div>
<div class="ygrid2">
<div class="ypanel"><h3>${esc(Y.flow)}</h3>
<div class="yrow"><span class="yrl">${esc(Y.from)}</span><div class="ybar" data-ybar="in"></div><div class="yleg" data-yleg="in"></div></div>
<div class="yrow"><span class="yrl">${esc(Y.to)}</span><div class="ybar" data-ybar="out"></div><div class="yleg" data-yleg="out"></div></div>
</div>
<div class="ypanel"><h3>${esc(Y.money)}</h3>
<div class="ymoney" data-ymoney></div>
<p class="ydiff" data-ydiff></p>
</div>
</div>
<div class="ymini" data-ymini aria-hidden="true"></div>
<input class="yrange" type="range" min="0" max="12" step="1" value="12" data-yrange aria-label="${esc(Y.slider)}">
<div class="yends"><span data-yfirst></span><span class="ymini-l">${esc(Y.mini)}</span><span data-ylast></span></div>
</div>`;
}

// ---------- stránky ----------
function homePage(lang) {
  const L = T[lang];
  const list = articles(lang);
  const sp = startPath(lang);
  const FEAT = 4;
  const feat = list.slice(0, FEAT);
  const latest = list.slice(FEAT, FEAT + 6).map((d) => articleCard(d, lang, { noVideo: d.video === site.latestVideo?.id }));
  const fill = planned.filter((p) => p.section !== 'start' && !findById(p.id, lang)).slice(0, Math.max(0, 3 - latest.length)).map((p) => plannedCard(p, lang));
  const proRows = ['energy', 'diy', 'home', 'community'].map((k) => { const s = sec(k); return row({ href: secUrl(k, lang), title: s[lang].name, sub: s[lang].desc, color: s.color, iconName: s.icon }); });
  const body = `
${seasonCard(L.season, site.season.video)}
<section class="hero wrap">
<div class="hero-text">
<div class="hello">${avatar(52)}<span><b>${L.hello}</b><span>${L.helloSub}</span></span></div>
<h1>${L.heroTitle}</h1>
<p class="lead">${L.heroText}</p>
<div class="ctas"><a class="btn" href="${secUrl('start', lang)}">${L.ctaStart}</a><a class="btn soft" href="${secUrl('home', lang)}">${L.ctaTour}</a></div>
</div>
${feat.length ? `<aside class="featured" aria-label="${esc(L.latest)}" data-carousel>
<div class="fhead"><h2 class="ghead">${L.latest}</h2>${feat.length > 1 ? `<span class="fnav"><span class="fcount" aria-hidden="true"><b data-cur>1</b> / ${feat.length}</span><button type="button" class="farr" data-prev aria-label="${esc(L.prev)}">‹</button><button type="button" class="farr" data-next aria-label="${esc(L.next)}">›</button></span>` : ''}</div>
<div class="ftrack" data-track tabindex="0">${feat.map((d, i) => `<div class="fslide" role="group" aria-roledescription="slide" aria-label="${esc(L.slide)} ${i + 1} / ${feat.length}">${articleCard(d, lang, { noVideo: d.video === site.latestVideo?.id })}</div>`).join('')}</div>
${feat.length > 1 ? `<div class="fdots">${feat.map((d, i) => `<button type="button" data-dot="${i}" aria-label="${esc(L.slide)} ${i + 1}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div>` : ''}
</aside>` : ''}
</section>
<section class="wrap bento">${pulseCard(lang)}${videoCard(lang)}</section>
<section class="wrap groups">
<div><h2 class="ghead">${L.groupNew}</h2><div class="list">${sp.map((p) => row({ href: p.url, title: p.title, sub: L.pathOf(p.step, sp.length), color: '#34C759', iconName: 'book', badge: p.url ? '' : L.soon })).join('')}</div></div>
<div><h2 class="ghead">${L.groupPro}</h2><div class="list">${proRows.join('')}</div></div>
</section>
<section class="wrap">
<div class="shead"><h2>${latest.length ? L.moreArticles : L.planned}</h2></div>
<div class="posts">${latest.join('')}${fill.join('')}</div>
</section>
<section class="wrap">${videoStrip(lang)}</section>
<section class="wrap">
<div class="shead"><h2>${L.projects}</h2><p>${L.projectsSub}</p></div>
<div class="list projects">${projectRows(lang)}</div>
</section>`;
  const jsonld = { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url + T[lang].home, inLanguage: lang, description: L.siteDesc, author: person, publisher: person };
  return layout({ lang, url: T[lang].home, alt: T[site.langs.find((l) => l !== lang)].home, body, jsonld });
}

function sectionPage(s, lang) {
  const L = T[lang];
  const list = articles(lang).filter((d) => d.section === s.key || (d.also || []).includes(s.key));
  let content;
  if (s.key === 'start') {
    const sp = startPath(lang);
    content = `<ol class="list path">${sp.map((p) => `<li>${row({ href: p.url, title: p.title, sub: L.pathOf(p.step, sp.length), color: '#34C759', iconName: 'book', badge: p.url ? '' : L.soon })}</li>`).join('')}</ol>`;
    const extra = list.filter((d) => !sp.some((p) => p.url === d.url)).reverse();
    if (extra.length) content += `<h2 class="ghead">${L.startMore}</h2><div class="posts">${extra.map((d) => articleCard(d, lang)).join('')}</div>`;
  } else {
    const plan = plannedFor(s.key, lang);
    content = (s.key === 'home' ? `<div class="live-top">${liveBand(lang, false)}${yearBand(lang)}</div>` : '') + (list.length ? `<div class="posts">${list.map((d) => articleCard(d, lang)).join('')}</div>` : '') +
      (s.key === 'projects' ? `<div class="list projects">${projectRows(lang)}</div>` : '') +
      (!list.length && !plan.length && s.key !== 'projects' ? `<p class="empty">${esc(L.emptySection)}</p>` : '') +
      (plan.length ? `<h2 class="ghead">${L.planned}</h2><div class="list">${plan.map((p) => row({ title: p[lang], sub: levels[p.level][lang], color: s.color, iconName: s.icon, badge: L.soon })).join('')}</div>` : '');
  }
  const other = site.langs.find((l) => l !== lang);
  const body = `<section class="wrap page-head"><span class="ico xl" style="background:${s.color}">${icon(s.icon, 30, 1.8)}</span><h1>${esc(s[lang].name)}</h1><p class="lead">${esc(s[lang].desc)}</p></section>
<section class="wrap section">${content}</section>`;
  return layout({ lang, title: s[lang].name, description: s[lang].desc, url: secUrl(s.key, lang), alt: secUrl(s.key, other), active: s.key, body });
}

function articlePage(d) {
  const L = T[d.lang];
  const s = sec(d.section);
  const alt = translationOf(d);
  const sp = d.section === 'start' ? startPath(d.lang) : null;
  const idx = sp ? sp.findIndex((p) => p.url === d.url) : -1;
  const pathBox = sp && idx >= 0 ? `<div class="side-box"><span class="cap">${esc(s[d.lang].name)} · ${idx + 1} / ${sp.length}</span>
<div class="progress"><span style="width:${Math.round(((idx + 1) / sp.length) * 100)}%"></span></div>
<ol class="steps">${sp.map((p, k) => `<li class="${k === idx ? 'on' : k < idx ? 'done' : ''}"><span class="n">${k + 1}</span>${p.url && k !== idx ? `<a href="${p.url}">${esc(p.title)}</a>` : `<span>${esc(p.title)}${p.url ? '' : ` <em>· ${L.soon}</em>`}</span>`}</li>`).join('')}</ol></div>` : '';
  const prevNext = sp && idx >= 0 ? (() => {
    const prev = sp[idx - 1], next = sp[idx + 1];
    const cell = (p, dir) => p ? (p.url
      ? `<a class="pn ${dir}" href="${p.url}"><span>${dir === 'next' ? L.next + ' →' : '← ' + L.prev}</span><b>${esc(p.title)}</b></a>`
      : `<div class="pn ${dir} dim"><span>${dir === 'next' ? L.next : L.prev} · ${L.soon}</span><b>${esc(p.title)}</b></div>`) : '<span></span>';
    return `<nav class="prevnext" aria-label="${esc(s[d.lang].name)}">${cell(prev, 'prev')}${cell(next, 'next')}</nav>`;
  })() : '';
  const pageUrl = site.url + d.url;
  const enc = encodeURIComponent;
  const shareLinks = [
    ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${enc(pageUrl)}`],
    ['WhatsApp', `https://wa.me/?text=${enc(d.title + ' ' + pageUrl)}`],
    ['X', `https://x.com/intent/post?url=${enc(pageUrl)}&text=${enc(d.title)}`],
    ['Reddit', `https://www.reddit.com/submit?url=${enc(pageUrl)}&title=${enc(d.title)}`],
    ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${enc(pageUrl)}`],
  ];
  const share = `<div class="share" data-share-url="${pageUrl}" data-share-title="${esc(d.title)}">
<p class="cap">${L.share}</p><p class="share-txt">${L.shareText}</p>
<div class="share-btns"><button type="button" class="chip" data-share-native hidden>${L.share}</button>${shareLinks.map(([n, u]) => `<a class="chip" href="${u}" target="_blank" rel="noopener nofollow">${n}</a>`).join('')}<button type="button" class="chip" data-copy-link data-done="${esc(L.linkCopied)}">${L.copyLink}</button></div></div>`;
  const vid = site.latestVideo && !d.video && site.latestVideo.id;
  const subBox = `<aside class="subbox">
<div class="sub-txt"><span class="cap">YouTube · TinkerMyHome</span><h2 class="sub-h">${L.subTitle}</h2><p>${L.subText}</p>
<a class="btn yt-sub" href="${SUB_URL}" target="_blank" rel="noopener">${icon('play', 20, 2)}<span>${L.subBtn}</span></a></div>
${vid ? `<a class="sub-vid" href="https://www.youtube.com/watch?v=${vid}" target="_blank" rel="noopener"><span class="cover photo"><img src="${ytThumb(vid)}" alt="" loading="lazy"><span class="yt-badge">${icon('play', 16, 2)}</span></span><span class="sub-vt"><span class="cap">${L.watchAlso}</span><b>${esc(site.latestVideo[d.lang])}</b><span>${site.latestVideo.len}</span></span></a>` : ''}
</aside>`;
  const others = articles(d.lang).filter((x) => x.url !== d.url);
  const related = [...others.filter((x) => x.section === d.section), ...others.filter((x) => x.section !== d.section)].slice(0, 3);
  const relatedBox = related.length ? `<section class="related"><h2 class="ghead">${L.related}</h2><div class="posts">${related.map((x) => articleCard(x, d.lang)).join('')}</div></section>` : '';
  const sideSub = `<a class="side-box side-yt" href="${SUB_URL}" target="_blank" rel="noopener"><span class="ico" style="background:#FF0000">${icon('play')}</span><span><b>${L.subSide}</b><span>${L.subSideText}</span></span></a>`;
  const au = authorOf(d);
  const aboutBox = au ? `<aside class="author-box">${authorAvatar(au, 64)}<div><span class="cap">${L.aboutAuthor}</span><h2 class="ab-name">${esc(au.name)}</h2><p class="ab-place">${esc(au[d.lang].place)}</p><p>${esc(au[d.lang].bio)}</p>
<p class="ab-links">${au.github ? `<a href="${au.github}" rel="noopener">GitHub</a>` : ''}${au.linkedin ? `<a href="${au.linkedin}" rel="noopener">LinkedIn</a>` : ''}${au.email ? `<a href="mailto:${au.email}">${esc(au.email)}</a>` : ''}</p></div></aside>` : '';
  const dateLine = d.updated && d.updated !== d.date ? `${L.updated} ${fmtDate(d.updated, d.lang)}` : fmtDate(d.date, d.lang);
  const body = `<article class="wrap article">
<header class="art-head">
<a class="crumb" href="${secUrl(d.section, d.lang)}">${esc(s[d.lang].name)}</a>
<h1>${esc(d.title)}</h1>
<div class="byline">${au ? authorAvatar(au, 40) : avatar(40)}<span class="who"><b>${au ? esc(au.name) : site.author}</b><span>${au ? `${esc(au[d.lang].place)} · ` : ''}${dateLine} · ${L.minRead(d.minutes)}</span></span>
<span class="lvlline">${levelChip(d.level, d.lang)}${sp && idx >= 0 ? ` <span class="part">${L.pathOf(idx + 1, sp.length)}</span>` : ''}</span>
${alt ? `<a class="other" href="${alt}" hreflang="${d.lang === 'sk' ? 'en' : 'sk'}">${L.readOther}</a>` : ''}</div>
</header>
<div class="art-grid">
<div class="prose">
${d.tldr ? `<div class="tldr"><span class="cap">${L.tldr}</span><p>${inline(d.tldr)}</p></div>` : ''}
${d.html}
${aboutBox}
${prevNext}
${share}
${subBox}
</div>
<aside class="side">
${d.toc.length > 1 ? `<nav class="side-box toc" aria-label="${esc(L.toc)}"><span class="cap">${L.toc}</span>${d.toc.map((h) => `<a href="#${h.id}">${esc(h.text)}</a>`).join('')}</nav>` : ''}
${pathBox}
${sideSub}
</aside>
</div>
${relatedBox}
</article>`;
  const image = d.cover || (d.video ? ytThumb(d.video) : null);
  const imgAbs = image ? (image.startsWith('http') ? image : site.url + image) : site.url + '/img/og-default.jpg';
  const graph = [
    { '@type': 'Article', headline: d.title, description: d.description, image: imgAbs, datePublished: isoDateTime(d.date, d.time), dateModified: d.updated ? isoDateTime(d.updated) : isoDateTime(d.date, d.time), inLanguage: d.lang, author: authorPerson(d), publisher: person, url: pageUrl, mainEntityOfPage: pageUrl, articleSection: s[d.lang].name },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: site.name, item: site.url + L.home },
      { '@type': 'ListItem', position: 2, name: s[d.lang].name, item: site.url + secUrl(d.section, d.lang) },
      { '@type': 'ListItem', position: 3, name: d.title, item: pageUrl }] },
  ];
  if (d.video) {
    const meta = (site.videos || {})[d.video] || {};
    const caption = (d.html.match(new RegExp(`data-yt="${d.video}"[\\s\\S]*?<figcaption>([\\s\\S]*?)</figcaption>`)) || [])[1];
    graph.push({ '@type': 'VideoObject', name: meta[d.lang] || (site.latestVideo?.id === d.video ? site.latestVideo[d.lang] : d.title),
      description: caption ? caption.replace(/<[^>]+>/g, '').trim() : d.description, thumbnailUrl: [ytThumb(d.video), ytThumb(d.video, 'maxresdefault')],
      uploadDate: meta.date ? isoDateTime(meta.date) : isoDateTime(d.date, d.time), duration: isoDur(meta.len), embedUrl: `https://www.youtube-nocookie.com/embed/${d.video}`, contentUrl: `https://www.youtube.com/watch?v=${d.video}`, author: person });
  }
  if (d.faqs?.length) graph.push({ '@type': 'FAQPage', mainEntity: d.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  const jsonld = { '@context': 'https://schema.org', '@graph': graph };
  return layout({ lang: d.lang, title: d.title, description: d.description, url: d.url, alt, active: d.section, body, ogType: 'article', jsonld, image });
}

function plainPage(d) {
  const body = `<article class="wrap article"><header class="art-head"><h1>${esc(d.title)}</h1></header><div class="art-grid"><div class="prose">${d.html}</div></div></article>`;
  const jsonld = d.faqs?.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: d.lang, url: site.url + d.url, mainEntity: d.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null;
  return layout({ lang: d.lang, title: d.title, description: d.description, url: d.url, alt: translationOf(d), body, jsonld });
}

function notFound() {
  const L = T.sk, E = T.en;
  const body = `<section class="wrap page-head"><h1>404</h1><p class="lead">${L.notFoundText}<br><span lang="en">${E.notFoundText}</span></p>
<div class="ctas"><a class="btn" href="/">${L.backHome}</a><a class="btn soft" href="/en/" lang="en">${E.backHome}</a></div></section>`;
  return layout({ lang: 'sk', title: L.notFound, url: '/404', body });
}

function feed(lang) {
  const L = T[lang];
  const items = articles(lang).slice(0, 30).map((d) => `<item><title>${esc(d.title)}</title><link>${site.url}${d.url}</link><guid>${site.url}${d.url}</guid><pubDate>${new Date(d.date + 'T08:00:00Z').toUTCString()}</pubDate><description>${esc(d.description)}</description></item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${site.name}</title><link>${site.url}${L.home}</link><description>${esc(L.siteDesc)}</description><language>${lang}</language>
${items}
</channel></rss>
`;
}

// ---------- zostavenie ----------
const pages = new Map();
for (const lang of site.langs) {
  pages.set(`${prefix(lang)}/index.html`, homePage(lang));
  for (const s of sections) pages.set(`${prefix(lang)}/${s[lang].slug}/index.html`, sectionPage(s, lang));
  pages.set(`${prefix(lang)}/feed.xml`, feed(lang));
}
for (const d of docs) {
  const key = `${d.url}index.html`;
  if (pages.has(key)) throw new Error(`Duplicitná adresa ${d.url} (${d.file})`);
  pages.set(key, d.type === 'page' ? plainPage(d) : articlePage(d));
}
pages.set('/404.html', notFound());

const urls = [...pages.keys()].filter((k) => k.endsWith('index.html')).map((k) => k.replace(/index\.html$/, ''));
pages.set('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => { const d = docs.find((x) => x.url === u); const lm = d && (d.updated || d.date); return `<url><loc>${site.url}${u}</loc>${lm ? `<lastmod>${lm}</lastmod>` : ''}</url>`; }).join('\n')}
</urlset>
`);
pages.set('/polls.json', JSON.stringify(POLLS));

// Index pre vyhľadávanie (assets/app.js ho načíta až pri otvorení hľadania).
// Text článku rozdelený po nadpisoch ##/### – výsledok vedie rovno na časť, kde sa slovo spomína. Kód a ankety sa neindexujú.
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const plain = (h) => h.replace(/<\/(a|b|strong|em|i|code|span|mark)>/g, '').replace(/<(a|b|strong|em|i|code|span|mark)( [^>]*)?>/g, '').replace(/<[^>]+>/g, ' ').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ENT[e]).replace(/\s+/g, ' ').trim();
function searchIndex(lang) {
  const list = [...articles(lang), ...docs.filter((d) => d.type === 'page' && d.lang === lang)];
  return list.map((d) => {
    const html = d.html.replace(/<figure class="code[\s\S]*?<\/figure>/g, ' ').replace(/<form class="poll"[\s\S]*?<\/form>/g, ' ')
      .replace(/<a class="anchor"[^>]*>#<\/a>/g, '');
    const parts = html.split(/(?=<h[23] id=")/);
    const p = parts.map((part) => {
      const m = part.match(/^<h[23] id="([^"]+)">([\s\S]*?)<\/h[23]>/);
      return m ? [m[1], plain(m[2]), plain(part.slice(m[0].length))] : ['', '', plain(part)];
    }).filter((x) => x[1] || x[2]);
    return { u: d.url, t: d.title, d: d.description || '', s: d.type === 'article' ? sec(d.section)[lang].name : '', x: d.tldr ? plain(inline(d.tldr)) : '', p };
  });
}
for (const lang of site.langs) pages.set(`${prefix(lang)}/search.json`, JSON.stringify(searchIndex(lang)));
pages.set('/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);

// kontrola interných odkazov
const known = new Set([...urls, ...[...pages.keys()]]);
const broken = [];
for (const [k, html] of pages) {
  if (!k.endsWith('.html')) continue;
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const u = m[1];
    if (u.startsWith('/assets/')) continue;
    if (fs.existsSync(path.join(ROOT, 'static', u)) && fs.statSync(path.join(ROOT, 'static', u)).isFile()) continue;   // súbory zo static/ (napr. /ukazky/wall.html)
    if (!known.has(u) && !known.has(u + 'index.html')) broken.push(`${k} → ${u}`);
  }
}
if (broken.length) { console.error('Nefunkčné odkazy:\n' + broken.join('\n')); process.exit(1); }

if (!CHECK) {
  fs.rmSync(DIST, { recursive: true, force: true });
  for (const [k, v] of pages) write(k, v);
  copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));
  if (fs.existsSync(path.join(ROOT, 'static'))) copyDir(path.join(ROOT, 'static'), DIST);
}
console.log(`${CHECK ? 'Kontrola OK' : 'Hotovo'}: ${docs.length} dokumentov, ${pages.size} súborov${CHECK ? '' : ' → dist/'}`);
