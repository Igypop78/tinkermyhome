---
id: network
title: Robustná Wi-Fi a Zigbee sieť doma – kanály, routery a čo s budovou na konci záhrady
description: Ako postaviť spoľahlivú Wi-Fi a Zigbee sieť pre smart dom – Wi-Fi kanály 1/6/11, Zigbee kanál, ktorý s nimi nekoliduje, koordinátor na kábli, routery v mesh sieti a tri spôsoby, ako dostať signál do vzdialeného prístrešku.
section: home
also: start
level: 2
date: 2026-12-17
slug: robustna-wifi-a-zigbee-siet
cover: /img/clanky/titulky/siet.jpg
tldr: Wi-Fi aj Zigbee bežia na **2,4 GHz**, takže si vedia prekážať. Wi-Fi drž na kanáloch **1, 6 alebo 11** so šírkou **20 MHz** a Zigbee daj tam, kde žiadna tvoja Wi-Fi nie je – na **15, 20, 25**, alebo ako ja na **11** a Wi-Fi kanál 1 nechaj voľný. Koordinátor nedávaj do USB servera, ale na kábel. A routery v Zigbee sieti musia mať prúd **stále** – žiarovka za vypínačom sieť skôr rozbije, ako posilní.
---

Robustná Zigbee sieť a dobrá Wi-Fi sú základ, na ktorom stojí celý smart dom. Keď senzor raz za čas „zmizne“, automatizácia nespustí a ty nevieš prečo, chyba väčšinou nie je v Home Assistante, ale v rádiách.

U nás doma je dnes **95 zariadení v sieti** (74 cez Wi-Fi, 21 na kábli) a **80 Zigbee zariadení**. Nefungovalo to tak od začiatku – Wi-Fi kanály som musel nastaviť ručne a jeden luster zapojiť úplne inak.

V článku prejdem Wi-Fi, Zigbee aj to, čo robiť, keď chceš smart zariadenia v budove, kam signál z domu nedosiahne.

:::info Pre koho je tento článok
Ak sa ešte rozhoduješ, ktorý štandard použiť, začni článkom [Zigbee, WiFi, Z-Wave alebo Matter](/zacni-tu/zigbee-wifi-zwave-matter/). Tu predpokladám, že Zigbee a Wi-Fi už doma máš a chceš, aby boli spoľahlivé.
:::

## Prečo sa Wi-Fi a Zigbee navzájom ovplyvňujú

Obe siete vysielajú v rovnakom pásme **2,4 GHz**. Wi-Fi kanál je široký 20 MHz (alebo aj 40 MHz, ak to nezakážeš), Zigbee kanál len 2 MHz. Keď Zigbee sedí priamo pod Wi-Fi kanálom, ktorý je blízko a silný, Zigbee správy sa strácajú a zariadenia ich musia posielať znova.

Prejaví sa to nenápadne: senzor reaguje s oneskorením, tlačidlo raz za čas nefunguje, zariadenie na pár minút „nedostupné“. Preto treba obe siete plánovať spolu.

![Wi-Fi kanály 1, 6, 11 a Zigbee kanály 11 až 26 v pásme 2,4 GHz](/img/clanky/siet-kanaly-wifi-zigbee-sk.svg)
*Zigbee kanály 15, 20 a 25 ležia medzi Wi-Fi kanálmi 1, 6 a 11. Wi-Fi 13 (v Európe povolený) zasiahne aj Zigbee 25.*

## Wi-Fi: dva access pointy na 120 m²

Náš dom má dve poschodia po približne 60 m². Na prízemí visí **UniFi U6 Pro**, na poschodí **UniFi U6 Lite**. Na celý dom to stačí. Na záhrade je signál slabší, ale to mi neprekáža – vonku nemám nič, čo by potrebovalo rýchlu Wi-Fi.

Celú sieť drží UniFi Cloud Gateway v racku v komore (viac v článku [Môj homelab](/moj-dom/homelab/)).

### Kanály na 2,4 GHz

Tu sa robí najviac chýb. Pravidlá sú jednoduché:

- **Len kanály 1, 6 alebo 11.** Iba tieto tri sa pri šírke 20 MHz navzájom neprekrývajú. Kanál 3 alebo 9 ruší dva susedné naraz.
- **Šírka vždy 20 MHz.** 40 MHz na 2,4 GHz zaberie takmer polovicu pásma a smart zariadeniam aj tak nič neprinesie – Shelly ani ESP nepotrebujú rýchlosť.
- **Každý AP na inom kanáli.** Dva AP na rovnakom kanáli sa delia o čas vysielania.
- **Pevné kanály namiesto Auto.** Automatika vie kanál v noci zmeniť a ty potom hľadáš, prečo Zigbee „od včera blbne“. Pri ručnom nastavení vieš, kde čo je.
- **Pozri sa na susedov.** UniFi má prehľad okolitých sietí (RF Scan). Ak sused vysiela silno na kanáli 1, vyber iný.

V Európe sú povolené kanály až po 13 a niekde sa odporúča schéma 1-5-9-13. Pri Zigbee je však jednoduchšie držať sa 1/6/11 – nechá ti voľné miesta pre Zigbee.

### Kanály na 5 GHz

Na 5 GHz je miesta oveľa viac a smart zariadenia ho väčšinou nepoužívajú (väčšina Shelly a ESP vie len 2,4 GHz). Tu stačí, aby každý AP mal iný kanál, ktorý sa neprekrýva so susedným. Šírka 40 MHz (ako mám ja) alebo 80 MHz je v rodinnom dome v poriadku.

### Výkon vysielania

Intuícia hovorí „daj maximum, nech je signál všade“. Pri viacerých AP je to často naopak:

- Pri maximálnom výkone sa zariadenie „prilepí“ na vzdialený AP, lebo ho stále počuje – hoci vedľa je bližší. Mobil s tým žije, Shelly za vypínačom nemá ako to zistiť.
- Silný AP na 2,4 GHz viac ruší aj Zigbee.
- Bežné odporúčanie: **2,4 GHz na nízky alebo stredný výkon**, 5 GHz o stupeň vyššie. UniFi vie aj *Auto* a pri jednom AP je to v poriadku.

Ak niektoré zariadenie po znížení výkonu stratí signál, je to znamenie, že AP nie je tam, kde by mal byť – nie že treba pridať výkon.

### Samostatná sieť pre smart zariadenia

Doma mám štyri oddelené siete (VLAN): **bežnú** pre počítače a mobily, **IoT** pre smart zariadenia, **kamery** a **hostí**. Pre IoT aj hostí je samostatná Wi-Fi (SSID).

Výhody:

- Zmeníš heslo na bežnej Wi-Fi a 74 smart zariadení o tom ani nevie.
- Lacné čínske zariadenie nevidí tvoj počítač ani NAS.
- IoT Wi-Fi môže byť len na 2,4 GHz – párovanie niektorých zariadení sa zasekne, keď vidia jeden názov siete na dvoch pásmach.

:::me Ako to mám ja
- **2 AP:** U6 Pro na prízemí, U6 Lite na poschodí, ~120 m² podlahovej plochy.
- **2,4 GHz:** prízemie kanál **11**, poschodie kanál **6**, oba 20 MHz a **nízky** výkon. Kanál 1 nepoužívam – ten patrí Zigbee (viac nižšie).
- **5 GHz:** prízemie kanál **44**, poschodie kanál **36**, oba 40 MHz a **stredný** výkon.
- **4 VLAN:** bežná, IoT, kamery, hostia. Samostatná Wi-Fi pre IoT a pre hostí.
- **95 zariadení v sieti**, z toho 74 cez Wi-Fi a 21 na kábli.
:::

## Zigbee koordinátor: na kábli, nie v USB

Koordinátor je „router“ Zigbee siete – anténa, cez ktorú sa Home Assistant rozpráva so všetkými Zigbee zariadeniami. Keď je zlý alebo zle umiestnený, nepomôže ti nič ďalšie.

Najčastejšia chyba: USB kľúč zapichnutý priamo do mini PC alebo Raspberry Pi. USB 3 porty a disky vyžarujú rušenie práve okolo 2,4 GHz a server býva v skrini, v rohu, pri routeri. Ak už USB, tak na **predlžovacom kábli** (ideálne do USB 2 portu), aby bol kľúč aspoň meter od počítača.

![USB koordinátor ConBee II a sieťový koordinátor SMLIGHT SLZB](/img/clanky/siet-koordinatory-usb-vs-sietovy.jpg)
*Vľavo klasický USB koordinátor (ConBee II), vpravo sieťový koordinátor SMLIGHT zo série SLZB-MR – externé antény a konektor pre sieťový kábel, cez ktorý dostane aj napájanie (PoE). Fotky výrobcov.*

Ja mám koordinátor **na sieťovom kábli**. Zigbee aj Z-Wave rieši SMLIGHT **SLZB-MRW10U**, napájaný cez **PoE** (napájanie po sieťovom kábli). Má to dve výhody, ktoré som opisoval aj v homelabe:

1. **Reštart na diaľku.** Keď koordinátor zblbne, vypnem a zapnem port na switchi. Nemusím ísť do komory.
2. **Dá sa zdieľať.** Koordinátor nie je prilepený k jednému počítaču. Keď som mal záložnú kópiu Home Assistanta na inom PC, pri páde ostrého by sa na koordinátor hneď pripojila.

A tretia, menej viditeľná: kábel môže viesť kamkoľvek. Koordinátor nemusí byť pri serveri, môže byť v strede domu, kde má najlepší dosah. U mňa to vyšlo samo – komora s rackom je zhruba v strede domu.

:::tip Ako vybrať koordinátor
Vyber taký, ktorý Zigbee2MQTT aj ZHA podporujú priamo (napríklad SMLIGHT SLZB-06/06M, Sonoff ZBDongle, Home Assistant Connect). Staršie adaptéry ako ConBee II stále fungujú, ale novým by som dal prednosť. Sieťový (Ethernet/PoE) koordinátor stojí viac ako USB kľúč, no ušetrí ti veľa trápenia.
:::

## Zigbee kanál, ktorý nekoliduje s Wi-Fi

Zigbee má 16 kanálov (11 až 26). Keď máš Wi-Fi na 1/6/11, voľné miesta sú tieto:

| Wi-Fi kanál | Zigbee kanály, ktoré prekrýva | Voľné Zigbee kanály vedľa |
|---|---|---|
| 1 | 11, 12, 13, 14 | 15 |
| 6 | 16, 17, 18, 19 | 15, 20 |
| 11 | 21, 22, 23, 24 | 20, 25 |
| 13 (EÚ) | 22 až 26 | – |

Prakticky:

- **Zigbee 15, 20 alebo 25.** Sú to zároveň „hlavné“ kanály, ktoré podporujú aj staršie zariadenia.
- **Pozor na predvolené nastavenie.** Zigbee2MQTT pri novej inštalácii začína na kanáli **11** – presne pod Wi-Fi 1. ZHA začína na 15. Kanál 11 nie je zlý, ale len vtedy, keď Wi-Fi 1 nepoužívaš (ani ty, ani blízky sused).
- **Kanál 26** je voľný, ale niektoré zariadenia na ňom nefungujú alebo vysielajú slabšie. Nevyberal by som ho.
- **Najlepší kanál je ten, nad ktorým nemáš žiadnu Wi-Fi.** Ak máš dva AP na 1 a 6, Zigbee 25 je od oboch ďaleko. Ak na 1 a 11, sadne si 20. A ak máš Zigbee už spárované na 11, daj AP na 6 a 11 a kanál 1 vynechaj – tak to mám ja.

:::warn Kanál vyber raz a nemeň ho
Wi-Fi kanál zmeníš jedným klikom. Zigbee kanál nie – po zmene sa niektoré zariadenia musia znova spárovať, v horšom prípade všetky. Preto najprv vyber Zigbee kanál a Wi-Fi prispôsob jemu, nie naopak.
:::

:::me Ako to mám ja
Zigbee mám na kanáli **11** od začiatku – je to predvolený kanál Zigbee2MQTT a nikdy som ho nemenil. Namiesto toho som prispôsobil Wi-Fi: access pointy vysielajú na **6 a 11** a kanál **1**, ktorý by Zigbee prekryl, nepoužívam vôbec. Presne podľa pravidla – Zigbee kanál sa nemení, Wi-Fi sa prispôsobí.
:::

## Routery: na čom stojí Zigbee mesh sieť

Zigbee je **mesh sieť** – zariadenia si správy posielajú ďalej, takže sieť dosiahne aj tam, kam koordinátor sám nedovidí. Túto prácu robia **routery**. Zariadenia v Zigbee sieti majú tri roly:

- **Koordinátor** – jeden na sieť, zakladá ju a drží jej kľúče.
- **Router** – preposiela správy pre ostatných. Musí mať stále prúd.
- **Koncové zariadenie** – len posiela a prijíma vlastné správy. Je pripojené k jednému „rodičovi“ (routeru alebo koordinátoru) a cez neho komunikuje.

![Zigbee mesh: koordinátor, routery a koncové zariadenia](/img/clanky/siet-zigbee-roly-sk.svg)

Koordinátor zvládne priamo len obmedzený počet koncových zariadení. Pri desiatkach senzorov bez routerov sa sieť zasekne, aj keď je všetko blízko. U mňa je pomer **16 routerov a 64 koncových zariadení** – a funguje to.

![Mapa Zigbee siete zo Zigbee2MQTT](/img/clanky/siet-zigbee-mapa.jpg)
*Moja Zigbee sieť v Zigbee2MQTT (názvy zariadení som odstránil). Žltý bod je koordinátor, modré sú routery, zelené koncové zariadenia. Kruh okolo routera ukazuje jeho „deti“ – koncové zariadenia, ktoré komunikujú cez neho. Veľa senzorov visí priamo na koordinátore, zvyšok cez routery – žiarovky, zásuvky a pár ďalších zariadení. Jedným z routerov je aj moje ESP32 na meranie vody a plynu.*

### Čo býva router

Väčšinou všetko, čo je napájané zo siete 230 V (alebo z adaptéra) a nemá batériu:

- **smart žiarovky** a LED pásy,
- **smart zásuvky**,
- **relé a stmievače za vypínačom** – ak majú nulový vodič,
- motory žalúzií a záclon napájané zo siete,
- **vyhradené routery (repeatery)** – zariadenia, ktoré nerobia nič iné, napríklad IKEA repeater alebo USB kľúč s firmvérom routera.

### Čo router nie je

- **Batériové zariadenia** – senzory dverí, pohybu, teploty, zatopenia, tlačidlá. Keby preposielali správy pre ostatných, batéria by vydržala dni, nie roky.
- **Relé a vypínače bez nulového vodiča** (napríklad Sonoff ZBMINI-L2 alebo Aqara vypínače bez nuly). Sú síce na 230 V, ale cez svetlo nimi tečie len malý prúd a výrobcovia ich robia ako koncové zariadenia. Niektoré ostanú koncovým zariadením aj vtedy, keď nulák pripojíš.
- **Niektoré žiarovky** – výrobca sa môže rozhodnúť, že žiarovka routrom nebude. Rola sa nedá zapnúť ani vypnúť, zistíš ju v Zigbee2MQTT (stĺpec typ: *Router* / *EndDevice*).

### Zlé a nekompatibilné routery

Router nie je ako router. Niektoré správy preposielajú zle, iné si nerozumejú s konkrétnymi zariadeniami:

- **Staršie Aqara a Xiaomi senzory** (prvá generácia, Zigbee 1.2) sa známe odpájajú, keď ich rodičom je router niektorých značiek. V dokumentácii Zigbee2MQTT a ZHA sú spomínané napríklad Ledvance/OSRAM, Sylvania, Centralite či Samsung SmartThings. Novšie Aqara zariadenia (Zigbee 3.0) sú na tom lepšie.
- **Lacné routery neznámych značiek** – kvalita kolíše. Niektoré fungujú roky, iné „pohltia“ časť správ.
- Ak sa nejaký senzor opakovane odpája, pozri, kto je jeho rodič. Často stačí router presunúť alebo vymeniť.

## Router, ktorý zrazu zmizne

Toto je najčastejšia chyba, ktorú som robil aj ja. Smart žiarovka je router – ale len vtedy, keď má prúd. Keď ju vypneš vypínačom alebo smart relé, zmizne zo siete aj s cestou, ktorú cez ňu mali senzory okolo.

![Zigbee mesh – žiarovka ako router zapnutá a vypnutá](/img/clanky/ziarovka-mesh-sk.svg)

Koncové zariadenie si potom musí nájsť nového rodiča. Niektoré to zvládnu za pár sekúnd, iné až pri ďalšom hlásení – a dovtedy je „nedostupné“. Staršie Aqara senzory niekedy nenájdu nikoho a ostanú odpojené, kým ich neprebudíš tlačidlom.

### Môj luster v obývačke

V obývačke mám luster so Zigbee žiarovkami. Pôvodne som chcel cez Zigbee ovládať len jas a farbu – zapínanie a vypínanie robilo **smart relé za vypínačom**, ktoré žiarovkám odpájalo prúd.

Fungovalo to, kým som si nevšimol, že po zhasnutí lustra **začalo pár senzorov blbnúť** – boli dlhšie nedostupné. Žiarovky v lustri boli ich routery a s vypnutým relé zmizli.

Dnes je to zapojené inak: **žiarovky majú prúd 24/7** a relé za vypínačom už nie je. Nahradil ho **Shelly i4** – vstupný modul, ktorý nič nespína, len pošle Home Assistantu správu, že niekto stlačil vypínač. Home Assistant potom zapne alebo zhasne žiarovky cez Zigbee.

Úprimne aj nevýhoda: **keď nebeží Home Assistant, vypínač lustra nefunguje** – svetlo ostane tak, ako bolo, zapnuté alebo zhasnuté. Kto chce zálohu, môže namiesto vstupného modulu dať smart relé s odpojeným vstupom – pri výpadku centrály potom prepne svetlo samo. Obe zapojenia so schémami sú v článku [Smart žiarovka a vypínač na stene](/zacni-tu/smart-ziarovka-a-vypinac/#4-ziarovka-stale-pod-prudom-vstupny-modul).

### Žiarovky ako routery naschvál

Odvtedy využívam žiarovky naopak – **naschvál ako routery**:

- **Na prízemí** sú stále napájané žiarovky, ktoré držia sieť pre senzory okolo.
- **Pred vchodom** sú žiarovky, ktoré posilňujú signál pre **vonkajšie tlačidlá**. Bez nich by tlačidlá vonku nemali komu poslať správu.

Pravidlo: router má zmysel len tam, kde má prúd **vždy**. Žiarovku, ktorú niekto vypína vypínačom, nepočítaj ako router – berie ti sieť, keď ju najviac potrebuješ.

## Ako postaviť Zigbee sieť krok za krokom

1. **Vyber kanál** – ideálne 15, 20 alebo 25, alebo taký, nad ktorým nemáš žiadnu Wi-Fi – a Wi-Fi prispôsob jemu. Až potom páruj.
2. **Koordinátor daj na dobré miesto** – mimo servera a AP, ideálne na kábel do stredu domu.
3. **Najprv routery, potom batériové zariadenia.** Zásuvky, žiarovky so stálym prúdom a relé s nulákom spáruj ako prvé. Senzory až potom.
4. **Páruj na mieste, kde zariadenie bude.** Batériový senzor si rodiča vyberie pri párovaní. Keď ho spáruješ pri koordinátore a odnesieš na poschodie, chvíľu sa bude držať starej cesty.
5. **Daj sieti čas.** Po pridaní routerov sa mesh usporadúva hodiny, nie minúty. Mapu siete má zmysel posudzovať až na druhý deň.
6. **Nevypínaj routery z prúdu.** Žiadne žiarovky za vypínačom, zásuvky v predlžovačke s vypínačom ani „úsporné“ automatizácie, ktoré vypínajú zásuvky.
7. **Pozri mapu siete a LQI.** Zigbee2MQTT ukáže, kto je koho rodič a aký kvalitný je spoj (LQI). Hodnoty sú orientačné – každý výrobca ich počíta inak –, ale slabé miesto na mape uvidíš hneď.
8. **Aktualizuj firmvér opatrne.** Nový firmvér koordinátora aj routerov (OTA v Zigbee2MQTT) vie opraviť odpájanie, ale nie je bez rizika – jedno SLZB mi po aktualizácii odišlo. Pred aktualizáciou koordinátora si sprav zálohu (bod 9) a neaktualizuj hneď v deň vydania.
9. **Zálohuj koordinátor.** Zigbee2MQTT si ukladá zálohu siete (`coordinator_backup.json`). Pri výmene adaptéra ti ušetrí párovanie všetkého nanovo.


## Zigbee na väčšiu vzdialenosť: prístrešok, garáž, záhradný domček

Čo keď chceš senzory v budove, ktorá je od domu desiatky metrov? Zigbee má v interiéri dosah niekoľko metrov na skok, vonku pri priamej viditeľnosti viac – ale stena domu, zateplenie či kovová brána ho rýchlo zastavia.

Najprv dôležitá vec: **Zigbee nejde cez sieťový kábel.** Keď v prístrešku zapojíš SLZB ako router cez PoE, kábel mu dá len prúd a správu. Router sa aj tak musí so zvyškom siete „počuť“ vzduchom. Sieť cez kábel prepojíš len tak, že na druhom konci je **samostatný koordinátor**.

![Tri spôsoby, ako dostať smart zariadenia do vzdialenej budovy](/img/clanky/siet-vzdialeny-pristresok-sk.svg)

### A) Routery po ceste – jedna sieť

Router pri okne v dome, ďalší v prístrešku, prípadne jeden vonku pod strieškou. Je to najlacnejšie a všetko ostane v jednej sieti.

- **Hodí sa:** keď je medzi budovami priama viditeľnosť a vzdialenosť je do niekoľkých desiatok metrov.
- **Pozor:** každý router v reťazi musí mať stále prúd. Vonkajšie routery musia vydržať vlhkosť a mráz.
- **Tip:** koordinátor alebo router s externou anténou (napríklad SLZB-06 v režime routera, napájaný cez PoE) dosiahne ďalej ako žiarovka.

### B) Druhý koordinátor – druhá sieť cez LAN

Do prístrešku natiahneš sieťový kábel (alebo použiješ Wi-Fi most) a dáš tam **samostatný koordinátor**. Vznikne druhá, úplne nezávislá Zigbee sieť, ktorá sa do Home Assistanta dostane cez sieť.

- **Hodí sa:** keď je v prístrešku viac Zigbee zariadení alebo keď medzi budovami nie je viditeľnosť.
- **Ako:** v Zigbee2MQTT jeden koordinátor = jedna inštancia. Druhá inštancia potrebuje vlastný `base_topic` a vlastný priečinok s dátami (`data_path`). Doplnok v Home Assistante sa dá nainštalovať len raz, takže druhá inštancia beží napríklad v Dockeri alebo v LXC kontajneri na Proxmoxe. ZHA dva koordinátory nezvláda.
- **Pozor:** dve siete = dve zálohy, dve aktualizácie a druhý Zigbee kanál, ktorý tiež nesmie kolidovať s Wi-Fi.

### C) Bez Zigbee – Wi-Fi cez most (ako to mám ja)

Vzdialený prístrešok so smart zariadeniami mám aj ja – ide o spoločný prístrešok kúsok od domu. Zigbee tam **nemám vôbec**. Prepojený je **Wi-Fi mostom Ubiquiti NanoStation locoM2** a všetko, čo tam beží, sú Wi-Fi zariadenia.

Aj most je Wi-Fi na 2,4 GHz, takže platia rovnaké pravidlá. Môj vysiela na kanáli **11** so šírkou 20 MHz – nie na 1, kde je Zigbee. Je na streche a smerová anténa mieri **preč od domu** k prístrešku, takže dovnútra skoro nesvieti.

- **Hodí sa:** keď je tam pár zariadení napájaných z 230 V (relé, meranie, kamera). Wi-Fi zariadenie nepotrebuje mesh ani routery.
- **Nehodí sa:** pre batériové senzory – Wi-Fi batériu vyčerpá rýchlo.

:::info Toto si ešte vyskúšam
S možnosťami A a B nemám vlastnú skúsenosť. Mám SLZB-06M, ktoré dnes slúži ako Thread router pre Matter – na pokus ho viem prepnúť do režimu Zigbee routera alebo druhého koordinátora. Ak ťa to zaujíma, napíš mi na ahoj@tinkermyhome.com – výsledok doplním sem.
:::

### A čo Z-Wave?

Z-Wave beží v Európe na **868 MHz**, takže sa s Wi-Fi ani Zigbee nebije. Na väčšie vzdialenosti a cez steny je na tom lepšie. Funguje tiež ako mesh – routery sú zariadenia napájané zo siete, batériové zariadenia nie.

Mám aj Z-Wave sieť – **23 zariadení**, väčšina napájaná trvalo, takže väčšina z nich zároveň robí router. Beží na rovnakom SLZB-MRW10U ako Zigbee.

![Mapa Z-Wave siete zo Z-Wave JS UI](/img/clanky/siet-zwave-mapa.jpg)
*Moja Z-Wave sieť v Z-Wave JS UI (názvy zariadení som odstránil). Fialová hviezda je kontrolér, okolo neho zariadenia. Väčšina komunikuje s kontrolérom priamo, niektoré cez suseda.*

Úprimne: dnes by som Z-Wave už asi nekupoval. Zariadenia sú drahšie a výber menší. Tie, ktoré mám, ale fungujú.

## Na čo si dať pozor

- **Wi-Fi kanál na Auto** vie v noci preskočiť na kanál, kde máš Zigbee. Nastav ho ručne.
- **Nezabudni na ďalšie 2,4 GHz zariadenia** – Wi-Fi most, extender či druhý router. Aj tie musia byť mimo Zigbee kanála.
- **Zmena Zigbee kanála** znamená párovanie. Vyber ho na začiatku.
- **Žiarovka za vypínačom nie je router**, je to diera v sieti.
- **Zariadenia bez nulového vodiča sieť neposilnia**, aj keď sú na 230 V.
- **USB kľúč priamo v serveri** je najčastejšia príčina slabého dosahu – aspoň predlžovací kábel.
- **Mapa siete hneď po párovaní klame.** Posudzuj ju až na druhý deň.

## Jednou vetou

Wi-Fi drž na kanáloch 1/6/11 so šírkou 20 MHz, Zigbee daj tam, kde žiadna tvoja Wi-Fi nie je, koordinátor na kábel do stredu domu a ako routery počítaj len zariadenia, ktoré majú prúd vždy.

Máš doma vzdialenú budovu a riešil si ju inak? Napíš mi na **ahoj@tinkermyhome.com**.
