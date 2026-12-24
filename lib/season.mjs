// Sviatočný režim (Vianoce / Nový rok). Zapína sa sám podľa dátumu v prehliadači – termíny v site.season.
// Mimo sviatkov je všetko skryté (štýly v assets/style.css, blok „sviatočný režim“).
import { esc } from './markdown.mjs';

const COL = ['#FF9F0A', '#FF453A', '#30D158', '#40C8E0', '#FFD60A'];
const bulb = (x, y, i, r = 4.5) => `<g class="lamp l${i % 2}" style="--c:${COL[i % 5]}"><circle class="halo" cx="${x}" cy="${y}" r="${r * 2.6}"/><circle class="core" cx="${x}" cy="${y}" r="${r}"/></g>`;
const mix = (a, b, n) => Array.from({ length: n }, (_, i) => [a[0] + ((b[0] - a[0]) * (i + .5)) / n, a[1] + ((b[1] - a[1]) * (i + .5)) / n]);
const pine = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -92 L26 -48 H14 L36 -8 H-36 L-14 -48 H-26 Z" fill="${c}"/><path d="M0 -92 L15 -66 Q7 -60 0 -67 Q-8 -60 -15 -66 Z" fill="#DCE8F7"/></g>`;
const burst = (x, y, r, c) => `<g class="burst" style="--c:${c}" transform="translate(${x} ${y})"><g>${Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, k = i % 2 ? .72 : 1; return `<path d="M${(Math.cos(a) * r * .3).toFixed(1)} ${(Math.sin(a) * r * .3).toFixed(1)} L${(Math.cos(a) * r * k).toFixed(1)} ${(Math.sin(a) * r * k).toFixed(1)}"/>`; }).join('')}</g></g>`;

function scene() {
  // pseudonáhodné, ale pri každom builde rovnaké
  let n = 7; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 30 }, () => `<circle cx="${(500 + rnd() * 620).toFixed(0)}" cy="${(rnd() * 190).toFixed(0)}" r="${(.7 + rnd()).toFixed(1)}"/>`).join('');
  const flakes = Array.from({ length: 32 }, () => `<circle cx="${(550 + rnd() * 600).toFixed(0)}" cy="-8" r="${(1.4 + rnd() * 2).toFixed(1)}" style="animation-duration:${(9 + rnd() * 9).toFixed(1)}s;animation-delay:-${(rnd() * 18).toFixed(1)}s"/>`).join('');
  const eave = [...mix([704, 197], [812, 110], 7), ...mix([812, 110], [920, 197], 7)].map(([x, y], i) => bulb(x.toFixed(0), (y + 15).toFixed(0), i, 4)).join('');
  const tree = [[606, 176], [630, 184], [592, 214], [617, 222], [643, 215], [578, 252], [604, 262], [632, 263], [657, 252]].map(([x, y], i) => bulb(x, y, i, 5)).join('');
  return `<svg class="scene" viewBox="0 0 1120 380" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
<defs><linearGradient id="sv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D1A33"/><stop offset="1" stop-color="#3A5687"/></linearGradient>
<radialGradient id="sv-glow"><stop offset="0" stop-color="#FFB340" stop-opacity=".55"/><stop offset="1" stop-color="#FFB340" stop-opacity="0"/></radialGradient></defs>
<rect width="1120" height="380" fill="url(#sv-sky)"/>
<g class="stars" fill="#fff">${stars}</g>
<g class="only-ny">${burst(622, 62, 38, '#FFD60A')}${burst(985, 78, 58, '#FF9F0A')}${burst(724, 74, 28, '#40C8E0')}<g data-bursts></g></g>
<path d="M0 290 Q180 218 380 268 T760 244 T1120 262 V380 H0 Z" fill="#54719F"/>
${pine(480, 288, .7, '#2C5148')}${pine(524, 296, .95, '#28493F')}${pine(1072, 296, 1.15, '#28493F')}${pine(1022, 288, .75, '#2C5148')}
<path d="M0 318 Q240 276 520 304 T1120 292 V380 H0 Z" fill="#E9F1FB"/>
<path d="M0 352 Q300 318 640 346 T1120 336 V380 H0 Z" fill="#CFDEF1"/>
<ellipse class="glow" cx="812" cy="318" rx="190" ry="34" fill="url(#sv-glow)"/>
<g class="house">
<path d="M722 182 L812 112 L902 182 V312 H722 Z" fill="#8F3411"/>
<path d="M722 300 H902 V312 H722 Z" fill="#F6FAFF"/>
<rect class="win" x="744" y="204" width="136" height="75" rx="37.5"/><circle class="wknob" cx="842.5" cy="241.500" r="27"/>
<path d="M700 194 L812 104 L924 194" fill="none" stroke="#3B1608" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M692 190 Q690 178 702 173 L800 95 Q812 85 824 95 L922 173 Q934 178 932 190 Q922 197 914 187 Q904 190 898 178 Q882 178 876 163 Q858 162 850 145 Q832 143 826 126 Q812 116 799 127 Q793 143 775 144 Q768 160 749 162 Q743 177 726 177 Q720 191 710 187 Q702 197 692 190 Z" fill="#F6FAFF"/>
${eave}
</g>
<path class="wire" d="M722 292 C700 322 668 296 648 318 S622 322 617 306"/><path class="spark" d="M722 292 C700 322 668 296 648 318 S622 322 617 306"/>
<g><rect x="609" y="284" width="16" height="26" rx="3" fill="#5A3420"/>
<path d="M617 142 L650 192 H637 L664 234 H649 L684 288 Q617 302 550 288 L585 234 H570 L597 192 H584 Z" fill="#1F6B45"/>
<path d="M617 142 L633 166 Q626 174 617 166 Q608 174 601 166 Z M584 192 H598 L592 201 Q586 200 584 192 Z M650 192 H636 L642 201 Q648 200 650 192 Z M570 234 H586 L579 245 Q571 243 570 234 Z M664 234 H648 L655 245 Q663 243 664 234 Z" fill="#F6FAFF"/>
<path class="star" d="M617 118 l5.500 12 13 1.500 -9.600 9 2.600 13 -11.500 -6.500 -11.500 6.500 2.600 -13 -9.600 -9 13 -1.500 Z"/>${tree}</g>
<g><circle cx="976" cy="304" r="23" fill="#fff"/><circle cx="976" cy="269" r="16" fill="#fff"/><path d="M961 292 Q976 300 991 290 L990 283 Q976 291 962 284 Z" fill="#C2410C"/><path d="M976 269 L958 273 L976 274 Z" fill="#FF9F0A"/><circle cx="971" cy="264" r="2" fill="#1C1C1E"/><circle cx="981" cy="264" r="2" fill="#1C1C1E"/><path d="M976 253 V240" stroke="#1C1C1E" stroke-width="2.500"/>${bulb(976, 238, 1, 3.5)}${bulb(976, 303, 0, 3)}${bulb(976, 314, 2, 3)}</g>
<g class="flakes" fill="#fff">${flakes}</g>
</svg>`;
}

// video = { id, len } zo site.season.video – tlačidlo otvorí prehrávač pod pozdravom (bez JS vedie na YouTube)
export function seasonCard(S, video) {
  const stat = (k, label) => `<div><b data-ny="${k}">–</b><span>${esc(label)}</span></div>`;
  return `<section class="wrap season" aria-label="${esc(S.aria)}">
<div class="sbox">
<div class="sscene">${scene()}</div>
<div class="stext">
<div class="only-xmas"><h2>${esc(S.xmas[0])}</h2><p>${esc(S.xmas[1])}</p></div>
<div class="only-ny"><h2>${esc(S.ny[0])} <span data-ny-year></span></h2><p>${esc(S.ny[1])}</p></div>
<p class="ssign">${esc(S.sign)}</p>
<div class="sacts">
${video ? `<a class="svid" href="https://www.youtube.com/watch?v=${video.id}" data-season-video target="_blank" rel="noopener"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.500v13a1 1 0 0 0 1.500.860l10.500-6.500a1 1 0 0 0 0-1.720l-10.500-6.500A1 1 0 0 0 8 5.500z"/></svg><span>${esc(S.video)} · ${video.len}</span></a>` : ''}
<button type="button" class="slight" role="switch" aria-checked="true" data-lights data-on="${esc(S.on)}" data-off="${esc(S.off)}"><span class="stx"><b>${esc(S.lights)}</b><span data-lights-state>${esc(S.on)}</span></span><span class="stog" aria-hidden="true"></span></button>
<button type="button" class="sfire only-ny" data-fire>${esc(S.fire)}</button>
</div>
</div>
</div>
${video ? `<figure class="yt syt" hidden><a class="yt-play" href="https://www.youtube.com/watch?v=${video.id}" data-yt="${video.id}" rel="noopener" target="_blank"><img src="https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg" alt="${esc(S.video)}" loading="lazy"><span class="yt-btn" aria-hidden="true"></span></a></figure>` : ''}
<div class="sstats only-ny" data-ny-stats hidden><h3>${esc(S.year)} <span data-ny-prev></span></h3><div class="sgrid">${stat('pv', S.pv)}${stat('home', S.home)}${stat('sell_kwh', S.sell)}${stat('buy_kwh', S.buy)}</div></div>
</section>`;
}

// Skorý skript v <head>: nastaví data-season ešte pred vykreslením. Ukážka mimo termínu: ?sviatky=vianoce | novyrok | nie
export const seasonHead = (cfg) => `(function(){try{var h=document.documentElement,d=new Date(),k=(d.getMonth()+1)*100+d.getDate(),q=(location.search.match(/[?&]sviatky=(\\w+)/)||[])[1],s=k>=${cfg.xmas}&&k<${cfg.ny}?'xmas':k>=${cfg.ny}||k<=${cfg.end}?'ny':'';if(q)s={vianoce:'xmas',novyrok:'ny'}[q]||'';if(s)h.dataset.season=s;if(localStorage.getItem('lights')==='off')h.dataset.lights='off';}catch(e){}})();`;
