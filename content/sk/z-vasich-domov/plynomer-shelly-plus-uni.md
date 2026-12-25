---
id: plynomer-shelly
author: adam-holka
cover: /img/clanky/titulky/plynomer-shelly.jpg
title: Plynomer v Shelly bez programovania – snímač za 1 € a dva vzorce
description: Ako Adam meria spotrebu plynu cez Shelly Plus Uni a magnetický kontakt za 1 €. Zapojenie, vzorce pre m³ a m³/h, bez ESP32 a bez kódu.
section: community
also: diy
level: 1
date: 2026-12-25
time: '20:45'
slug: plynomer-shelly-plus-uni
tldr: 'Na plynomer som zospodu nalepil **magnetický kontakt za 1 €** a dvoma vodičmi ho pripojil na **Shelly Plus Uni**. Shelly počíta otáčky posledného kolieska a jeden vzorec z nich spraví **kubíky**. Bez ESP32, bez kódu a bez Home Assistanta. Spotrebu vidím v mobile po hodinách.'
---

:::info Z vašich domov
Tento článok som nepísal ja, ale čitateľ **Adam Holka**. Vyšiel z môjho návodu na [meranie vody a plynu](/diy/meranie-vody-a-plynu-esp32/) a spravil si jednoduchšiu verziu so Shelly. Riešenie aj čísla sú Adamove, ja som text spracoval z jeho správ do štýlu webu.
:::

Igyho nápad snímať **plynomer** magnetickým kontaktom sa mi zapáčil. Namiesto ESP32 som použil **Shelly Plus Uni**, ktorá má vlastný vstup na počítanie impulzov. Doma mi už roky beží na iné veci a tento vstup mala voľný. Snímač som nalepil od oka a počíta bez ďalšieho ladenia.

:::warn Pozor – do plynomera nezasahuj
Plynomer je fakturačné meradlo a nie je tvoj. Snímač sa lepí len zvonka. **Nevŕtaj, nesiahaj na plomby a nikdy k plynomeru neprikladaj magnet**, ani na skúšku.
:::

## Čo som použil

| Časť | Čo mám | Cena |
|---|---|---|
| Plynomer | Elster BK-G4MT, na štítku „1 imp = 0,01 m³“ | – |
| Snímač | magnetický (jazýčkový) kontakt MC-38 na okná a dvere | 1 € |
| Modul | Shelly Plus Uni | už som ju mal |
| Napájanie | 24 V DC adaptér zo zariadenia MikroTik | mal som doma |
| Kábel | telefónny kábel, 10 m | asi 11 € za 100 m |
| Ochrana kábla vonku | chránička odolná voči UV | – |

Shelly Plus Uni sa dá napájať z **9 – 28 V jednosmerných** alebo **8 – 24 V striedavých** ([dokumentácia Shelly](https://kb.shelly.cloud/knowledge-base/shelly-plus-uni)), takže často stačí adaptér zo šuplíka. Pri solárnom systéme, kde sa napätie môže dostať k hornej hranici, by som pred ňu dal stabilizátor.

## Kam patrí snímač na plynomere

Posledné koliesko počítadla má v sebe magnet. Pod ním je zospodu priehlbina a kontakt MC-38 sa do nej zmestí. Prilepil som ho jeho vlastnou nálepkou a **netreba na ňom nič upravovať**. Samostatný magnet, ktorý sa ku kontaktu predáva, nepoužiješ.

![Biely magnetický kontakt nalepený v priehlbine pod počítadlom plynomera Elster](/img/clanky/plynomer-shelly-snimac.jpg)
*Kontakt nalepený zospodu, rovno pod posledným kolieskom počítadla.*

Pri každej otáčke kolieska sa kontakt raz spojí. Podľa štítku je to **0,01 m³ plynu**.

![Plynomer Elster BK-G4MT vonku, zospodu počítadla vedú dva biele vodiče snímača](/img/clanky/plynomer-shelly-celok.jpg)
*Celá zostava pri plynomere: snímač a dva vodiče. Výrobné číslo je rozmazané.*

## Zapojenie Shelly Plus Uni

| Vodič na Shelly Plus Uni | Kam ide |
|---|---|
| červený | + z adaptéra 24 V DC |
| čierny (krajný, napájací) | − z adaptéra |
| zelený (GND) | jeden vodič snímača |
| fialový (COUNT IN) | druhý vodič snímača |

Na poradí vodičov snímača nezáleží, je to obyčajný spínač. Shelly má aj ďalšie čierne vodiče, tie patria k výstupom.

![Inštalačná krabica so Shelly Plus Uni, svorkami a káblami](/img/clanky/plynomer-shelly-zapojenie.jpg)
*Shelly Plus Uni v krabici. Väčšina svoriek patrí iným snímačom, nie plynomeru.*

Neľakaj sa množstva káblov na fotke. Tá istá Shelly číta aj **teplomery 1-Wire** (vonkajšia teplota a voda v nádržiach), podľa ktorých mi bežia scény, a **plaváky** na digitálnych vstupoch. Samotný plynomer potrebuje len zapojenie z tabuľky vyššie.

Nový modul som kvôli plynu kupovať nechcel. Sieť, IoT a kamery mi už berú vyše 200 W nepretržite, preto spájam všetko, čo sa dá a dáva zmysel.

:::tip Lacný kábel na impulzy
Na jednoduché signály, ako je tento, používam **telefónny kábel**. Je výrazne lacnejší než FTP. Žily som spojil po dvoch: dve na GND, dve na COUNT IN. Odskúšaný ho mám aj na 40 metroch v prostredí bez elektromagnetického rušenia. Na snímače 1-Wire by som si ho však netrúfol použiť.
:::

## Nastavenie počítadla: dva vzorce

Shelly začne po zapojení počítať impulzy sama. Zostáva jej povedať, koľko plynu je jeden impulz. V aplikácii otvor nastavenia počítadla (**Plus Uni Counter**):

| Položka | Vzorec | Jednotka |
|---|---|---|
| Counts Custom Expression | `x * 0.01` | m³ |
| Frequency Custom Expression | `x * 36` | m³/h |

- **Prvý vzorec** mení impulzy na kubíky: 2 024 impulzov × 0,01 = 20,24 m³.
- **Druhý vzorec** mení frekvenciu na prietok: 0,01 m³ × 3 600 sekúnd = 36.

Ak má tvoj plynomer na štítku iné číslo, napríklad 0,1 m³ na impulz, vzorce budú `x * 0.1` a `x * 360`. Nič iné som nenastavoval.

![Nastavenie vzorcov v aplikácii Shelly: x * 0.01 v m³ a x * 36 v m³/h](/img/clanky/plynomer-shelly-vzorce.jpg)
*Vľavo vzorec pre kubíky, vpravo pre prietok.*

## Čo vidím v aplikácii

V aplikácii mám graf spotreby po hodinách. Od obeda 24. do obeda 25. decembra som minul **10,7 m³**. Väčšinu dňa to bolo okolo 0,4 m³ za hodinu, najviac 0,7 m³ popoludní.

![Graf spotreby plynu za 24 hodín v aplikácii Shelly, spolu 10,7 m³](/img/clanky/plynomer-shelly-graf.jpg)
*Spotreba plynu za 24 hodín v aplikácii Shelly.*

## Ako presne to počíta

Na začiatku som si odfotil počítadlo v Shelly aj stav plynomera a o niekoľko hodín znova. Porovnanie som dal prepočítať AI a vyšla **zhoda 100 %**. Je to zatiaľ len niekoľko hodín, po mesiaci to zopakujem a uvidím, ako to sedí dlhodobo.

:::tip Skontroluj si to aj ty
Odfoť naraz plynomer a obrazovku Shelly a o niekoľko hodín to zopakuj. **O koľko pribudlo na plynomere, o toľko má pribudnúť aj v Shelly.** Ak v Shelly pribudlo menej, snímač niektoré otáčky nezachytil a treba ho posunúť.
:::

## Kde sú uložené dáta

Namerané dáta sa ukladajú **v Shelly Cloude**, nie v zariadení. Reštart ich nevymaže, to som vyskúšal. Podľa dokumentácie tam zostávajú tri roky. Raz za čas si ich aj tak exportujem do **CSV**, aby som mal vlastný archív.

S CSV potom pracujem ďalej: dávam ho analyzovať AI. Vďaka mesačnému auditu z údajov Shelly Pro 3EM a pár zásuvkám a relé som presunul napríklad ohrev teplej vody do nízkej tarify. **Šetrím tak stovky eur ročne** a už len tým sa mi investícia do smart domu vyplatila.

:::warn Kupuješ alebo predávaš použitú Shelly?
Dáta v cloude sú viazané na zariadenie. Keď som kúpil Pro 3EM z druhej ruky, aj po prevode na nového majiteľa v ňom boli údaje spred dvoch rokov. Musel som ich vymazať. **Pred predajom si preto dáta vymaž.**
:::

## Čo mi chýba

- **Plyn na dashboarde.** Neprišiel som na to, ako pridať počítadlo do dashboardu v aplikácii Shelly.
- **Nezávislosť od cloudu.** Používam čisto Shelly Cloud. Na moje potreby stačí, ale závisí od internetu. Doma mám preto záložné pripojenie cez LTE.
- **Niektoré funkcie sú platené.** Podmienka východu a západu slnka v scénach je len v Premium. Vyriešil som to vlastným súmrakovým spínačom.

## Čo plánujem ďalej

Chcem mať celú spotrebu domácnosti na jednom mieste, v **Grafane**. Mám Shelly Pro 3EM, plyn už tiež počítam a na vodomer je na ceste kapacitný snímač, ktorý pripojím na ďalšiu Shelly Uni.

Home Assistant zatiaľ nepoužívam. Veľký potenciál v ňom vidím pre toho, kto má smart home väčší než ja.

:::me Igyho poznámka: Shelly, dverový senzor alebo ESP32?
- **Shelly Plus Uni** (Adam): žiadny kód. Potrebuje napájanie, kábel k plynomeru a Wi-Fi.
- **Dverový Zigbee senzor:** na batériu, bez kábla. Impulzy však počíta Home Assistant, takže počas jeho reštartu sa nepočíta.
- **ESP32:** počíta samo a zvládne aj výkon kotla v kW, ale treba ESPHome a kód.

Oba moje spôsoby sú v návode na [meranie vody a plynu](/diy/meranie-vody-a-plynu-esp32/). Nájdeš tam aj to, ako z kubíkov dostať kWh a eurá. S číslom z mojej faktúry (10,98 kWh/m³) by Adamových 10,7 m³ bolo asi 117 kWh. Prečo vôbec merať, je v článku [Začni meraním spotreby](/energia/zacni-meranim-spotreby/).
:::

Máš aj ty doma riešenie, ktoré by pomohlo ostatným? Napíš mi na [ahoj@tinkermyhome.com](mailto:ahoj@tinkermyhome.com).
