---
id: homelab
cover: /img/clanky/titulky/homelab.jpg
title: Môj homelab – z čoho sa skladá a prečo
description: Homelab pre smart dom v malom racku v komore – Home Assistant na Proxmoxe, Frigate s Coralom, rádiá cez PoE, napájanie z 12 V batérie, zálohy na druhom počítači a celé to za ~80 W.
section: home
also: diy
level: 2
date: 2026-11-29
time: '19:00'
slug: homelab
tldr: Celý náš smart dom – **311 zariadení**, batéria, ktorá predáva na spote, kamery aj displej na stene – beží z **jednej malej skrine v komore**. Srdcom je mini PC s **Proxmoxom**, zálohy robí druhé (staršie) mini PC, rádiá sú na sieťovom kábli a celý rack ide z **12 V batérie**, takže ho výpadok prúdu nezastaví. Spotreba celého racku je **~80 W**.
---

Môj homelab je malá skriňa v komore, z ktorej beží celý náš smart dom. Home Assistant na Proxmoxe, kamery s rozpoznávaním osôb, blokovanie reklám, NAS pre rodinu, displej na stene – a celé to berie asi **80 wattov**.

Homelab (doslova „domáce laboratórium“) je jednoducho pár počítačov a sieťových prvkov doma, na ktorých si človek prevádzkuje vlastné služby namiesto cloudu. U mňa sa nezačal ako hobby pre hobby, ale ako miesto, kde musí smart dom bežať **24 hodín denne**. Server mi doma takto beží takmer desať rokov.

V článku ukážem, z čoho sa skladá, prečo mám v skrini **dva** počítače, ako je to s napájaním pri výpadku prúdu – a ako som raz omylom zmazal celý Home Assistant.

::youtube oyJhguYZ1jA Celý homelab vo videu – rack v komore, Proxmox, rádiá cez PoE, čo sa stane pri výpadku prúdu a deň, keď zmizol celý Home Assistant.
:::chapters
- 0:00 Celý dom na jednom mini PC
- 0:29 Dvakrát som to vzdal #ako-vznikal-desat-rokov-a-pat-prestavieb
- 1:12 Jeden počítač, niekoľko virtuálnych #home-assistant-na-proxmoxe-jeden-pocitac-osem-strojov
- 2:01 Čo všetko mi beží v 16 GB RAM #ako-je-vytazeny
- 4:17 Antény na kábli, nie v USB #radia-na-kabli-nie-v-usb
- 5:45 Výpadok? Musia vypadnúť dve batérie #co-sa-stane-ked-vypadne-prud
- 7:21 Dve chyby a jedno pravidlo o zálohách #den-ked-zmizol-cely-home-assistant
- 8:36 Čo by som dnes spravil inak #co-by-som-dnes-spravil-inak
- 9:54 Na čom beží ten tvoj?
:::

:::info Začínaš?
Tento článok nie je návod na prvú inštaláciu. Ak s Home Assistantom začínaš, Proxmox nechaj na neskôr a začni na samostatnom zariadení → [Inštalácia Home Assistanta](/zacni-tu/instalacia-home-assistanta/).
:::

## Ako vznikal: desať rokov a päť prestavieb

Smart dom robím od roku 2013 – najprv Fibaro, potom Homey, Hubitat a od roku 2022 Home Assistant (celý príbeh je v [mojej ceste smart domácnosťou](/moj-dom/moja-cesta-smart-domacnostou/)). Home Assistant som medzitým **dvakrát vzdal** a Raspberry Pi mi ležalo asi rok v šuplíku.

![Raspberry Pi v šuplíku medzi káblami a starými telefónmi](/img/clanky/homelab-rpi-ilustracia.jpg)
*Ilustračná fotka (vygenerovaná AI) – takto nejako to v tom šuplíku vyzeralo.*

Rack v komore je s nami od nasťahovania v roku 2016. Odvtedy som ho prerábal asi **päťkrát**: vymenil som mini PC, router a switch dvakrát, až kým neprišlo UniFi (drahšie, ale stojí to za to), potom väčší rack a nakoniec upratanie káblov.

![Vývoj racku: pri nasťahovaní v 2016, s Fibarom HC2 a v novej skrini so starým mini PC](/img/clanky/homelab-rack-historia.jpg)
*Zľava: rack pri nasťahovaní (veci položené navrchu), časy Fibara (strieborná krabica je Home Center 2) a väčšia skriňa so starým mini PC.*

Na tretí pokus som Home Assistanta rozbehal – najprv na tom istom **Raspberry Pi**, ktoré predtým ležalo v šuplíku. Najprv ma trápila SD karta, tak som prešiel na NVMe disk. Lenže pri častých zmenách a úpravách Home Assistanta už bolo Raspberry Pi pomalé a reštarty trvali veľmi dlho. Preto som prešiel na repasovaný **HP EliteDesk 800 G2** s i5 šiestej generácie. Malý, tichý a roky na ňom bežal celý dom. Dnes je tu stále, ale robí niečo dôležitejšie – **stráži ten nový** (k tomu sa dostanem pri zálohách). A Raspberry Pi? To dnes beží v byte, kde má na starosti len pár desiatok zariadení.

## Z čoho sa skladá dnes

![Dnešný rack v komore s UniFi a mini PC](/img/clanky/homelab-rack-dnes.jpg)

| Čo | Načo to je |
|---|---|
| **HP Elite Mini 600 G9** (i5-12500T, 16 GB RAM, 1 TB NVMe + 2 TB SSD) | produkčný server s Proxmoxom – beží na ňom všetko |
| **HP EliteDesk 800 G2** (i5-6500T) | Proxmox Backup Server – zálohy |
| **UniFi Cloud Gateway** + 2 × PoE switch | router a sieť pre celý dom, PoE napája aj 3 kamery |
| **SLZB-MRW10U** | Zigbee + Z-Wave cez sieťový kábel (PoE) |
| **SLZB-06M** | Matter, tiež cez PoE |
| **Google Coral USB** | rozpoznávanie objektov na kamerách |
| **12 V batéria** (4 × 105 Ah LiFePO4) + **Victron Blue Smart IP67 12/17** | napájanie celého racku, aj pri výpadku |
| **DIY skrinka s meničmi** | 5 V, 19 V a 54 V z 12 V batérie |
| **2 × ESP32** | „killswitch“ mini PC; LED rám a teploty z izieb |

Bluetooth do domu donášajú malé ESP32 rozmiestnené po izbách (BT proxy) a všetko ostatné ide cez WiFi alebo LAN.

![Detail: UniFi Cloud Gateway a pod ním HP Elite Mini](/img/clanky/homelab-rack-detail.jpg)

## Home Assistant na Proxmoxe: jeden počítač, osem strojov

![Starý HP EliteDesk 800 G2 a nový HP Elite Mini 600 G9](/img/clanky/homelab-pc-stary-novy.jpg)
*Hore starý EliteDesk 800 G2 (dnes zálohy), dole nový Elite Mini 600 G9.*

Na produkčnom mini PC beží **Proxmox VE 9**. To je systém, ktorý z jedného počítača spraví niekoľko virtuálnych:

- **Virtuálny stroj (VM)** je celý počítač aj s vlastným operačným systémom.
- **Kontajner (LXC)** je ľahšia „krabička“, ktorá si jadro systému požičia od hostiteľa. Zaberie menej pamäte, ale nie všetko sa do neho hodí.

Home Assistanta mám ako **virtuálny stroj**. Beží tak plný Home Assistant OS so všetkými doplnkami a pred každou väčšou zmenou si viem urobiť zálohu celého stroja jedným klikom. Leží na NVMe disku.

| Stroj | Typ | Čo robí |
|---|---|---|
| **HomeAssistant** | VM | ostrý Home Assistant – 311 zariadení, necelých 2000 entít |
| **HomeAssistantTest** | VM | testovací HA na pokusy, ktoré nechcem robiť naostro; väčšinou vypnutý |
| **Kiosk** | VM | kreslí [displej na stene](/moj-dom/domaci-dashboard/) – kábel ide z racku cez stenu do obývačky |
| **Frigate** | LXC | kamery s rozpoznávaním osôb, áut a zvierat |
| **Energetický archív** | LXC | môj nástroj – zálohuje čísla o energii a každých 5 minút posiela živé čísla na tento web |
| **TeslaMate** | LXC | denník auta – jazdy, nabíjanie, spotreba |
| **AdGuard** | LXC | blokuje reklamy a sledovanie v celej domácej sieti, bez inštalácie na zariadenia |
| **Heimdall** | LXC | rozcestník – jedna stránka s odkazmi na všetko ostatné |

A ešte **NAS** – beží priamo na Proxmoxe (disky v ZFS) a drží súbory celej rodiny.

### Coral: rozpoznávanie bez záťaže procesora

![Google Coral USB pred mini PC](/img/clanky/homelab-coral.jpg)

Frigate spracúva tri kamery a rozpoznávanie robí **Coral** – malý USB kľúč od Googlu. Vnútri nie je pamäť, ale čip, ktorý vie robiť len jednu vec: umelú inteligenciu na rozpoznávanie obrazu. Zato rýchlo a za pár wattov. Procesor sa pri tom ani nezapotí.

### Ako je vyťažený

Pri tom všetkom sa procesor fláka na **2–3 %**. Pamäť je využitá na **10,8 z 14,9 GiB** – to je jediné, čoho by som dnes kúpil viac. A posledný reštart bol pred **68 dňami** (stav 28. 11. 2026).

:::me Ako to mám ja
Osem strojov na jednom mini PC a procesor sa nudí. Samotný počítač berie **10–20 W**. Jediné, čo v homelabe naozaj dochádza, je pamäť – ak by som dnes niečo pridal, tak RAM.
:::

## Rádiá na kábli, nie v USB

![Antény SLZB-MRW10U a SLZB-06M s konektorom RJ45](/img/clanky/homelab-slzb.jpg)
*Vľavo SLZB-MRW10U (Zigbee + Z-Wave, dve antény), vpravo SLZB-06M (Matter). Obe napája a pripája jeden sieťový kábel.*

Zigbee a Z-Wave mi nerobí USB kľúč zapichnutý v počítači, ale **SLZB-MRW10U** – jedna krabička pre obe siete, pripojená jedným káblom cez **PoE** (napájanie po sieťovom kábli). Matter má vlastnú **SLZB-06M**, tiež cez PoE. (Ak nevieš, čím sa tieto siete líšia, pozri [Zigbee, WiFi, Z-Wave alebo Matter](/zacni-tu/zigbee-wifi-zwave-matter/).)

Prečo nie USB? Dva dôvody:

1. **Reštart na diaľku.** Keď anténa zblbne, vypnem a zapnem jej port na switchi. Nemusím ísť do komory.
2. **Anténa v sieti sa dá zdieľať.** Mal som záložný počítač s kópiou Home Assistanta. Keby ostrý padol, spustil by som zálohu a tá by sa na antény hneď pripojila. S USB kľúčom zapichnutým v jednom počítači by to nešlo.

## Napájanie: celý rack beží na 12 V

Rack nie je napájaný zo zásuvky. **Celý beží na 12 voltoch** z vlastnej malej batérie – a to je asi najviac DIY časť celého homelabu.

:::warn Domáca batéria nie je hračka
Batéria LiFePO4 bez poriadneho **BMS**, bez **poistky hneď pri batérii** a bez **nabíjačky s profilom pre LiFePO4** je riziko požiaru. Nižšie ukazujem, ako to mám ja – nie je to návod na kopírovanie. **Ak si nie si istý, kúp hotovú UPS.**
:::

![Domáca 12 V batéria s BMS a nabíjačka Victron Blue Smart](/img/clanky/homelab-bateria-victron.jpg)
*Vľavo batéria zo štyroch článkov LiFePO4 105 Ah s BMS Jiabaida a Bluetooth modulom, vpravo nabíjačka Victron Blue Smart IP67 12/17.*

**Batéria:** štyri články LiFePO4 po 105 Ah (4S, ~12,8 V) s vlastným **BMS Jiabaida 4S 20 A** a Bluetooth modulom. Je zapojená **paralelne s nabíjačkou Victron Blue Smart IP67 12/17**, ktorá slúži ako zdroj pre celý rack. Batériu držím na **14 V**.

**Zbernica:** z batérie ide 12 V na jednoduchú zbernicu z pákových svoriek. Priamo z nej idú router, vetranie, osvetlenie racku a napájanie DIY skrinky.

![12 V zbernica z pákových svoriek v racku](/img/clanky/homelab-zbernica.jpg)

**DIY skrinka:** čo nejde na 12 V, napájajú step-up a step-down meniče v jednej DIY skrinke. Každý výstup má vlastný konektor:

| Výstup | Čo napája |
|---|---|
| **USB** | UniFi Cloud Gateway |
| **5 V** | LED rám okolo nástenného displeja a ESP32, ktoré ho ovláda a zbiera teploty z izieb po LAN |
| **19 V** | HP Elite Mini |
| **54 V** | PoE switch UniFi (a cez neho kamery a antény) |

![DIY skrinka s meničmi – zatvorená s konektormi 5 V, 19 V a 54 V, a otvorená](/img/clanky/homelab-diy-skrinka.jpg)

Vnútri skrinky je aj malé **ESP32 ako „killswitch“** – viem ním na diaľku natvrdo odpojiť a znova zapnúť mini PC, keby úplne zamrzol. Zatiaľ som ho nepoužil ani raz, ale je dobré vedieť, že tam je. (Viac o mojich ESP projektoch v článku [ESP32 – čip za pár eur](/diy/esp32-moje-projekty/).)

### Čo sa stane, keď vypadne prúd

Victron nabíjačka nevisí na obyčajnej zásuvke. Je na **záložnom okruhu meniča Deye**, ktorý má za sebou [domácu batériu 34 kWh](/energia/moja-fve/). Cesta energie je teda:

**sieť → záložný okruh Deye (34 kWh) → Victron → 12 V batéria → rack**

Aby rack zhasol, musí vypadnúť sieť, vybiť sa veľká batéria **a** aj táto malá. Malá by rack sama udržala zhruba **15 hodín**.

Úprimne: za takmer desať rokov, čo mi doma beží server 24/7, mi rack spadol **raz**. V noci vypadol prúd a malú batériu som vtedy držal len na 12 voltoch (pri LiFePO4 je to skoro prázdna batéria). Nevydržala.

## Deň, keď zmizol celý Home Assistant

Prúd ma položil raz. Oveľa horšie som si to položil **sám** – dvoma chybami:

1. **SQL import.** Chcel som do Home Assistanta ručne nahrať staré dáta cez SQL. Bez skúseností. Štatistiky som tým zmrvil.
2. **Zmazaný virtuálny stroj.** Omylom som zničil celý virtuálny stroj s Home Assistantom. A zálohu som **nemal**. Zariadenia, automatizácie, dashboardy – všetko išlo odznova.

Odvtedy platí jedno pravidlo (je aj medzi mojimi [6 zásadami smart domu](/moj-dom/zasady-smart-domu/)): **záloha musí byť na inom stroji.**

Preto starý EliteDesk dnes beží ako **Proxmox Backup Server**:

| Čo | Ako často | Koľko verzií drží |
|---|---|---|
| Home Assistant | každý deň | 30 |
| ostatné stroje | raz týždenne | 5 |

A kópiu mám aj na **fyzickom médiu** mimo racku.

Dlhodobé čísla o energii navyše drží môj [energetický archív](https://github.com/Igypop78/energy-archiv). Vďaka nemu som celú históriu od roku 2024 vedel vrátiť späť do Home Assistanta – aj s cenami, z ktorých počítam [obchod batérie na spote](/energia/bateria-obchoduje-na-spote/).

## Koľko homelab spotrebuje

Samotné mini PC berie **10–20 W**. Celý rack – router, oba počítače, UniFi, switche, tri kamery, antény, Coral, ESP-čka a displej na stene – asi **80 W**. To je zhruba **700 kWh za rok** (80 W × 8 760 h).

Rack nemeriam samostatne, ale centrálne pri ističoch (Shelly 3EM). Na tej istej fáze je aj chladnička a pár drobností – keď chladnička stojí, ostane na nej práve rack.

![Spotreba fázy s rackom a chladničkou – prepady sú chvíle, keď chladnička nebeží](/img/clanky/homelab-meranie-graf.png)
*Spotreba fázy L2: okolo 145 W s chladničkou, prepady na ~90 W, keď chladnička stojí. Zvyšok sú rack a pár drobností.*

Ako sa k Home Assistantu dostanem, keď nie som doma, a čo pri tom vidí cudzí človek, je v článku [Home Assistant mimo domu](/moj-dom/home-assistant-mimo-domu/).

## Čo by som dnes spravil inak

1. **Začal by som rovno na poriadnom hardvéri.** Nie na tom, čo zostalo v šuplíku.
2. **Z-Wave by som už asi nekupoval.** Nemám proti nemu nič, len dnes nevidím dôvod. Držím ho, lebo zariadenia už mám.
3. **Nebál by som sa WiFi zariadení, ktoré fungujú lokálne.** Na začiatku som sa ich bál. Dnes ich mám veľa a fungujú.

:::tip Na čom beží tvoj Home Assistant?
Raspberry Pi, mini PC, alebo už Proxmox? Napíš mi na [YouTube](https://www.youtube.com/@TinkerMyHome) alebo na ahoj@tinkermyhome.com – a koľko wattov to berie.
:::
