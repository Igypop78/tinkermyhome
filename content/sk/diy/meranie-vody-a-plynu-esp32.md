---
id: water-gas-esp
cover: /img/clanky/titulky/voda-plyn-sk.jpg
title: Meranie vody a plynu v Home Assistante – cez ESP32 alebo dverový senzor za pár eur
description: Ako snímam impulzy z vodomeru indukčným snímačom a z plynomeru reed snímačom – cez ESP32 alebo obyčajný dverový Zigbee senzor. Zapojenie, kód, pomocníci v HA a spotreba aj výkon kotla v Energy paneli.
section: diy
also: energy
level: 2
date: 2026-11-25
updated: 2026-12-12
time: '21:00'
slug: meranie-vody-a-plynu-esp32
tldr: 'Vodomer snímam **indukčným snímačom** (každá otáčka kolieska s kovom = 1 liter), plynomer **reed snímačom** (magnet na poslednom koliesku = 0,01 m³). Plyn dostaneš do Home Assistanta **dvoma spôsobmi**: obyčajným **dverovým Zigbee senzorom** (bez káblov, počíta Home Assistant), alebo cez **ESP32** (na kábli, počíta samo). Kubíky vynásobíš číslom z faktúry a máš **kWh, výkon kotla v kW aj cenu v eurách** v Energy paneli. K tomu **3 upozornenia na únik vody** – aj na pomalý, skrytý. Do merača nezasahuješ a súčiastky stoja **pár eur**.'
---

V [ankete pri článku o ESP32](/diy/esp32-moje-projekty/) ste rozhodli jasne: ako prvý návod chcete **meranie vody a plynu**. Rozumiem – je to jeden z projektov s najlepším pomerom ceny a úžitku. Za pár eur máš v Home Assistante spotrebu z fakturačných meračov, prietok vody v reálnom čase a výkon, ktorým práve horí kotol.

Prečo to vôbec merať, som rozpísal v článku [Čím začať smart dom? Meraním elektriny, vody a plynu](/energia/zacni-meranim-spotreby/). Tu bude čisto prax: súčiastky, zapojenie, kód a hlavne **ako snímač pripevniť**, lebo to je tá zradná časť. Pri plyne ukážem **dva spôsoby** – dverový senzor aj ESP32.

::youtube msNhY-vlKdo Meranie vody vo videu – indukčný snímač na vodomere, dióda alebo konvertor, Energy panel a 3 upozornenia na únik vody.
:::chapters
- 0:00 Ako dostať vodu do Home Assistanta
- 0:24 Prečo detektor zaplavenia nestačí
- 1:14 Má tvoj vodomer koliesko s kovom? #zisti-aky-mas-vodomer
- 2:04 Čo potrebuješ (asi 30 € aj s plynom) #co-potrebujes
- 2:43 Test snímača a zapojenie #vyskusaj-indukcny-snimac
- 3:39 Montáž na vodomer – bez vŕtania a plomb #ako-snimac-pripevnit-k-vodomeru
- 4:19 Keď to nesníma: ladenie a 12 V
- 4:52 Energy panel a cena vody #home-assistant-a-energy-panel
- 5:21 3 upozornenia na únik vody #upozornenia-na-unik-vody
- 5:31 1. Voda tečie 30 minút #1-voda-tecie-30-minut
- 6:02 2. Pomalý únik: žiadna hodina bez vody #2-pomaly-unik-vody
- 6:28 3. Nikto nie je doma, voda tečie #3-nikto-nie-je-doma-a-voda-tecie
- 6:52 Ako meriaš vodu ty?
:::

::youtube qc07NaX_nG4 Meranie plynu vo videu – dverový Zigbee senzor aj ESP32 krok za krokom, výkon kotla v kW a plyn v Energy paneli.
:::chapters
- 0:00 Plyn ma tento rok stál vyše 500 €
- 0:27 Tajomstvo posledného kolieska: magnet #magnet-v-poslednom-koliesku
- 1:03 Reed kontakt: spínač zo sklenenej trubičky
- 1:18 Z otáčok na kubíky a kWh #koeficient-a-cena-z-faktury
- 1:33 Pozor: plynomer nie je tvoj #je-meranie-plynomera-a-vodomera-legalne
- 1:51 Spôsob 1: dverový senzor Aqara #sposob-1-dverovy-zigbee-senzor
- 3:12 Pomocníci a automatizácia v Home Assistante
- 4:12 Test s magnetom na stole
- 4:40 Slabina dverového senzora
- 5:03 Spôsob 2: ESP32, ktoré počíta samo #sposob-2-esp32-a-reed-modul
- 5:53 8 metrov kábla k plynomeru
- 6:43 ESPHome: čo zmeniť v kóde #kod-pre-esphome
- 8:04 ESP sa pridá do Home Assistanta samo #prvy-test
- 8:38 Montáž k plynomeru a doladenie
- 8:58 Energy Dashboard a cena plynu #home-assistant-a-energy-panel
- 9:48 Ako to mám dnes ja: ESP32 cez Zigbee aj s vodou
- 10:13 Môj dashboard: zima vs. leto
- 10:43 Ktorý spôsob si vybrať? #ktory-sposob-si-vybrat
:::

:::me Ako to mám ja
Snímam priamo **fakturačný vodomer a plynomer**. Na vodomere mám **indukčný snímač polohy**, na plynomere **reed snímač magnetického poľa**. Plyn som prvé **2 sezóny** meral **dverovým senzorom Aqara**, potom som prešiel na **ESP32 DevKit (NodeMCU)**, neskôr na **ESP32-C6** cez Wi-Fi a dnes mi to beží v **Zigbee** sieti. Zigbee verziu ESP tu neriešim – návod je pre Wi-Fi a ESPHome. Takto merané mi to funguje **už niekoľko rokov** – plyn meriam od roku 2022.
:::

## Ako meranie vody a plynu funguje

Oba merače majú vo vnútri **otáčajúce sa koliesko**. Ty ho nemusíš otvárať ani rozoberať – stačí zvonka zachytiť, **kedy sa otočí**:

- **Plynomer** má na poslednom koliesku počítadla **magnet**. Reed snímač zachytí jeho pole. Na mojom plynomere je **1 otáčka = 0,01 m³** (výrobca to píše priamo na štítok, napr. „1 imp. = 0,01 m³“).
- **Vodomer** má (väčšinou) koliesko s **kovovou plôškou**. Indukčný snímač zachytí kov, keď prejde pod ním. U mňa je **1 otáčka = 1 liter**.

Stačí teda počítať otáčky. Pri plyne je **100 otáčok 1 m³** a kubíky prevedieš na **kWh** jedným číslom z faktúry – potom ich vieš porovnať s elektrinou. Z času medzi impulzmi sa dá vypočítať aj prietok vody a **výkon, ktorým práve horí kotol**.

![Princíp: vodomer → indukčný snímač → logický konvertor → ESP32; plynomer → reed modul → ESP32; ESP32 → Home Assistant → Energy panel](/img/clanky/voda-plyn-princip-sk.svg)

## Čo potrebuješ

- **ESP32** – vo videu mám malú dosku **ESP32-C6 Zero**, kód „len plyn“ je pre ňu. Kód pre vodu aj plyn je pre klasickú dosku **ESP32 DevKit (NodeMCU)**, na ktorej som začínal. Viac o variantoch ESP32 nájdeš v [článku o ESP32](/diy/esp32-moje-projekty/#ktore-esp-si-kupit).
- **Reed modul** – snímač magnetického poľa (na plyn).
- **Indukčný snímač polohy**, ktorý pracuje už od **5 V** (na vodu).
- **Schottkyho dióda** (napr. 1N5819) **alebo logický konvertor 5 V / 3,3 V** (na vodu) – [čo vybrať](#dioda-alebo-logicky-konvertor).
- **USB zdroj 5 V** pre ESP, káble a kábliky, spájkovačka.
- **Trpezlivosť.** Myslím to vážne – zapojenie je otázka hodiny, nájsť správnu polohu snímača môže trvať dni.

Spolu ma voda aj plyn stáli zhruba **30 €**. Ak chceš merať **len plyn** a pri plynomere máš **Zigbee signál**, stačí ti namiesto ESP aj obyčajný **dverový senzor** – [spôsob 1](#sposob-1-dverovy-zigbee-senzor).

## Meranie plynu

### Magnet v poslednom koliesku

Väčšina plynomerov má na **poslednom koliesku počítadla magnet**. A pod touto časťou býva zospodu **priehlbina**, kam sa zmestí snímač – výrobcovia počítajú s tým, že niekto bude impulzy odčítavať.

![Plynomer Elster BK-G4 – na štítku „1 imp. = 0,01 m³“, posledné koliesko počítadla je zvýraznené](/img/clanky/voda-plyn-plynomer.jpg)

Originálny snímač od výrobcu si môžeš kúpiť, ale je drahší. Lacnejšie je zachytiť magnet **reed kontaktom** – sklenenou trubičkou s dvoma kontaktmi, ktoré sa pri magnete spoja. Jeden taký možno máš doma na okne: je v každom **dverovom senzore**.

:::warn Do plynomera nezasahuj
Plynomer nie je tvoj a je to fakturačné meradlo. **Nevŕtaj doň, nesiahaj na plomby** a nijako ho neupravuj – mohlo by to byť posúdené ako neoprávnený odber. A **nikdy k nemu neprikladaj magnet**, ani na skúšku. Snímač s magnetom testuj len na stole.
:::

### Spôsob 1: dverový Zigbee senzor

Netreba k nemu ťahať káble ani napájanie – stačí mať pri plynomere **signál Zigbee** (alebo Z-Wave, ak máš takýto senzor). Mne sa osvedčil **dverový senzor Aqara**: je malý a na jednu batériu vydržal **vyše roka**, hoci môj plynomer spraví za rok **takmer 80 000 otáčok** – to je 80 000 „otvorení a zatvorení dverí“.

![Dverový senzor Aqara (Zigbee) – senzor s reed kontaktom a k nemu magnet](/img/clanky/voda-plyn-dverovy-senzor.jpg)

**Hardvér krok za krokom:**

1. **Len priložený nefunguje.** Magnet v plynomere je slabý a senzor v krabičke sa do priehlbiny nezmestí – musí byť naozaj blízko.
2. **Rozober ho.** Vyber dosku z plastového obalu, nájdeš na nej sklenenú trubičku – reed kontakt.
3. **Trubičku daj na kábliky.** Opatrne ju odspájkuj a pripoj späť cez **dva dlhšie kábliky**. Do priehlbiny potom pôjde len trubička, doska s batériou ostane vedľa. **Pozor, je to sklo** – mne sa jedna zlomila.
4. **Test na stole.** Pridaj senzor do Home Assistanta a prikladaj k trubičke magnet: priložený = zatvorené, preč = otvorené.
5. **Montáž k plynomeru.** Logicky by si trubičku dal naležato, pozdĺž kolieska. U mňa paradoxne funguje lepšie **zvislo**. Vyskúšaj obe polohy.

Home Assistant teraz vidí dvere, ktoré sa stále otvárajú a zatvárajú podľa toho, ako sa plynomer točí. Spravíme z nich plyn: **traja pomocníci a jedna automatizácia**. Pomocníkov vytvoríš v **Nastavenia → Zariadenia a služby → Pomocníci → Vytvoriť pomocníka**.

**1. Počítadlo** – názov **Plyn impulzy**, krok **1**, zapnuté **obnovenie stavu po štarte**. Entita: `counter.plyn_impulzy`.

Ak má číslo v HA sedieť s plynomerom, nastav počítadlo **hneď teraz, ešte pred šablónou** – akciou `counter.set_value` na stav plynomera × 100 (napr. 4321,56 m³ → `432156`). Inak Energy panel započíta celý stav ako spotrebu v jednej hodine.

**2. Číslo** – názov **Plyn výkon**, minimum **0**, maximum **40**, režim **vstupné pole**, krok **0,1**, jednotka **kW**. Entita: `input_number.plyn_vykon`. Sem bude automatizácia zapisovať aktuálny výkon kotla.

**3. Šablóna → Senzor** – názov **Plyn energia**, trieda zariadenia **Energia**, trieda stavu **Celkový rastúci**, jednotka **kWh**. Bez nich ti ho Energy panel neponúkne. Stav:

```jinja plyn-energia
{{ (states('counter.plyn_impulzy') | int * 0.01 * 10.98) | round(3) }}
```

`0.01` je m³ na jednu otáčku zo štítka, `10.98` je číslo z faktúry – [ako ho nájsť](#koeficient-a-cena-z-faktury). Ak chceš aj kubíky, vytvor druhú šablónu **Plyn spotreba** (trieda **Plyn**, jednotka **m³**, celkový rastúci) so vzorcom `{{ (states('counter.plyn_impulzy') | int * 0.01) | round(2) }}`. Do Energy panela potom daj **len jednu** z nich, inak sa plyn započíta dvakrát.

:::info Prečo `int` a nie `int(0)`
Pri štarte Home Assistanta počítadlo chvíľu nemá stav. S `int(0)` by šablóna na okamih skočila na nulu a späť a Energy panel by celý stav započítal ako novú spotrebu. S `int` je šablóna dovtedy nedostupná a nič sa nezapočíta.
:::

**4. Automatizácia** – **Nastavenia → Automatizácie a scény → Vytvoriť automatizáciu**, vpravo hore **⋮ → Upraviť v YAML**, vlož kód a zmeň názvy entít podľa seba (hlavne `binary_sensor.plynomer_kontakt` na svoj dverový senzor):

```yaml plyn-automatizacia.yaml
alias: Plyn – započítaj impulz
mode: restart
triggers:
  - id: impulz
    trigger: state
    entity_id: binary_sensor.plynomer_kontakt
    from: "off"
    to: "on"
  - id: start
    trigger: homeassistant
    event: start
actions:
  - if:
      - condition: trigger
        id: impulz
    then:
      # 1. výkon z času od predchádzajúceho impulzu
      - action: input_number.set_value
        target:
          entity_id: input_number.plyn_vykon
        data:
          value: >-
            {% set s = (now() - states.counter.plyn_impulzy.last_changed).total_seconds() %}
            {{ [0.01 * 10.98 * 3600 / s, 40] | min | round(1) if 0 < s < 180 else 0 }}
      # 2. započítaj impulz
      - action: counter.increment
        target:
          entity_id: counter.plyn_impulzy
      # 3. kým nepríde ďalší impulz, výkon postupne znižuj
      - repeat:
          while:
            - condition: template
              value_template: >-
                {{ (now() - states.counter.plyn_impulzy.last_changed).total_seconds() < 180 }}
          sequence:
            - delay:
                seconds: 10
            - action: input_number.set_value
              target:
                entity_id: input_number.plyn_vykon
              data:
                value: >-
                  {% set s = (now() - states.counter.plyn_impulzy.last_changed).total_seconds() %}
                  {{ [states('input_number.plyn_vykon') | float(0), 0.01 * 10.98 * 3600 / s] | min | round(1) }}
  # 4. po 3 minútach ticha alebo po štarte HA je výkon 0
  - action: input_number.set_value
    target:
      entity_id: input_number.plyn_vykon
    data:
      value: 0
```

Automatizácia pri každom impulze pridá do počítadla jednotku a z času medzi dvoma impulzmi vypočíta výkon. Čím rýchlejšie sa koliesko točí, tým vyšší výkon. **Jeden impulz každých 15 sekúnd je asi 26 kW.** Keď impulzy prestanú, výkon postupne klesá a po 3 minútach ticha je nula. Spúšťač má zadané oba stavy, **z** aj **na** – inak by sa započítal aj návrat senzora do siete po výpadku.

- `mode: restart` je zámerný: každý nový impulz zruší čakanie z predchádzajúceho a začne odznova.
- Výkon = 0,01 m³ × 10,98 kWh/m³ × 3600 / sekundy medzi impulzmi. **Strop 40 kW** chráni pred nezmyslom pri dvoch rýchlych impulzoch.
- Pod približne 2 kW (menej ako 1 impulz za 3 minúty) ukáže výkon 0 – spotreba sa však počíta správne. Môj kotol má 28 kW a pri plnom výkone príde impulz zhruba každých 14 s.

**Test magnetom na stole:** prikladaj a odťahuj magnet od trubičky. Počítadlo musí pribúdať a výkon rásť. Až keď to funguje na stole, montuj trubičku k plynomeru – ak potom niečo nesedí, vieš, že problém je v polohe, nie v Home Assistante.

**Kratšia alternatíva (nevyskúšaná):** šablóna so spúšťačom v `configuration.yaml` nahradí počítadlo aj šablónu pre m³. Vo videu ju nemám a sám som ju neskúšal. Slabina: keď sa stratí uložený stav, začne od nuly a stav podľa plynomera sa nastavuje ťažšie. Výkon v nej nie je.

```yaml configuration.yaml
template:
  - triggers:
      - trigger: state
        entity_id: binary_sensor.plynomer_kontakt
        from: "off"
        to: "on"
    sensor:
      - name: Plyn spotreba
        unique_id: plyn_spotreba
        unit_of_measurement: "m³"
        device_class: gas
        state_class: total_increasing
        state: "{{ (this.state | float(0) + 0.01) | round(2) }}"
```

:::warn Slabina dverového senzora
Impulzy počíta **Home Assistant**. Keď ho reštartuješ alebo je chvíľu nedostupný, otáčky v tom čase sa nezapočítajú. Rovnako keď sa vybije batéria v senzore alebo vypadne Zigbee signál. To rieši spôsob 2.
:::

Nechceš ESP32 ani kód? Čitateľ Adam počíta impulzy cez **Shelly Plus Uni** – [Plynomer v Shelly bez programovania](/z-vasich-domov/plynomer-shelly-plus-uni/).

### Spôsob 2: ESP32 a reed modul

Princíp je rovnaký, ale impulzy počíta **samotné ESP** a do Home Assistanta posiela hotové čísla. Reštart Home Assistanta mu nevadí – počíta ďalej. A batériu neriešiš, ESP napája USB nabíjačka. Musíš však dotiahnuť **kábel**: ja mám plynomer vonku a ESP doma, medzi nimi asi **8 metrov** obyčajného **trojžilového kábla** a funguje to bez problémov.

Reed modul má **tri vodiče** (+, −, signál) a pri napájaní z 3,3 V dáva **výstup rovno 3,3 V**. Logický konvertor, ktorý potrebuje voda, tu teda nepotrebuješ.

![Reed modul so sklenenou trubičkou, potenciometrom a štyrmi vývodmi A0, G, +, D0](/img/clanky/voda-plyn-reed-modul.jpg)

Vo videu mám malú dosku **ESP32-C6 Zero** a senzor na **GPIO2**:

| Reed modul | ESP32 |
|---|---|
| `+` | 3,3 V |
| `G` | GND |
| `D0` | GPIO2 (pin si zvolíš sám, potom ho zmeníš v kóde) |
| `A0` | nepripája sa |

Na bežnej doske **ESP32 DevKit** je to rovnaké, len D0 ide napríklad na **GPIO14** – tak, ako je na [schéme zapojenia](#zapojenie) pri vode.

**Čo som spravil inak:**

- Zo samotnej dosky modulu som **opatrne odspájkoval sklenenú trubičku** (ľahko sa láme!) a pripojil ju na **dlhší káblik**.
- **Dosku modulu som dal za plynomer** a do priehlbiny na odpočet som dal **len samotnú trubičku**.
- Najspoľahlivejšie mi fungovala, keď som ju dal **nie vodorovne s kolieskom, ale paradoxne kolmo**. Nedávalo mi to zmysel, ale funguje to. Tak sa aj ty pohraj s polohou.
- Ak trubičku odspájkovať nechceš, môžeš ju na plošnom spoji opatrne **ohnúť do inej polohy**.

Trubička je ľahká, takže ju môžeš **prilepiť páskou** alebo si vytlačiť **držiak na 3D tlačiarni**. Kód nájdeš [nižšie](#kod-pre-esphome).

## Koeficient a cena z faktúry

Na prepočet kubíkov na kWh potrebuješ jedno číslo z **vyúčtovacej faktúry za plyn**. Nájdeš tam:

- **spaľné teplo objemové** (kWh/m³) – u mňa **10,930**,
- **objemové prepočítavacie číslo** – u mňa **1,005**.

Vynásob ich: **10,930 × 1,005 ≈ 10,98 kWh na m³**. Toto číslo patrí do šablóny aj do kódu ESP. Môže sa líšiť podľa miesta odberu, tak si ho over na svojej faktúre.

Na faktúre nájdeš aj **cenu za kWh**. Pre Energy panel sčítaj **dodávku, distribúciu a skladovanie** a pripočítaj **DPH**. U mňa (faktúra za 1. polrok 2026, ceny bez DPH): dodávka 4,390 c, distribúcia a preprava 1,415 c, skladovanie 0,110 c – spolu 5,915 c, s DPH 23 % **asi 7,3 centa za kWh**.

:::tip Číslo sa môže zmeniť
Keď koeficient neskôr zmeníš, šablóna (alebo ESP) prepočíta celý súčet a Energy panel spraví skok. Opravíš ho v **Nástrojoch pre vývojárov na karte Štatistiky** (úprava súčtu pri entite).
:::

## Meranie vody

### Zisti, aký máš vodomer

Toto sprav ako prvé, ešte pred nákupom. **Štandardné fakturačné vodomery** majú v číselníku malé koliesko, ktoré má časť plochy **kovovú**. Na tvojom vodomere to tak byť nemusí.

![Fakturačný vodomer Sensus s otvoreným vekom – číselník s ručičkami a malými kolieskami](/img/clanky/voda-plyn-vodomer.jpg)

Ak koliesko s kovom máš, zisti, **koľko litrov je jedna otáčka** – 1 l, 10 l…? Ak to nevieš vyčítať z číselníka alebo z dokumentácie vodomeru, natoč napríklad 10 litrov do vedra a spočítaj otáčky. U mňa je to **1 liter**. Toto číslo budeš potrebovať v kóde.

:::tip Vodomer s impulzným výstupom
Niektoré vodomery majú **pripravený impulzný výstup** (kábel alebo miesto na nasadenie snímača od výrobcu). Je to skôr zriedkavé, ale ak ho máš, ušetríš si celé ladenie polohy – výstup zapojíš rovno ako snímač.
:::

### Vyskúšaj indukčný snímač

Indukčný snímač má **tri vodiče**: plus, mínus a signál. Funguje jednoducho – keď má **v blízkosti kovový predmet**, zopne (alebo rozopne) a na signálnom vodiči sa objaví (alebo zmizne) napätie. Či zopne, alebo rozopne, záleží na verzii – **NO** (normálne otvorený) alebo **NC** (normálne zatvorený). Typ výstupu býva na štítku snímača.

Každé zopnutie = jedna otáčka kolieska = u mňa **1 liter**.

![Indukčný snímač polohy s káblom – na konci má kontrolku, ktorá svieti pri kove](/img/clanky/voda-plyn-indukcny-snimac.jpg)

Než čokoľvek spájkuješ, vyskúšaj ho: pripoj snímač na **5 V** a prilož k nemu kovový predmet (kľúč, skrutkovač). **Kontrolka na snímači by sa mala rozsvietiť.** Ak áno, snímač je v poriadku.

### Dióda alebo logický konvertor

ESP32 síce môžeš napájať z 5 V, ale jeho **vstupy (GPIO) znesú len 3,3 V**. Signál zo snímača má 5 V, preto medzi ne patrí ochrana. Stačí jedna z dvoch vecí:

- **Dióda** – najjednoduchšie, jedna súčiastka za pár centov. Zvládne aj snímač na 12 V.
- **Logický konvertor 5 V / 3,3 V** – zložitejšie zapojenie, ale istý. Väčšina bežných konvertorov však **12 V nezvládne**.

#### Zapojenie s diódou

Dióda funguje so snímačom s výstupom **NPN** (býva na štítku, napr. „NPN NO“) – ten pri kove spojí signál so zemou. Dióda pustí signál len jedným smerom: keď snímač spína, stiahne pin ESP k nule, a jeho 5 V (alebo 12 V) sa k ESP nedostane. Keď nespína, drží pin na 3,3 V vnútorný pull-up rezistor ESP – v kóde nižšie je už zapnutý (`pullup: true`).

- **Snímač:** plus na 5 V, mínus na GND, signál (čierny) na **katódu** diódy – strana s prúžkom.
- **Anóda** diódy na zvolený pin ESP – v mojom kóde **GPIO27**.
- Pri snímači na **12 V** ho napájaj zo samostatného zdroja a **mínus zdroja spoj s GND ESP**.

Použi **Schottkyho diódu** (napr. 1N5819 alebo BAT43). Má malý úbytok napätia, takže ESP spoľahlivo prečíta nulu. Pri obyčajnej dióde (1N4148) môže byť „nula“ na pine už príliš vysoko.

:::info Snímač s výstupom PNP
Snímač typu **PNP** pri kove na signál pustí napájacie napätie. Tam dióda nepomôže – použi logický konvertor.
:::

#### Zapojenie s logickým konvertorom

Konvertor funguje s oboma typmi snímača. Tu si to vyžiada trochu spájkovania, ale dá sa to.

![Logický konvertor 5 V / 3,3 V – strana HV pre 5 V, strana LV pre 3,3 V, dva kanály](/img/clanky/voda-plyn-konvertor.jpg)

Na strane **HV** je 5 V svet (snímač), na strane **LV** 3,3 V svet (ESP). Signál zo snímača zapojíš na vstup kanála na strane HV a z výstupu **toho istého kanála** na strane LV ideš na pin ESP. Na doske z fotky je to smer **RXI → RXO** (zelená a modrá šípka idú z 5 V do 3,3 V).

:::warn Bez ochrany riskuješ ESP
Chvíľu mi to bežalo aj bez konvertora a fungovalo to. Lenže 5 V na vstupe ESP je mimo špecifikácie a môžeš si ESP **odpáliť**. Dióda aj konvertor stoja pár centov – nevynechávaj ich.
:::

### Zapojenie s konvertorom

Schéma nižšie je s logickým konvertorom. Pri dióde je zapojenie rovnaké, len namiesto konvertora ide dióda – [ako vyššie](#zapojenie-s-diodou).

![Zapojenie: indukčný snímač (hnedý +5 V, modrý GND, čierny signál) cez logický konvertor na GPIO27 ESP32; reed modul (+ 3,3 V, G, D0) priamo na GPIO14](/img/clanky/voda-plyn-zapojenie-sk.svg)

- **Snímač:** plus na 5 V, mínus na GND, signál na **HV** vstup konvertora. Farby vodičov býva hnedý (+), modrý (−), čierny (signál) – over si to na štítku.
- **Konvertor:** HV na **5 V** (pin 5V alebo VIN na ESP), LV na **3,3 V** (pin 3V3), GND na GND.
- **Výstup konvertora** (LV strana) na zvolený pin ESP – v mojom kóde **GPIO27**.

:::info Ktorý pin si vybrať
Na doske ESP32 DevKit sú na vstup s vnútorným pull-up rezistorom bezpečné napríklad **GPIO 13, 14, 16–19, 21–23, 25–27, 32 a 33**. Vyhni sa pinom **0, 2, 5, 12 a 15** (ovplyvňujú štart ESP), **6–11** (pamäť) a **34–39** (nemajú vnútorný pull-up). Pôvodne som mal vodu na GPIO5 a ESPHome ma pri každom nahratí varoval – preto je v kóde nižšie GPIO27.
:::

### Ako snímač pripevniť k vodomeru

Toto je tá **zradná vec**. A jedno pravidlo na začiatok:

:::warn Do vodomeru fyzicky nezasahuj
Vodomer je fakturačné meradlo – nevŕtaj doň, nelep nič dovnútra, neodstraňuj plomby. Konštrukcia musí byť **neinvazívna**: snímač len prilieha zvonka na sklíčko a držiak sa uchytí okolo vodomeru alebo potrubia.
:::

![Umiestnenie snímačov: indukčný snímač kolmo na sklíčku priamo nad kolieskom s kovom, držiak okolo vodomeru; reed trubička v priehlbine pod posledným kolieskom plynomera, u mňa kolmo](/img/clanky/voda-plyn-umiestnenie-sk.svg)

Či použiješ **3D tlač** alebo **kovovú konzolu**, je na tebe. Dôležité je, aby sa snímač **dotýkal priamo sklíčka nad kolieskom** a bol presne nad ním.

1. Snímač nastav do polohy, v ktorej **kontrolka svieti** (kovová plôška je pod ním).
2. Pusti vodu a sleduj, či kontrolka **bliká** – zhasne a rozsvieti sa pri každej otáčke.
3. Ak bliká spoľahlivo aj pri slabom aj pri silnom prúde vody, máš to.

Mne toto ladenie chvíľu trvalo, tak tomu daj čas. Posun o milimeter robí rozdiel.

:::tip Snímač nechytá signál?
Indukčné snímače majú pri 5 V kratší dosah, než pri vyššom napätí. Ak kov cez sklíčko nevieš „chytiť“, môže pomôcť **vyššie napájanie (napr. 12 V)**. Potom však potrebuješ pre snímač **samostatný zdroj** a namiesto bežného konvertora **diódu** – väčšina logických konvertorov 5 V / 3,3 V **12 V nezvládne**. Zapojenie je [vyššie](#zapojenie-s-diodou).
:::

## Kód pre ESPHome

V Home Assistante si nainštaluj **ESPHome Device Builder**, vytvor nové zariadenie a vlož kód nižšie. Ak ti ESPHome pri vytváraní vygeneroval v sekcii `api:` šifrovací kľúč (`encryption: key:`), nechaj ho tam. Wi-Fi a heslá patria do súboru `secrets.yaml`, nie priamo do kódu.

**Prvýkrát** nahráš kód cez **dátový USB kábel** (nie len nabíjací). Ak počítač ESP nevidí, odpoj ho, **podrž tlačidlo BOOT** a znova pripoj; niekedy treba doinštalovať ovládač USB. Ak prehliadač k USB nevie (Home Assistant bez HTTPS), stiahni súbor vo formáte *Factory format* a nahraj ho cez [web.esphome.io](https://web.esphome.io). **Ďalšie zmeny** už idú cez Wi-Fi. Viac v [článku o ESP32](/diy/esp32-moje-projekty/). A ak sa niekde zasekneš, pokojne sa poraď s **AI** – mne to naozaj pomohlo.

V kóde zmeň časť `substitutions` na začiatku:

- **pin**, na ktorý si snímač zapojil (pri inej doske aj blok `esp32`),
- **koľko m³ je jeden impulz** (plyn podľa štítka, u mňa `0.01`; voda 1 l = `0.001`),
- **koeficient pre plyn** – [číslo z faktúry](#koeficient-a-cena-z-faktury), u mňa `10.98`.

### Len plyn

Presne kód z videa – pre **ESP32-C6 Zero** so senzorom na **GPIO2**. Takto mi na nej beží. Home Assistant ho po nahratí nájde sám, klikneš **Pridať** a máš kubíky, kWh aj výkon – bez pomocníkov a bez automatizácie.

```yaml plynomer.yaml
substitutions:
  pin_plyn: GPIO2
  impulz_m3: "0.01"     # štítok plynomera
  kwh_na_m3: "10.98"    # číslo z faktúry

esphome:
  name: plynomer
  friendly_name: Plynomer

esp32:
  board: esp32-c6-devkitc-1
  variant: esp32c6
  flash_size: 4MB
  framework:
    type: esp-idf

logger:

api:
  # encryption:
  #   key: "SEM_VLOZ_VYGENEROVANY_KLUC"

ota:
  - platform: esphome

wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password

globals:
  - id: impulzy
    type: int
    restore_value: true
    initial_value: '0'
  - id: posledny_impulz
    type: uint32_t
    restore_value: false
    initial_value: '0'
  - id: prietok
    type: float
    restore_value: false
    initial_value: '0.0'

number:
  - platform: template
    name: Stav plynomera
    entity_category: config
    mode: box
    min_value: 0
    max_value: 99999
    step: 0.01
    unit_of_measurement: "m³"
    lambda: return id(impulzy) * ${impulz_m3};
    set_action:
      - lambda: id(impulzy) = lround(x / ${impulz_m3});

binary_sensor:
  - platform: gpio
    name: Impulz
    pin:
      number: ${pin_plyn}
      mode:
        input: true
        pullup: true
    filters:
      - delayed_on_off: 50ms
    on_press:
      - lambda: |-
          const uint32_t teraz = millis();
          // impulz skôr než 2 s po predchádzajúcom ignoruj
          if (id(posledny_impulz) > 0 && teraz - id(posledny_impulz) < 2000) return;
          id(impulzy) += 1;
          if (id(posledny_impulz) > 0) {
            const float hodiny = (teraz - id(posledny_impulz)) / 3600000.0f;
            if (hodiny > 0) id(prietok) = ${impulz_m3} / hodiny;
          }
          id(posledny_impulz) = teraz;
          id(plyn_m3).update();
          id(plyn_kwh).update();
          id(plyn_vykon).update();

sensor:
  - platform: template
    name: Spotreba
    id: plyn_m3
    unit_of_measurement: "m³"
    device_class: gas
    state_class: total_increasing
    accuracy_decimals: 2
    lambda: return id(impulzy) * ${impulz_m3};
  - platform: template
    name: Energia
    id: plyn_kwh
    unit_of_measurement: kWh
    device_class: energy
    state_class: total_increasing
    accuracy_decimals: 2
    lambda: return id(impulzy) * ${impulz_m3} * ${kwh_na_m3};
  - platform: template
    name: Výkon
    id: plyn_vykon
    unit_of_measurement: kW
    device_class: power
    state_class: measurement
    accuracy_decimals: 1
    update_interval: 10s
    lambda: |-
      // bez impulzu výkon klesá, po 3 minútach je 0
      const uint32_t ms = millis() - id(posledny_impulz);
      if (ms > 180000) id(prietok) = 0;
      else if (ms > 0) id(prietok) = std::min<float>(id(prietok), ${impulz_m3} * 3600000.0f / ms);
      return id(prietok) * ${kwh_na_m3};
```

Na **bežnej doske ESP32 (DevKit)** nahraď blok `esp32` týmto a pin zmeň napríklad na `GPIO14`:

```yaml esp32-devkit.yaml
esp32:
  board: esp32dev
  framework:
    type: esp-idf
```

Celé impulzy (`int`) sa ukladajú aj po reštarte ESP (`restore_value`), preto sa počíta presne aj pri vysokom stave plynomera. Impulz, ktorý príde skôr než **2 sekundy** po predchádzajúcom, kód ignoruje – jedna otáčka sa tak nezapočíta dvakrát. Skutočné otáčky to neovplyvní: 2 s medzi impulzmi by bolo takmer 200 kW, môj 28 kW kotol dáva impulz zhruba každých 14 s. **Stav plynomera** nastav na stránke zariadenia v sekcii Konfigurácia **ešte pred pridaním do Energy panela**.

### Voda aj plyn (+ Bluetooth proxy)

Ak meriaš oboje, stačí jedno ESP. Navyše môže robiť **Bluetooth proxy** pre Home Assistant – jedna doska, viac úloh.

```yaml voda-plyn.yaml
substitutions:
  name: esp-voda-plyn
  friendly_name: Voda a plyn
  # Piny – zmeň podľa toho, kam si snímače zapojil
  pin_voda: GPIO27        # vodomer (dióda alebo výstup konvertora)
  pin_plyn: GPIO14        # plynomer (D0 reed modulu)
  # Koľko m³ je jeden impulz
  impulz_voda: "0.001"    # 1 otáčka = 1 liter
  impulz_plyn: "0.01"     # podľa štítka plynomera
  # Prepočet plynu na energiu: spaľné teplo × prepočítavacie číslo z faktúry
  kwh_na_m3: "10.98"

esphome:
  name: ${name}
  friendly_name: ${friendly_name}
  comment: Meranie vody a plynu (+ Bluetooth proxy)
  min_version: 2024.6.0
  name_add_mac_suffix: false

esp32:
  board: esp32dev
  framework:
    type: esp-idf

logger:

api:

ota:
  - platform: esphome

improv_serial:

wifi:
  fast_connect: true
  ssid: !secret wifi_ssid
  password: !secret wifi_password
  ap:
    ssid: "ESP Voda Plyn"
    password: !secret ap_password

captive_portal:

web_server:

# Nepovinné: ESP popri meraní slúži aj ako Bluetooth proxy pre Home Assistant
esp32_ble_tracker:
  scan_parameters:
    active: true

bluetooth_proxy:
  active: true

button:
  - platform: safe_mode
    name: Safe Mode Boot
  - platform: factory_reset
    name: Factory reset

# =====================
# POČÍTADLÁ – celé impulzy, uložené aj po reštarte
# =====================
globals:
  - id: impulzy_voda
    type: int
    restore_value: true
    initial_value: '0'
  - id: impulzy_plyn
    type: int
    restore_value: true
    initial_value: '0'
  - id: posledne_voda          # stav pri poslednom výpočte prietoku vody
    type: int
    restore_value: false
    initial_value: '-1'        # -1 = po štarte ešte nemáme porovnanie
  - id: prietok_voda_lpm
    type: float
    restore_value: false
    initial_value: '0.0'
  - id: posledny_impulz_plyn
    type: uint32_t
    restore_value: false
    initial_value: '0'
  - id: prietok_plyn_m3h
    type: float
    restore_value: false
    initial_value: '0.0'

# =====================
# STAV MERAČOV
# V HA v konfigurácii zariadenia – raz nastavíš podľa merača
# =====================
number:
  - platform: template
    name: Stav vodomeru
    id: stav_vodomeru
    entity_category: config
    mode: box
    min_value: 0
    max_value: 999999
    step: ${impulz_voda}
    unit_of_measurement: "m³"
    icon: "mdi:water"
    lambda: return id(impulzy_voda) * ${impulz_voda};
    set_action:
      - lambda: |-
          id(impulzy_voda) = lround(x / ${impulz_voda});
          id(posledne_voda) = id(impulzy_voda);   // nastavenie stavu nie je prietok
          id(stav_vodomeru).update();
          id(voda_spotreba).update();

  - platform: template
    name: Stav plynomeru
    id: stav_plynomeru
    entity_category: config
    mode: box
    min_value: 0
    max_value: 99999
    step: ${impulz_plyn}
    unit_of_measurement: "m³"
    icon: "mdi:fire"
    lambda: return id(impulzy_plyn) * ${impulz_plyn};
    set_action:
      - lambda: |-
          id(impulzy_plyn) = lround(x / ${impulz_plyn});
          id(stav_plynomeru).update();
          id(plyn_spotreba).update();
          id(plyn_energia).update();

# =====================
# IMPULZY ZO SNÍMAČOV
# V HA ich vidíš ako binárne senzory – hodí sa na prvý test
# =====================
binary_sensor:
  - platform: gpio
    name: Impulz voda
    pin:
      number: ${pin_voda}
      mode:
        input: true
        pullup: true
    filters:
      - delayed_on_off: 50ms
    on_press:
      - lambda: id(impulzy_voda) += 1;

  # Voda tečie – drží „zapnuté“ ešte 2 min po poslednom litri (pre upozornenia na únik)
  - platform: template
    name: Voda tečie
    lambda: return id(prietok_voda_lpm) > 0;
    filters:
      - delayed_off: 2min

  - platform: gpio
    name: Impulz plyn
    pin:
      number: ${pin_plyn}
      mode:
        input: true
        pullup: true
    filters:
      - delayed_on_off: 50ms
    on_press:
      - lambda: |-
          id(impulzy_plyn) += 1;
          const uint32_t teraz = millis();
          if (id(posledny_impulz_plyn) > 0) {
            const float hodiny = (teraz - id(posledny_impulz_plyn)) / 3600000.0f;   // čas medzi impulzmi
            if (hodiny > 0) id(prietok_plyn_m3h) = ${impulz_plyn} / hodiny;         // m³/h
          }
          id(posledny_impulz_plyn) = teraz;
          id(plyn_spotreba).update();
          id(plyn_energia).update();
          id(plyn_vykon).update();

# =====================
# SENZORY DO HOME ASSISTANTA
# Kým nenastavíš stav merača, spotreba je „neznáma“ – Energy panel tak nezapočíta skok z nuly
# =====================
sensor:
  - platform: template
    name: Voda spotreba
    id: voda_spotreba
    unit_of_measurement: "m³"
    device_class: water
    state_class: total_increasing
    accuracy_decimals: 3
    update_interval: 15s
    lambda: |-
      if (id(impulzy_voda) == 0) return NAN;
      return id(impulzy_voda) * ${impulz_voda};

  - platform: template
    name: Voda prietok
    unit_of_measurement: "L/min"
    device_class: volume_flow_rate
    state_class: measurement
    accuracy_decimals: 1
    update_interval: 15s
    lambda: return id(prietok_voda_lpm);

  - platform: template
    name: Plyn spotreba
    id: plyn_spotreba
    unit_of_measurement: "m³"
    device_class: gas
    state_class: total_increasing
    accuracy_decimals: 2
    update_interval: 60s
    lambda: |-
      if (id(impulzy_plyn) == 0) return NAN;
      return id(impulzy_plyn) * ${impulz_plyn};

  - platform: template
    name: Plyn energia
    id: plyn_energia
    unit_of_measurement: kWh
    device_class: energy
    state_class: total_increasing
    accuracy_decimals: 2
    update_interval: 60s
    lambda: |-
      if (id(impulzy_plyn) == 0) return NAN;
      return id(impulzy_plyn) * ${impulz_plyn} * ${kwh_na_m3};

  - platform: template
    name: Plyn prietok
    unit_of_measurement: "m³/h"
    device_class: volume_flow_rate
    state_class: measurement
    accuracy_decimals: 3
    update_interval: 10s
    lambda: return id(prietok_plyn_m3h);

  - platform: template
    name: Plyn výkon
    id: plyn_vykon
    unit_of_measurement: kW
    device_class: power
    state_class: measurement
    accuracy_decimals: 1
    update_interval: 10s
    lambda: return id(prietok_plyn_m3h) * ${kwh_na_m3};   // m³/h × kWh/m³ = kW

# =====================
# PRIEBEŽNÉ VÝPOČTY
# =====================
interval:
  # Prietok vody – impulzy za 15 s prepočítané na litre za minútu
  - interval: 15s
    then:
      - lambda: |-
          const int teraz = id(impulzy_voda);
          if (id(posledne_voda) >= 0 && teraz >= id(posledne_voda)) {
            id(prietok_voda_lpm) = (teraz - id(posledne_voda)) * ${impulz_voda} * 1000.0f * 4.0f;   // m³ za 15 s → L/min
          }
          id(posledne_voda) = teraz;

  # Plyn – keď 3 minúty nepríde impulz, prietok a výkon sú 0
  - interval: 60s
    then:
      - lambda: |-
          if (id(posledny_impulz_plyn) > 0 && millis() - id(posledny_impulz_plyn) > 180000) {
            id(prietok_plyn_m3h) = 0;
          }
```

A do `secrets.yaml` v ESPHome:

```yaml secrets.yaml
wifi_ssid: "NazovTvojejSiete"
wifi_password: "HesloKWiFi"
ap_password: "HesloNaZalozneWiFiESP"
```

Verzia len pre plyn `ap_password` nepotrebuje.

:::warn Máš staršiu verziu kódu z tohto článku? Aktualizuj
Pôvodný kód (do 8. 12. 2026) pripočítaval 0,01 m³ (vodu 0,001 m³) k desatinnému číslu, ktoré má v ESP obmedzenú presnosť. Pri vyšších stavoch merača sa každý impulz zaokrúhlil nadol – pri plynomere so stavom **nad 4 096 m³** to robí asi **o 2,3 % menej**, pri vodomere podobne už nad **1 000 m³**. Nový kód počíta **celé impulzy** a na m³ ich prepočíta až pri odoslaní, takže sa nič nestráca.

Po nahratí nového kódu sa **starý stav neprenesie**. Spotreba bude v HA **neznáma**, kým v konfigurácii zariadenia znovu nenastavíš **Stav vodomeru** a **Stav plynomeru** podľa meračov. Názvy senzorov ostali rovnaké, takže Energy panel netreba nastavovať znova. Rozdiel, o ktorý starý kód podhodnotil, sa pri nastavení stavu započíta naraz – ak ti vadí, oprav ho v **Nástrojoch pre vývojárov → Štatistiky**. Pribudol aj senzor **Plyn energia** v kWh.
:::

:::info Čo som v kóde upravil oproti verzii, ktorá mi bežala
- **Heslo záložnej Wi-Fi** (`ap:`) je v `secrets.yaml` – v mojom pôvodnom kóde bolo priamo v texte.
- **Voda z GPIO5 na GPIO27** – GPIO5 ovplyvňuje štart ESP.
- **Počítadlá sú viditeľné v HA** – predtým boli skryté (`internal: true`) a nedalo sa nastaviť začiatočný stav podľa merača.
- **Prietok plynu v m³/h** a prietok vody v **L/min** – jednotky, ktoré Home Assistant pozná.
- **Senzor Voda tečie** (od 12. 12. 2026) – na [upozornenia na únik vody](#upozornenia-na-unik-vody).
:::

## Prvý test

Keď je kód nahratý a zariadenie vidíš v Home Assistante, je čas na prvý test – ešte **na stole**, nie na merači:

1. Otvor zariadenie v HA a nájdi **Impulz plyn** (vo verzii len pre plyn **Impulz**), prípadne **Impulz voda**.
2. K reed snímaču prikladaj **magnet**, k indukčnému snímaču **kovový predmet**.
3. Impulz by sa mal pri každom priložení prepnúť. Keď magnetom máchaš rýchlejšie, rastie **výkon**.

Potom v konfigurácii zariadenia nastav stav plynomera (a vodomera) podľa meračov – **ešte pred pridaním do Energy panela**. Verzia voda + plyn ukazuje spotrebu až po nastavení stavu (dovtedy je **neznáma**), aby Energy panel nezapočítal skok z nuly. Nakoniec snímače namontuj na merače a lad polohu.

## Home Assistant a Energy panel

V Home Assistante uvidíš tieto senzory:

| Senzor | Čo ukazuje |
|---|---|
| **Voda spotreba** | celkový stav v m³ |
| **Voda prietok** | aktuálny prietok v L/min (počíta sa každých 15 s) |
| **Voda tečie** | zapnuté, kým voda tečie (aj 2 min po poslednom litri) – na upozornenia |
| **Plyn spotreba** | celkový stav v m³ |
| **Plyn energia** | celkový stav v kWh |
| **Plyn prietok** | aktuálny prietok v m³/h |
| **Plyn výkon** | výkon, ktorým práve horí kotol, v kW |

Vo verzii len pre plyn sa volajú **Spotreba**, **Energia** a **Výkon**. Pri dverovom senzore sú to tvoji pomocníci **Plyn energia** a **Plyn výkon**.

Či máš dverový senzor, alebo ESP, ďalej je to rovnaké: **Nastavenia → Dashboardy → Energia → Upraviť**. Pri **spotrebe plynu** daj **Pridať zdroj**, vyber senzor v **kWh** (pomocník „Plyn energia“ alebo „Energia“ z ESP) a zvoľ **statickú cenu** v €/kWh z faktúry – u mňa 0,073 €/kWh. Na prvý stĺpec si počkaj – môže to trvať aj hodinu, nie je to pokazené. Vodu pridáš rovnako, s cenou za m³ (vodné + stočné).

Energy panel ti potom spraví dennú, týždennú aj mesačnú spotrebu – rovno **v eurách**.

![Spotreba vody v Energy paneli za október 2026 – stĺpec za každý deň, spolu 17,81 m³](/img/clanky/voda-plyn-ha-spotreba-oktober.png)

![Súhrn vody za október 2026 v Energy paneli: 17,81 m³ za 58,32 €](/img/clanky/voda-plyn-ha-naklady-oktober.png)

U nás to v októbri bolo **17,81 m³ vody za 58,32 €**. Pekne vidno aj dni, keď sa niečo dialo navyše – 13. októbra skoro 1,6 m³. Pri plyne je to v zime vysoká spotreba na kúrenie a ohrev vody, v lete takmer nula. **Zimný deň ma vyjde zhruba na 3 až 4 €**, v lete je to takmer nula, lebo vodu ohrieva fotovoltika. Od 1. 1. do 6. 12. 2026 to bolo **7 343 kWh za 524,29 €**. Ak je senzor dobre umiestnený, meranie sedí s plynomerom aj s faktúrou na **99 %**.

## Upozornenia na únik vody

Graf spotreby je pekný, ale skutočný úžitok merania vody sú **upozornenia**. Tie ti zachránia vytopený byt alebo mokrú stenu. Mám tri:

1. **Voda tečie 30 minút bez prestávky** – presne toto ma upozornilo na zaseknutý splachovač. Bežný deň máme okolo 500 litrov, v ten deň skoro 1 600.
2. **Pomalý únik** – za 24 hodín nepríde ani jedna hodina, keď voda netečie.
3. **Nikto nie je doma, a voda tečie.**

Všetky tri vkladáš rovnako: **Nastavenia → Automatizácie a scény → Vytvoriť automatizáciu**, vpravo hore **⋮ → Upraviť v YAML**. Názvy entít zmeň podľa seba. `binary_sensor.voda_a_plyn_voda_tecie` a `sensor.voda_a_plyn_voda_prietok` sú senzory **Voda tečie** a **Voda prietok** z kódu voda + plyn vyššie a `notify.notify` nahraď svojou službou, napríklad `notify.mobile_app_tvoj_telefon`.

### Senzor „Voda tečie“ z ESP

Prietok sa počíta každých 15 sekúnd. Keď voda tečie pomaly, ukazuje striedavo 0 a 4 L/min – a automatizácia by sa pri každej nule začala počítať odznova. Preto má kód voda + plyn senzor **Voda tečie**: zapne sa s prvým litrom a vypne sa až **2 minúty** po poslednom. Nič nemusíš dopĺňať do `configuration.yaml` – stačí nahrať aktuálny kód do ESP. V Home Assistante je to `binary_sensor.voda_a_plyn_voda_tecie`, hodí sa aj na dashboard.

### 1. Voda tečie 30 minút

```yaml voda-30-minut.yaml
alias: Voda tečie 30 minút
description: Upozorní, keď voda tečie pol hodiny bez prestávky (zaseknutý splachovač, otvorený kohútik).
triggers:
  - trigger: state
    entity_id: binary_sensor.voda_a_plyn_voda_tecie
    to: "on"
    for:
      minutes: 30
actions:
  - action: notify.notify
    data:
      title: 💧 Voda tečie už 30 minút
      message: >-
        Prietok práve teraz: {{ states('sensor.voda_a_plyn_voda_prietok') }} L/min.
        Skontroluj splachovač a kohútiky.
mode: single
```

:::tip Falošný poplach pri dlhej sprche
U nás to raz zapípalo, keď sa niekto dlho sprchoval. Hranicu času si nastav podľa seba – stačí zmeniť `minutes: 30` napríklad na 60. Ale radšej jeden falošný poplach ako tisíce litrov zbytočne v kanáli.
:::

### 2. Pomalý únik vody

Kvapkajúci záchod v grafe takmer nevidno. Bežná domácnosť má však cez deň aspoň **jednu hodinu, keď voda netečie vôbec** – väčšinou v noci. Keď taká hodina za celých 24 hodín nepríde, niekde ti pravdepodobne uniká voda.

Na to treba jedného pomocníka: **Nastavenia → Zariadenia a služby → Pomocníci → Vytvoriť pomocníka → Dátum a/alebo čas**, názov **Posledná hodina bez vody**, typ **dátum a čas**. Entita: `input_datetime.posledna_hodina_bez_vody`. Hneď po vytvorení mu nastav aktuálny dátum a čas.

Automatizácia si doňho zapisuje čas, keď je ticho: hneď ako voda hodinu netiekla a potom každých 10 minút, **kým ticho trvá**. Ak voda netečie 3 dni (napríklad si na dovolenke), čas sa celý ten čas posúva, takže falošný poplach nepríde. Upozornenie príde, až keď od poslednej hodiny ticha prejde 24 hodín:

```yaml voda-pomaly-unik.yaml
alias: Pomalý únik vody
description: Upozorní, keď za 24 hodín nebola ani jedna hodina bez odberu vody.
triggers:
  - trigger: state
    entity_id: binary_sensor.voda_a_plyn_voda_tecie
    to: "off"
    for:
      hours: 1
    id: ticho
  - trigger: time_pattern
    minutes: /10
    id: ticho
  - trigger: template
    value_template: >-
      {{ now().timestamp()
         - state_attr('input_datetime.posledna_hodina_bez_vody', 'timestamp') | float(now().timestamp())
         > 24 * 3600 }}
    id: unik
actions:
  - choose:
      # Ticho aspoň hodinu (aj keď trvá dni) – posuň čas poslednej hodiny bez vody
      - conditions:
          - condition: trigger
            id: ticho
          - condition: state
            entity_id: binary_sensor.voda_a_plyn_voda_tecie
            state: "off"
            for:
              hours: 1
        sequence:
          - action: input_datetime.set_datetime
            target:
              entity_id: input_datetime.posledna_hodina_bez_vody
            data:
              timestamp: "{{ now().timestamp() }}"
      # 24 hodín bez jedinej hodiny ticha
      - conditions:
          - condition: trigger
            id: unik
          - condition: state
            entity_id: binary_sensor.voda_a_plyn_voda_tecie
            state: "on"
        sequence:
          - action: notify.notify
            data:
              title: 💧 Možný únik vody
              message: >-
                Za posledných 24 hodín nebola ani jedna hodina bez odberu vody.
                Skontroluj záchod, kohútiky a vodomer.
mode: queued
```

Podmienka `state: "on"` pri upozornení zároveň zabráni hláseniu, keď je ESP vypnuté (senzor je vtedy nedostupný, nie „tečie“).

Najlepšie to vidno, keď si dlhšie preč, napríklad na dovolenke. Vtedy by sa vodomer nemal pohnúť ani o liter.

### 3. Nikto nie je doma, a voda tečie

Ak nebeží práčka, umývačka ani polievanie a doma nikto nie je, tečúca voda znamená problém. Prítomnosť berie automatizácia zo zóny **Domov** (`zone.home` ukazuje, koľko osôb je doma). Entity práčky, umývačky a polievania zmeň na svoje – ak niektorú nemáš, riadok vymaž.

```yaml voda-nikto-doma.yaml
alias: Voda tečie a nikto nie je doma
description: Upozorní, keď nikto nie je doma a voda napriek tomu tečie.
triggers:
  - trigger: state
    entity_id: binary_sensor.voda_a_plyn_voda_tecie
    to: "on"
    for:
      minutes: 2
  - trigger: numeric_state
    entity_id: zone.home
    below: 1
    for:
      minutes: 10
conditions:
  - condition: numeric_state
    entity_id: zone.home
    below: 1
  - condition: state
    entity_id: binary_sensor.voda_a_plyn_voda_tecie
    state: "on"
  - condition: state
    entity_id:
      - binary_sensor.pracka_bezi
      - binary_sensor.umyvacka_bezi
      - switch.polievanie
    state: "off"
actions:
  - action: notify.notify
    data:
      title: 💧 Voda tečie a nikto nie je doma
      message: >-
        Prietok: {{ states('sensor.voda_a_plyn_voda_prietok') }} L/min.
  # Ak máš hlavný uzáver vody ovládaný z HA, môžeš ho tu rovno zavrieť:
  # - action: valve.close_valve
  #   target:
  #     entity_id: valve.hlavny_uzaver_vody
mode: single
```

:::me Ako to mám ja
Hlavný uzáver vody ovládaný z Home Assistanta nemám – bez búrania ho nemám kam umiestniť. Stačí mi notifikácia.
:::

## Ktorý spôsob si vybrať

| | Dverový senzor | ESP32 |
|---|---|---|
| Napájanie | batéria, u mňa vyše roka | USB zdroj |
| Spojenie | Zigbee | Wi-Fi |
| Kábel k plynomeru | netreba | áno, aj niekoľko metrov |
| Kto počíta | Home Assistant | ESP |
| Pri reštarte HA | impulzy sa stratia | počíta ďalej |
| Nastavenie v HA | 3 pomocníci + automatizácia | hotové entity |

Nevieš k plynomeru dostať kábel, ale máš tam Zigbee? **Dverový senzor** – je to najjednoduchšie. Vieš tam potiahnuť kábel a máš kam skryť ESP? Určite choď do **ESP32**.

## Je meranie plynomera a vodomera legálne?

Túto otázku dostávam najčastejšie, tak som prešiel slovenský aj český energetický zákon a rozsudky o neoprávnenom odbere. **Predpis, ktorý by zakazoval pasívny snímač pri merači, som nenašiel.** Nenašiel som ani jeden spor kvôli takémuto snímaču.

- **Čo zákon trestá:** odber cez merač, do ktorého niekto zasiahol tak, že meria menej, alebo cez merač s **porušenou plombou**. Tak to definuje slovenský zákon o energetike (§ 82) aj český energetický zákon (§ 74). Snímač, ktorý sa merača nedotýka a meranie neovplyvní, nespĺňa ani jedno.
- **Impulzný výstup je na to určený.** Slovenská metrologická vyhláška počíta s tým, že k plynomeru sa pripája prídavné zariadenie. Pre nízkofrekvenčný výstup uvádza bezpotenciálový spínací kontakt, čo je presne reed.
- **Spory sú o plombách.** Pokuty na Slovensku bývajú okolo 1 500 – 1 900 € a vo všetkých prípadoch, ktoré som našiel, išlo o poškodenú alebo vymenenú plombu.
- **Za plombu zodpovedáš, aj keď ju poškodil niekto iný.** Súdy hovoria o objektívnej zodpovednosti. Preto je najväčšie riziko poškodiť plombu pri montáži, nie snímač samotný.

:::tip Ako mať pokoj
- Plombu, sklo ani telo merača nechaj na pokoji. Nič nelep, nevŕtaj, neskrutkuj.
- Pri merači **nikdy nepoužívaj magnet**.
- Pri montáži **odfoť plombu a celý merač** – keby niekto tvrdil, že bola poškodená, máš dôkaz.
- Snímač musí ísť dole bez stopy a nesmie brániť odpočtu ani výmene.
- Ak je merač v plote a odpočtár chodí bez teba, môžeš k snímaču pridať štítok „Snímač na vlastné meranie spotreby, do merača nezasahuje“.
:::

Toto je môj výklad predpisov a rozsudkov, nie právna rada.

## Na čo si dať pozor

- **Nezasahuj do merača.** Snímač len prilieha zvonka, držiak drží okolo. K plynomeru nikdy neprikladaj magnet.
- **5 V nikdy priamo na pin ESP.** Vodu vždy cez diódu alebo logický konvertor.
- **Pár dní porovnávaj HA s meračom.** Ak sa čísla rozchádzajú, snímač niektoré otáčky nezachytí (alebo zachytí dvakrát) – posuň trubičku o milimeter alebo dva, prípadne zmeň jej orientáciu.
- **Výpadok prúdu.** Stav sa ukladá do pamäte ESP (ESPHome predvolene raz za minútu), takže po výpadku môžeš prísť najviac o impulzy z poslednej minúty. A kým ESP nebeží, impulzy sa nepočítajú vôbec.
- **Malý odber plynu.** Výkon sa počíta z času medzi impulzmi a po 3 minútach bez impulzu spadne na 0. Pri 0,01 m³ na impulz to znamená, že odber pod približne 2 kW sa ukáže ako 0 – spotreba sa však započíta správne.
- **Prietok vody v krokoch.** Pri 1 litri na impulz a výpočte každých 15 s je najmenší krok 4 L/min. Na sledovanie spotreby a únikov to stačí.

## Výsledok

Je to trochu hrania – hlavne s polohou snímačov. Ale za **pár eur** máš **spoľahlivé meranie** priamo z fakturačných meračov, prietok vody v reálnom čase, [upozornenia na únik vody](#upozornenia-na-unik-vody), výkon kotla v kW a spotrebu plynu v eurách. Mne to takto funguje už niekoľko rokov.

Ak sa niekde zasekneš alebo máš iný typ vodomeru či plynomeru, [napíš mi](/o-mne/) – rád pomôžem. A ak chceš vedieť, čo s nameranými číslami robiť ďalej, pozri [Čím začať smart dom? Meraním elektriny, vody a plynu](/energia/zacni-meranim-spotreby/). Ako ukazujem výkon kotla na stene v obývačke, nájdeš v článku o [domácom dashboarde](/moj-dom/domaci-dashboard/).
