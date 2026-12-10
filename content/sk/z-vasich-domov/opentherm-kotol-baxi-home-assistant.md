---
id: opentherm-baxi
author: peter-glemba
cover: /img/clanky/titulky/opentherm.jpg
title: OpenTherm a Home Assistant – kotol Baxi s vlastnou ekvitermikou a 16 štartmi horáka za hodinu
description: Ako Peter napojil plynový kotol Baxi cez OpenTherm a ESPHome bránu na Home Assistant, postavil vlastnú ekvitermickú krivku a zistil, že horák za hodinu zapálil 16-krát.
section: community
also: diy
level: 3
date: 2026-12-10
time: '22:00'
slug: opentherm-kotol-baxi-home-assistant
tldr: 'Plynový kotol Baxi som cez **OpenTherm** a ESPHome bránu napojil na Home Assistant. Termostat v HA rozhoduje, *kedy* kúriť, vlastná ekvitermická krivka *akou teplotou vody*. Keď som začal sledovať požiadavku, kúrenie a plameň oddelene, zistil som, že horák počas jednej hodiny kúrenia **zapálil 16-krát** U mňa pomohlo zdvihnúť dolný bod krivky.'
---

:::info Z vašich domov
Tento článok som nepísal ja, ale čitateľ – **Peter** zo západného Slovenska. Je to prvý článok v sekcii [Z vašich domov](/z-vasich-domov/): skutočné riešenia z vašich domov, s vašimi číslami aj chybami. Text je Petrov, ja som ho len upravil do štýlu webu.
:::

Keď termostat žiada teplo, vyzerá to, že kotol hodinu v kuse kúri. U mňa však za jednu takú hodinu horák zapálil **16-krát**. Prišiel som na to až vtedy, keď som cez **OpenTherm v Home Assistante** začal sledovať požiadavku termostatu, kúrenie a plameň oddelene.

V článku ukážem, čo mám nasadené, čo mi pri ladení pomohlo a čo ešte skúšam. Je to skúsenosť z jedného konkrétneho domu s radiátormi, nie univerzálny návod.

:::warn Pozor – servisné nastavenia kotla
Pri oživovaní sa mi kotol zablokoval na chybe **E133** a do prevádzky ho vrátila až kompletná automatická kalibrácia. Hodnoty v článku platia pre môj kotol a moju zostavu. Pred zmenou parametrov si **zapíš pôvodné hodnoty**, meň vždy **len jednu** a pretrvávajúcu chybu nechaj na autorizovaný servis.
:::

## Čo mám doma

| Časť | Čo mám | Cena |
|---|---|---|
| Kotol | Baxi Duo‑Tec Compact E 1.24, kondenzačný plynový | – |
| Vykurovanie | článkové radiátory so 156 článkami v ôsmich miestnostiach, rebríkový radiátor v kúpeľni a päť ďalších, novších radiátorov; bežné termostatické hlavice | – |
| OpenTherm brána | HomeMaster OpenTherm Gateway OTGW‑R1 (ESP32, DIN lišta, opticky oddelený OpenTherm, 2 × 1‑Wire, relé) | 121,05 € vrátane dopravy z Rumunska |
| Riadenie | Home Assistant, ESPHome (lokálne API) | – |
| Izbový snímač | Aqara v predsieni (referenčný) | 18 € |
| Montáž | svojpomocne | bez nákladov na prácu |

![Kotol Baxi Duo-Tec Compact a vľavo od neho brána HomeMaster OTGW-R1 na DIN lište](/img/clanky/opentherm-kotol-baxi-brana.jpg)
*Kotol Baxi a vľavo na DIN lište brána HomeMaster OTGW‑R1 (zelená LED).*

Brána komunikuje s kotlom cez OpenTherm a s Home Assistantom cez lokálne ESPHome API – **bez cloudu**. Podrobnosti sú v [dokumentácii HomeMaster](https://github.com/isystemsautomation/homemaster-dev/blob/site/OpenthermGateway/README.md).

Kotol Baxi mi nainštalovali v máji 2026 ako náhradu za pôvodný, 18-ročný kotol. Aj ten podporoval OpenTherm, ale ovládal som ho klasickým izbovým termostatom, ktorý bol v dome nevhodne umiestnený.

S bránou a Home Assistantom som získal **prehľad o tom, čo sa v kotle deje**, a možnosť ladiť teplotu vykurovacej vody vlastnou ekvitermikou. Pomáhajú mi aj upozornenia na poruchy, napríklad pri nízkom tlaku vody. Problém tak viem riešiť skôr, než sa prejaví výpadkom teplej vody alebo poklesom teploty v dome.

## Ako je riadenie rozdelené

Riadenie má dve nezávislé úlohy. Termostat rozhoduje, **kedy** dom chce teplo. Ekvitermika rozhoduje, **akú teplotu** má mať voda v radiátoroch.

1. **Termostat v HA** (virtuálny termostat Kúrenie domu) sleduje teplotu v predsieni a zapína požiadavku na kotol cez `CH enable`.
2. **Ekvitermika v HA** z vonkajšej teploty vypočíta cieľovú teplotu vykurovacej vody `T_set`.
3. **Brána HomeMaster** pošle oba povely kotlu cez OpenTherm a do HA vráti jeho údaje: plameň, kúrenie, TÚV, teploty.

![Funkčná schéma riadenia: izbový snímač → termostat v HA, vonkajšia teplota → ekvitermika v HA, obe do brány HomeMaster OTGW a ďalej do kotla Baxi; spätná väzba ide do histórie a upozornení v HA](/img/clanky/opentherm-schema.png)
*Termostat rozhoduje kedy, ekvitermika akou teplotou. Spätnú väzbu z kotla ukladá Home Assistant.*

Pri diagnostike sledujem tri samostatné signály: **požiadavku termostatu**, **kúrenie hlásené kotlom** a **plameň**. Práve vďaka tomu vidím, keď horák počas jednej dlhej požiadavky zapáli viackrát.

## Nastavenie kotla Baxi pre OpenTherm

Po zapojení brány som menil servisné parametre po jednom. Po každej zmene som overil štart kotla, komunikáciu, kúrenie aj ohrev teplej vody.

Na sprístupnenie rozšírených servisných parametrov som v servisnom menu nastavil **P22 = 22**. Až potom som mohol nastaviť P45 a P67 pre svoju zostavu s OpenTherm ([servisný manuál Baxi, str. 23](https://baxi.ru/upload/iblock/a5e/hy18osducqcjnt45ngm0dezzrcq06j5i/Servisnaya-instruktsiya-dlya-kotlov-DUO-TEC-_ENG_novaya-versiya_.pdf#page=23)).

| Parameter | U mňa | Na čo slúži |
|---|---|---|
| P10 | 02 | Žiadanú teplotu vody nastavuje externý regulátor. Pri iných hodnotách kúrenie cez OpenTherm nefungovalo. |
| P16 | 00 | Horná hranica vody v kotle je 85 °C, moja automatizácia v HA zapisuje len 30–60 °C. |
| P45 | 01 | OpenTherm na kotle zapnutý. |
| P67 | 02 | Režim OpenTherm: 00 = automatický, 01 = Baxi, 02 = štandardný. Pri 00 a 01 kúrenie fungovalo, ale kotol neohrieval TÚV. |
| P13 | 100 | Maximálny výkon kúrenia (výrobná hodnota). |
| P15 | 00 | Minimálny výkon kúrenia (výrobná hodnota). |
| P18 | 03 | Čakanie 3 minúty pred opätovným zapálením pri kúrení (výrobná hodnota). |

Zdroj: [oficiálny slovenský návod Baxi Duo‑Tec Compact E](https://www.baxi.sk/index.php?cmd=download&id=2230#page=102), kapitola 14 – nastavenie parametrov.

### Čo ma pri oživovaní zdržalo

- **Chyba E133 po štarte.** Kotol sa zablokoval a blokácia trvala aj po odpojení brány a vrátení pôvodných nastavení. Pomohla až kompletná automatická kalibrácia. Príčinu som nezistil. Baxi uvádza E133 ako neúspešné zapálenie.
- **Potvrdený zápis nie je chod.** Kotol potvrdil zmenu žiadanej teploty zo 45 na 48 °C (`WRITE_ACK`), ale kúrenie bolo vypnuté a displej ukazoval približne 28 °C – skôr aktuálnu teplotu vody. Potvrdenie hovorí len to, že kotol hodnotu prijal. Či naozaj kúri, overujem podľa plameňa a teploty vody.
- **Protokol vs. tvoj kotol.** Na požiadavku `otc_hc_ratio` (ID 58) kotol odpovedal `UNKNOWN_DATAID`, limit modulácie (ID 14) prijal. Nie všetko, čo OpenTherm pozná, kotol aj podporuje.
- **Obnova po reštarte.** Po reštarte brány môže ESPHome obnoviť poslednú žiadanú teplotu vody. Prepínač `CH enable` má nastavenie `RESTORE_DEFAULT_OFF` – brána sa pokúsi obnoviť jeho uložený stav a keď ho nemá, ostane vypnutý ([dokumentácia ESPHome](https://esphome.io/components/switch/#base-switch-configuration)). Po reštarte Home Assistanta samostatná ochrana blokuje nový zápis `T_set` najmenej 10 minút a potom čaká na platné údaje a dostupnú bránu.

## Vlastná ekvitermická krivka v Home Assistante

Ekvitermika určuje teplotu vody v radiátoroch podľa vonkajšej teploty: **čím je vonku chladnejšie, tým teplejšia voda**. Kotol potom kúri rovnomernejšie a kondenzačný kotol pracuje s nižšou teplotou vody efektívnejšie.

**Najprv tieňový režim.** Výpočet som nechal bežať bez zápisu do kotla. Porovnával som vypočítanú a nastavenú teplotu vody a overil medzibody aj neplatné vstupy. Zápis som zapol až potom.

Krivka má 8 bodov, medzi nimi sa počíta lineárne.

| Vonku (°C) | Štartovacia krivka T_set (°C) | Dnešná krivka T_set (°C) |
|---|---|---|
| +15 | 30 | 34 |
| +10 | 32 | 36 |
| +5 | 36 | 38 |
| 0 | 40 | 40 |
| −5 | 45 | 45 |
| −10 | 50 | 48 |
| −15 | 55 | 50 |
| −20 | 60 | 52 |

V miernom počasí som postupne **zdvíhal dolný bod krivky**, pretože kotol pri nízkej teplote vody opakovane cykloval. Pri mrazoch som body naopak **znížil** a ďalej ich ladím podľa toho, či kotol udrží požadovanú teplotu v dome. Cieľ: kúriť s čo najnižšou teplotou vody, pri ktorej si zachovám komfort a využijem kondenzáciu.

Pomáhajú mi upozornenia z Home Assistanta. Párkrát napríklad zachytili, že kotol kúri a teplota v predsieni pritom klesá. Ukázalo sa, že manželka vetrala. Pred ďalšou zmenou krivky si preto najprv overím, čo pokles spôsobilo.

### Kedy sa do kotla zapisuje

- Pri štarte kúrenia, po obnovení dát, po zapnutí ekvitermiky a počas kúrenia **každých 10 minút**.
- Len pri čerstvých dátach a rozdiele **aspoň 1 °C** (rozdiel 0,4 °C zápis nespustí).
- Len v rozsahu **30 až 60 °C**.

Vonkajšiu teplotu dostávam z kotla cez OpenTherm (`t_outside`). Home Assistant raz za minútu vzorkuje overenú pomocnú hodnotu a počíta z nej približne 30-minútový priemer.

### Keď sa vonkajšia teplota nemení

V noci z 25. na 26. novembra Home Assistant takmer sedem hodín neprijal nové hlásenie od vonkajšieho snímača. Posledná známa hodnota bola 1 °C a brána ďalej posielala iné údaje. Po troch hodinách bez čerstvej vonkajšej teploty sa výpočet a nový zápis zablokovali – presne tak, ako mali.

**Oprava:** `force_update: true` pri vonkajšom snímači v ESPHome. Odvtedy chodia aj rovnaké hodnoty, približne každých 8 sekúnd. Trojhodinová ochrana ostala a samostatná automatizácia hlási neplatné dáta aj ich obnovenie.

## 16 štartov horáka za hodinu – čo ukázal 29. október

Termostat žiadal teplo celú hodinu bez prerušenia. Horák za ten čas **zapálil 16-krát**.

![Graf 29. 10. 2026 od 14:08 do 15:08: požiadavka HA trvá celú hodinu, plameň horáka sa zapne 16-krát, teplota vody v kotle kmitá medzi približne 31 a 43 °C pri žiadanej 32,6 °C](/img/clanky/opentherm-cyklovanie-29-oktobra.png)
*Zelený pruh = požiadavka na kúrenie, oranžové = jednotlivé horenia, fialový = ohrev TÚV (skončil o 14:08:15). Modrá čiara je teplota vody v kotle, tehlová žiadaná teplota 32,6 °C.*

Požadovaná teplota vody bola 32,6 °C. Po každom zapálení vystúpila približne na 43 °C a horák sa vypol, o chvíľu zapálil znova. Jedno z možných vysvetlení: radiátory v daných podmienkach odoberali menej tepla, než kotol dodával aj pri najnižšom výkone.

| Dátum (október 2026) | Štarty pri kúrení | Z toho horenia kratšie ako 3 min |
|---|---|---|
| 22. október | 13 | 11 |
| 27. október | 4 | 1 |
| 29. október | 25 | 23 |
| 30. október | 13 | 12 |

*Zdroj: export histórie Home Assistanta. Podrobný záznam začína 21. októbra a má medzery pri výpadkoch.*

### Čo som s tým spravil

Začínal som s dolným bodom krivky **30 °C** pri vonkajších +15 °C. Pri ladení som ho zvýšil na **32 °C** – v jednej hodine 1. novembra kotol zapálil raz a plameň horel približne 58 minút. V iných hodinách pri 32 °C sa však krátke štarty vracali. Dolný bod som preto postupne zdvihol na **34 °C**. Odvtedy som v sledovanej prevádzke opakované krátke cykly prestal pozorovať – je to moje pozorovanie z prevádzky, nie meranie v laboratóriu.

![Porovnanie dvoch hodín s podobnou vonkajšou teplotou: 29. októbra s dolným bodom 30 °C 16 nových štartov plameňa, 1. novembra s dolným bodom 32 °C jeden štart a súvislé horenie](/img/clanky/opentherm-porovnanie-hodin.png)
*Hore 29. október (dolný bod 30 °C, 16 štartov), dole 1. november (dolný bod 32 °C, 1 štart). Zelená = kúrenie hlásené kotlom, oranžová = plameň, fialová = ohrev TÚV.*

Pri ladení som bral do úvahy aj **oneskorené hlásenia izbovej teploty** z Aqary v predsieni. Keď nové meranie príde neskôr, termostat môže dlhšie držať požiadavku na kúrenie, a teda aj to, ako dlho kotol ostane v režime kúrenia. Príčinu jednotlivých štartov horáka som tým však neoveril.

### Upozornenie na mobil

Automatizácia ma upozorní, keď hrozí cyklovanie: **5 dokončených horení za 30 minút**, priemer pod 3 minúty, požiadavka trvá aspoň 20 minút a od ohrevu TÚV ubehlo aspoň 10 minút. Správa príde najviac raz za 3 hodiny. Potom sa vraciam k histórii a porovnávam dni s podobným počasím a spotrebou TÚV.

## Čo mi ukázali izbové snímače

Termostat je len taký dobrý ako snímač, podľa ktorého kúri.

- **Aqara v predsieni** – referenčný snímač. Pri termostate sledujem aj čas posledného hlásenia, lebo termostat reaguje až na meranie, ktoré dostane.
- **Meross v kuchyni** – 21. októbra ukázal cieľovú teplotu asi 35 minút pred koncom požiadavky. Je to iná miestnosť, takže to hovorí aj o rozdieloch medzi izbami.
- **SHT40 s Tasmotou** – v 159 párových meraniach (14.–21. 11.) bol po filtrovaní v priemere o 0,37 °C vyššie ako Aqara (medián +0,43 °C). Pred zmenou referencie by som snímače porovnal vedľa seba v rovnakej výške.
- **AM2302 na ESP32 v kotolni** – výkyvy zhruba od 18 do 28 °C. Príčinu som nezistil, najprv preverujem umiestnenie a napájanie.

## Dashboard v Home Assistante

Na úvodnom dashboarde vidím stav kúrenia, kotla a TÚV. Na diagnostiku mám samostatný pohľad **Kotol**: poruchy, dostupnosť brány, teploty vody, spiatočky, TÚV a spalín.

![Úvodný dashboard Domov Pro: spotreba domu, stav klimatizácie a kúrenia, kotol a TÚV, teploty v miestnostiach](/img/clanky/opentherm-dashboard-domov.png)
*Úvodný dashboard – kúrenie, kotol, TÚV a teploty v izbách na jednom mieste.*

![Diagnostický pohľad Kotol: poruchy kotla, nízky tlak vody, porucha horáka, WiFi brány, uptime ESP, teplota vody, spiatočky, TÚV a spalín](/img/clanky/opentherm-dashboard-kotol.png)
*Pohľad Kotol – všetky poruchové hlásenia z OpenThermu, stav brány a teploty.*

![Detail zariadenia v ESPHome: ovládacie prvky kúrenia, maximálny výkon 100 %, teploty, aktivita horáka a súvisiace automatizácie](/img/clanky/opentherm-zariadenie-esphome.png)
*Detail brány v Home Assistante – nastavený limit výkonu 100 %, aktuálny výkon 0 % a zoznam automatizácií, ktoré s kotlom pracujú.*

## Automatizácie kotla a kúrenia

| Automatizácia | Čo robí |
|---|---|
| Ekvitermika – vzorkovanie | Každú minútu obnoví overený pomocný vstup do približne 30-minútového priemeru. |
| Ekvitermika – ochrana po reštarte | Po štarte HA čaká 10 minút; zápis povolí až pri platných dátach a dostupnej bráne. |
| Ekvitermika – zápis T_set | Pri požiadavke kontroluje každých 10 minút, zapisuje pri rozdiele ≥ 1 °C v rozsahu 30–60 °C. |
| Ekvitermika – výpadok dát | Hlási 2 minúty neplatných dát (najskôr 15 min po štarte HA) a ich obnovenie. |
| Ekvitermika – nízka krivka | Aspoň hodinu požiadavky, izba o viac ako 0,5 °C pod cieľom a za 30 min sa to nezlepšilo. Max. raz za 6 h. |
| Ekvitermika – vysoká krivka | Aspoň 3 cykly termostatu za 2 h s priemerom pod 15 min. Max. raz za 6 h. |
| Kotol – časté spínanie horáka | 5 horení za 30 min s priemerom pod 3 min (podrobne vyššie). |
| Kúrenie – nesúlad požiadavky | Upozorní na nesúlad požiadavky a kúrenia po 5 minútach mimo aktívneho ohrevu TÚV. |
| Kotol – porucha | Nová porucha po 1 minúte, pripomienka každých 30 minút, hlásenie po odstránení. |
| Kotol – nezvyčajné správanie | Extrémne teploty, dlhý chod horáka, dlhý ohrev TÚV, horák bez požiadavky. |
| Kúrenie – predsieň chladne | Po 3 hodinách kúrenia klesla teplota aspoň o 0,3 °C – prievan alebo slabé kúrenie. |
| Kúrenie – LED teplomera | Červená = kúri sa, zelená = nekúri sa, zhasnutá = nejasný stav. |

Diagnostika nízkej a vysokej krivky len upozorňuje – body krivky upravujem ručne.

### Tri automatizácie na stiahnutie

Nižšie sú tri úplné automatizácie: **ochrana po reštarte**, **riadený zápis T_set** a **minútové vzorkovanie** vonkajšej teploty. V komentári na začiatku sú vypísané pomocné entity a senzory, ktoré potrebujú. Vykurovacia krivka, filtre, termostat a konfigurácia ESPHome sú samostatné – entity si premenuj podľa svojej inštalácie. Súbor si môžeš aj [stiahnuť](/subory/opentherm-ekvitermika.yaml).

```yaml opentherm-ekvitermika.yaml
# OpenTherm a Home Assistant – ekvitermika v rodinnom dome
# Príloha k článku pre Tinker My Home. Podklad: export konfigurácie z 26. 11. 2026.
#
# Tri úplné automatizácie vo formáte zoznamu pre Home Assistant.
# Pridaj ich do svojho súboru s automatizáciami a prispôsob odkazy na existujúce entity.
# Súbor nedefinuje vykurovaciu krivku, filtre, termostat ani konfiguráciu ESPHome.
#
# Vstupy z inštalácie
# - sensor.kotol_vonkajsia_teplota_opentherm: zástupné ID surovej vonkajšej teploty.
#   Použi snímač, ktorý pravidelne hlási aj rovnakú hodnotu. Na pôvodnom snímači
#   ESPHome sa používa force_update: true.
# - sensor.ekvitermika_vonkajsia_teplota_validovany_zdroj: validovaný vstup filtra.
# - sensor.ekvitermika_vonkajsia_teplota_filtrovana: filtrovaná vonkajšia teplota.
# - sensor.ekvitermika_vypocitany_t_set: žiadaná teplota vody z vykurovacej krivky.
# - binary_sensor.ekvitermika_poziadavka_na_kurenie: termostat žiada kúrenie.
# - binary_sensor.kotol_esp_status a device_tracker.kotol: dostupnosť brány.
#   Pôvodná kontrola vyžaduje súčasne stavy on a home.
# - number.kotol_boiler_ch_setpoint: žiadaná teplota vykurovacej vody zapisovaná do brány.
#
# Helpery v Home Assistante
# - input_boolean.ekvitermika_povolena: manuálne povolenie zápisu.
# - input_boolean.ekvitermika_data_pripravene: príznak pripravenosti údajov.
# - input_datetime.ekvitermika_posledny_start_ha a
#   input_datetime.ekvitermika_posledny_zapis_t_set: dátum aj čas.
# - input_number.ekvitermika_minimalna_zmena: minimálny rozdiel pre zápis v °C.
#   Pri chýbajúcej alebo neplatnej hodnote použije automatizácia 1 °C.
#
# Pred povolením zápisu over dostupnosť vstupov, správny výpočet teploty
# a stav pripravenosti po štarte. Rozsah 30–60 °C patrí opísanej zostave.

- id: opentherm_ekvitermika_ochrana_po_restarte
  alias: Ekvitermika - pripravenosť dát a ochrana po reštarte
  description: Po štarte vypne pripravenosť na 10 minút. Dáta povolí iba pri platnej a najviac 3 hodiny
    starej surovej vonkajšej teplote, platnom filtri a online kotli.
  triggers:
    - trigger: homeassistant
      event: start
      id: start
    - trigger: state
      entity_id:
        - sensor.kotol_vonkajsia_teplota_opentherm
        - sensor.ekvitermika_vonkajsia_teplota_filtrovana
        - binary_sensor.kotol_esp_status
        - device_tracker.kotol
      id: data
    - trigger: time_pattern
      minutes: /1
      id: watchdog
  conditions: []
  actions:
    - choose:
        - conditions:
            - condition: trigger
              id:
                - start
          sequence:
            - action: input_boolean.turn_off
              target:
                entity_id: input_boolean.ekvitermika_data_pripravene
            - action: input_datetime.set_datetime
              target:
                entity_id: input_datetime.ekvitermika_posledny_start_ha
              data:
                datetime: '{{ now().strftime(''%Y-%m-%d %H:%M:%S'') }}'
    - choose:
        - conditions:
            - condition: template
              value_template: |-
                {% set source = states['sensor.kotol_vonkajsia_teplota_opentherm'] %}
                {% set value = states('sensor.ekvitermika_vonkajsia_teplota_filtrovana') %}
                {% set stamp = as_timestamp(source.last_reported, 0) if source is not none else 0 %}
                {{ not (source is not none and is_number(source.state) and -40 <= source.state | float <= 50
                and is_number(value) and -40 <= value | float <= 50
                and ((value | float) - (source.state | float)) | abs <= 10
                and stamp > 0 and 0 <= as_timestamp(now()) - stamp < 10800
                and is_state('binary_sensor.kotol_esp_status', 'on') and is_state('device_tracker.kotol', 'home')) }}
          sequence:
            - action: input_boolean.turn_off
              target:
                entity_id: input_boolean.ekvitermika_data_pripravene
        - conditions:
            - condition: template
              value_template: |-
                {% set source = states['sensor.kotol_vonkajsia_teplota_opentherm'] %}
                {% set value = states('sensor.ekvitermika_vonkajsia_teplota_filtrovana') %}
                {% set stamp = as_timestamp(source.last_reported, 0) if source is not none else 0 %}
                {{ source is not none and is_number(source.state) and -40 <= source.state | float <= 50
                and is_number(value) and -40 <= value | float <= 50
                and ((value | float) - (source.state | float)) | abs <= 10
                and stamp > 0 and 0 <= as_timestamp(now()) - stamp < 10800
                and is_state('binary_sensor.kotol_esp_status', 'on') and is_state('device_tracker.kotol', 'home') }}
            - condition: template
              value_template: '{{ (as_timestamp(now()) - state_attr(''input_datetime.ekvitermika_posledny_start_ha'',
                ''timestamp'') | float(as_timestamp(now()))) >= 600 }}'
          sequence:
            - action: input_boolean.turn_on
              target:
                entity_id: input_boolean.ekvitermika_data_pripravene
  mode: restart
- id: opentherm_ekvitermika_zapis_t_set
  alias: Ekvitermika - riadený zápis T_set do kotla
  description: Pri aktívnom kúrení zapíše iba vypočítaný T_set 30–60 °C, pri čerstvých dátach a rozdiele
    aspoň 1 °C. Termostat ani CH enable nikdy neovláda.
  triggers:
    - trigger: state
      entity_id: binary_sensor.ekvitermika_poziadavka_na_kurenie
      to: 'on'
      id: start_kurenia
    - trigger: state
      entity_id: input_boolean.ekvitermika_povolena
      to: 'on'
      id: povolenie_ekvitermiky
    - trigger: state
      entity_id: input_boolean.ekvitermika_data_pripravene
      to: 'on'
      id: obnovenie_dat
    - trigger: time_pattern
      minutes: /10
      id: periodicka_kontrola
  conditions:
    - condition: state
      entity_id: input_boolean.ekvitermika_povolena
      state: 'on'
    - condition: state
      entity_id: input_boolean.ekvitermika_data_pripravene
      state: 'on'
    - condition: state
      entity_id: binary_sensor.ekvitermika_poziadavka_na_kurenie
      state: 'on'
    - condition: template
      value_template: |-
        {% set source = states['sensor.kotol_vonkajsia_teplota_opentherm'] %}
        {% set value = states('sensor.ekvitermika_vonkajsia_teplota_filtrovana') %}
        {% set stamp = as_timestamp(source.last_reported, 0) if source is not none else 0 %}
        {{ source is not none and is_number(source.state) and -40 <= source.state | float <= 50
        and is_number(value) and -40 <= value | float <= 50
        and ((value | float) - (source.state | float)) | abs <= 10
        and stamp > 0 and 0 <= as_timestamp(now()) - stamp < 10800
        and is_state('binary_sensor.kotol_esp_status', 'on') and is_state('device_tracker.kotol', 'home') }}
    - condition: template
      value_template: '{{ states(''sensor.ekvitermika_vypocitany_t_set'') | float(none) is not none and
        30 <= states(''sensor.ekvitermika_vypocitany_t_set'') | float <= 60 }}'
    - condition: template
      value_template: '{{ states(''number.kotol_boiler_ch_setpoint'') | float(none) is not none }}'
    - condition: template
      value_template: '{{ (states(''sensor.ekvitermika_vypocitany_t_set'') | float - states(''number.kotol_boiler_ch_setpoint'')
        | float) | abs >= states(''input_number.ekvitermika_minimalna_zmena'') | float(1) }}'
  actions:
    - condition: template
      value_template: |-
        {% set source = states['sensor.kotol_vonkajsia_teplota_opentherm'] %}
        {% set value = states('sensor.ekvitermika_vonkajsia_teplota_filtrovana') %}
        {% set stamp = as_timestamp(source.last_reported, 0) if source is not none else 0 %}
        {{ source is not none and is_number(source.state) and -40 <= source.state | float <= 50
        and is_number(value) and -40 <= value | float <= 50
        and ((value | float) - (source.state | float)) | abs <= 10
        and stamp > 0 and 0 <= as_timestamp(now()) - stamp < 10800
        and is_state('binary_sensor.kotol_esp_status', 'on') and is_state('device_tracker.kotol', 'home') }}
    - action: number.set_value
      target:
        entity_id: number.kotol_boiler_ch_setpoint
      data:
        value: '{{ [30, [60, states(''sensor.ekvitermika_vypocitany_t_set'') | float] | min] | max | round(1)
          }}'
    - action: input_datetime.set_datetime
      target:
        entity_id: input_datetime.ekvitermika_posledny_zapis_t_set
      data:
        datetime: '{{ now().strftime(''%Y-%m-%d %H:%M:%S'') }}'
  mode: single
  max_exceeded: silent
- id: opentherm_ekvitermika_minutove_vzorkovanie
  alias: Ekvitermika – minútové vzorkovanie vonkajšej teploty
  description: Raz za minútu obnoví iba validovaný pomocný senzor, aby priemer dostával vzorky aj pri
    nezmenenej teplote. Neobnovuje fyzický snímač ani kotol a nepredlžuje čerstvosť pôvodného merania.
  triggers:
    - trigger: time_pattern
      minutes: /1
    - trigger: homeassistant
      event: start
  conditions: []
  actions:
    - action: homeassistant.update_entity
      target:
        entity_id: sensor.ekvitermika_vonkajsia_teplota_validovany_zdroj
  mode: single
```

:::tip Než zapneš zápis do kotla
Nechaj ekvitermiku najprv počítať bez zápisu (helper `input_boolean.ekvitermika_povolena` vypnutý). Over, že sedia vstupy, výpočet aj príznak pripravenosti po štarte HA. Rozsah 30–60 °C platí pre moju zostavu – pri podlahovke by bol úplne iný.
:::

## Ďalší krok: záložná regulácia cez ESP‑NOW

Túto časť ešte vyvíjam. Cieľ: **udržať základné kúrenie, aj keď vypadne Home Assistant alebo domáca sieť** (pokiaľ kotol a moduly ESP majú elektrinu).

Izbový uzol by posielal meranie priamo kotlovému uzlu cez [ESP‑NOW](https://esphome.io/components/espnow/). Kotlový uzol by prevzal riadenie až po potvrdenom výpadku, v pevných hraniciach a s kontrolou veku poslednej správy. Po návrate HA mu riadenie vráti.

Pred nasadením chcem otestovať reštart HA, výpadok Wi‑Fi, stratu izbového uzla a návrat zariadení v rôznom poradí.

## Ako by som začal dnes

1. Overiť podporu OpenThermu pre presný model kotla a zapísať si pôvodné nastavenia.
2. Rozbehnúť zber údajov – a samostatne overiť kúrenie aj ohrev TÚV.
3. Ekvitermiku nechať počítať v tieňovom režime a porovnať s reálnym správaním kotla.
4. Zápis zapnúť pod dohľadom a krivku ladiť po malých krokoch podľa histórie, komfortu a dĺžky horení.

## ESPHome konfigurácia brány

Výňatok OpenTherm blokov zo živej konfigurácie ([dokumentácia ESPHome OpenTherm](https://esphome.io/components/opentherm/)). `initial_value: 48` sa použije len vtedy, keď nie je uložená hodnota. Rozsah entity v ESPHome (20–70 °C) a limit zápisu v HA (30–60 °C) sú dve samostatné nastavenia.

```yaml opentherm-gateway.yaml
opentherm:
  id: ot_bus
  in_pin: GPIO21
  out_pin: GPIO26

binary_sensor:
  - platform: opentherm
    fault_indication:
      name: "Boiler Fault Indication"
      entity_category: diagnostic
    flame_on:
      name: "Boiler Flame On"
    ch_active:
      name: "Boiler CH Active"
    dhw_active:
      name: "Boiler DHW Active"
    low_water_pressure:
      name: "Boiler Low Water Pressure"
      entity_category: diagnostic

sensor:
  - platform: opentherm
    t_boiler:
      name: "Boiler Water Temperature"
    rel_mod_level:
      name: "Boiler Relative Modulation Level"
    t_dhw:
      name: "Boiler DHW Temperature"
    t_ret:
      name: "Boiler Return Temperature"
    t_outside:
      name: "Boiler Outside Temperature"
      force_update: true   # aj rovnaká hodnota príde do HA

number:
  - platform: opentherm
    t_set:
      name: "Boiler CH Setpoint"
      min_value: 20
      max_value: 70
      restore_value: true
      initial_value: 48
    t_dhw_set:
      name: "Boiler DHW Setpoint"
      min_value: 35
      max_value: 60
      restore_value: true
      initial_value: 48
    max_rel_mod_level:
      name: "Boiler Max Relative Modulation Level"
      min_value: 0
      max_value: 100
      restore_value: true
      initial_value: 100

switch:
  - platform: opentherm
    ch_enable:
      name: "Boiler CH Enable"
      restore_mode: RESTORE_DEFAULT_OFF   # obnoví uložený stav, inak použije vypnutie
```

Ukážka je skrátená na bloky OpenTherm. Úplná konfigurácia brány obsahuje aj ďalšie nastavenia ESPHome (WiFi, API, OTA).

:::me Igyho poznámka
Ja mám kotol zapnutý len cez ESP relé na vstupe externého termostatu – jednoduchšie, ale bez dát o horáku a bez ekvitermiky. Ako to mám ja, je v článku [Smart kúrenie](/moj-dom/smart-kurenie/). Peterov článok ukazuje, čo všetko sa dá z kotla vytiahnuť, keď pozná OpenTherm – a hlavne, že **„kotol kúri“ ešte neznamená, že horí rovnomerne**. Ak máš doma tiež niečo, čo stojí za ukázanie, napíš na [ahoj@tinkermyhome.com](mailto:ahoj@tinkermyhome.com).
:::
