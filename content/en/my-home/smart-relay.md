---
id: smart-relay
title: Smart relay behind the wall switch – types, wiring diagrams and everything I use it for
description: Why a smart relay behind the wall switch beats a smart bulb, which relay types exist (with or without neutral, power metering, double, dry contact), wiring diagrams and the 30 relays in my house.
section: home
also: start
level: 1
date: 2026-12-21
slug: smart-relay
cover: /img/clanky/titulky/smart-rele.jpg
tldr: A smart relay hides in the box behind your existing wall switch. The switch stays **a normal switch**, and the light works even when Home Assistant, WiFi or the internet is down. Four questions are enough to pick one – **do I have a neutral, do I want metering, one or two circuits, and am I switching 230 V or just "pressing a button"**. I have about **thirty** of them in the house and they are the backbone of my whole smart home.
---

I switched off Home Assistant completely. Walked to the wall switch, click – and the light came on as if nothing happened. That's thanks to a small box behind the switch: a **smart relay**.

Just like the [door sensor](/en/my-home/best-automations/), it is one of the basic building blocks of a smart home for me. Its backbone, really. In this article: why I prefer it to smart bulbs, which types exist and which to pick, wiring diagrams, what you can use it for and what I struggled with when fitting them.

::youtube zMybjCUtUZE Smart relays on video (Slovak, with an English audio track) – why the light works even without Home Assistant, which relay type to pick, what happened to my Shelly 2.5s and where I use about 30 relays at home.
:::chapters
- 0:00 I shut down Home Assistant, the light still works
- 0:31 The problem with smart bulbs #smart-relay-or-smart-bulb
- 0:51 What a smart relay behind the switch does #what-a-smart-relay-is
- 1:42 Why I still have smart bulbs too
- 2:43 Relays with and without a neutral wire #with-a-neutral-wire
- 3:32 Power metering and double relays #with-power-metering-pm
- 4:03 Dry contact relay: gate, garage, boiler #dry-contact-potential-free-relay
- 4:48 Dimmers and LED strips #dimmer
- 5:10 4 questions before you buy #how-to-choose-four-questions
- 5:22 Wi-Fi, Zigbee or Z-Wave? #wifi-zigbee-or-z-wave
- 7:08 30 relays in one house
- 7:30 Shelly 2.5: 5 out of 7 ended up in the bin #not-only-the-good-parts-shelly-2-5
- 7:55 The flat with no neutral wire #the-flat-no-neutral-at-the-switch
- 8:21 Why I use push buttons instead of switches #push-buttons-instead-of-rocker-switches
- 9:14 Blinds: what to plan ahead #shutters-plan-ahead
- 9:48 Everywhere you can use a relay #where-you-can-use-a-smart-relay
- 10:50 Summary and one warning #every-module-has-its-own-consumption
:::

## What a smart relay is

A **smart relay** is a small module that fits into the wall box behind a light switch. Inside it has a relay (an electrically operated switch), a radio (WiFi, Zigbee or Z-Wave) and an input for your existing switch. So the switch no longer switches the light directly – the relay does, and the relay listens to both the switch and Home Assistant.

There are many makers: Shelly, Fibaro, Sonoff, Aqara and more. The principle is the same for all of them.

## Smart relay or smart bulb?

When you start with a smart home, the easiest thing is to buy a smart bulb. Screw it in, pair it, done. But a bulb needs **power all the time**. All it takes is someone in the family or a guest flipping the switch, and the bulb drops out of your smart home. Automations stop and the app can't turn it on.

A smart relay turns this around. The switch stays as it was and the relay works on its own. When WiFi, the internet or Home Assistant goes down, you switch the light on as always.

![Smart bulb behind a regular switch vs. regular switch with a smart relay](/img/clanky/rele-porovnanie-en.svg)

| | Smart bulb | Smart relay behind the switch |
|---|---|---|
| Switch works without a hub | ✅, but then it drops off the network | ✅ |
| App control and automations | ⚠️ only while it has power | ✅ always |
| Light fitting | smart bulbs only | anything – chandelier, LED panel, plain bulb |
| Colour and colour temperature | ✅ | ❌ (dimming with a dimmer) |
| Installation | screw it in | into the box behind the switch, **230 V** |
| Logic inside the device | ❌ | ✅ timers, schedules, conditions (e.g. Shelly) |

One relay runs the whole chandelier. You don't have to replace five bulbs with five smart bulbs, and you can control any light source, smart or not. On top of that, some logic can live **right in the relay** – auto-off after a while, a schedule, simple conditions – so it runs even without a hub.

:::me How I have it
I do have smart bulbs too: in the kitchen, the living room, the hallway and outside by the entrance – where I want to change the colour or colour temperature. There is a relay behind those switches too, but it is **detached from the light**. The bulbs have power non-stop and the relay just sends a signal to Home Assistant, which turns them on or off. Why? The bulbs are **routers** in the Zigbee network; cut their power and the battery sensors have to find another route and go missing for a while. It's a deliberate trade-off – those lights don't work without Home Assistant. All 5 ways to wire a smart bulb, with diagrams, are in [Smart bulb and wall switch](/en/start-here/smart-bulb-and-wall-switch/).
:::

## Types of smart relays

There are countless modules on the market. You can sort them by four things: whether they need a neutral wire, whether they meter power, how many circuits they switch and what exactly they switch. In the diagrams **orange** is live L, **blue** is neutral N and **grey** is the switch signal.

### With a neutral wire

Most relays need both live **L** and neutral **N**, because the relay itself has to be powered all the time. The switch goes to the relay's input (**SW** in the diagram, S1 or SW1 elsewhere) and the light to output **O**. This is the most reliable wiring – if you have a neutral in the box behind the switch, go for this.

![Diagram: smart relay with a neutral wire behind the switch](/img/clanky/rele-s-nulakom-en.svg)

**Examples:** Shelly 1 Mini Gen3, Shelly 1PM Gen3, Sonoff ZBMINIR2 (Zigbee), Fibaro Single Switch (Z-Wave).

### Without a neutral wire

Older flats and houses often have just live and the light wire at the switch. That's what **no-neutral** relays and dimmers are for – they power themselves through the light. It works, but with LED bulbs the light may **flicker or glow faintly even when off**. Then you add a so-called **bypass** at the light fitting (a small module in parallel with the light).

![Diagram: no-neutral smart relay with a bypass at the light](/img/clanky/rele-bez-nulaku-en.svg)

**Examples:** Shelly 1L Gen3, Sonoff ZBMINI-L2, Fibaro Dimmer 2 (also works without a neutral).

:::me How I have it
I have a single no-neutral module – a **Fibaro Dimmer 2 in my study**. In the flat I solved the missing neutral in a completely different way, more on that below.
:::

### With power metering (PM)

Relays marked **PM** (power metering) measure what they switch. You see how much a light or appliance uses, or that the washing machine has finished. If you have [whole-house metering](/en/energy/start-with-energy-metering/), you can skip it – on lights you mostly don't need it.

### Single, double and for shutters

A double relay switches **two circuits from one box** – a double switch for two lights, for example. Most double relays also have a **shutter mode**: one output goes up, the other down, and the relay never switches both at once. The buttons by the window always work, even without Home Assistant, and in Home Assistant you get automations by sun, temperature or time.

![Diagram: double relay in shutter mode with up and down buttons](/img/clanky/rele-zaluzie-en.svg)

**Examples:** Shelly 2PM Gen4, Fibaro Roller Shutter 3, Aqara Dual Relay T2.

### Dry contact (potential-free) relay

A type many people don't know or aren't sure what it's for. A normal relay puts 230 V from its own supply on the output. A **dry contact relay** has its contact fully isolated from the supply – it just **joins two wires**, exactly as if you pressed a button.

![Diagram: dry contact relay switching the input of a gate controller](/img/clanky/rele-suchy-kontakt-en.svg)

That's why it can control other devices regardless of how they are powered: open a gate or a garage door, switch a boiler through its room-thermostat input, switch low voltage. Careful, not every relay has a dry contact – the Shelly 1 (Gen3 too) does, many other modules don't. Look for "potential-free" or "dry contact" and separate I and O terminals in the manual.

:::me How I have it
A **Shelly 1 Gen3** replaced the button for the shared gate of 10 houses – how it works is in [My best automations](/en/my-home/best-automations/#7-the-gate-opens-by-itself-on-arrival-and-when-i-shift-into-d). Before that I also used a Shelly 1 to control heating and watering.
:::

### Dimmer

A dimmer doesn't just switch on and off, it sets **brightness**. You get them for 230 V (dimmable bulbs and LED fittings), for **12 or 24 V** LED strips, or with a **0–10 V** output that controls, for example, fan speed.

### How to choose: four questions

| Question | If yes | If no |
|---|---|---|
| Is there a neutral in the box behind the switch? | relay with N (e.g. Shelly 1 Mini Gen3) | no-neutral relay (Shelly 1L Gen3) or the box above the switch |
| Do I want to meter power? | **PM** version | no metering needed |
| One or two circuits? | two circuits or shutters → **double** | single |
| Switching 230 V, or just "pressing a button"? | 230 V → normal relay | gate, garage, boiler → **dry contact** |

## WiFi, Zigbee or Z-Wave?

Just as important is how the relay talks. I compare the protocols in detail in [Zigbee, WiFi, Z-Wave or Matter](/en/start-here/zigbee-wifi-zwave-matter/); here is what matters for relays:

| | WiFi (Shelly) | Zigbee (Sonoff, Aqara) | Z-Wave (Fibaro) |
|---|---|---|---|
| Needs a gateway / coordinator | no | yes | yes |
| Own web interface in the relay | ✅ | ❌ | ❌ |
| Acts as a router, strengthens the mesh | – | ✅ | ✅ |
| Logic in the device (timers, scripts) | ✅ | partly | partly |
| Choice of modules today | largest | large | smaller, pricier |

**WiFi – Shelly.** No gateway needed, every relay has its own web interface and can be controlled directly by its IP address, so you can set it up without Home Assistant at all. And it's extremely compatible: Home Assistant, MQTT and other systems, even at the same time.

**Zigbee** needs a coordinator but has one advantage: a device that is always powered usually acts as a **router** and strengthens the signal for battery sensors. With relays you build a robust Zigbee network across the house – more in [Robust WiFi and Zigbee network](/en/my-home/robust-wifi-and-zigbee-network/).

**Z-Wave – Fibaro.** That's what I started with years ago, when the choice was limited. The modules are stable but pricier, and today I probably wouldn't buy them.

:::me How I have it
When I counted, I have about **thirty relays and dimmers in the walls**: **15 Fibaro on Z-Wave, 14 Shelly and 2 on Zigbee**. So even though I buy Shelly today, most of the house still runs on Z-Wave from when we moved in in 2016 – and some modules have run without a single problem for **ten years**. What works stays. Together with energy metering I have over 20 Shelly devices at home.

Fun fact: the new **Shelly 2PM Gen4** on my shutters can do Zigbee too. I run them over WiFi, though, because that way they expose more features in Home Assistant.
:::

## Where you can use a smart relay

Simply put, anything a switch or a button turns on today, a relay can turn on too. This is how mine are split by use:

| Use | How many | With what |
|---|---|---|
| Lights on/off | 10 | Fibaro FGS-222 (double), Shelly 1, Shelly Plus 1PM, Sonoff ZBMINI |
| Dimmed lights | 5 | Shelly Dimmer 2, Shelly Dimmer, Fibaro Dimmer 2 (no neutral) |
| LED strips | 1 + 16 channels | Shelly RGBW2 and Shelly LED channels – stairs, wardrobes, terrace |
| Shutters | 7 | Fibaro Roller Shutter 2 and 3, Shelly 2PM Gen4, Shelly 2.5 |
| Heating (valve actuators) | 5 | Fibaro and wiDom relays – one per room |
| Fans | 3 | bathroom extractor and carport fan via a Fibaro dimmer, convector via Shelly 0–10 V |
| Gate | 1 | Shelly 1 Gen3, dry contact |
| Boiler and garden | – | ESP32 with relays (12 in the garden) |

And the specific ideas that work for me:

- **Lights behind switches and shutters** – the basics that work without Home Assistant.
- **Room-by-room heating** – 230 V valve actuators via relays, the boiler is switched by another relay on an ESP. All of it in [Smart heating](/en/my-home/smart-heating/).
- **Fan speed of the floor convector** – a 0–10 V dimmer.
- **Bathroom extractor and the carport fan** – via a dimmer.
- **Garden** – an ESP with 12 relays runs watering, the pond filter and even feeding the fish. See [my ESP32 projects](/en/diy/esp32-my-projects/).
- **Wardrobe LEDs** – a door sensor switches a relay and the shelves light up.
- **Shared entrance gate** – via a dry contact.
- **Power cut alert** – a relay that drops out with the mains, with a door sensor on it.

More ideas I don't have at home: a garage door (dry contact, same as the gate), a water heater, a hot-water circulation pump, Christmas lights, a doorbell, a bathroom fan driven by humidity.

## What do you use smart relays for?

:::poll smart-rele-pouzitie What do you use smart relays for?
- svetla: Lights behind the switch
- zaluzie: Shutters and blinds
- kurenie: Heating, boiler, valve actuators
- brana: Gate or garage
- zahrada: Garden – watering, pool, pond
- spotrebice: Water heater, fan, other appliances
- nic: Nothing yet, still deciding
:::

I'll happily show the most interesting setups from the video comments and the poll in a future article.

## What I struggled with

### The flat: no neutral at the switch

In the flat where I started in 2013 there were only shallow boxes, and at the switch just live and the light wire. The fix wasn't hard: I didn't put the relay behind the switch but in the **junction box above it**, where the neutral was. The switch stayed where it was and the relay gets full power.

![Diagram: relay in the junction box above the switch, where both L and N are](/img/clanky/rele-byt-krabica-en.svg)

I learned from it in the house – during the renovation I asked for deeper boxes and a neutral at every switch.

### Push buttons instead of rocker switches

I replaced the rocker switches with **push buttons**. A relay works with a normal switch too, so it's not necessary. But a button has two advantages for me:

1. **Dimming.** Short press – the light comes on. Hold – it dims.
2. **A button never lies.** With a rocker switch, when you turn the light on from the app, the switch stays "down" while the light is on.

And honestly, I just like buttons more.

:::me How I have it
Originally I had **Legrand Valena** rocker switches. I added a spring so they would return, and turned them into push buttons. Today I have **Legrand Living Now** push buttons.
:::

### Shutters: plan ahead

For the shutters I planned relays **from the moment they were installed**. The buttons by the window always work, you don't have to look for a remote, and you still control them from Home Assistant. As a bonus, this came out **several hundred euros cheaper** than shutters with a remote control.

:::tip
If you're building or adding exterior shutters, have the electrician prepare **a neutral and a deeper box** at every button right away. Later it's much harder.
:::

### Not only the good parts: Shelly 2.5

I had **seven Shelly 2.5 and five of them died**. First they occasionally dropped off the network, then they **hissed** quietly behind the switch, until they stopped working altogether. It's a known capacitor issue in the community. In some places I went back to older Fibaro modules, elsewhere I put in new fourth-generation Shelly. Two of the 2.5s still work – and I'm sticking with Shelly.

:::warn If something hisses behind the switch, don't wait
Hissing, buzzing or a warm switch are signs that a module is on its way out. Switch off the breaker and replace it. More frequent network drop-outs are often the first symptom – so set up an alert for them (below).
:::

### Every module has its own consumption

It's small, but with dozens of modules it adds up. My empty flat draws **15 W** constantly – and that's with eight smart relays, a TV on standby, a router and a Raspberry Pi. More in [Start with energy metering](/en/energy/start-with-energy-metering/).

## For advanced users

### Alert when a relay drops off the network

With the Shelly 2.5, occasional drop-outs were the first symptom. This automation messages you when a relay has been unavailable for more than 10 minutes. Put your own relays in `entity_id`.

```yaml relay_unavailable_alert.yaml
alias: Relay – unavailable for more than 10 minutes
description: Warns when any relay drops off the network.
triggers:
  - trigger: state
    entity_id:
      - light.kitchen_counter
      - cover.kitchen_shutters
    to: unavailable
    for:
      minutes: 10
actions:
  - action: notify.notify
    data:
      title: Relay unavailable
      message: "{{ trigger.to_state.name }} has been offline for 10 minutes."
mode: queued
```

### Logic inside the relay (Shelly)

In the Shelly web interface (Gen2 and newer) each output has **Auto OFF** – the relay switches itself off after a set time, for example the pantry light after 10 minutes. **Schedules** switch the output on or off by time. Both work even when Home Assistant is down. For more complex logic, Shelly Gen2+ has **scripts**.

**Detached** input mode, where the switch only sends a signal to Home Assistant and the relay stays on, is explained in [Smart bulb and wall switch](/en/start-here/smart-bulb-and-wall-switch/).

:::warn 230 V is not a toy
There is 230 V behind the switch. Have the relay fitted by an electrician or someone qualified. The diagrams show the principle, not instructions for a specific module – always follow the maker's manual.
:::

## In one sentence

A smart relay behind the switch: the switch stays a switch, the light works without a hub and Home Assistant is a bonus on top – that's why it is **the backbone of my whole smart home**.

Why the house must work without Home Assistant is the first of the [6 rules I build my smart home by](/en/my-home/smart-home-rules/). And what all of it runs on is in [My homelab](/en/my-home/homelab/).
