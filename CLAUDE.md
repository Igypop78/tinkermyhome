# TinkerMyHome – pokyny pre AI

Web **tinkermyhome.com** stavia a píše AI pre Igyho (GitHub Igypop78). Igy schvaľuje dizajn a každý článok **pred** pushom na `main` – push na `main` = nasadenie naostro (Cloudflare Workers).

## Stavba
- `node build.mjs` → `dist/` (bez závislostí, Node ≥ 18). `--check` len kontrola (aj nefunkčných interných odkazov), `--drafts` zahrnie koncepty.
- Cloudflare Workers (statické súbory, `wrangler.jsonc`): build `node build.mjs`, deploy `npx wrangler deploy`, napojené na GitHub – push na `main` = nasadenie.
- `site.config.mjs` – sekcie, pripravované témy (`planned`), projekty, fakty o dome, texty rozhrania SK/EN.
- `lib/markdown.mjs` – vlastný Markdown, `assets/` – CSS (iOS štýl), JS, favicon. `static/` sa kopíruje do koreňa (`_headers`).
- Fotka autora: ak existuje `assets/igy.jpg` (štvorec, min. 200 px), použije sa namiesto krúžku „Ig“.

## Sviatočný režim
Vianoce a Nový rok (svetelná reťaz, sneh na logu, pozdrav na úvode) sa zapnú aj vypnú samy podľa dátumu v prehliadači – termíny `site.season`, texty `season` v `site.config.mjs`, kresba `lib/season.mjs`, štýly na konci `assets/style.css`. Ukážka mimo termínu: `/?sviatky=vianoce`, `/?sviatky=novyrok`, `/?sviatky=nie`.

## Jazyky a adresy
- SK je hlavný jazyk v koreni (`/zacni-tu/<slug>/`), EN pod `/en/` (`/en/start-here/<slug>/`).
- Každý článok má SK aj EN verziu s rovnakým `id` – tak sa prepojí prepínač jazyka. Slug sa prekladá.

## Nový článok
Súbor `content/<sk|en>/<sekcia>/<slug>.md`:
```
---
id: deye-soc            # rovnaké v SK aj EN; ak je v planned, nahradí „Pripravujem“
title: …
description: …          # 1 veta pre Google a sociálne siete
section: energy         # start | energy | home | diy | ai | reviews | projects
also: diy               # voliteľné – článok sa ukáže aj v ďalších sekciách (čiarkou), adresa ostáva v hlavnej
level: 3                # 1 Začiatočník, 2 Pokročilý, 3 Expert
step: 2                 # len pre sekciu start (poradie v ceste Začni tu)
date: 2026-11-08
updated: 2026-11-20     # voliteľné
time: '19:30'           # voliteľné – poradie článkov z rovnakého dňa (novší vyššie)
slug: ako-dostat-soc-do-deye
tldr: Krátke zhrnutie v 2–3 vetách, **tučné** povolené.
draft: true             # voliteľné – nezverejní sa
cover: /img/foto.jpg    # voliteľné – vlastná fotka na kartu (súbor do static/img/)
---
```
Titulka karty: `cover:` → inak miniatúra prvého `::youtube` videa (na úvode nie, ak je to `latestVideo`) → inak vygenerovaná „Linka“ (farba a ikona sekcie, vzor podľa `id`).

Markdown: `##` nadpisy (tvoria obsah), tabuľky, ```` ```yaml nazov.yaml ```` (blok s tlačidlom Kopírovať), rámčeky `:::me Ako to mám ja` / `:::tip` / `:::info` / `:::warn` … `:::`.
Časté otázky sú na jednom mieste: `content/sk/caste-otazky.md` a `content/en/faq.md` (blok `:::faq Nadpis` + riadky `? Otázka` a pod nimi krátka odpoveď s odkazom `→ [Článok](/…/)` … `:::`, vytvára FAQPage pre Google/AI). Do článkov FAQ nedávame. Keď nový článok odpovedá na častú otázku, doplň ju tam (SK aj EN), len z faktov v článku.

Pod každým článkom sa automaticky zobrazí zdieľanie, blok s odberom YouTube (+ `latestVideo`, ak článok nemá vlastné video) a 3 súvisiace články. Video v článku (`::youtube`) dostane VideoObject – dátum zverejnenia videa doplň do `site.videos` v `site.config.mjs`.

## Rast návštevnosti
Plán, témy s potenciálom a scenáre videí sú v `rast/` (nenasadzuje sa). Pri novom článku: kľúčové slovo v `title`, prvej vete a jednom `##`; 2–3 interné odkazy na staršie články a jeden starší článok doplniť o odkaz na nový.

## Štýl písania
- Tykanie, priateľsky, konkrétne. Krátke odseky, žiadna vata.
- Vždy z reálneho Igyho domu (rámček „Ako to mám ja“). Nevymýšľať čísla, ceny ani skúsenosti – čo nevieš, nechaj ako `[DOPLNIŤ]` a spýtaj sa.
- Začiatočníkom vysvetliť pojmy, pokročilým dať YAML na kopírovanie.
- HA YAML v aktuálnej syntaxi (`triggers:` / `trigger:`, `actions:` / `action:`).
- Nezverejňovať IP adresy, heslá, presnú adresu domu ani mená susedov.
- Po napísaní: `node build.mjs`, pozrieť stránku, ukázať Igymu, až po schválení push.
