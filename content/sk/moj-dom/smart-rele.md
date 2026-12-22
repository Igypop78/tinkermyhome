---
id: smart-relay
title: Smart relé za vypínač – typy, schémy zapojenia a na čo všetko ho používam
description: Prečo je smart relé za vypínačom lepšie ako smart žiarovka, aké typy relé existujú (s nulákom, bez nuláku, s meraním, dvojité, suché), schémy zapojenia a 30 relé z môjho domu.
section: home
also: start
level: 1
date: 2026-12-21
slug: smart-rele
cover: /img/clanky/titulky/smart-rele.jpg
tldr: Smart relé sa schová do krabice za pôvodný vypínač. Vypínač ostáva **normálny vypínač** a svetlo zapneš aj vtedy, keď nebeží Home Assistant, WiFi ani internet. Pri kúpe stačia štyri otázky – **mám nulák, chcem merať, jeden alebo dva okruhy a spínam 230 V, alebo len „stláčam tlačidlo“**. V dome ich mám okolo **tridsať** a je to pre mňa kostra celého smart domu.
---

Vypol som celý Home Assistant. Prešiel som k vypínaču, cvak – a svetlo svieti, ako keby sa nič nestalo. Môže za to malá krabička za vypínačom: **smart relé**.

Podobne ako [dverový senzor](/moj-dom/najlepsie-automatizacie/) je to pre mňa jeden zo základných prvkov smart domu. Vlastne jeho kostra. V článku nájdeš, prečo ho mám radšej ako smart žiarovky, aké typy existujú a ktorý vybrať, schémy zapojenia, na čo všetko sa dá použiť a s čím som pri montáži bojoval.

::youtube zMybjCUtUZE Smart relé vo videu – prečo svetlo svieti aj bez Home Assistanta, ktorý typ relé vybrať, čo sa stalo so Shelly 2.5 a kam všade som doma dal okolo 30 relé.
:::chapters
- 0:00 Vypol som Home Assistant, svetlo svieti
- 0:31 Problém smart žiaroviek #smart-rele-alebo-smart-ziarovka
- 0:51 Čo robí smart relé za vypínačom #co-je-smart-rele
- 1:42 Prečo mám smart žiarovky aj ja
- 2:43 Relé s nulákom a bez nuláku #s-nulovym-vodicom
- 3:32 Meranie spotreby a dvojité relé #s-meranim-spotreby-pm
- 4:03 Suché relé: brána, garáž, kotol #suche-bezpotencialove-rele
- 4:48 Stmievač a LED pásy #stmievac
- 5:10 4 otázky pri výbere #ako-vybrat-styri-otazky
- 5:22 Wi-Fi, Zigbee alebo Z-Wave? #wifi-zigbee-alebo-z-wave
- 7:08 30 relé v jednom dome
- 7:30 Shelly 2.5: 5 zo 7 skončilo v koši #aby-to-nebolo-len-o-pozitivach-shelly-2-5
- 7:55 Byt, kde chýbal nulák #byt-pri-vypinaci-chybal-nulak
- 8:21 Prečo mám tlačidlá namiesto vypínačov #tlacidla-namiesto-koliskovych-vypinacov
- 9:14 Žalúzie: na čo myslieť dopredu #zaluzie-mysliet-dopredu
- 9:48 Kam všade sa dá relé dať #kam-vsade-sa-da-smart-rele-dat
- 10:50 Zhrnutie a jedno upozornenie #kazdy-modul-ma-vlastnu-spotrebu
:::

## Čo je smart relé

**Smart relé** je malý modul, ktorý sa zmestí do inštalačnej krabice za vypínač. Vo vnútri má relé (elektricky ovládaný spínač), rádio (WiFi, Zigbee alebo Z-Wave) a vstup pre pôvodný vypínač. Svetlo teda nespína vypínač priamo, ale relé – a relé počúva vypínač aj Home Assistant.

Výrobcov je veľa: Shelly, Fibaro, Sonoff, Aqara a ďalší. Princíp je u všetkých rovnaký.

## Smart relé alebo smart žiarovka?

Keď so smart domom začínaš, najjednoduchšie je kúpiť smart žiarovku. Zaskrutkuješ, spáruješ a ide to. Lenže žiarovka potrebuje mať **stále prúd**. Stačí, aby niekto z rodiny alebo návšteva zhasol vypínačom, a žiarovka zo smart domu zmizne. Automatizácie nefungujú a z mobilu ju nezapneš.

Smart relé to otáča. Vypínač ostáva taký, ako bol, a relé funguje aj samostatne. Keď padne WiFi, internet alebo celý Home Assistant, svetlo zapneš ako vždy.

![Smart žiarovka za klasickým vypínačom vs. klasický vypínač a smart relé](/img/clanky/rele-porovnanie-sk.svg)

| | Smart žiarovka | Smart relé za vypínačom |
|---|---|---|
| Vypínač funguje aj bez centrály | ✅, ale potom zmizne zo siete | ✅ |
| Ovládanie z mobilu a automatizácie | ⚠️ len keď má prúd | ✅ vždy |
| Svietidlo | len smart žiarovky | akékoľvek – luster, LED panel, obyčajná žiarovka |
| Farba a teplota svetla | ✅ | ❌ (stmievanie so stmievačom) |
| Montáž | zaskrutkuješ | do krabice za vypínač, **230 V** |
| Logika priamo v zariadení | ❌ | ✅ časovače, plány, podmienky (napr. Shelly) |

Jedno relé ovláda celý luster. Nemusíš meniť päť žiaroviek za päť smart žiaroviek a môžeš ovládať akýkoľvek zdroj svetla, nech je, alebo nie je „smart“. Navyše časť logiky vieš nastaviť **priamo v relé** – automatické vypnutie po čase, plán, jednoduché podmienky – takže ho prevádzkuješ aj bez centrály.

:::me Ako to mám ja
Smart žiarovky mám tiež: v kuchyni, obývačke, na chodbe a vonku pri vchode – tam, kde chcem meniť farbu alebo teplotu svetla. Aj za týmito vypínačmi je relé, ale je **odpojené od svetla**. Žiarovky majú prúd nonstop a relé len pošle signál do Home Assistanta, ktorý ich zapne alebo vypne. Prečo? Žiarovky sú v Zigbee sieti **routery** a keby som im vypol prúd, senzory na batérie by si museli hľadať inú cestu a chvíľu by boli nedostupné. Je to vedomý kompromis – tieto svetlá bez Home Assistanta nezapnem. Všetkých 5 spôsobov zapojenia žiarovky so schémami nájdeš v článku [Smart žiarovka a vypínač](/zacni-tu/smart-ziarovka-a-vypinac/).
:::

## Typy smart relé

Na trhu je obrovské množstvo modulov. Dajú sa roztriediť podľa štyroch vecí: či potrebujú nulový vodič, či merajú spotrebu, koľko okruhov spínajú a čo vlastne spínajú. Na schémach je **oranžovou** fáza L, **modrou** nulový vodič N a **sivou** signál z vypínača.

### S nulovým vodičom

Väčšina relé potrebuje fázu **L** aj nulový vodič **N**, lebo samo musí byť stále napájané. Vypínač je pripojený na vstup relé (na schéme **SW**, inde S1 alebo SW1) a svetlo na výstup **O**. Toto je najspoľahlivejšie zapojenie – ak máš v krabici za vypínačom nulák, ber toto.

![Schéma: smart relé s nulovým vodičom za vypínačom](/img/clanky/rele-s-nulakom-sk.svg)

**Príklady:** Shelly 1 Mini Gen3, Shelly 1PM Gen3, Sonoff ZBMINIR2 (Zigbee), Fibaro Single Switch (Z-Wave).

### Bez nulového vodiča

V starších bytoch a domoch býva pri vypínači len fáza a vývod na svetlo. Na to sú relé a stmievače **bez nuláku** – napájajú sa cez samotné svetlo. Funguje to, ale pri LED žiarovkách môže svetlo **blikať alebo slabo svietiť, aj keď je vypnuté**. Vtedy treba k svietidlu doplniť takzvaný **bypass** (malý modul paralelne so svetlom).

![Schéma: smart relé bez nulového vodiča a bypass pri svetle](/img/clanky/rele-bez-nulaku-sk.svg)

**Príklady:** Shelly 1L Gen3, Sonoff ZBMINI-L2, Fibaro Dimmer 2 (vie pracovať aj bez nuláku).

:::me Ako to mám ja
Bez nuláku mám jediný modul – **stmievač Fibaro Dimmer 2 v pracovni**. V byte som chýbajúci nulák vyriešil úplne inak, k tomu sa dostanem nižšie.
:::

### S meraním spotreby (PM)

Relé s označením **PM** (power metering) meria spotrebu toho, čo spína. Vieš potom, koľko dané svetlo alebo spotrebič berie, alebo že dobehla práčka. Ak máš [centrálne meranie spotreby](/energia/zacni-meranim-spotreby/), toto vieš oželieť – na svetlách to väčšinou netreba.

### Jednoduché, dvojité a na žalúzie

Dvojité relé spína **dva okruhy z jednej krabice** – napríklad dvojitý vypínač na dve svetlá. Väčšina dvojitých relé má aj **režim žalúzie**: jeden výstup ide hore, druhý dole a relé nikdy nezopne oba naraz. Tlačidlá pri okne fungujú vždy, aj bez Home Assistanta, a v Home Assistante máš automatizácie podľa slnka, teploty alebo času.

![Schéma: dvojité relé v režime žalúzie s tlačidlami hore a dole](/img/clanky/rele-zaluzie-sk.svg)

**Príklady:** Shelly 2PM Gen4, Fibaro Roller Shutter 3, Aqara Dual Relay T2.

### Suché (bezpotenciálové) relé

Typ, ktorý ľudia často nepoznajú alebo nevedia, na čo je. Bežné relé pustí do výstupu 230 V zo svojho napájania. **Suché relé** má kontakt úplne oddelený od napájania – len **spojí dva vodiče**, presne ako keby si stlačil tlačidlo.

![Schéma: suché relé spína vstup riadiacej jednotky brány](/img/clanky/rele-suchy-kontakt-sk.svg)

Preto ním vieš ovládať iné zariadenia bez ohľadu na ich napájanie: otvoriť bránu alebo garáž, zapnúť kotol cez vstup pre izbový termostat, spínať nízke napätie. Pozor, nie každé relé má suchý kontakt – Shelly 1 (aj Gen3) ho má, mnohé iné moduly nie. Hľadaj v návode „potential-free“ alebo „dry contact“ a samostatné svorky I a O.

:::me Ako to mám ja
**Shelly 1 Gen3** mi nahradilo tlačidlo na spoločnej bráne pre 10 domov – ako to funguje, je v [Mojich najlepších automatizáciách](/moj-dom/najlepsie-automatizacie/#7-brana-sa-otvori-sama-pri-prichode-aj-pri-zaradeni-d). Predtým som Shelly 1 používal aj na riadenie kúrenia a polievania.
:::

### Stmievač

Stmievač nespína len zap a vyp, ale nastavuje **jas**. Býva na 230 V (žiarovky a LED svietidlá, ktoré sa dajú stmievať), na **12 alebo 24 V** pre LED pásy, alebo s výstupom **0–10 V**, ktorým sa riadia napríklad otáčky ventilátora.

### Ako vybrať: štyri otázky

| Otázka | Ak áno | Ak nie |
|---|---|---|
| Mám v krabici za vypínačom nulák? | relé s N (napr. Shelly 1 Mini Gen3) | relé bez N (Shelly 1L Gen3) alebo krabica nad vypínačom |
| Chcem merať spotrebu? | verzia **PM** | stačí bez merania |
| Jeden alebo dva okruhy? | dva okruhy alebo žalúzie → **dvojité** | jednoduché |
| Spínam 230 V, alebo len „stláčam tlačidlo“? | 230 V → bežné relé | brána, garáž, kotol → **suchý kontakt** |

## WiFi, Zigbee alebo Z-Wave?

Rovnako dôležité je, cez čo relé komunikuje. Podrobne porovnávam protokoly v článku [Zigbee, WiFi, Z-Wave alebo Matter](/zacni-tu/zigbee-wifi-zwave-matter/), tu len to podstatné pre relé:

| | WiFi (Shelly) | Zigbee (Sonoff, Aqara) | Z-Wave (Fibaro) |
|---|---|---|---|
| Treba bránu / koordinátor | nie | áno | áno |
| Vlastné webové rozhranie v relé | ✅ | ❌ | ❌ |
| Robí router a posilňuje sieť | – | ✅ | ✅ |
| Logika v zariadení (časovače, skripty) | ✅ | čiastočne | čiastočne |
| Výber modulov dnes | najväčší | veľký | menší, drahšie |

**WiFi – Shelly.** Netreba žiadnu bránu, každé relé má vlastné webové rozhranie a dá sa ovládať priamo cez svoju IP adresu, takže ho nastavíš aj úplne bez Home Assistanta. A je brutálne kompatibilné: Home Assistant, MQTT aj ďalšie systémy, pokojne naraz.

**Zigbee** potrebuje koordinátor, ale má jednu výhodu: zariadenie, ktoré je stále pod prúdom, väčšinou robí v sieti **router** a posilňuje signál pre senzory na batérie. Cez relé si tak v dome vybuduješ robustnú Zigbee sieť – viac v článku [Robustná Wi-Fi a Zigbee sieť](/moj-dom/robustna-wifi-a-zigbee-siet/).

**Z-Wave – Fibaro.** S tým som pred rokmi začínal, keď bol výber obmedzený. Moduly sú stabilné, ale drahšie a dnes by som ich už asi nekupoval.

:::me Ako to mám ja
Keď som to spočítal, v dome mám okolo **tridsať relé a stmievačov v stenách**: **15 Fibaro na Z-Wave, 14 Shelly a 2 na Zigbee**. Takže aj keď dnes kupujem Shelly, väčšina domu stále beží na Z-Wave z čias, keď sme sa v roku 2016 sťahovali – a niektoré moduly bežia bez jediného problému **desať rokov**. Čo funguje, nevyhadzujem. Spolu s meraním elektriny mám doma vyše 20 zariadení Shelly.

Zaujímavosť: nové **Shelly 2PM Gen4** na žalúziách vedia aj Zigbee. Mám ich však cez WiFi, lebo tak majú v Home Assistante viac podporovaných funkcií.
:::

## Kam všade sa dá smart relé dať

Jednoducho všetko, čo dnes zapína vypínač alebo tlačidlo, vie zapnúť aj relé. Takto ich mám doma rozdelené podľa použitia:

| Použitie | Koľko | Čím |
|---|---|---|
| Svetlá zap/vyp | 10 | Fibaro FGS-222 (dvojité), Shelly 1, Shelly Plus 1PM, Sonoff ZBMINI |
| Stmievané svetlá | 5 | Shelly Dimmer 2, Shelly Dimmer, Fibaro Dimmer 2 (bez nuláku) |
| LED pásy | 1 + 16 kanálov | Shelly RGBW2 a LED kanály Shelly – schody, šatníky, terasa |
| Žalúzie | 7 | Fibaro Roller Shutter 2 a 3, Shelly 2PM Gen4, Shelly 2.5 |
| Kúrenie (termohlavice) | 5 | Fibaro a wiDom relé – každá izba svoje |
| Ventilátory | 3 | odvetranie kúpeľne a ventilátor v prístrešku cez stmievač Fibaro, konvektor cez Shelly 0–10 V |
| Brána | 1 | Shelly 1 Gen3, suchý kontakt |
| Kotol a záhrada | – | ESP32 s relé (spolu 12 v záhrade) |

A konkrétne nápady, ktoré u mňa fungujú:

- **Svetlá za vypínačmi a žalúzie** – základ, ktorý funguje aj bez Home Assistanta.
- **Kúrenie izba po izbe** – termohlavice 230 V cez relé, kotol zapína ďalšie relé na ESP. Celé v článku [Smart kúrenie](/moj-dom/smart-kurenie/).
- **Otáčky ventilátora v podlahovom konvektore** – stmievač 0–10 V.
- **Odvetranie kúpeľne a ventilátor v prístrešku** – cez stmievač.
- **Záhrada** – ESP s 12 relé ovláda polievanie, filtráciu v jazierku a dokonca kŕmenie rýb. Pozri [moje ESP32 projekty](/diy/esp32-moje-projekty/).
- **LED v šatníku** – dverový senzor zopne relé a rozsvietia sa police.
- **Spoločná vstupná brána** – cez suchý kontakt.
- **Upozornenie na výpadok prúdu** – relé, ktoré vypadne spolu s prúdom, a na ňom dverový senzor.

Ďalšie nápady, ktoré doma nemám: garážová brána (rovnako ako brána, suchým kontaktom), bojler, cirkulačné čerpadlo teplej vody, vianočné osvetlenie, zvonček, ventilátor v kúpeľni podľa vlhkosti.

## Na čo používaš smart relé ty?

:::poll smart-rele-pouzitie Na čo používaš smart relé?
- svetla: Svetlá za vypínačom
- zaluzie: Žalúzie a rolety
- kurenie: Kúrenie, kotol, termohlavice
- brana: Brána alebo garáž
- zahrada: Záhrada – polievanie, bazén, jazierko
- spotrebice: Bojler, ventilátor, iné spotrebiče
- nic: Zatiaľ nič, len sa rozhodujem
:::

Najzaujímavejšie zapojenia z komentárov pod videom a z ankety rád ukážem v niektorom z ďalších článkov.

## S čím som bojoval

### Byt: pri vypínači chýbal nulák

V byte, kde som v roku 2013 začínal, boli len plytké krabice a pri vypínači iba fáza a vývod na svetlo. Riešenie nebolo zložité: relé som nedal za vypínač, ale do **rozbočovacej krabice nad ním**, kde nulák bol. Vypínač ostal na mieste a relé má plné napájanie.

![Schéma: relé v rozbočovacej krabici nad vypínačom, kde je L aj N](/img/clanky/rele-byt-krabica-sk.svg)

V dome som sa z toho poučil – pri úpravách som chcel hlbšie krabice a nulák pod každým vypínačom.

### Tlačidlá namiesto kolískových vypínačov

Klasické vypínače som vymenil za **tlačidlové**. Relé vie fungovať aj s obyčajným vypínačom, takže to nie je nutné. Ale tlačidlo má pre mňa dve výhody:

1. **Stmievanie.** Krátko stlačím – svetlo sa zapne. Podržím – stmieva sa.
2. **Tlačidlo nikdy neklame.** Pri kolískovom vypínači, keď svetlo zapneš z mobilu, vypínač ostane „dole“ a svetlo svieti.

A úprimne, tlačidlá sa mi jednoducho páčia viac.

:::me Ako to mám ja
Pôvodne som mal kolískové vypínače **Legrand Valena**. Doplnil som do nich pružinu, aby sa vracali späť, a bolo z nich tlačidlo. Dnes mám **Legrand Living Now** s tlačidlami.
:::

### Žalúzie: myslieť dopredu

Pri žalúziách som relé plánoval cielene **už pri ich montáži**. Tlačidlá pri okne fungujú vždy, nemusíš hľadať diaľkové ovládanie a zároveň ich ovládaš z Home Assistanta. A ako bonus: takéto riešenie vyšlo o **niekoľko stoviek eur lacnejšie** ako žalúzie s diaľkovým ovládaním.

:::tip
Keď staviaš alebo dorábaš vonkajšie žalúzie, nechaj si elektrikárom rovno pripraviť **nulák a hlbšiu krabicu** pri každom tlačidle. Neskôr je to oveľa ťažšie.
:::

### Aby to nebolo len o pozitívach: Shelly 2.5

Mal som **sedem kusov Shelly 2.5 a päť z nich mi odišlo**. Najprv občas vypadli zo siete, potom za vypínačom potichu **syčali**, až nakoniec prestali fungovať úplne. V komunite je to známy problém s kondenzátormi. Niekde som vrátil staršie Fibaro, niekde dal nové Shelly štvrtej generácie. Dve 2.5-ky mi stále fungujú – a pri Shelly ostávam.

:::warn Keď niečo za vypínačom syčí, nečakaj
Syčanie, bzučanie alebo teplý vypínač sú signál, že modul dosluhuje. Vypni istič a modul vymeň. Častejšie výpadky zo siete bývajú prvým príznakom – preto si na ne nastav upozornenie (nižšie).
:::

### Každý modul má vlastnú spotrebu

Je malá, ale pri desiatkach modulov sa nasčíta. V prázdnom byte mám **15 W** stále – a to spolu s ôsmimi smart relé, televízorom v pohotovosti, routerom a Raspberry Pi. Viac v článku [Začni meraním spotreby](/energia/zacni-meranim-spotreby/).

## Pre pokročilých

### Upozornenie, keď relé vypadne zo siete

Pri Shelly 2.5 boli prvým príznakom občasné výpadky. Táto automatizácia ti pošle správu, keď je relé nedostupné dlhšie ako 10 minút. Do `entity_id` daj svoje relé.

```yaml upozornenie_rele_nedostupne.yaml
alias: Relé – nedostupné dlhšie ako 10 minút
description: Upozorní, keď niektoré relé vypadne zo siete.
triggers:
  - trigger: state
    entity_id:
      - light.kuchyna_linka
      - cover.kuchyna_zaluzie
    to: unavailable
    for:
      minutes: 10
actions:
  - action: notify.notify
    data:
      title: Relé nedostupné
      message: "{{ trigger.to_state.name }} je offline už 10 minút."
mode: queued
```

### Logika priamo v relé (Shelly)

Vo webovom rozhraní Shelly (Gen2 a novšie) nájdeš pri výstupe **Auto OFF** – relé sa samo vypne po nastavenom čase, napríklad svetlo v komore po 10 minútach. Plány (**Schedules**) zapnú alebo vypnú výstup podľa času. Obe veci fungujú aj vtedy, keď Home Assistant nebeží. Na zložitejšiu logiku majú Shelly Gen2+ **skripty**.

Režim **odpojeného vstupu** (Shelly *Detached*), keď vypínač len posiela signál do Home Assistanta a relé ostáva zapnuté, podrobne vysvetľujem v článku [Smart žiarovka a vypínač](/zacni-tu/smart-ziarovka-a-vypinac/).

:::warn 230 V nie je hračka
Za vypínačom je 230 V. Montáž relé nech robí elektrikár alebo niekto s oprávnením. Schémy v článku ukazujú princíp, nie návod na zapojenie konkrétneho modulu – vždy sa riaď návodom výrobcu.
:::

## Jednou vetou

Smart relé za vypínač: vypínač ostáva vypínačom, svetlo funguje aj bez centrály a Home Assistant je bonus navrch – preto je to pre mňa **kostra celého smart domu**.

Prečo musí dom fungovať aj bez Home Assistanta, je prvá zo [6 zásad, podľa ktorých staviam smart dom](/moj-dom/zasady-smart-domu/). A na čom mi celé to beží, nájdeš v článku [Môj homelab](/moj-dom/homelab/).
