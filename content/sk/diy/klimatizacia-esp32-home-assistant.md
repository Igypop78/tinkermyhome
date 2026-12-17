---
id: ac-esp
cover: /img/clanky/titulky/klimatizacia.jpg
title: Klimatizácia bez WiFi v Home Assistante – ako som oživil starý Samsung cez ESP32
description: Klimatizácia nemá WiFi alebo ju výrobca prestal podporovať? Aké máš možnosti a návod, ako som klímu Samsung z roku 2015 pripojil do Home Assistanta lokálne cez ESP32 do 30 €.
section: diy
also: home
level: 2
date: 2026-12-07
time: '18:00'
slug: klimatizacia-esp32-home-assistant
tldr: 'Moja klimatizácia Samsung z roku 2015 má WiFi modul, ale výrobca ju prestal podporovať. Do Home Assistanta som ju dostal **lokálne cez ESP32 (M5Stack) do 30 €**: pripojil som ho na dva vodiče, po ktorých sa rozpráva vnútorná a vonkajšia jednotka. Ovládam zapnutie, režim, teplotu a otáčky a **pôvodný ovládač funguje ďalej**. Takto mi to beží **asi 3 roky**.'
---

Klimatizácia v Home Assistante nemusí mať WiFi ani podporu od výrobcu. Ak má infračervený ovládač alebo komunikačné svorky vo vnútri, väčšinou existuje cesta, ako ju pripojiť **lokálne, bez cloudu**.

Ja som sa k tomu dostal z núdze. Mám klímu **Samsung z roku 2015**. WiFi modul v nej je, lenže Samsung ju prestal podporovať, takže s ním dnes v podstate nič nespravím. Klíma pritom chladí úplne v poriadku. Meniť ju len preto, že jej prestala fungovať „smart“ časť, sa mi nechcelo.

Potom som našiel riešenie s ESP.

:::warn Vnútri klimatizácie je 230 V
Pri tomto návode treba **rozobrať vnútornú jednotku**. Komunikačné svorky sú hneď vedľa sieťového napätia.

- Pred otvorením **vypni istič klimatizácie**. Vypnutie ovládačom nestačí.
- Over skúšačkou, že na svorkách napätie naozaj nie je, a počkaj pár minút, kým sa vybijú kondenzátory.
- Ak je klíma v záruke, zásah ťa o ňu môže pripraviť.
- Ak si nie si istý, zavolaj elektrikára alebo servis klimatizácií.
:::

:::me Ako to mám ja
**Klíma:** split Samsung AR7000, model AR18HSSDBWKNEU. Keď chladí, nechám otvorené dvere a vychladí celý dom (120 m²). Na kúrenie ju nepoužívam.

**ESP:** M5Stack Atom Lite s doskou Atomic RS485 Base. Pôvodne som chcel použiť vlastný zdroj, ale zistil som, že v klíme je vyvedených **12 V**, tak ho napájam z nich. Celé do 30 €, beží to asi 3 roky.
:::

## Aké máš možnosti, keď klimatizácia nemá WiFi

| Riešenie | Ako funguje | Výhody | Nevýhody |
|---|---|---|---|
| **Infračervený vysielač** | Tvári sa ako diaľkový ovládač | lacné, nič nerozoberáš | HA nevie, či klíma príkaz naozaj prijala |
| **ESP na zbernici klímy** | Pripojí sa na vodiče vo vnútri | HA pozná skutočný stav, aj po zmene ovládačom | treba otvoriť jednotku, závisí od značky |

**Infračervený vysielač** skús, ak nechceš nič rozoberať alebo si v podnájme. ESPHome na to má hotový komponent [IR Remote Climate](https://esphome.io/components/climate/climate_ir/) pre mnoho značiek. Je to však jednosmerná komunikácia: HA len **predpokladá**, že klíma robí to, čo jej naposledy poslal.

**ESP na zbernici** je spoľahlivejšie a tento návod je o ňom. Na internete hľadaj „ESPHome“ a značku svojej klímy. Napríklad pre klimatizácie [Midea](https://esphome.io/components/climate/midea/) (ten istý protokol používajú aj niektoré Electrolux, Comfee či Carrier) je komponent priamo v ESPHome. Zapojenie je pri každej značke iné.

:::warn Smart zásuvka nie je riešenie
Nevypínaj bežiacu klimatizáciu odpojením od prúdu. Kompresor a ventilátory majú dobehnúť riadene a po obnovení prúdu klíma nemusí naštartovať do stavu, ktorý čakáš.
:::

Zvyšok článku platí pre **Samsung**.

## Ako to pri Samsungu funguje

Vnútorná a vonkajšia jednotka sa medzi sebou rozprávajú po dvoch vodičoch, na svorkách označených **F1 a F2**. Je to priemyselná zbernica **RS485**. ESP sa na ne pripojí ako tretí účastník: počúva, čo si jednotky hovoria, a vie poslať vlastný príkaz.

Samsung má dva „jazyky“:

- **NASA** – novší, vie toho viac,
- **NonNASA** – starší a jednoduchší. Ten má moja klíma.

O preklad sa postará komunitný komponent [ESPHome Samsung HVAC](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus), ktorý vie oba.

:::tip Skôr než niečo kúpiš
Skontroluj, či má tvoja klíma svorky **F1/F2**. Bez nich toto riešenie nefunguje. Protokol podľa modelu si overíš v [nástroji od autorov komponentu](https://docs.samsung-hvac.aran.net.tr/wiki/model-checker/).
:::

## Čo potrebuješ

- **M5Stack Atom Lite** – malé ESP32 v krabičke.
- **M5Stack Atomic RS485 Base** – doska, ktorá sa naň nasunie a vie hovoriť po zbernici RS485.
- **Tenké vodiče**, skrutkovač, skúšačku a multimeter.
- **Zdroj 230 V → 5 V** len vtedy, ak tvoja klíma nemá vyvedených 12 V.

![M5Stack Atom Lite s doskou RS485 – na štítku sú svorky B, A, DC 12V a G](/img/clanky/klima-m5stack.jpg)

*M5Stack Atom Lite s doskou RS485. Na štítku sú svorky B, A, DC 12V a G aj piny, ktoré sú v kóde (RX 22, TX 19). Foto: M5Stack*

Mňa to celé stálo **do 30 €**.

## Zapojenie

Zbernica sa zapája vždy rovnako: **F1 → A, F2 → B**. Líši sa len to, odkiaľ M5Stack napájaš. Vyber si **jednu** možnosť, nikdy nie obe naraz.

### Možnosť A: 12 V priamo z klímy (takto to mám ja)

Ak klíma má vyvedených 12 V, použi ich. Nepotrebuješ zdroj ani žiadny zásah do 230 V a RS485 doska s 12 V priamo počíta.

![Schéma A: F1 na A, F2 na B, +12 V z klímy na DC a GND na G dosky RS485, do Home Assistanta cez WiFi](/img/clanky/klima-esp-zapojenie-12v-sk.svg)

| Klimatizácia | RS485 doska |
|---|---|
| **F1** | **A** |
| **F2** | **B** |
| **+12 V** (často svorka V1) | **DC** |
| **GND** (často svorka V2) | **G** |

:::warn Najprv over, že je to naozaj 12 V
Na niektorých Samsungoch sú to svorky **V1/V2**, na iných konektor na doske. Piny si nájdi v servisnom návode k svojmu modelu a potvrď **multimetrom, že je tam 12 V jednosmerných a kde je plus**. Pri meraní je klíma pod napätím a vedľa je 230 V, preto to nechaj na niekoho, kto s tým vie robiť. Prehodená polarita alebo iné napätie môže M5Stack aj dosku klímy zničiť.
:::

### Možnosť B: samostatný zdroj 5 V

Ak 12 V nenájdeš, M5Stack napája **uzavretý zdroj 230 V → 5 V** pripojený na svorky L a N.

![Schéma B: F1 na A, F2 na B, zdroj 5 V pripojený na svorky L a N (230 V) napája M5Stack, do Home Assistanta cez WiFi](/img/clanky/klima-esp-zapojenie-sk.svg)

:::warn Zdroj na 230 V nechaj radšej na elektrikára
Tu už pripájaš **sieťové napätie**. Použi hotový uzavretý zdroj s CE (stačí 1 A), nie holú dosku, a ulož ho tak, aby naň nekvapkala voda z výparníka. Pripoj ho tam, kde je 230 V **stále**: pri niektorých klímach sa napätie pre vonkajšiu jednotku spína a ESP by sa vypínalo s ňou.
:::

### Postup

1. **Nahraj kód do ESP ešte na stole** cez USB (kód je nižšie). Ďalšie zmeny pôjdu cez WiFi, v klíme už USB k počítaču nepripájaj.
2. **Vypni istič** a over, že svorky sú bez napätia.
3. **Otvor vnútornú jednotku** a nájdi svorky F1 a F2. Poradie svoriek na schémach je ilustračné, riaď sa označením na klíme.
4. **Pridaj nové vodiče k pôvodným** a zapoj ich na **A a B**. Pôvodné nechaj, inak sa jednotky prestanú dorozumievať.
5. Pripoj **napájanie** podľa možnosti A alebo B.
6. Vodiče ulož mimo silových vodičov a pohyblivých častí a skontroluj, že nikde netrčí holý vodič.
7. Jednotku **zatvor** a až potom zapni istič.

## Kód pre ESPHome

Ako dostať kód do ESP, je stručne v [článku o ESP32](/diy/esp32-moje-projekty/). Použil som ukážku od autorov komponentu a nechal som v nej len to, čo na mojej klíme funguje.

```yaml klima-samsung.yaml
esphome:
  name: klima-samsung
  friendly_name: Klíma Samsung
  comment: Ovládanie klimatizácie Samsung cez zbernicu F1/F2

esp32:
  board: m5stack-atom

logger:
  logs:
    component: ERROR        # skryje hlásenia „component took a long time“

api:
  encryption:
    key: !secret klima_api_key

ota:
  - platform: esphome
    password: !secret klima_ota_password

wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password
  ap:
    ssid: "Klima ESP"
    password: !secret ap_password

captive_portal:

# Nepovinné: ovládanie z prehliadača aj bez Home Assistanta
web_server:
  port: 80
  auth:
    username: !secret web_user
    password: !secret web_password

# Komunikácia s doskou RS485
uart:
  tx_pin: GPIO19            # Atomic RS485 Base (pri Tail485 je to GPIO26)
  rx_pin: GPIO22            # Atomic RS485 Base (pri Tail485 je to GPIO32)
  baud_rate: 9600           # niektoré staršie klímy majú 2400
  parity: EVEN

external_components:
  - source: github://omerfaruk-aran/esphome_samsung_hvac_bus@main
    components: [samsung_ac]

samsung_ac:
  non_nasa_keepalive: true  # staršia klíma (NonNASA) pri nečinnosti „nezaspí“

  devices:                  # pri prvom spustení nechaj len: devices: []
    - address: "00"         # adresa vnútornej jednotky z logu
      capabilities:
        horizontal_swing: true   # vertikálny pohyb mne nefunguje
      climate:
        name: "Klíma"
```

A do `secrets.yaml`:

```yaml secrets.yaml
wifi_ssid: "NazovTvojejSiete"
wifi_password: "HesloKWiFi"
ap_password: "HesloNaZalozneWiFiESP"
klima_api_key: "KlucKtoryVygenerujeESPHome"
klima_ota_password: "HesloNaAktualizacie"
web_user: "MenoDoPrehliadaca"
web_password: "HesloDoPrehliadaca"
```

### Prvé spustenie: zisti adresu klímy

1. Nahraj kód s prázdnym zoznamom `devices: []`.
2. Po zapojení zapni klímu, otvor v ESPHome **log** a asi minútu počkaj.
3. Nájdi riadok **Discovered devices**. Moja vnútorná jednotka má adresu **00**, vonkajšia **c8**. Novšie klímy (NASA) majú adresy v tvare `20.00.00`.
4. Adresu vnútornej jednotky dopíš do kódu a nahraj ho znova, už cez WiFi.

### Keď sa v logu nič neobjaví

- **Vymeň vodiče F1 a F2** medzi sebou.
- Skús **`baud_rate: 2400`** namiesto 9600.
- Skontroluj, či vodiče naozaj držia a či si na **F1/F2**, nie na svorkách pre nástenný ovládač.

## Čo mi funguje a čo nie

| Funkcia | Moja klíma z roku 2015 |
|---|---|
| Zapnutie a vypnutie | ✅ |
| Režim: chladenie, kúrenie, ventilátor, auto | ✅ |
| Nastavenie teploty | ✅ |
| Rýchlosť otáčok | ✅ |
| Pôvodný infračervený ovládač | ✅ bez obmedzenia |
| Horizontálny pohyb lamiel | ✅ |
| Vertikálny pohyb lamiel | ❌ |
| Režimy Quiet, Fast, Sleep, Eco | ❌ |
| Automatické čistenie | ❌ (vyriešil som inak, nižšie) |
| Spotreba, vonkajšia teplota, chybové kódy | ❌ |

Na novšej klíme s protokolom NASA môžeš dostať viac. Mne základ úplne stačí: presne to isté som na ovládači stláčal aj predtým.

## Náhrada za automatické čistenie

Po chladení ostáva vnútorná jednotka vlhká a vlhko znamená pleseň a zápach. Klímy preto mávajú funkciu, ktorá ju po vypnutí vysuší. Cez ESP mi nefunguje, tak to robí automatizácia: klímu vypínam tlačidlom v HA, potom **10 minút ide len ventilátor** a až potom sa vypne.

Najprv si v HA vytvor pomocníka typu **Tlačidlo** (u mňa `input_button.auto_clean_off`) a daj ho na dashboard. Potom pridaj automatizáciu:

```yaml klima-cistenie.yaml
alias: Klimatizácia – automatické čistenie
mode: single
triggers:
  - trigger: state
    entity_id: input_button.auto_clean_off
actions:
  - action: climate.set_hvac_mode
    target:
      entity_id: climate.klima_samsung_klima   # zmeň na svoju klímu
    data:
      hvac_mode: fan_only
  - delay:
      minutes: 10
  - action: climate.set_hvac_mode
    target:
      entity_id: climate.klima_samsung_klima
    data:
      hvac_mode: "off"
```

Platí to len pri vypnutí týmto tlačidlom. Keď klímu vypneš ovládačom, vypne sa hneď. A ak počas tých 10 minút znova zapneš chladenie, automatizácia ju na konci aj tak vypne.

## Výsledok

Za **cca 30 €** mám klímu, ktorú výrobca odpísal, v Home Assistante. Lokálne, bez cloudu a bez toho, aby prestal fungovať ovládač. Keby ESP niekedy odišlo, klíma pôjde ďalej ako predtým.

Je to zároveň dobrý dôvod, prečo sa [vyhýbam cloudu, kde sa dá](/moj-dom/zasady-smart-domu/#5-vyhni-sa-cloudu-kde-sa-da), a prečo sa oplatí pri [kúpe nového spotrebiča](/zacni-tu/smart-spotrebice/) pozrieť, či ide ovládať lokálne.

Máš doma klímu inej značky, ktorú sa ti podarilo takto pripojiť? [Napíš mi](/o-mne/), rád sem doplním, čo funguje.
