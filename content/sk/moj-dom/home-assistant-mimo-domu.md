---
id: ha-remote-access
title: Home Assistant mimo domu – 5 ciest, riziká, ceny a návody
description: Ako sa dostať k Home Assistantu mimo domu – otvorený port, Home Assistant Link, Tailscale, WireGuard a Cloudflare tunel. Ceny, riziká, čo pri každej ceste uvidí cudzí človek a návody krok za krokom.
section: home
also: start
level: 2
date: 2026-12-24
slug: home-assistant-mimo-domu
cover: /img/clanky/titulky/home-assistant-mimo-domu.jpg
tldr: Home Assistant zvonku štandardne **nevidíš a je to dobre**. Ak ho mimo domu potrebuješ, najjednoduchší je platený **Home Assistant Link**, zadarmo **Tailscale** alebo **WireGuard**. **Cloudflare tunel** ide aj z cudzieho počítača, ale len s ochranou pred prihlásením. Otvorený port rovno do Home Assistanta nerob.
---

Nainštaluješ Home Assistant, dáš si ho do mobilu a všetko funguje. Potom odídeš z domu a nič. **Home Assistant mimo domu** nefunguje, lebo beží u teba doma, nie na cudzom serveri. Kým nespravíš niečo navyše, dostaneš sa k nemu len z domácej siete.

Nie je to chyba, ale výhoda. Automatizácie bežia aj bez teba. Prvá otázka preto znie, či prístup zvonku vôbec potrebuješ. Ak áno, tu je päť ciest a pri každej tá istá kontrola: **čo uvidí cudzí človek, keď príde k tvojim dverám?**

::youtube FXkc8zbLF6E Home Assistant mimo domu vo videu – päť ciest, čo pri každej uvidí cudzí človek, koľko stoja za 5 rokov a akú chybu som spravil s tunelom ja.
:::chapters
- 0:00 Toto uvidí cudzí človek
- 0:27 Prečo Home Assistant zvonku nevidíš
- 1:11 Čo hrozí, keď sa niekto dostane dnu #co-hrozi-ked-sa-niekto-dostane-dnu
- 2:02 Cesta 1: otvorený port #cesta-1-otvoreny-port
- 2:36 Prečo nestačí silné heslo #preco-nestaci-dobre-heslo
- 3:20 Cesta 2: Home Assistant Link #cesta-2-home-assistant-link
- 4:18 Cesta 3 a 4: Tailscale a WireGuard #cesta-3-tailscale
- 5:28 Cesta 5: Cloudflare tunel a moja chyba #cesta-5-cloudflare-tunel
- 6:15 Oprava: ďalšie dvere pred prihlásením #ochrana-kod-z-e-mailu-pred-prihlasenim
- 7:08 Porovnanie a ceny za 5 rokov #pat-ciest-vedla-seba
- 7:56 Ktorú cestu si vybrať #ktoru-by-som-vybral
- 8:51 Vyskúšaj, čo uvidí cudzí človek u teba #skuska-na-minutu-co-vidi-cudzi
:::

:::info Odkiaľ to viem
Nie som bezpečnostný expert. Doma používam **Cloudflare tunel** a **WireGuard**. Home Assistant Link, Tailscale a otvorený port opisujem podľa oficiálnej dokumentácie. Ceny sú z 24. 12. 2026.
:::

## Päť ciest vedľa seba

| Cesta | Cena | Čo uvidí cudzí človek | Cudzí počítač | Appka v mobile |
|---|---|---|---|---|
| Otvorený port | 0 €, niekde verejná IP | prihlásenie do HA | ✅ | ✅ |
| Home Assistant Link | 7,50 €/mes. alebo 75 €/rok | prihlásenie do HA, ak pozná adresu | ✅ | ✅ nastaví sa sama |
| Tailscale | 0 € pre domácnosť do 6 ľudí | nič | ❌ | ⚠️ len so zapnutou VPN |
| WireGuard | 0 €, niekde verejná IP | nič | ❌ | ⚠️ len so zapnutou VPN |
| Cloudflare tunel | doména, asi 10 €/rok | prihlásenie do HA | ✅ | ✅ |
| Cloudflare tunel s ochranou | doména, asi 10 €/rok | len stránku Cloudflare | ✅ s kódom z e-mailu | ✅ s certifikátom |

**Cudzí počítač** je taký, do ktorého si VPN nenainštaluješ.

**Verejná IP adresa** je adresa, na ktorú sa dá z internetu pripojiť priamo. Niektorí poskytovatelia ju nedávajú a delíš sa o jednu s ďalšími zákazníkmi (CGNAT). Vtedy otvorený port ani vlastný WireGuard nepôjde, ostatné cesty áno. Napríklad statická adresa u Telekomu stojí 4,03 € mesačne.

### Ktorú by som vybral

- **Nechcem to riešiť:** Home Assistant Link.
- **Stačí mi vlastný mobil a nechcem platiť:** Tailscale.
- **Môj router vie VPN a mám verejnú IP:** WireGuard na routeri.
- **Potrebujem aj cudzí počítač a trochu sa s tým pohrám:** Cloudflare tunel, vždy s ochranou.
- **Otvorený port rovno do Home Assistanta:** nie.

:::me Ako to mám ja
Mám **Cloudflare tunel** a popri ňom **WireGuard**. Tunel preto, že nemusím mať stále zapnutú VPN a dostanem sa domov aj z počítača, kde VPN rozbehať neviem.
:::

## Čo hrozí, keď sa niekto dostane dnu

Nejde len o to, že ti bude blikať svetlami:

1. **Pozerá sa.** Vidí, kedy si doma a kedy nie, kedy chodíš spať, a ak tam máš kamery, tak aj obraz z nich. Pre zlodeja je to hotový rozvrh.
2. **Ovláda.** Svetlá, kúrenie, zásuvky, a ak ich tam máš pripojené, tak aj alarm alebo zámky.
3. **Spravuje.** So správcovským účtom si vie doinštalovať vlastný program, dostať sa k uloženým prístupom do iných služieb a odtiaľ skúšať ďalšie zariadenia v tvojej sieti.

Preto maj správcovský účet len ty a ostatným daj bežný. Aj ten síce zariadenia ovláda, ale nastavenia nezmení.

:::warn Máš podozrenie, že je niekto dnu?
1. Vypni prístup zvonku.
2. V profile v časti **Zabezpečenie** odhlás všetky zariadenia a zmaž dlhodobé tokeny, ktoré nepoznáš.
3. Zmeň heslá všetkým účtom a zmaž účty, ktoré nepoznáš.
4. Ak mal správcovský účet, obnov zálohu spred útoku a zmeň aj heslá k službám, ktoré máš v Home Assistante pripojené.
:::

## Prečo nestačí dobré heslo

V roku 2023 našli v Home Assistante chybu, ktorá umožnila **obísť prihlásenie**. Bola tam od roku 2017 a týkala sa inštalácií so Supervisorom. Oprava prišla dotknutým automaticky a tvorcovia nepočuli o nikom, koho by cez ňu hackli. Heslo ani dvojfaktor by však nepomohli.

V decembri 2026 sa objavili ďalšie kritické chyby v knižnici, ktorú Home Assistant používa. Opravila ich verzia **2026.12.2**. Skontroluj si, či máš aspoň túto.

Preto je dobré mať pred prihlásením ešte jedny dvere, alebo prihlásenie na internet vôbec nedať.

## Než začneš: štyri veci pre každú cestu

1. **Aktualizuj** Home Assistant. Pri bezpečnostnej oprave nečakaj.
2. **Heslo**, ktoré nepoužívaš nikde inde.
3. **Dvojfaktor:** klikni na svoj profil, otvor **Zabezpečenie** a pri overovacej aplikácii zapni viacfaktorové overenie. Zapni ho pre každého, kto sa vie prihlásiť zvonku.
4. **Kto zvonku nepotrebuje, nech zvonku nemôže.** V nastavení používateľa zapni, že sa smie prihlásiť len z domácej siete.

## Cesta 1: otvorený port

Na routeri presmeruješ port z internetu priamo na Home Assistant. Zámerne sem návod nedávam. Prihlásenie je hneď na internete a bez vlastného šifrovania ide tvoje heslo cez internet čitateľne. Že samotný port nie je bezpečný, píše aj [dokumentácia Home Assistanta](https://www.home-assistant.io/docs/configuration/remote/).

:::warn Máš port otvorený z minulosti?
Pozri sa v routeri na presmerovanie portov (Port Forwarding). Ak tam je port 8123 alebo iný, ktorý vedie na Home Assistant, najprv si rozbehni inú cestu a potom ho zruš.
:::

## Cesta 2: Home Assistant Link

Oficiálna služba, do decembra 2026 sa volala **Home Assistant Cloud**. Stojí 7,50 € mesačne alebo 75 € ročne a 31 dní máš na skúšku.

1. V nastaveniach Home Assistanta otvor **Home Assistant Link** (v starších verziách Home Assistant Cloud) a vytvor si účet.
2. Zapni **vzdialený prístup**. Dostaneš vlastnú adresu.
3. Appka v mobile sa podľa výrobcu nastaví sama.

V cene je aj šifrovaná záloha mimo domu a prepojenie s Google a Alexou. Väčšina čistého zisku ide na vývoj Home Assistanta a ďalších otvorených projektov. Spojenie je podľa výrobcu šifrované až k tebe domov, takže doň nevidí ani on.

**Na čo myslieť:** kto pozná adresu, uvidí prihlásenie. Dvojfaktor je preto povinnosť. Pri decembrovej chybe výrobca starším verziám vzdialený prístup dočasne vypol, kým sa neaktualizovali.

## Cesta 3: Tailscale

VPN, pri ktorej na routeri nenastavuješ nič a nepotrebuješ ani verejnú IP. Pre domácnosť je zadarmo do 6 používateľov, počet zariadení nie je obmedzený.

1. Vytvor si účet na [tailscale.com](https://tailscale.com) a zapni v ňom dvojfaktor. Kto má tento účet, má cestu k tebe domov.
2. V Home Assistante otvor **Nastavenia → Aplikácie** (predtým Doplnky), nainštaluj **Tailscale** a spusti ho.
3. Otvor jeho webové rozhranie, prihlás sa a potvrď pripojenie.
4. V **Nastavenia → Systém → Sieť → HTTP server** zapni dôveru k `X-Forwarded-For` a medzi dôveryhodné proxy pridaj `127.0.0.1`. Home Assistant sa reštartuje.
5. V nastavení aplikácie Tailscale zapni zdieľanie cez **Serve**.
6. Nainštaluj Tailscale aj do mobilu a prihlás sa rovnakým účtom. Adresu nájdeš v administrácii Tailscale a vložíš ju do appky Home Assistanta ako externú.

:::warn Serve, nie Funnel
**Serve** sprístupní Home Assistant len tvojim zariadeniam. **Funnel** ho dá na verejný internet, a to tu nechceš.
:::

Podrobný postup s obrázkami majú [na blogu Tailscale](https://tailscale.com/blog/remotely-access-home-assistant).

## Cesta 4: WireGuard

Tiež VPN, ale prevádzkuješ ju sám a nepotrebuješ účet u nikoho ďalšieho. Najlepšie je, keď ju vie priamo tvoj router. Názvy v menu sa líšia podľa výrobcu, princíp je rovnaký:

1. Over si, že máš **verejnú IP adresu**. Ak sa mení, zapni na routeri dynamické DNS.
2. V nastaveniach routera nájdi **VPN server** a vytvor server typu **WireGuard**.
3. Pridaj klienta pre **každé zariadenie zvlášť**. Stratený telefón potom zrušíš bez toho, aby si menil ostatné.
4. V mobile nainštaluj aplikáciu WireGuard a načítaj QR kód alebo súbor s nastavením. Je v ňom kľúč k tvojej sieti, preto ho nikam neposielaj.
5. Vypni WiFi, zapni WireGuard a otvor Home Assistant na jeho **domácej** adrese.

**Na čo myslieť:** pri zapnutej VPN sa zvyčajne dostaneš k celej domácej sieti, nielen k Home Assistantu. Bez zapnutej VPN sa appka domov nepripojí a neaktualizuje sa ani poloha. To isté platí pre Tailscale.

## Cesta 5: Cloudflare tunel

Dom sa sám spojí s Cloudflare a ty si otvoríš vlastnú adresu v hociktorom prehliadači. Na routeri neotváraš nič a verejnú IP nepotrebuješ. Potrebuješ vlastnú doménu.

:::me Na čom som sa popálil
Router zavretý, hotovo. Aspoň som si to myslel. Tunel však schová router, **nie prihlásenie**. To bolo stále verejné. Preto ber ochranu nižšie ako súčasť návodu, nie ako doplnok.
:::

:::info Cloudflare musíš veriť
Šifrované spojenie sa u nich končí a nové pokračuje k tebe domov. Pri VPN takého prostredníka nemáš.
:::

### Tunel

1. Doménu pridaj do Cloudflare, aby spravoval jej DNS.
2. V Home Assistante nainštaluj aplikáciu [Cloudflared](https://github.com/homeassistant-apps/app-cloudflared). Zatiaľ ju nespúšťaj.
3. V **Nastavenia → Systém → Sieť → HTTP server** zapni dôveru k `X-Forwarded-For` a pridaj dôveryhodné proxy `172.30.33.0/24` a `fd0c:ac1e:2100::/48`. Potom Home Assistant reštartuj.
4. **Skôr než tunel spustíš**, nastav ochranu z ďalšej časti. Adresa tak nebude ani chvíľu otvorená.
5. Do nastavenia aplikácie zadaj svoju adresu, spusti ju a podľa odkazu v jej zázname sa prihlás do Cloudflare.

```yaml cloudflared.yaml
external_hostname: ha.example.com
```

### Ochrana: kód z e-mailu pred prihlásením

Volá sa **Cloudflare Access** a do 50 používateľov je zadarmo. V Cloudflare otvor **Zero Trust**:

1. **Integrations → Identity providers:** pridaj **One-time PIN**.
2. **Access controls → Applications:** vytvor aplikáciu typu **Self-hosted** pre adresu `ha.example.com`, bez cesty.
3. **Pravidlo:** akcia **Allow**, podmienka **Emails** a len tvoj e-mail. Nikdy nie *Everyone*.
4. **Session Duration:** 24 hodín alebo menej, ak používaš aj cudzí počítač.

Po uložení otvor adresu v anonymnom okne. Má sa ukázať stránka Cloudflare, nie Home Assistant. Zapni si dvojfaktor aj na e-maile, lebo je odteraz jedným z kľúčov.

### Výnimky pre polohu a Google

Niektoré služby kód z e-mailu zadať nevedia. V aplikácii Access ich pridáš cez **Public path overrides**:

| Cesta | Kedy ju potrebuješ |
|---|---|
| `/api/webhook/*` | poloha a senzory z mobilov, ktoré používajú túto adresu |
| `/api/google_assistant` a `/auth/token` | len ak máš Google prepojený ručne, bez Linku |

Nič širšie, napríklad `/api/*` alebo `/auth/*`, nepridávaj.

:::warn Webhook je sám sebe heslom
Kto pozná adresu webhooku, vie ho spustiť bez prihlásenia. Vo vlastných automatizáciách preto používaj dlhé náhodné ID, nie slovo, ktoré sa dá uhádnuť. Ak máš v Cloudflare blokovanie krajín, vzťahuje sa aj na tieto cesty a Google sa zvyčajne pripája zo zahraničia.
:::

### Appka v mobile: certifikát namiesto kódu

Po zapnutí Access mi web fungoval hneď, ale **appka prestala**. So stránkou, ktorá pýta kód, totiž nepočíta. Riešením je druhá adresa, na ktorej sa telefón preukáže certifikátom. Nainštaluješ ho raz a appka funguje ako predtým, aj bez VPN.

Poradie je dôležité: **najprv pravidlo, až potom adresa.**

**1. Certifikát.** Pri svojej doméne v Cloudflare otvor **SSL/TLS → Client Certificates**, daj **Add Certificate** a nechaj si vytvoriť kľúč aj certifikát. Ulož ich ako `telefon.key` a `telefon.pem`. Kľúč sa neskôr už nezobrazí. V časti **Hosts** pridaj `mobil.example.com`.

**2. Pravidlo.** V **Security → Security rules** vytvor vlastné pravidlo s akciou **Block**:

```text pravidlo-cloudflare.txt
(http.host eq "mobil.example.com" and not (starts_with(http.request.uri.path, "/api/webhook/") and len(http.request.uri.path) eq 77) and (not cf.tls_client_auth.cert_verified or cf.tls_client_auth.cert_revoked))
```

Slovami: kto nemá platný certifikát, neprejde. Výnimkou sú len 64-znakové webhooky, cez ktoré appka posiela polohu. Over si, že je pravidlo naozaj aktívne, Cloudflare si pýta ešte jedno potvrdenie.

**3. Adresa.** Až teraz pridaj druhú adresu do tunela a aplikáciu reštartuj:

```yaml cloudflared.yaml
external_hostname: ha.example.com
additional_hosts:
  - hostname: mobil.example.com
    service: http://homeassistant:8123
```

Port si over v **Nastavenia → Systém → Sieť**. Nové inštalácie Home Assistant OS od verzie 2026.8 používajú port 80.

**4. Súbor pre telefón.** Na počítači spoj kľúč a certifikát do jedného súboru. Príkaz si vypýta nové heslo, ktoré potom zadáš v telefóne:

```bash
openssl pkcs12 -export -inkey telefon.key -in telefon.pem -name "HA app" -keypbe PBE-SHA1-3DES -certpbe PBE-SHA1-3DES -macalg sha1 -out telefon.p12
```

**5. Inštalácia (Android).** Prenes `telefon.p12` do telefónu káblom, nie e-mailom. V nastaveniach vyhľadaj „certifikát“ a nainštaluj ho ako **certifikát pre VPN a aplikácie**.

**6. Appka.** V nastavení servera zmeň externú adresu na `https://mobil.example.com`. Keď sa appka opýta na certifikát, vyber „HA app“.

**7. Skúška.** Vypni WiFi aj VPN a otvor appku. Potom tú istú adresu otvor na telefóne bez certifikátu, má byť zablokovaná.

:::warn Appka hlási 403 alebo sa nevie pripojiť?
Vypni v Cloudflare **HTTP/3**: pri svojej doméne otvor **Speed → Settings → Protocol Optimization**. Appka cez HTTP/3 [nemusí certifikát poslať](https://github.com/home-assistant/android/issues/8211) a Cloudflare ju potom zablokuje. Mne prestala fungovať aj cez WireGuard a pomohlo práve toto. Web na tej istej doméne pôjde ďalej cez HTTP/2. Potom appku vynútene zastav, vymaž jej vyrovnávaciu pamäť (nie údaje) a otvor ju znova.
:::

Keď všetko funguje, súbory s kľúčom zmaž z počítača aj z telefónu. **Pri strate telefónu** zruš certifikát v Client Certificates (Revoke) a v Home Assistante odhlás jeho prihlásenie.

:::me Ako to mám ja
Vyskúšané na telefóne **Google Pixel 10 Pro**. Appka sa otvorí aj na mobilných dátach a bez VPN. Na iPhone som to neskúšal. Divák pod videom potvrdil, že mu to funguje aj na iPhone 16. Wear OS podľa dokumentácie nainštalovaný certifikát nepoužije.
:::

## Tip od diváka: Apple Home

Pod videom sa ozvala ešte jedna cesta. Ak máš doma iPhone a **HomePod alebo Apple TV**, Home Assistant vie cez integráciu [HomeKit Bridge](https://www.home-assistant.io/integrations/homekit/) poslať vybrané zariadenia do aplikácie Apple Domácnosť. Mimo domu ich potom ovládaš cez ňu, HomePod alebo Apple TV funguje ako [domáca centrála](https://support.apple.com/en-us/102557). Na routeri nič neotváraš a Home Assistant ostane zavretý doma.

- **Uvidíš len to, čo si vyberieš.** Nie celý Home Assistant s dashboardmi a nastaveniami.
- **Bez HomePodu alebo Apple TV to mimo domu nejde** a Android aplikáciu Domácnosť nemá.
- **Dvere sú tu tvoj účet Apple.** Maj na ňom silné heslo a dvojfaktorové overenie. Zámky a alarm pridaj, len ak ich zvonku naozaj potrebuješ.

Doma to nemám, píšem to podľa dokumentácie Home Assistanta a Apple.

## Skúška na minútu: čo vidí cudzí

1. Vypni na mobile WiFi aj VPN.
2. Otvor anonymné okno a zadaj svoju adresu.
3. Pozri sa, čo sa ukáže.

Ak vidíš prihlásenie do Home Assistanta, vidí ho každý, kto adresu pozná. Pri Linku je to normálne, pri tuneli ti chýba ochrana.

## Ako sa pripájaš ty?

:::poll ha-mimo-domu Ako sa pripájaš k Home Assistantu mimo domu?
- link: Home Assistant Link (Cloud)
- tailscale: Tailscale
- wireguard: WireGuard alebo iná VPN
- tunel: Cloudflare tunel
- port: Otvorený port
- nijako: Nijako, stačí mi doma
:::

## Jednou vetou

Vyber si cestu podľa toho, čo pri nej uvidí cudzí človek, a ak je to prihlásenie do Home Assistanta, postav pred neho ešte jedny dvere.

Na čom mi Home Assistant doma beží a ako ho zálohujem, nájdeš v článku [Môj homelab](/moj-dom/homelab/). Prečo má dom fungovať aj bez internetu, je v [zásadách, podľa ktorých staviam smart dom](/moj-dom/zasady-smart-domu/). A ak ešte len začínaš, pozri si [inštaláciu Home Assistanta](/zacni-tu/instalacia-home-assistanta/).
