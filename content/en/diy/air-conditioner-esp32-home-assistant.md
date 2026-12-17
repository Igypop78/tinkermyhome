---
id: ac-esp
cover: /img/clanky/titulky/klimatizacia.jpg
title: An air conditioner without WiFi in Home Assistant – how I revived an old Samsung with an ESP32
description: Your air conditioner has no WiFi, or the manufacturer dropped support? Your options, and a guide to how I connected a 2015 Samsung unit to Home Assistant locally with an ESP32 for under €30.
section: diy
also: home
level: 2
date: 2026-12-07
time: '18:00'
slug: air-conditioner-esp32-home-assistant
tldr: 'My 2015 Samsung air conditioner has a WiFi module, but the manufacturer stopped supporting it. I got it into Home Assistant **locally with an ESP32 (M5Stack) for under €30**, by connecting to the two wires the indoor and outdoor units use to talk to each other. I control power, mode, temperature and fan speed, and **the original remote still works**. It has been running like this for **about 3 years**.'
---

An air conditioner in Home Assistant doesn’t need WiFi or support from its manufacturer. If it has an infrared remote or communication terminals inside, there is usually a way to connect it **locally, without the cloud**.

I got here out of necessity. I have a **Samsung unit from 2015**. It does have a WiFi module, but Samsung stopped supporting it, so there is basically nothing I can do with it today. It still cools perfectly well. I didn’t want to replace it just because its “smart” part stopped working.

Then I found a solution with an ESP.

:::warn There is 230 V inside an air conditioner
This guide involves **taking the indoor unit apart**. The communication terminals sit right next to mains voltage.

- Before opening it, **switch off the air conditioner’s circuit breaker**. Turning it off with the remote is not enough.
- Check with a tester that the terminals really are dead, and wait a few minutes for the capacitors to discharge.
- If the unit is under warranty, opening it may void it.
- If you are not sure, call an electrician or an air conditioning technician.
:::

:::me How I have it
**Air conditioner:** Samsung AR7000 split, model AR18HSSDBWKNEU. When it cools, I leave the doors open and it cools the whole house (120 m²). I don’t use it for heating.

**ESP:** M5Stack Atom Lite with the Atomic RS485 Base. I first wanted to use my own power supply, but then found that the unit provides **12 V**, so I power it from there. Under €30 in total, running for about 3 years.
:::

## Your options when the air conditioner has no WiFi

| Solution | How it works | Pros | Cons |
|---|---|---|---|
| **Infrared transmitter** | Pretends to be the remote | cheap, nothing to take apart | HA doesn’t know whether the unit really got the command |
| **ESP on the unit’s bus** | Connects to the wires inside | HA knows the real state, even after using the remote | you have to open the unit, depends on the brand |

Try an **infrared transmitter** if you don’t want to take anything apart or you rent. ESPHome has a ready-made [IR Remote Climate](https://esphome.io/components/climate/climate_ir/) component for many brands. It is one-way, though: HA only **assumes** the unit is doing what it was last told.

An **ESP on the bus** is more reliable, and that is what this guide covers. Search for “ESPHome” plus your brand. For [Midea](https://esphome.io/components/climate/midea/) units, for example (some Electrolux, Comfee and Carrier models use the same protocol), the component is built into ESPHome. The wiring differs for every brand.

:::warn A smart plug is not a solution
Don’t stop a running air conditioner by cutting its power. The compressor and fans should wind down in a controlled way, and when power returns the unit may not start in the state you expect.
:::

The rest of this article is about **Samsung**.

## How it works on a Samsung

The indoor and outdoor units talk to each other over two wires, on terminals marked **F1 and F2**. It is an industrial **RS485** bus. The ESP joins as a third participant: it listens to what the units say and can send its own commands.

Samsung has two “languages”:

- **NASA** – newer and more capable,
- **NonNASA** – older and simpler. My unit uses this one.

The translation is done by the community component [ESPHome Samsung HVAC](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus), which speaks both.

:::tip Before you buy anything
Check that your unit has **F1/F2** terminals. Without them this solution won’t work. You can look up the protocol for your model in the [component authors’ tool](https://docs.samsung-hvac.aran.net.tr/wiki/model-checker/).
:::

## What you need

- **M5Stack Atom Lite** – a small ESP32 in a case.
- **M5Stack Atomic RS485 Base** – a board that slides onto it and speaks RS485.
- **Thin wires**, a screwdriver, a voltage tester and a multimeter.
- **A 230 V → 5 V power supply**, only if your unit has no 12 V available.

![M5Stack Atom Lite with the RS485 board – the label shows terminals B, A, DC 12V and G](/img/clanky/klima-m5stack.jpg)

*M5Stack Atom Lite with the RS485 board. The label shows terminals B, A, DC 12V and G, plus the pins used in the code (RX 22, TX 19). Photo: M5Stack*

It cost me **under €30** in total.

## Wiring

The bus is always wired the same way: **F1 → A, F2 → B**. The only difference is where the M5Stack gets its power. Pick **one** option, never both at once.

### Option A: 12 V straight from the unit (how I have it)

If your unit provides 12 V, use it. You need no power supply and no work on 230 V, and the RS485 board is designed for 12 V.

![Diagram A: F1 to A, F2 to B, +12 V from the unit to DC and GND to G on the RS485 board, connected to Home Assistant over WiFi](/img/clanky/klima-esp-zapojenie-12v-en.svg)

| Air conditioner | RS485 board |
|---|---|
| **F1** | **A** |
| **F2** | **B** |
| **+12 V** (often terminal V1) | **DC** |
| **GND** (often terminal V2) | **G** |

:::warn First confirm it really is 12 V
On some Samsungs these are the **V1/V2** terminals, on others a connector on the board. Find the pins in the service manual for your model and confirm **with a multimeter that there is 12 V DC and which side is positive**. The unit is live while you measure and 230 V is right next to it, so leave this to someone who knows how. Reversed polarity or a different voltage can destroy both the M5Stack and the unit’s board.
:::

### Option B: a separate 5 V supply

If you can’t find 12 V, power the M5Stack from an **enclosed 230 V → 5 V supply** connected to terminals L and N.

![Diagram B: F1 to A, F2 to B, a 5 V supply on terminals L and N (230 V) powers the M5Stack, connected to Home Assistant over WiFi](/img/clanky/klima-esp-zapojenie-en.svg)

:::warn Better leave the 230 V supply to an electrician
Here you are connecting **mains voltage**. Use a ready-made enclosed, CE-marked supply (1 A is plenty), not a bare board, and place it where water from the evaporator can’t drip on it. Connect it where 230 V is **always** present: on some units the outdoor unit’s supply is switched and the ESP would go off with it.
:::

### Steps

1. **Flash the ESP on your desk first** over USB (code below). Later changes go over WiFi; once it is in the unit, don’t connect USB to a computer.
2. **Switch off the breaker** and check that the terminals are dead.
3. **Open the indoor unit** and find terminals F1 and F2. The order in the diagrams is illustrative, follow the markings on your unit.
4. **Add the new wires to the existing ones** and connect them to **A and B**. Leave the originals in place, or the units will stop talking to each other.
5. Connect the **power** following option A or B.
6. Keep the wires away from mains wires and moving parts, and check that there is no bare wire anywhere.
7. **Close the unit** and only then switch the breaker on.

## ESPHome code

Getting code onto an ESP is covered briefly in the [ESP32 article](/en/diy/esp32-my-projects/). I used the component authors’ example and kept only what works on my unit.

```yaml samsung-ac.yaml
esphome:
  name: samsung-ac
  friendly_name: Samsung AC
  comment: Samsung air conditioner control over the F1/F2 bus

esp32:
  board: m5stack-atom

logger:
  logs:
    component: ERROR        # hides the "component took a long time" messages

api:
  encryption:
    key: !secret ac_api_key

ota:
  - platform: esphome
    password: !secret ac_ota_password

wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password
  ap:
    ssid: "AC ESP"
    password: !secret ap_password

captive_portal:

# Optional: control from a browser even without Home Assistant
web_server:
  port: 80
  auth:
    username: !secret web_user
    password: !secret web_password

# Communication with the RS485 board
uart:
  tx_pin: GPIO19            # Atomic RS485 Base (GPIO26 for Tail485)
  rx_pin: GPIO22            # Atomic RS485 Base (GPIO32 for Tail485)
  baud_rate: 9600           # some older units use 2400
  parity: EVEN

external_components:
  - source: github://omerfaruk-aran/esphome_samsung_hvac_bus@main
    components: [samsung_ac]

samsung_ac:
  non_nasa_keepalive: true  # keeps an older (NonNASA) unit from "falling asleep" when idle

  devices:                  # on the first run use just: devices: []
    - address: "00"         # indoor unit address from the log
      capabilities:
        horizontal_swing: true   # vertical swing doesn't work for me
      climate:
        name: "AC"
```

And in `secrets.yaml`:

```yaml secrets.yaml
wifi_ssid: "YourNetworkName"
wifi_password: "WiFiPassword"
ap_password: "FallbackWiFiPassword"
ac_api_key: "KeyGeneratedByESPHome"
ac_ota_password: "UpdatePassword"
web_user: "BrowserUsername"
web_password: "BrowserPassword"
```

### First run: find your unit’s address

1. Flash the code with an empty list, `devices: []`.
2. Once wired, turn the air conditioner on, open the **log** in ESPHome and wait about a minute.
3. Look for **Discovered devices**. My indoor unit is **00**, the outdoor one **c8**. Newer (NASA) units have addresses like `20.00.00`.
4. Add the indoor unit’s address to the code and flash it again, this time over WiFi.

### If nothing shows up in the log

- **Swap the F1 and F2 wires.**
- Try **`baud_rate: 2400`** instead of 9600.
- Check that the wires are tight and that you are on **F1/F2**, not on the wall controller terminals.

## What works for me and what doesn’t

| Feature | My 2015 unit |
|---|---|
| On and off | ✅ |
| Mode: cool, heat, fan, auto | ✅ |
| Target temperature | ✅ |
| Fan speed | ✅ |
| Original infrared remote | ✅ no limitations |
| Horizontal swing | ✅ |
| Vertical swing | ❌ |
| Quiet, Fast, Sleep and Eco modes | ❌ |
| Automatic cleaning | ❌ (solved differently, below) |
| Consumption, outdoor temperature, error codes | ❌ |

A newer unit with the NASA protocol may give you more. The basics are all I need: they are exactly the buttons I pressed on the remote before.

## A replacement for automatic cleaning

After cooling, the indoor unit stays damp, and damp means mould and smell. That is why air conditioners often have a function that dries it after switching off. It doesn’t work for me over the ESP, so an automation does it: I turn the unit off with a button in HA, **only the fan runs for 10 minutes** and then it switches off.

First create a **Button** helper in HA (mine is `input_button.auto_clean_off`) and put it on your dashboard. Then add the automation:

```yaml ac-cleaning.yaml
alias: Air conditioner – automatic cleaning
mode: single
triggers:
  - trigger: state
    entity_id: input_button.auto_clean_off
actions:
  - action: climate.set_hvac_mode
    target:
      entity_id: climate.samsung_ac_ac   # change to your unit
    data:
      hvac_mode: fan_only
  - delay:
      minutes: 10
  - action: climate.set_hvac_mode
    target:
      entity_id: climate.samsung_ac_ac
    data:
      hvac_mode: "off"
```

It only applies when you use this button. If you switch off with the remote, the unit stops right away. And if you start cooling again during those 10 minutes, the automation will still switch it off at the end.

## The result

For **about €30** I have an air conditioner the manufacturer wrote off running in Home Assistant. Locally, without the cloud, and the remote still works. If the ESP ever dies, the unit carries on as before.

It is also a good reason why I [avoid the cloud where I can](/en/my-home/smart-home-rules/#5-avoid-the-cloud-where-you-can), and why it pays to check for local control when [buying a new appliance](/en/start-here/smart-appliances/).

Have you connected a different brand this way? [Get in touch](/en/about/) and I’ll gladly add what works.
