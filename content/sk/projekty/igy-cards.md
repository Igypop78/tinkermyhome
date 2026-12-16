---
id: igy-cards
cover: /img/clanky/titulky/igy-cards.jpg
title: Igy Cards – moje karty pre Home Assistant dashboard, ktorý funguje na mobile aj na počítači
description: Igy Cards je balík 11 vlastných kariet pre Home Assistant dashboard – energia, voda a plyn na jednej karte, viac termostatov naraz, rozbaľovacie izby, batéria, kamery. Jeden štýl, vizuálny editor, slovenčina aj angličtina.
section: projects
level: 2
date: 2026-12-16
time: '09:00'
slug: igy-cards
tldr: Chcel som **Home Assistant dashboard**, ktorý sedí presne mojim potrebám – všetky termostaty na jednej karte, elektrina, voda a plyn naraz, každá izba ako jedna rozbaľovacia karta. Tak vznikol balík **Igy Cards**: **11 kariet** v jednom štýle, s vizuálnym editorom, v slovenčine aj angličtine. Robené pre mobil, ale fungujú aj na počítači – mám tak **jeden dashboard pre oba**. Zadarmo, open source.
---

**Home Assistant dashboard** sa dá poskladať zo štandardných kariet. Lenže keď ich máš doma desiatky, začneš sa preklikávať cez päť dashboardov a na mobile donekonečna scrolluješ cez karty, ktoré ti ukazujú jednu vec.

Ja som chcel karty, ktoré sedia presne mojim potrebám. Napríklad:

- **viac termostatov na jednej karte**, ktoré sa dajú jednoducho ovládať a nezaberajú veľa miesta,
- **elektrinu, vodu aj plyn naraz** – aktuálne výkony, dennú spotrebu, dodávku a odber zo siete – a po rozkliknutí väčší detail, aj v súvislosti s predajom a nákupom na spote,
- **izby ako jednu kartu**, na ktorej sú všetky zariadenia v miestnosti, aby som mal na jednej stránke prehľad o celom dome.

Tak som si ich spravil. Z pôvodne samostatných kariet je dnes balík **Igy Cards** – 11 kariet v jednom spoločnom štýle, v jednom súbore, s jednou inštaláciou.

![Igy Cards – karta energie, počasia a batérie](/img/clanky/titulky/igy-cards.jpg)

*Tri z jedenástich kariet: energia, počasie s predpoveďou výroby FVE a batéria (ukážkové dáta).*

## Prečo vlastné karty

Najlepšie to vidno na kartách izieb. Chcel som mať na mobile všetky izby pod sebou, ale tak, aby to nezaberalo veľa miesta. Preto sú karty **rozbaľovacie**.

Zbalená izba ukáže to podstatné: svieti, nesvieti, sú otvorené dvere, kúri sa. Na mobile tak len scrollujem, prejdem na izbu a hneď vidím, čo sa v nej deje. Keď chcem detail a ostatné zariadenia, izbu rozkliknem. Je to veľmi praktické ovládanie a nemusím mať pre každú miestnosť vlastnú stránku.

Rovnaký princíp majú aj ostatné karty: hore prehľad na jeden pohľad, detail po ťuknutí. Aj karta s pár entitami na ovládanie či karta kamier sú ladené tak, aby nezaberali zbytočne veľa miesta.

Pri počasí som chcel prehľadnú aktuálnu predpoveď, ktorá mi zároveň ukáže **predpoveď výroby z FVE**. Žiadna karta, ktorú som poznal, to neponúkala – tak vznikla vlastná. A pri batérii mám tri kusy, takže som chcel jednu kartu, kde vidím celú batériu aj stav každého BMS, balansovanie a tak ďalej.

Väčšina kariet teda odráža to, ako Home Assistant používam ja. Sú dosť špecifické pre môj setup. Možno nie sú sexy, ale pre mňa sú maximálne funkčné.

Dlho trvalo ich doladiť tak, aby sa **všetko dalo nastaviť cez rozhranie** a nebolo treba nič robiť v kóde. Vďaka tomu ich môžeš prispôsobiť aj svojmu domu, aj keď ho máš úplne inak ako ja.

:::info Čo je karta a dashboard
**Dashboard** je stránka v Home Assistante, na ktorej ovládaš dom a vidíš jeho stav. Skladá sa z **kariet** – každá ukazuje jedno zariadenie alebo jednu tému. Home Assistant má vlastné karty, ďalšie si môžeš doinštalovať z komunity cez HACS (v novších verziách Marketplace).
:::

## Čo je v balíku

| Karta | Typ | Čo ukazuje |
|---|---|---|
| Energia | `igy-energy-card` | aktuálny výkon domu a odkiaľ ide (FVE, batéria, sieť), FVE, batéria, sieť, plyn, voda, TÚV, dnešná bilancia v €, rozbaľovací prehľad deň/týždeň/mesiac/rok z Energy panela aj s nákladmi |
| Príbeh energie | `igy-energy-story-card` | na celú obrazovku: čo ti FVE a batéria priniesli za mesiac, rok aj od začiatku, ako batéria nakupuje lacno a predáva draho, životnosť batérie, návratnosť, náklady domu |
| Počasie | `igy-weather-card` | hodinový pás od polnoci do zajtra s históriou, východ a západ slnka, krúžok s predpoveďou výroby FVE na každú hodinu (Solcast), ďalšie dni |
| Termostaty | `igy-thermostat-card` | viac termostatov na jednej karte, čiara kúrenia za posledných 24 h, upozornenie na otvorené okno |
| Izba | `igy-room-card` | jedna oblasť (area) z Home Assistanta: svetlá, teplota, vlhkosť, okná, pohyb – entity si nájde sama, poradie a názvy upravíš v editore |
| Entity | `igy-entities-card` | náhrada štandardnej karty Entity: správne ovládanie podľa typu entity, skupiny, zbaliteľné riadky |
| Tlačidlá | `igy-buttons-card` | tlačidlá ako dlaždice, pilulky alebo ikony, voliteľne potvrdenie druhým ťuknutím |
| Markdown | `igy-markdown-card` | text a šablóny v rovnakom štýle, `---` rozdelí obsah do skupín |
| Okruhy | `igy-circuits-card` | výkon po okruhoch a fázach, zbaliteľné skupiny ističov |
| Batéria | `igy-battery-card` | hlavný merač batérie (napr. Victron SmartShunt), čo sa posiela do meniča a tabuľka jednotlivých BMS: SOC, najvyšší a najnižší článok, rozdiel článkov, teplota, cykly, balansovanie |
| Kamery | `igy-camera-card` | mriežka kamier cez WebRTC (go2rtc / Frigate), ťuknutie otvorí celú obrazovku s rýchlym štartom a zoomom |

Všetky karty majú **vizuálny editor**, takže YAML písať nemusíš – YAML príklady nižšie sú len pre tých, ktorí ho majú radšej. Jazyk sa riadi jazykom Home Assistanta – **slovenčina a angličtina** sú vstavané, iné jazyky dostanú angličtinu.

:::info Screenshoty
Obrázky nižšie sú z dokumentácie projektu: ukážkové dáta, svetlá téma Home Assistanta a anglické rozhranie. Ak máš Home Assistant po slovensky, karty budú po slovensky.
:::

### Energia

![Karta Energia – výkon domu, zdroje, voda, plyn a bilancia dňa](/img/clanky/igy-cards-energy.webp)

Toto je karta, kvôli ktorej som s celým projektom začal. Hore je aktuálny výkon domu a ikona domčeka, ktorá sa plní farbami zdrojov, z ktorých dom práve berie (FVE, batéria, sieť). Pod tým dnešná bilancia v eurách – náklady na vodu, plyn a nákup elektriny proti príjmu z predaja. Potom dlaždice FVE, batérie, siete, plynu, vody a teplej vody. Dole sa rozbalí prehľad za deň, týždeň, mesiac a rok z Energy panela.

Ak má karta ceny elektriny (`price_import`, `price_export`), ukáže aj „teraz +0,42 €/h“ – zelenou, keď zarábaš, červenou, keď platíš.

### Príbeh energie

![Karta Príbeh energie – prínos FVE a batérie po mesiacoch](/img/clanky/igy-cards-energy-story.webp)

Karta na celú obrazovku, ktorá z Energy panela vyrozpráva, čo ti FVE a batéria priniesli: koľko by dom stál bez nich, ako batéria nakupuje lacno a predáva draho, koľko zarobí jeden cyklus, aké je opotrebenie a kedy sa systém vráti. Čísla z nášho domu sú v článku [Batéria, ktorá obchoduje na spote](/energia/bateria-obchoduje-na-spote/).

### Počasie

![Karta Počasie – hodinový pás s predpoveďou výroby FVE](/img/clanky/igy-cards-weather.webp)

Hodinový pás od polnoci do zajtra a pri každej hodine krúžok s predpoveďou výroby FVE zo Solcastu. Na jeden pohľad vidíš, kedy bude svietiť a kedy má zmysel pustiť práčku alebo nabíjať auto.

### Termostaty

![Karta Termostaty – viac izieb na jednej karte](/img/clanky/igy-cards-thermostat.webp)

Všetky termostaty na jednej karte. Hneď vidno, ktoré izby kúria, akú majú teplotu a cieľ, a oranžová čiara ukazuje, kedy sa kúrilo za posledných 24 hodín. Ako ju používam ja, ukazujem v článku [Smart kúrenie](/moj-dom/smart-kurenie/).

```yaml karta-termostaty.yaml
type: custom:igy-thermostat-card
title: Kúrenie
entities:
  - entity: climate.obyvacka
  - entity: climate.spalna
    window: binary_sensor.spalna_okno
```

### Izba

![Karta Izba – zbalená izba s ikonami svetiel](/img/clanky/igy-cards-room.webp)

Stačí jej povedať, ktorá oblasť (area) to je, a zariadenia si nájde sama. V editore ich potom presunieš, skryješ alebo premenuješ. S `collapsible: true` je izba rozbaľovacia – presne ako ju používam ja.

```yaml karta-izba.yaml
type: custom:igy-room-card
area: spalna
collapsible: true
```

Karta navyše sama odstráni z názvov zbytočný prefix: v izbe *Kúpeľňa dole* sa zo *Kúpeľňa dole hlavné svetlo* stane len *Hlavné svetlo*.

### Batéria

![Karta Batéria – SmartShunt a tabuľka BMS](/img/clanky/igy-cards-battery.webp)

Mám tri batérie, každú s vlastným BMS, a chcel som ich vidieť naraz. Hore je hlavný merač batérie (u mňa Victron SmartShunt), pod ním tabuľka jednotlivých BMS – SOC, najvyšší a najnižší článok, rozdiel článkov, teplota, cykly a balansovanie. Od verzie 1.8.0 má aj sekciu, čo sa práve posiela do meniča (prúdy, napätie, režim riadenia). Tú som spravil pre svoje [ESP32, ktoré posiela SOC a limity do Deye](/energia/soc-zo-smartshunt-do-deye/).

### Okruhy, entity, tlačidlá, markdown a kamery

![Karta Okruhy – výkon po ističoch a fázach](/img/clanky/igy-cards-circuits.webp)

**Okruhy** ukážu výkon po fázach a po ističoch, zoskupené do rozbaľovacích skupín – na to treba merať jednotlivé okruhy (u mňa Shelly 3EM).

![Karta Entity – ovládanie podľa typu entity](/img/clanky/igy-cards-entities.webp)

**Entity** je náhrada bežnej karty Entity s rovnakými nastaveniami, len s ovládaním podľa typu entity a so zbaliteľnými riadkami pod „Viac“.

![Karta Tlačidlá – dlaždice, pilulky a ikony](/img/clanky/igy-cards-buttons.webp)

**Tlačidlá** v troch vzhľadoch. Pri dôležitých veciach (napr. stráženie) si zapni potvrdenie druhým ťuknutím, nech ich nezapneš omylom vo vrecku.

![Karta Markdown v štýle Igy Cards](/img/clanky/igy-cards-markdown.webp)

**Markdown** je na vlastný text a šablóny, aby aj poznámky na dashboarde vyzerali rovnako ako ostatné karty.

![Karta Kamery – mriežka kamier](/img/clanky/igy-cards-camera.webp)

**Kamery** zobrazia mriežku kamier cez WebRTC bez oneskorenia. Po ťuknutí sa kamera otvorí na celú obrazovku – najprv rýchlo v nižšom rozlíšení, potom ostro – a dá sa priblížiť prstami. Potrebuje integráciu [WebRTC Camera](https://github.com/AlexxIT/WebRTC).

## Ako to mám ja

:::me Ako to mám ja
Používam všetky karty, hlavne na mobile – robil som ich v prvom rade pre mobil. Paradoxne fungujú veľmi dobre aj na počítači, takže mám **jeden dashboard pre mobil aj počítač** a nemusím robiť dva samostatné.

Nástenný displej je iná vec – tam mám úplne samostatnú stránku na jednu pevnú obrazovku bez posúvania. Tej sa venuje článok aj video [Domáci dashboard na stene](/moj-dom/domaci-dashboard/).
:::

## Inštalácia krok za krokom

Potrebuješ Home Assistant **2024.8** alebo novší. Igy Cards nie sú v predvolenom zozname, pridáš ich ako vlastný repozitár:

1. **HACS → ⋮ → Custom repositories** → vlož `https://github.com/Igypop78/igy-cards`, typ **Dashboard**. V novších verziách Home Assistanta, kde je HACS ako **Marketplace**: **Nastavenia → Marketplace → Pridať z odkazu** a vlož tú istú adresu.
2. Nájdi **Igy Cards** a stiahni ich.
3. Obnov stránku v prehliadači. Zdroj `/hacsfiles/igy-cards/igy-cards.js` sa pridá sám.
4. Na dashboarde daj **Pridať kartu** a vyhľadaj „Igy“. Všetkých 11 kariet je v jednom súbore, inštaluje sa to len raz.

:::tip Bez HACS
Stiahni `igy-cards.js` z [poslednej verzie na GitHube](https://github.com/Igypop78/igy-cards/releases/latest), skopíruj ho do `/config/www/` a v **Nastavenia → Dashboardy → ⋮ → Zdroje** pridaj `/local/igy-cards.js` ako *JavaScript module*.
:::

## Pre pokročilých

- **Bez závislostí.** Karty sú čistý JavaScript, nepotrebujú build ani ďalšie knižnice. Do `dist/igy-cards.js` sa len spoja z `src/`.
- **Všetky nastavenia** každej karty sú popísané v komentári na začiatku jej súboru v [`src/`](https://github.com/Igypop78/igy-cards/tree/main/src). YAML príklady pre každú kartu sú v README.
- **Téma.** Vnútorné plochy kariet sa dajú prefarbiť dvoma premennými témy: `hc-surface` a `hc-surface-line`.
- **Staré názvy.** Ak si používal moje karty ešte pod starými názvami (`home-energy-card`, `multi-thermostat-card`, `area-room-card`…), stačí zmeniť `type:` na nový `igy-…` – nastavenia ostávajú rovnaké. Staré zdroje potom odstráň.
- **Vývoj.** Verzia 1.0.0 vyšla 29. 10. 2026, aktuálna je **1.8.0** (21. 11. 2026). Čo pribudlo v ktorej verzii, je v [CHANGELOG](https://github.com/Igypop78/igy-cards/blob/main/CHANGELOG.md).

## Vyskúšaj a daj vedieť

Igy Cards sú open source pod licenciou MIT: [github.com/Igypop78/igy-cards](https://github.com/Igypop78/igy-cards).

Ak ti niečo nefunguje alebo ti na niektorej karte niečo chýba, založ issue na GitHube alebo mi napíš na [ahoj@tinkermyhome.com](mailto:ahoj@tinkermyhome.com). A ak si z nich poskladáš vlastný dashboard, pošli screenshot – rád ho uvidím.
