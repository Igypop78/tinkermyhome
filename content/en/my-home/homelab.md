---
id: homelab
cover: /img/clanky/titulky/homelab.jpg
title: My homelab – what it is made of and why
description: A smart home homelab in a small rack in the pantry – Home Assistant on Proxmox, Frigate with a Coral, PoE radios, power from a 12 V battery, backups on a second computer, all for ~80 W.
section: home
also: diy
level: 2
date: 2026-11-29
time: '19:00'
slug: homelab
tldr: Our whole smart home – **311 devices**, a battery that sells on the spot market, cameras and a wall display – runs from **one small cabinet in the pantry**. At its heart is a mini PC with **Proxmox**, a second (older) mini PC does the backups, the radios sit on network cables and the whole rack runs from a **12 V battery**, so a power cut doesn't stop it. The whole rack draws **~80 W**.
---

My homelab is a small cabinet in the pantry that runs our entire smart home. Home Assistant on Proxmox, cameras with person detection, ad blocking, a NAS for the family, a display on the wall – and the whole thing draws about **80 watts**.

A homelab is simply a few computers and network devices at home on which you run your own services instead of the cloud. Mine didn't start as a hobby for its own sake, but as the place where the smart home has to run **24 hours a day**. A server has been running in our house like this for almost ten years.

In this article I'll show what it's made of, why there are **two** computers in the cabinet, how power works during an outage – and how I once accidentally deleted my whole Home Assistant.

::youtube oyJhguYZ1jA The whole homelab in the video (in Slovak) – the rack in the pantry, Proxmox, PoE radios, what happens during a power cut and the day my whole Home Assistant disappeared.
:::chapters
- 0:00 The whole house on one mini PC
- 0:29 I gave up twice #how-it-grew-ten-years-and-five-rebuilds
- 1:12 One computer, several virtual ones #home-assistant-on-proxmox-one-computer-eight-machines
- 2:01 Everything running in 16 GB of RAM #how-busy-it-is
- 4:17 Antennas on a cable, not in USB #radios-on-a-cable-not-in-usb
- 5:45 Outage? Two batteries have to fail #what-happens-when-the-power-goes-out
- 7:21 Two mistakes and one rule about backups #the-day-my-whole-home-assistant-disappeared
- 8:36 What I would do differently today #what-i-d-do-differently-today
- 9:54 What does yours run on?
:::

:::info Just starting?
This isn't a first-install guide. If you're new to Home Assistant, leave Proxmox for later and start on a dedicated device → [Installing Home Assistant](/en/start-here/installing-home-assistant/).
:::

## How it grew: ten years and five rebuilds

I've been doing smart home since 2013 – first Fibaro, then Homey, Hubitat and since 2022 Home Assistant (the whole story is in [my smart home journey](/en/my-home/my-smart-home-journey/)). Along the way I **gave up on Home Assistant twice** and a Raspberry Pi spent about a year in a drawer.

![Raspberry Pi in a drawer among cables and old phones](/img/clanky/homelab-rpi-ilustracia.jpg)
*Illustrative photo (AI-generated) – this is roughly what that drawer looked like.*

The rack in the pantry has been with us since we moved in in 2016. Since then I've rebuilt it about **five times**: I replaced the mini PC, swapped the router and switch twice until UniFi arrived (more expensive, but worth it), then a bigger rack and finally a cable clean-up.

![The rack over the years: when we moved in in 2016, with the Fibaro HC2 and in the new cabinet with the old mini PC](/img/clanky/homelab-rack-historia.jpg)
*From the left: the rack when we moved in (things stacked on top), the Fibaro days (the silver box is the Home Center 2) and the bigger cabinet with the old mini PC.*

On the third attempt I got Home Assistant running – first on the same **Raspberry Pi** that had been sitting in the drawer. First the SD card gave me trouble, so I switched to an NVMe drive. But with frequent changes and tweaks to Home Assistant, the Raspberry Pi got slow and restarts took a very long time. So I moved to a refurbished **HP EliteDesk 800 G2** with a 6th-gen i5. Small, quiet, and it ran the whole house for years. It's still here today, but it does something more important – **it guards the new one** (more on that under backups). And the Raspberry Pi? Today it runs in our flat, where it only has to look after a few dozen devices.

## What it's made of today

![Today's rack in the pantry with UniFi and the mini PC](/img/clanky/homelab-rack-dnes.jpg)

| What | What it's for |
|---|---|
| **HP Elite Mini 600 G9** (i5-12500T, 16 GB RAM, 1 TB NVMe + 2 TB SSD) | production server with Proxmox – everything runs on it |
| **HP EliteDesk 800 G2** (i5-6500T) | Proxmox Backup Server – backups |
| **UniFi Cloud Gateway** + 2 × PoE switch | router and network for the whole house, PoE also powers 3 cameras |
| **SLZB-MRW10U** | Zigbee + Z-Wave over a network cable (PoE) |
| **SLZB-06M** | Matter, also over PoE |
| **Google Coral USB** | object detection on the cameras |
| **12 V battery** (4 × 105 Ah LiFePO4) + **Victron Blue Smart IP67 12/17** | power for the whole rack, even during an outage |
| **DIY converter box** | 5 V, 19 V and 54 V from the 12 V battery |
| **2 × ESP32** | mini PC "killswitch"; LED frame and room temperatures |

Bluetooth is brought in by small ESP32 boards around the house (BT proxy), everything else goes over WiFi or LAN.

![Detail: UniFi Cloud Gateway with the HP Elite Mini below](/img/clanky/homelab-rack-detail.jpg)

## Home Assistant on Proxmox: one computer, eight machines

![The old HP EliteDesk 800 G2 and the new HP Elite Mini 600 G9](/img/clanky/homelab-pc-stary-novy.jpg)
*Top: the old EliteDesk 800 G2 (backups today), bottom: the new Elite Mini 600 G9.*

The production mini PC runs **Proxmox VE 9**. It's a system that turns one computer into several virtual ones:

- A **virtual machine (VM)** is a whole computer with its own operating system.
- A **container (LXC)** is a lighter "box" that borrows the kernel from the host. It uses less memory, but not everything fits into one.

Home Assistant runs as a **virtual machine**. That way it's the full Home Assistant OS with all add-ons, and before any bigger change I can back up the whole machine with one click. It lives on the NVMe drive.

| Machine | Type | What it does |
|---|---|---|
| **HomeAssistant** | VM | the live Home Assistant – 311 devices, just under 2000 entities |
| **HomeAssistantTest** | VM | a test HA for experiments I don't want to run live; usually off |
| **Kiosk** | VM | draws the [display on the wall](/en/my-home/wall-dashboard/) – the cable runs from the rack through the wall to the living room |
| **Frigate** | LXC | cameras with person, car and animal detection |
| **Energy archive** | LXC | my own tool – backs up energy data and sends live numbers to this website every 5 minutes |
| **TeslaMate** | LXC | a logbook for the car – trips, charging, consumption |
| **AdGuard** | LXC | blocks ads and tracking across the home network, with nothing to install on devices |
| **Heimdall** | LXC | a start page with links to everything else |

And then there's the **NAS** – it runs directly on Proxmox (disks in ZFS) and holds the whole family's files.

### Coral: detection without loading the CPU

![Google Coral USB in front of the mini PC](/img/clanky/homelab-coral.jpg)

Frigate handles three cameras and the detection is done by a **Coral** – a small USB stick from Google. There's no storage inside, but a chip that can only do one thing: AI for image recognition. But it does it fast and for a few watts. The CPU doesn't even break a sweat.

### How busy it is

With all of that running, the CPU idles at **2–3 %**. Memory use is **10.8 of 14.9 GiB** – the only thing I'd buy more of today. And the last reboot was **68 days** ago (as of 28 Nov 2026).

:::me How I have it
Eight machines on one mini PC and the CPU is bored. The computer itself draws **10–20 W**. The only thing that actually runs low in the homelab is memory – if I added anything today, it would be RAM.
:::

## Radios on a cable, not in USB

![SLZB-MRW10U and SLZB-06M antennas with an RJ45 port](/img/clanky/homelab-slzb.jpg)
*Left the SLZB-MRW10U (Zigbee + Z-Wave, two antennas), right the SLZB-06M (Matter). Each is powered and connected by a single network cable.*

Zigbee and Z-Wave don't come from a USB stick in the computer, but from an **SLZB-MRW10U** – one box for both networks, connected with a single cable over **PoE** (power over the network cable). Matter has its own **SLZB-06M**, also over PoE. (If you're not sure how these networks differ, see [Zigbee, WiFi, Z-Wave or Matter](/en/start-here/zigbee-wifi-zwave-matter/).)

Why not USB? Two reasons:

1. **Remote restart.** When a radio acts up, I switch its port on the switch off and on. No trip to the pantry.
2. **A radio on the network can be shared.** I had a backup computer with a copy of Home Assistant. If the live one went down, I'd start the backup and it would connect to the radios right away. With a USB stick plugged into one computer that wouldn't work.

## Power: the whole rack runs on 12 V

The rack isn't powered from a wall socket. **It all runs on 12 volts** from its own small battery – and that's probably the most DIY part of the whole homelab.

:::warn A home-built battery is not a toy
A LiFePO4 battery without a proper **BMS**, without a **fuse right at the battery** and without a **charger with a LiFePO4 profile** is a fire risk. Below I show how I have it – it's not a guide to copy. **If you're not sure, buy a ready-made UPS.**
:::

![Home-built 12 V battery with BMS and a Victron Blue Smart charger](/img/clanky/homelab-bateria-victron.jpg)
*Left: a battery of four 105 Ah LiFePO4 cells with a Jiabaida BMS and Bluetooth module, right: a Victron Blue Smart IP67 12/17 charger.*

**Battery:** four 105 Ah LiFePO4 cells (4S, ~12.8 V) with their own **Jiabaida 4S 20 A BMS** and a Bluetooth module. It's wired **in parallel with a Victron Blue Smart IP67 12/17 charger**, which acts as the power supply for the whole rack. I keep the battery at **14 V**.

**Bus:** from the battery, 12 V goes to a simple bus made of lever connectors. The router, ventilation, rack lighting and the DIY box are powered straight from it.

![12 V bus made of lever connectors in the rack](/img/clanky/homelab-zbernica.jpg)

**DIY box:** whatever can't run on 12 V is powered by step-up and step-down converters in one DIY box. Each output has its own connector:

| Output | What it powers |
|---|---|
| **USB** | UniFi Cloud Gateway |
| **5 V** | the LED frame around the wall display and the ESP32 that drives it and collects room temperatures over LAN |
| **19 V** | HP Elite Mini |
| **54 V** | UniFi PoE switch (and through it the cameras and radios) |

![DIY converter box – closed with 5 V, 19 V and 54 V connectors, and open](/img/clanky/homelab-diy-skrinka.jpg)

Inside the box there's also a small **ESP32 acting as a "killswitch"** – I can use it to hard power-cycle the mini PC remotely if it ever freezes completely. I haven't needed it even once yet, but it's good to know it's there. (More on my ESP projects in [ESP32 – a chip for a few euros](/en/diy/esp32-my-projects/).)

### What happens when the power goes out

The Victron charger isn't on an ordinary socket. It's on the **backup circuit of the Deye inverter**, which has a [34 kWh home battery](/en/energy/my-solar/) behind it. So the power path is:

**grid → Deye backup circuit (34 kWh) → Victron → 12 V battery → rack**

For the rack to go dark, the grid has to fail, the big battery has to run empty **and** this small one too. The small one alone would keep the rack going for roughly **15 hours**.

Honestly: in almost ten years of running a server at home 24/7, the rack went down **once**. The power went out at night and back then I kept the small battery at just 12 volts (for LiFePO4 that's almost empty). It didn't last.

## The day my whole Home Assistant disappeared

The power took me down once. I did much worse to myself – with two mistakes:

1. **SQL import.** I wanted to load old data into Home Assistant by hand via SQL. With no experience. I wrecked the statistics.
2. **A deleted virtual machine.** I accidentally destroyed the whole Home Assistant virtual machine. And I **had no backup**. Devices, automations, dashboards – everything from scratch.

Since then one rule applies (it's also among my [6 smart home rules](/en/my-home/smart-home-rules/)): **the backup has to live on a different machine.**

That's why the old EliteDesk now runs as a **Proxmox Backup Server**:

| What | How often | Versions kept |
|---|---|---|
| Home Assistant | daily | 30 |
| other machines | weekly | 5 |

And there's also a copy on a **physical medium** outside the rack.

On top of that, long-term energy data is kept by my [energy archive](https://github.com/Igypop78/energy-archiv). Thanks to it I was able to restore the entire history since 2024 back into Home Assistant – including the prices I use to calculate [the battery's spot trading](/en/energy/battery-trading-on-spot/).

## How much power the homelab uses

The mini PC itself draws **10–20 W**. The whole rack – router, both computers, UniFi, switches, three cameras, radios, Coral, the ESPs and the wall display – about **80 W**. That's roughly **700 kWh a year** (80 W × 8,760 h).

I don't measure the rack separately, but centrally at the breakers (Shelly 3EM). The fridge and a few small things are on the same phase – when the fridge is off, what's left is basically the rack.

![Power on the phase with the rack and the fridge – the dips are when the fridge isn't running](/img/clanky/homelab-meranie-graf.png)
*Phase L2 power: about 145 W with the fridge, dips to ~90 W when the fridge stops. The rest is the rack and a few small things.*

How I reach Home Assistant when I'm not home, and what a stranger sees, is in [Home Assistant remote access](/en/my-home/home-assistant-remote-access/).

## What I'd do differently today

1. **I'd start on proper hardware right away.** Not on whatever was left in a drawer.
2. **I probably wouldn't buy Z-Wave anymore.** Nothing against it, I just don't see a reason today. I keep it because I already have the devices.
3. **I wouldn't be afraid of WiFi devices that work locally.** At the start I was. Today I have plenty and they work.

:::tip What does your Home Assistant run on?
A Raspberry Pi, a mini PC, or Proxmox already? Tell me on [YouTube](https://www.youtube.com/@TinkerMyHome) or at ahoj@tinkermyhome.com – and how many watts it draws.
:::
