---
id: igy-cards
cover: /img/clanky/titulky/igy-cards.jpg
title: Igy Cards – my custom cards for a Home Assistant dashboard that works on phone and desktop
description: Igy Cards is a bundle of 11 custom cards for a Home Assistant dashboard – electricity, water and gas on one card, several thermostats at once, collapsible rooms, battery, cameras. One style, visual editor, English and Slovak.
section: projects
level: 2
date: 2026-12-16
time: '09:00'
slug: igy-cards
tldr: I wanted a **Home Assistant dashboard** that fits exactly how I use my home – all thermostats on one card, electricity, water and gas at once, every room as one collapsible card. That's how **Igy Cards** came about: **11 cards** in one style, with a visual editor, in English and Slovak. Built for the phone, but they work on desktop too – so I have **one dashboard for both**. Free and open source.
---

A **Home Assistant dashboard** can be built from the standard cards. But once you have dozens of devices, you end up clicking through five dashboards and endlessly scrolling on your phone past cards that each show a single thing.

I wanted cards that fit exactly what I need. For example:

- **several thermostats on one card**, easy to control and not taking up much space,
- **electricity, water and gas at once** – current power, daily consumption, export and import – and a bigger detail on tap, including buying and selling on the spot market,
- **rooms as one card** each, with every device in the room, so I can see the whole house on one page.

So I built them. What started as separate cards is now the **Igy Cards** bundle – 11 cards in one shared style, in one file, with one install.

![Igy Cards – energy, weather and battery cards](/img/clanky/titulky/igy-cards.jpg)

*Three of the eleven cards: energy, weather with solar forecast, and battery (sample data, Slovak UI).*

## Why custom cards

The room cards show it best. I wanted all rooms one below the other on my phone, without taking up much space. That's why the cards are **collapsible**.

A collapsed room shows what matters: lights on or off, a door open, heating running. On my phone I just scroll, get to the room and see at a glance what's going on. When I want the detail and the other devices, I tap the room open. It's a really practical way to control things, and I don't need a separate page for every room.

The other cards follow the same idea: an overview at a glance on top, detail on tap. Even the card with a few entities to control and the camera card are tuned not to waste space.

For weather I wanted a clear current forecast that also shows the **solar production forecast**. No card I knew of offered that – so I made my own. And since I have three batteries, I wanted one card showing the whole battery plus the state of each BMS, balancing and so on.

So most of the cards reflect how I use Home Assistant. They are quite specific to my setup. Maybe they're not sexy, but for me they are as functional as it gets.

It took a while to tune them so that **everything can be set up in the UI** without touching code. Thanks to that you can adapt them to your home too, even if it's set up completely differently from mine.

:::info What is a card and a dashboard
A **dashboard** is a page in Home Assistant where you control your home and see its state. It is made of **cards** – each shows one device or one topic. Home Assistant has its own cards, and you can add more from the community via HACS (Marketplace in newer versions).
:::

## What's in the bundle

| Card | Type | What it shows |
|---|---|---|
| Energy | `igy-energy-card` | current home power and where it comes from (solar, battery, grid), solar, battery, grid, gas, water, hot water, today's balance in €, collapsible day/week/month/year overview from the Energy dashboard incl. costs |
| Energy story | `igy-energy-story-card` | full screen: what your solar and battery brought by month, year and all time, how the battery buys low and sells high, battery life, payback, home costs |
| Weather | `igy-weather-card` | hourly strip from midnight to tomorrow with history, sunrise and sunset, a solar-production ring for each hour (Solcast), next days |
| Thermostats | `igy-thermostat-card` | several thermostats on one card, 24 h heating line, open-window warning |
| Room | `igy-room-card` | one Home Assistant area: lights, temperature, humidity, windows, motion – entities are found automatically, order and names are set in the editor |
| Entities | `igy-entities-card` | drop-in replacement for the Entities card: proper controls per entity type, groups, collapsible rows |
| Buttons | `igy-buttons-card` | buttons as tiles, pills or icons, optional confirm by second tap |
| Markdown | `igy-markdown-card` | text and templates in the same style, `---` splits content into groups |
| Circuits | `igy-circuits-card` | power per circuit and phase, collapsible breaker groups |
| Battery | `igy-battery-card` | main battery meter (e.g. Victron SmartShunt), what is sent to the inverter, and a table of individual BMS: SOC, highest and lowest cell, cell delta, temperature, cycles, balancing |
| Cameras | `igy-camera-card` | camera grid via WebRTC (go2rtc / Frigate), tap opens full screen with fast start and zoom |

Every card has a **visual editor**, so you don't have to write YAML – the YAML examples below are just for those who prefer it. The language follows your Home Assistant language: **English and Slovak** are built in, other languages fall back to English.

:::info Screenshots
The images below come from the project documentation: sample data, the default light Home Assistant theme and English UI.
:::

### Energy

![Energy card – home power, sources, water, gas and today's balance](/img/clanky/igy-cards-energy.webp)

This is the card that started the whole project. On top is the current home power and a house icon that fills with the colours of the sources the house is drawing from right now (solar, battery, grid). Below is today's balance in euros – water, gas and grid import costs against export income. Then tiles for solar, battery, grid, gas, water and hot water. At the bottom you can open an overview for the day, week, month and year from the Energy dashboard.

If you give the card electricity prices (`price_import`, `price_export`), it also shows "now +0.42 €/h" – green when you earn, red when you pay.

### Energy story

![Energy story card – solar and battery benefit by month](/img/clanky/igy-cards-energy-story.webp)

A full-screen card that tells, from the Energy dashboard, what your solar and battery bring: what the house would cost without them, how the battery buys low and sells high, what one cycle earns, the wear and when the system pays back. Numbers from our house are in [The battery that trades on the spot market](/en/energy/battery-trading-on-spot/).

### Weather

![Weather card – hourly strip with solar production forecast](/img/clanky/igy-cards-weather.webp)

An hourly strip from midnight to tomorrow with a ring for each hour showing the Solcast solar forecast. At a glance you see when the sun will shine and when it makes sense to run the washing machine or charge the car.

### Thermostats

![Thermostats card – several rooms on one card](/img/clanky/igy-cards-thermostat.webp)

All thermostats on one card. You see right away which rooms are heating, their temperature and target, and the orange line shows when heating ran in the last 24 hours. How I use it is in [Smart heating](/en/my-home/smart-heating/).

```yaml thermostat-card.yaml
type: custom:igy-thermostat-card
title: Heating
entities:
  - entity: climate.living_room
  - entity: climate.bedroom
    window: binary_sensor.bedroom_window
```

### Room

![Room card – collapsed room with light icons](/img/clanky/igy-cards-room.webp)

Just tell it which area it is and it finds the devices itself. In the editor you can then reorder, hide or rename them. With `collapsible: true` the room can be collapsed – exactly how I use it.

```yaml room-card.yaml
type: custom:igy-room-card
area: bedroom
collapsible: true
```

The card also strips the useless prefix from names: in the area *Bathroom downstairs*, *Bathroom downstairs main light* becomes just *Main light*.

### Battery

![Battery card – SmartShunt and BMS table](/img/clanky/igy-cards-battery.webp)

I have three batteries, each with its own BMS, and I wanted to see them all at once. On top is the main battery meter (in my case a Victron SmartShunt), below a table of the individual BMS – SOC, highest and lowest cell, cell delta, temperature, cycles and balancing. Since version 1.8.0 it also has a section showing what is being sent to the inverter (currents, voltage, control mode). I made that for my [ESP32 that sends SOC and limits to Deye](/en/energy/soc-from-smartshunt-to-deye/).

### Circuits, entities, buttons, markdown and cameras

![Circuits card – power per breaker and phase](/img/clanky/igy-cards-circuits.webp)

**Circuits** shows power per phase and per breaker, grouped into collapsible groups – you need to meter the individual circuits for this (I use Shelly 3EM).

![Entities card – controls per entity type](/img/clanky/igy-cards-entities.webp)

**Entities** replaces the standard Entities card with the same options, just with controls matching the entity type and collapsible rows under "More".

![Buttons card – tiles, pills and icons](/img/clanky/igy-cards-buttons.webp)

**Buttons** in three looks. For important things (e.g. the alarm) turn on confirm-by-second-tap so you don't trigger them by accident in your pocket.

![Markdown card in the Igy Cards style](/img/clanky/igy-cards-markdown.webp)

**Markdown** is for your own text and templates, so even notes on the dashboard look like the other cards.

![Cameras card – camera grid](/img/clanky/igy-cards-camera.webp)

**Cameras** shows a grid of cameras over WebRTC without delay. Tap opens a camera full screen – fast in low resolution first, then sharp – and you can pinch to zoom. It needs the [WebRTC Camera](https://github.com/AlexxIT/WebRTC) integration.

## How I have it

:::me How I have it
I use all the cards, mostly on my phone – I built them for the phone first. Funnily enough they work really well on desktop too, so I have **one dashboard for phone and desktop** and don't need two separate ones.

The wall display is a different story – there I have a completely separate page for one fixed screen without scrolling. It has its own article and video: [Home dashboard on the wall](/en/my-home/wall-dashboard/).
:::

## Installation step by step

You need Home Assistant **2024.8** or newer. Igy Cards are not in the default list, you add them as a custom repository:

1. **HACS → ⋮ → Custom repositories** → paste `https://github.com/Igypop78/igy-cards`, type **Dashboard**. In newer Home Assistant versions where HACS is the **Marketplace**: **Settings → Marketplace → Add from link** and paste the same address.
2. Find **Igy Cards** and download it.
3. Reload the browser. The resource `/hacsfiles/igy-cards/igy-cards.js` is added automatically.
4. On a dashboard click **Add card** and search for "Igy". All 11 cards are in one file, so you install only once.

:::tip Without HACS
Download `igy-cards.js` from the [latest release on GitHub](https://github.com/Igypop78/igy-cards/releases/latest), copy it to `/config/www/` and in **Settings → Dashboards → ⋮ → Resources** add `/local/igy-cards.js` as *JavaScript module*.
:::

## For advanced users

- **No dependencies.** The cards are plain JavaScript, no build step or extra libraries. `dist/igy-cards.js` is just the files from `src/` joined together.
- **All options** of each card are described in the comment at the top of its file in [`src/`](https://github.com/Igypop78/igy-cards/tree/main/src). YAML examples for every card are in the README.
- **Theme.** The inner surfaces of the cards can be recoloured with two theme variables: `hc-surface` and `hc-surface-line`.
- **Old names.** If you used my cards under their old names (`home-energy-card`, `multi-thermostat-card`, `area-room-card`…), just change `type:` to the new `igy-…` – the options stay the same. Remove the old resources afterwards.
- **Development.** Version 1.0.0 came out on October 29, 2026, the current one is **1.8.0** (November 21, 2026). What changed in which version is in the [CHANGELOG](https://github.com/Igypop78/igy-cards/blob/main/CHANGELOG.md).

## Try it and let me know

Igy Cards are open source under the MIT licence: [github.com/Igypop78/igy-cards](https://github.com/Igypop78/igy-cards).

If something doesn't work or you miss something on a card, open an issue on GitHub or write to me at [ahoj@tinkermyhome.com](mailto:ahoj@tinkermyhome.com). And if you build your own dashboard from them, send me a screenshot – I'd love to see it.
