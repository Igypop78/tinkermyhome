---
id: network
title: A robust Wi-Fi and Zigbee network at home – channels, routers and the building at the end of the garden
description: How to build a reliable Wi-Fi and Zigbee network for a smart home – Wi-Fi channels 1/6/11, a Zigbee channel that doesn't clash with them, a coordinator on a cable, routers in the mesh and three ways to reach a distant shed.
section: home
also: start
level: 2
date: 2026-12-17
slug: robust-wifi-and-zigbee-network
tldr: Wi-Fi and Zigbee both run on **2.4 GHz**, so they can get in each other's way. Keep Wi-Fi on channels **1, 6 or 11** at **20 MHz** and put Zigbee where none of your Wi-Fi is – on **15, 20, 25**, or like me on **11** with Wi-Fi channel 1 left empty. Don't plug the coordinator into the server's USB, put it on a cable. And Zigbee routers need power **all the time** – a bulb behind a wall switch breaks the network rather than strengthening it.
---

A robust Zigbee network and good Wi-Fi are the foundation the whole smart home stands on. When a sensor "disappears" now and then, an automation doesn't fire and you don't know why, the problem is usually not in Home Assistant but in the radios.

Our home today has **95 devices on the network** (74 on Wi-Fi, 21 wired) and **80 Zigbee devices**. It didn't work like this from day one – I had to set the Wi-Fi channels by hand and rewire one chandelier completely.

In this article I go through Wi-Fi, Zigbee and what to do when you want smart devices in a building the signal from the house can't reach.

:::info Who this article is for
If you are still deciding which standard to use, start with [Zigbee, WiFi, Z-Wave or Matter](/en/start-here/zigbee-wifi-zwave-matter/). Here I assume you already have Zigbee and Wi-Fi at home and want them to be reliable.
:::

## Why Wi-Fi and Zigbee affect each other

Both networks transmit in the same **2.4 GHz** band. A Wi-Fi channel is 20 MHz wide (or even 40 MHz if you don't prevent it), a Zigbee channel only 2 MHz. When Zigbee sits right under a Wi-Fi channel that is close and strong, Zigbee messages get lost and devices have to send them again.

It shows up quietly: a sensor reacts late, a button doesn't work once in a while, a device is "unavailable" for a few minutes. That's why you need to plan both networks together.

![Wi-Fi channels 1, 6, 11 and Zigbee channels 11 to 26 in the 2.4 GHz band](/img/clanky/siet-kanaly-wifi-zigbee-en.svg)
*Zigbee channels 15, 20 and 25 sit between Wi-Fi channels 1, 6 and 11. Wi-Fi 13 (allowed in Europe) also hits Zigbee 25.*

## Wi-Fi: two access points for 120 m²

Our house has two floors of roughly 60 m² each. A **UniFi U6 Pro** hangs on the ground floor and a **UniFi U6 Lite** upstairs. That covers the whole house. In the garden the signal is weaker, but I don't mind – there's nothing outside that needs fast Wi-Fi.

The whole network runs on a UniFi Cloud Gateway in the rack in our storage room (more in [My homelab](/en/my-home/homelab/)).

### Channels on 2.4 GHz

This is where most mistakes happen. The rules are simple:

- **Only channels 1, 6 or 11.** Only these three don't overlap at 20 MHz. Channel 3 or 9 interferes with two neighbours at once.
- **Always 20 MHz wide.** 40 MHz on 2.4 GHz takes up almost half the band and gives smart devices nothing anyway – Shelly and ESP don't need speed.
- **Each AP on a different channel.** Two APs on the same channel share airtime.
- **Fixed channels instead of Auto.** Auto can switch the channel overnight and then you're hunting for why Zigbee "has been acting up since yesterday". With manual settings you know where everything is.
- **Check your neighbours.** UniFi shows nearby networks (RF Scan). If a neighbour transmits strongly on channel 1, pick a different one.

In Europe channels up to 13 are allowed and some recommend a 1-5-9-13 plan. With Zigbee it's easier to stick to 1/6/11 – it leaves gaps for Zigbee.

### Channels on 5 GHz

There's much more room on 5 GHz and smart devices mostly don't use it (most Shelly and ESP devices are 2.4 GHz only). It's enough that each AP has a different channel that doesn't overlap with the other. 40 MHz (like I have) or 80 MHz is fine in a family house.

### Transmit power

Intuition says "max it out so the signal is everywhere". With several APs it's often the opposite:

- At maximum power a device "sticks" to a distant AP because it can still hear it – even though a closer one is right next to it. A phone copes, a Shelly behind a switch has no way of knowing.
- A strong AP on 2.4 GHz also interferes more with Zigbee.
- The usual recommendation: **2.4 GHz on low or medium power**, 5 GHz one step higher. UniFi also offers *Auto*, which is fine with a single AP.

If a device loses signal after you lower the power, it means the AP isn't where it should be – not that you need more power.

### A separate network for smart devices

At home I have four separate networks (VLANs): a **regular** one for computers and phones, **IoT** for smart devices, **cameras** and **guests**. IoT and guests each have their own Wi-Fi (SSID).

Benefits:

- You change the password on your regular Wi-Fi and 74 smart devices don't even notice.
- A cheap no-name device can't see your computer or NAS.
- The IoT Wi-Fi can be 2.4 GHz only – pairing some devices gets stuck when they see one network name on two bands.

:::me My setup
- **2 APs:** U6 Pro on the ground floor, U6 Lite upstairs, ~120 m² of floor space.
- **2.4 GHz:** ground floor channel **11**, upstairs channel **6**, both 20 MHz and **low** power. I don't use channel 1 – that one belongs to Zigbee (more below).
- **5 GHz:** ground floor channel **44**, upstairs channel **36**, both 40 MHz and **medium** power.
- **4 VLANs:** regular, IoT, cameras, guests. Separate Wi-Fi for IoT and for guests.
- **95 devices on the network**, 74 on Wi-Fi and 21 wired.
:::

## Zigbee coordinator: on a cable, not in USB

The coordinator is the "router" of the Zigbee network – the antenna through which Home Assistant talks to all Zigbee devices. If it's bad or badly placed, nothing else will help.

The most common mistake: a USB stick plugged straight into a mini PC or Raspberry Pi. USB 3 ports and drives radiate noise right around 2.4 GHz, and the server tends to sit in a cabinet, in a corner, next to the router. If you use USB, put the stick on an **extension cable** (ideally into a USB 2 port) so it's at least a metre away from the computer.

![ConBee II USB coordinator and SMLIGHT SLZB network coordinator](/img/clanky/siet-koordinatory-usb-vs-sietovy.jpg)
*Left: a classic USB coordinator (ConBee II). Right: an SMLIGHT network coordinator from the SLZB-MR series – external antennas and a socket for the network cable that also powers it (PoE). Manufacturer photos.*

My coordinator is **on a network cable**. Zigbee and Z-Wave are handled by an SMLIGHT **SLZB-MRW10U**, powered over **PoE** (power over the network cable). That has two benefits I also described in the homelab article:

1. **Remote restart.** When the coordinator acts up, I turn the switch port off and on. No need to walk to the storage room.
2. **It can be shared.** The coordinator isn't tied to one computer. When I had a backup copy of Home Assistant on another PC, it would have connected to the coordinator straight away if the main one failed.

And a third, less visible one: the cable can go anywhere. The coordinator doesn't have to sit by the server, it can be in the middle of the house where it has the best reach. In my case that happened naturally – the storage room with the rack is roughly in the middle of the house.

:::tip How to choose a coordinator
Pick one that both Zigbee2MQTT and ZHA support directly (for example SMLIGHT SLZB-06/06M, Sonoff ZBDongle, Home Assistant Connect). Older adapters like the ConBee II still work, but I'd go for a newer one. A network (Ethernet/PoE) coordinator costs more than a USB stick but saves you a lot of trouble.
:::

## A Zigbee channel that doesn't clash with Wi-Fi

Zigbee has 16 channels (11 to 26). With Wi-Fi on 1/6/11, these are the free spots:

| Wi-Fi channel | Zigbee channels it covers | Free Zigbee channels next to it |
|---|---|---|
| 1 | 11, 12, 13, 14 | 15 |
| 6 | 16, 17, 18, 19 | 15, 20 |
| 11 | 21, 22, 23, 24 | 20, 25 |
| 13 (EU) | 22 to 26 | – |

In practice:

- **Zigbee 15, 20 or 25.** These are also the "main" channels that even older devices support.
- **Watch the default.** A fresh Zigbee2MQTT install starts on channel **11** – right under Wi-Fi 1. ZHA starts on 15. Channel 11 isn't bad, but only if you don't use Wi-Fi 1 (neither you nor a nearby neighbour).
- **Channel 26** is free, but some devices don't work on it or transmit weaker. I wouldn't pick it.
- **The best channel is the one with no Wi-Fi above it.** With two APs on 1 and 6, Zigbee 25 is far from both. On 1 and 11, 20 fits. And if your Zigbee is already paired on 11, put the APs on 6 and 11 and skip channel 1 – that's my setup.

:::warn Pick the channel once and don't change it
You change a Wi-Fi channel with one click. Not a Zigbee channel – after a change some devices have to be paired again, in the worst case all of them. So pick the Zigbee channel first and fit Wi-Fi around it, not the other way round.
:::

:::me My setup
My Zigbee has been on channel **11** from the start – it's the Zigbee2MQTT default and I've never changed it. Instead I adapted the Wi-Fi: the access points transmit on **6 and 11**, and channel **1**, which would cover Zigbee, isn't used at all. Exactly by the rule – the Zigbee channel stays, Wi-Fi adapts.
:::

## Routers: what a Zigbee mesh network stands on

Zigbee is a **mesh network** – devices pass messages on, so the network reaches places the coordinator alone can't. That work is done by **routers**. Devices in a Zigbee network have three roles:

- **Coordinator** – one per network, it creates the network and holds its keys.
- **Router** – passes messages on for others. It needs power all the time.
- **End device** – only sends and receives its own messages. It's attached to one "parent" (a router or the coordinator) and talks through it.

![Zigbee mesh: coordinator, routers and end devices](/img/clanky/siet-zigbee-roly-en.svg)

The coordinator can only handle a limited number of end devices directly. With dozens of sensors and no routers the network gets stuck, even when everything is close. My ratio is **16 routers and 64 end devices** – and it works.

![Zigbee network map from Zigbee2MQTT](/img/clanky/siet-zigbee-mapa.jpg)
*My Zigbee network in Zigbee2MQTT (device names removed). The yellow dot is the coordinator, blue dots are routers, green ones end devices. A circle around a router shows its "children" – end devices that talk through it. Many sensors hang directly on the coordinator, the rest go through routers – bulbs, plugs and a few other devices. One of the routers is my ESP32 for water and gas metering.*

### What is usually a router

Mostly anything powered from the mains (or an adapter) without a battery:

- **smart bulbs** and LED strips,
- **smart plugs**,
- **relays and dimmers behind a wall switch** – if they have a neutral wire,
- mains-powered blind and curtain motors,
- **dedicated routers (repeaters)** – devices that do nothing else, for example the IKEA repeater or a USB stick with router firmware.

### What isn't a router

- **Battery devices** – door, motion, temperature and leak sensors, buttons. If they relayed messages for others, the battery would last days, not years.
- **Relays and switches without a neutral wire** (for example Sonoff ZBMINI-L2 or Aqara no-neutral switches). They're on mains, but only a small current flows through them via the light, so manufacturers build them as end devices. Some stay end devices even when you connect the neutral.
- **Some bulbs** – a manufacturer may decide a bulb won't be a router. You can't switch the role on or off; you'll see it in Zigbee2MQTT (the type column: *Router* / *EndDevice*).

### Bad and incompatible routers

Not every router is equal. Some relay messages poorly, others don't get along with specific devices:

- **Older Aqara and Xiaomi sensors** (first generation, Zigbee 1.2) are known to drop off when their parent is a router from certain brands. The Zigbee2MQTT and ZHA documentation mentions, for example, Ledvance/OSRAM, Sylvania, Centralite and Samsung SmartThings. Newer Aqara devices (Zigbee 3.0) do better.
- **Cheap routers from unknown brands** – quality varies. Some work for years, others "swallow" part of the messages.
- If a sensor keeps dropping off, check who its parent is. Moving or replacing that router often fixes it.

## The router that suddenly disappears

This is the most common mistake, and I made it too. A smart bulb is a router – but only while it has power. When you switch it off with a wall switch or a smart relay, it disappears from the network together with the path the nearby sensors had through it.

![Zigbee mesh – bulb as a router, powered and switched off](/img/clanky/ziarovka-mesh-en.svg)

The end device then has to find a new parent. Some manage in a few seconds, others only at their next report – and until then they're "unavailable". Older Aqara sensors sometimes don't find anyone and stay disconnected until you wake them with their button.

### My living room chandelier

In the living room I have a chandelier with Zigbee bulbs. Originally I only wanted Zigbee for brightness and colour – switching on and off was done by a **smart relay behind the wall switch**, which cut power to the bulbs.

It worked until I noticed that after switching off the chandelier **a few sensors started acting up** – they were unavailable for longer. The bulbs in the chandelier were their routers and disappeared when the relay switched off.

Today it's wired differently: **the bulbs have power 24/7** and the relay behind the switch is gone. It was replaced by a **Shelly i4** – an input module that doesn't switch anything, it just tells Home Assistant that someone pressed the switch. Home Assistant then turns the bulbs on or off over Zigbee.

To be honest about the downside: **when Home Assistant isn't running, the chandelier switch doesn't work** – the light stays as it was, on or off. If you want a fallback, use a smart relay with a detached input instead of the input module – when the hub is down, it switches the light by itself. Both wirings with diagrams are in [Smart bulb and wall switch](/en/start-here/smart-bulb-and-wall-switch/#4-bulb-always-powered-input-module).

### Bulbs as routers on purpose

Since then I use bulbs the other way round – **as routers on purpose**:

- **On the ground floor** there are always-powered bulbs that hold the network for the sensors around them.
- **By the front door** there are bulbs that boost the signal for the **outdoor buttons**. Without them the buttons outside would have nobody to send their message to.

The rule: a router only makes sense where it has power **always**. Don't count a bulb someone switches off at the wall as a router – it takes your network away exactly when you need it most.

## How to build a Zigbee network step by step

1. **Pick the channel** – ideally 15, 20 or 25, or one with no Wi-Fi above it – and fit Wi-Fi around it. Only then start pairing.
2. **Put the coordinator in a good spot** – away from the server and APs, ideally on a cable in the middle of the house.
3. **Routers first, battery devices later.** Pair plugs, always-powered bulbs and relays with a neutral first. Sensors after that.
4. **Pair where the device will live.** A battery sensor chooses its parent when it's paired. If you pair it next to the coordinator and carry it upstairs, it will cling to the old path for a while.
5. **Give the network time.** After adding routers the mesh settles over hours, not minutes. Judge the network map the next day.
6. **Don't cut power to routers.** No bulbs behind wall switches, no plugs in a power strip with a switch, no "energy-saving" automations that turn plugs off.
7. **Check the network map and LQI.** Zigbee2MQTT shows who's whose parent and how good the link is (LQI). The values are indicative – every manufacturer calculates them differently – but you'll spot a weak point on the map straight away.
8. **Update firmware carefully.** New firmware for the coordinator and routers (OTA in Zigbee2MQTT) can fix dropouts, but it's not risk-free – one of my SLZBs died after an update. Back up before updating the coordinator (step 9) and don't update on release day.
9. **Back up the coordinator.** Zigbee2MQTT keeps a network backup (`coordinator_backup.json`). When you replace the adapter, it saves you re-pairing everything.

## Zigbee over a longer distance: shed, garage, garden house

What if you want sensors in a building tens of metres from the house? Indoors Zigbee reaches a few metres per hop, outdoors with line of sight more – but a house wall, insulation or a metal gate stop it quickly.

First, an important point: **Zigbee doesn't travel over a network cable.** If you put an SLZB in router mode in the shed and power it over PoE, the cable only gives it power and management. The router still has to "hear" the rest of the network over the air. You can only link networks over a cable with a **separate coordinator** at the other end.

![Three ways to get smart devices into a distant building](/img/clanky/siet-vzdialeny-pristresok-en.svg)

### A) Routers along the way – one network

A router by a window in the house, another in the shed, maybe one outside under a canopy. It's the cheapest option and everything stays in one network.

- **Good for:** line of sight between the buildings and a distance of up to a few tens of metres.
- **Watch out:** every router in the chain needs constant power. Outdoor routers have to survive damp and frost.
- **Tip:** a coordinator or router with an external antenna (for example an SLZB-06 in router mode, powered over PoE) reaches further than a bulb.

### B) Second coordinator – a second network over LAN

You run a network cable to the shed (or use a Wi-Fi bridge) and put a **separate coordinator** there. That creates a second, completely independent Zigbee network that reaches Home Assistant over your LAN.

- **Good for:** more Zigbee devices in the shed or no line of sight between the buildings.
- **How:** in Zigbee2MQTT one coordinator = one instance. The second instance needs its own `base_topic` and its own data folder (`data_path`). The Home Assistant add-on can only be installed once, so the second instance runs, for example, in Docker or in an LXC container on Proxmox. ZHA can't handle two coordinators.
- **Watch out:** two networks = two backups, two sets of updates and a second Zigbee channel that also mustn't clash with Wi-Fi.

### C) No Zigbee – Wi-Fi over a bridge (my setup)

I have a distant shelter with smart devices too – a shared shelter a short way from the house. There's **no Zigbee there at all**. It's connected by a **Ubiquiti NanoStation locoM2 Wi-Fi bridge** and everything running there is Wi-Fi.

The bridge is also Wi-Fi on 2.4 GHz, so the same rules apply. Mine transmits on channel **11** at 20 MHz – not on 1, where Zigbee is. It sits on the roof and its directional antenna points **away from the house** towards the shelter, so it barely shines inside.

- **Good for:** a few mains-powered devices out there (relays, metering, a camera). A Wi-Fi device needs no mesh and no routers.
- **Not good for:** battery sensors – Wi-Fi drains batteries quickly.

:::info I still want to try this
I have no first-hand experience with options A and B. I have an SLZB-06M that currently works as a Thread router for Matter – I can switch it to Zigbee router or second coordinator mode for a test. If you're interested, write to me at ahoj@tinkermyhome.com – I'll add the result here.
:::

### What about Z-Wave?

In Europe Z-Wave runs on **868 MHz**, so it doesn't fight with Wi-Fi or Zigbee. It does better over longer distances and through walls. It's also a mesh – routers are mains-powered devices, battery devices aren't.

I have a Z-Wave network too – **23 devices**, most of them permanently powered, so most of them also act as routers. It runs on the same SLZB-MRW10U as Zigbee.

![Z-Wave network map from Z-Wave JS UI](/img/clanky/siet-zwave-mapa.jpg)
*My Z-Wave network in Z-Wave JS UI (device names removed). The purple star is the controller with the devices around it. Most talk to the controller directly, some through a neighbour.*

To be honest: I probably wouldn't buy Z-Wave today. Devices cost more and the choice is smaller. The ones I have work fine, though.

## What to watch out for

- **Wi-Fi channel on Auto** can jump overnight to the channel where your Zigbee is. Set it manually.
- **Don't forget other 2.4 GHz devices** – a Wi-Fi bridge, an extender or a second router. They also need to stay off the Zigbee channel.
- **Changing the Zigbee channel** means re-pairing. Pick it at the start.
- **A bulb behind a wall switch isn't a router**, it's a hole in the network.
- **No-neutral devices don't strengthen the network**, even though they're on mains.
- **A USB stick plugged straight into the server** is the most common cause of poor range – use at least an extension cable.
- **The network map lies right after pairing.** Judge it the next day.

## In one sentence

Keep Wi-Fi on channels 1/6/11 at 20 MHz, put Zigbee where none of your Wi-Fi is, the coordinator on a cable in the middle of the house, and only count devices that always have power as routers.

Do you have a distant building at home and solved it differently? Write to me at **ahoj@tinkermyhome.com**.
