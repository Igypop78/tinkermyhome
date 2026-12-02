---
id: ai-energy
cover: /img/clanky/titulky/ai-energy.jpg
title: AI Energy – a home battery that knows when to sell, and tells you why
description: My Home Assistant integration AI Energy decides every 15 minutes, based on OKTE spot prices and the grid tariff, when to charge the battery cheaply from the grid, when to sell and when to charge the car. And for every step it tells you what it does and why.
section: projects
level: 3
date: 2026-11-15
time: '19:00'
updated: 2026-12-02
slug: ai-energy
tldr: '**AI Energy** is my Home Assistant integration. Every 15 minutes it uses OKTE spot prices and the grid tariff to decide when to **charge the home battery cheaply from the grid**, when to **sell** from it and when to **charge the car**. Every decision comes with **what it does and why**. It plans by rules or with an **optimizer for the highest profit**, accounts for both the low and high tariff, and charges the car by its SOC so the battery never flows into the car. It works with any inverter and is set up in a wizard, no YAML needed. Current version 0.16, open source under the MIT license.'
---

I don't like not knowing what is happening in my house and why. A battery that buys and sells electricity on its own is exactly where I want to know the most. It's about money, after all.

That's why I built **AI Energy**. Every decision it makes comes with a written reason, for example:

> *Sell 331 € ≥ threshold 328 € (morning until 13:45, SOC 64 % / min 13 %)*

In this article I show why the integration exists, how it plans the day, what surprised me during development and how to install it.

:::info Numbers and the full spot-selling story
How much it earned me, how I switch the Deye inverter, and the video are in the article [A battery that trades](/en/energy/battery-trading-on-spot/). This one is about the integration itself.
:::

## How it started

At home I have solar with a roughly 34 kWh battery, a Deye inverter connected to Home Assistant through the Solarman integration, a SmartEVSE wallbox (11 kW) and an electric car. I buy grid electricity from ZSE (Slovakia) on the **DD3** EV rate:

| | When | Price |
|---|---|---|
| **Buying – low tariff (LT)** | 23:45–05:45 and 13:45–15:45 | ~0.12 €/kWh |
| **Buying – high tariff (HT)** | otherwise | ~0.21 €/kWh |
| **Selling** | a different price every 15 minutes | OKTE spot minus ~0.015 €/kWh |

In the evening the spot price is usually 0.30–0.60 €/kWh, at night around 0.20. So the idea is simple: **charge the battery cheaply in the low tariff and sell in the most expensive 15-minute slots of the day.**

Simple on paper. In practice, every 15 minutes you're juggling battery capacity, inverter power, sunshine, house consumption, the car and the main breaker.

At first I built everything directly in Home Assistant – automations, Jinja templates, the plan as a template sensor. It worked, but only I could set it up. So I rewrote it all in Python as a HACS integration that anyone can configure without YAML. I developed it together with AI (Claude) – from the first automations to version 0.9.5 took about two weeks; since then it gained an optimizer, high-tariff charging and car planning by SOC.

## What AI Energy does

- **Reads spot prices** from the OKTE integration (or Nord Pool), today and tomorrow in 15-minute slots. It keeps its own price backup that survives a Home Assistant restart and an OKTE portal outage.
- **Plans the battery** for today and tomorrow in 15-minute slots – by rules, or with an optimizer for the highest profit.
- **Recommends a mode** with a reason – and if you let it, switches the mode too.
- **Charges the car** in the low tariff, from solar surplus or on cheap spot prices – and if it knows the car's SOC, it schedules charging so the car is full in the morning.
- **Estimates the day**: how much you'll import from the grid, how much you'll sell, and what it will cost and earn.
- **Shows everything on cards** installed together with the integration.

## How it decides – in one picture

![AI Energy logic diagram: inputs, planner, 15-minute plan, inverter and charger, rules for car and battery](/img/clanky/ai-energy-logic-en.svg)

*Inputs (prices, tariff, battery, house and sun, car) → planner → 15-minute plan → inverter, charger and cards. At the bottom, the rules for when both the car and the battery charge. [Open the diagram full size](/img/clanky/ai-energy-logic-en.svg)*

This is the **Electricity price** card with tomorrow's plan (Slovak UI):

![Igy Price Action Card – tomorrow's prices and battery plan](/img/clanky/ai-energy-cena-elektriny-zajtra.png)

*Tomorrow is a quiet day: spot only 163 to 309 €/MWh, selling threshold 260. Below the chart is a coloured strip of actions and below that the plan as a timeline – at midnight charging from the grid from 34 to 100 % at 120 €/MWh, from 2:30 the house runs from the grid and the battery waits for pricier slots.*

## How it plans the day

The day is split into **windows between low tariffs**: morning (after the night LT until the afternoon one) and evening (after the afternoon LT until the night one). In each window the integration:

1. **Works out how much energy the battery will have** – from LT charging, from what's left from the previous window and from the sun according to the Solcast forecast.
2. **Sells in the most expensive slots** that energy can cover. The price of the cheapest of them is the **selling threshold**.
3. **Charges in the LT only as much as needed** – for the sales and, if cheaper than HT, for the house consumption until the next LT.
4. **Optionally charges in the HT too** – when the LT can't fill the battery for an expensive sale (e.g. a short afternoon LT before an extremely pricey evening) and the sale pays for the pricier HT energy plus the margin.

### Optimizer: highest profit instead of rules

The *Plan optimizer* switch replaces the rules with a calculation that tries every option for each 15 minutes – charge, sell, hold the battery, normal operation – and picks the plan with the highest profit:

> **profit = sales − purchases (LT or HT) − battery wear − your margin**

It decides on its own the things rules would need exceptions for: sell in the morning or save for the evening, sell at night on an expensive spot and recharge in the LT, whether HT charging pays off. A small penalty for each mode change prevents pointless back-and-forth switching. The result has the same shape as the classic plan, so cards, inverter and car work unchanged – and if something looks off, switching it off brings the classic plan back immediately.

The result is a 15-minute plan where each slot has one action:

| Action | What happens |
|---|---|
| 💰 Sell from battery | the battery exports to the grid |
| 🌤️ Sell solar only | only what the panels produce right now is sold |
| 🔋 Charge from grid | cheap charging in the LT |
| ☀️ Solar charges battery | the sun tops up for a later sale |
| Surplus to grid | the battery is full, surplus goes out |
| ⏸️ House from grid | the battery holds and waits for pricier slots |
| 🏠 House from battery | normal operation |
| 🟣 Balancing | charges to 100 % in the LT and holds charging until the LT ends (cell balancing) |

The plan drives the **recommended mode** (`sensor.ai_energy_odporucany_rezim`) and one sentence explaining why (`sensor.ai_energy_dovod`). It also gives a **daily estimate** – grid import, export, cost, revenue and balance for today and tomorrow.

## Brain in the integration, hands in the automation

The biggest problem with battery control is that every inverter is controlled differently. I didn't want to write support for each one.

So AI Energy **writes the mode into a select** (`input_select`) that your own inverter automation acts on. In the wizard you map each AI Energy mode to an option of that select – for example *Sell from battery → Export from Battery*, *Charge from grid → Charge from Grid*. The integration decides **what**, the automation knows **how**. That's why it works with any inverter.

- **Battery – control.** While this switch is off, the integration only recommends and switches nothing. A safe start.
- **Manual mode for a while.** 1 h, 2 h, 4 h, until the next LT or permanently – then it returns to Auto by itself.
- **Current guard.** Optionally it watches the battery's grid charging current: a shared cable with the wallbox (the car has priority, the battery lowers its current to what's left) and the main breaker.

:::me How it is in our house
My Deye automation, including the settings table for each mode, is in the article [A battery that trades](/en/energy/battery-trading-on-spot/#how-home-assistant-switches-the-deye). What helped most: write to the inverter **only the differences**, each write separately with a 2-second gap, verify after 30 seconds and retry at most 3×. Originally one failed Modbus write stopped all the others, and the check only verified the work mode.
:::

## Charging the car

Modes: **Off / Charge now / Charge from time / AI**. In AI mode the car charges:

- in the **low tariff** at the full current the breaker allows,
- from **solar surplus** – the current follows the surplus, switches on after 2 minutes of surplus and off after 3 minutes without it. While the battery is selling, surplus is not used for the car,
- optionally on **cheap spot prices**.

You enter the main breaker in amps (e.g. 3 × 25 A) and the integration keeps a 10 % reserve. It works with any charger that has a switch or mode select and a current (or kW power) setting in Home Assistant. SmartEVSE is pre-filled automatically.

### Full in the morning – by the car's SOC

If you pick the **car SOC** in the wizard (from the car's integration, e.g. Tesla – the charger usually doesn't know it) and its capacity, AI mode charges **by plan**:

- **with the low tariff** only in the LT, spread so the car reaches the **target SOC** by the end of the LT (5:45 for me),
- **without the low tariff** it picks the most favourable slots – HT included – before **Ready by**.

The battery plan takes the car into account. *Charge now* and *From time* always win – the plan adapts to them.

### The battery must not flow into the car

On an expensive night the optimizer likes to alternate selling and charging the battery. If the car charged at the same time, the inverter in sell mode would cover the car from the battery first – the car would effectively "buy" cheap LT energy at the spot price. So:

- **While the car charges from the grid, the battery holds** – no selling, no house supply; the house runs from the grid.
- **The car has priority on the shared cable** – the battery lowers its charging current to what's left on the cable (if AI Energy can set the inverter's charging current; otherwise the battery keeps priority so the cable isn't overloaded).
- **The rest of the LT belongs to the battery** – while the car isn't charging, it can sell and recharge.

## Three dashboard cards

The cards install together with the integration – nothing to copy or add as a resource.

1. **Igy Price Action Card** – price chart for today and tomorrow, minimum selling price (a second line for HT charging) and the battery plan as a timeline, e.g. *Sell from battery 16:30–18:00 · 91 → 44 %*. For charging and "house from grid" it shows the purchase price by tariff. Below the chart is the **daily estimate**: grid import, export and balance in euros.
2. **Igy Battery Action Card** ("AI settings") – state of charge, battery power (green charging, red discharging), current mode and reason. Behind the *Settings* button: inverter mode, optimizer, min/max SOC, required margin, HT charging and balancing.
3. **Igy EV Action Card** – car charging mode, time, current, sources for AI (LT / solar / spot) and, with the car SOC, the target, *Ready by* and the scheduled slots.

Everything is clickable and opens the entity details with history.

## A wizard for normal people

The wizard shows only the steps that apply to you:

**Welcome** → **Spot prices** → **Buying** (LT times, prices) → **Selling** (spot minus fee / fixed feed-in price / not selling) → **Battery and house consumption** → **Solar** (Solcast) → **Inverter control** → **EV charger** (optionally car SOC) → **Breaker and meter** → **Done**.

Every field explains what belongs there, with an example. SmartEVSE and OKTE are detected automatically.

## What development taught me

A few things that aren't obvious at first – and that I had to work out.

### A margin instead of a minimum selling price

Originally you set a minimum selling price. But once the battery can charge in both the LT and the HT, one threshold isn't enough – HT energy costs more. Now you set a **required margin** per kWh and the minimum selling price is derived for the LT and the HT separately:

> **min. selling price = buyer fee + purchase ÷ 0.9 (losses) + wear + margin**

On DD3 with a 0.04 €/kWh margin that's ~0.233 €/kWh for LT energy and ~0.333 €/kWh for HT energy.

It's still mostly a safety net. Most people expect that lowering it means selling more. It doesn't. Sales are driven by **the energy in the battery**: it sells in only as many of the most expensive slots as the energy covers. That's why the card says something like *"changes nothing right now – selling from 0.295 €/kWh"*.

### Min SOC is a target, not a wall

In AI Energy, minimum state of charge means **where the battery should end up before the next LT**. Selling stops in time so that after the house consumption until the night LT the battery sits at the minimum. The hard floor is held by the inverter.

I also ran the opposite case: sell more and power the house from the grid afterwards (selling at 0.40 vs. buying at HT 0.21 €/kWh). I decided that min SOC is the end-of-day target – in the evening the house runs from the battery.

The optimizer decides this by itself from prices, so with it min SOC is simply the battery's floor.

### Selling during an expensive low tariff? Usually not

Even when spot is high during the LT, you can't charge and sell at the same time. Every 15 minutes of selling in the LT means 15 minutes less charging. A real example: selling at 455 €/MWh in the LT, with an expensive evening (347 €/MWh), came out at **−0.23 € per slot**.

That's why the classic plan never sells in the LT. The optimizer does – but only when it pays off: for example at night, when the spot is high and 6 hours of LT are enough to both sell and recharge.

### Don't sell everything in the morning when the evening is the harvest

If the battery sold everything in the morning at 330–400 €/MWh, the afternoon LT (2 h × 10 kW = 20 kWh) couldn't fill it for an evening at 600 €/MWh. So the plan keeps a morning reserve: what the LT can't charge, minus the sun still to come.

### Charging in the LT for the house pays off too

It does when the LT price with losses (divided by 0.9) plus battery wear (0.045 €/kWh) is below HT. On DD3: 0.12 / 0.9 + 0.045 = **0.178 € < 0.21 €/kWh**. The difference is ~0.03 €/kWh – about 0.30 € a day for 10 kWh in the morning. Small, but every day.

### Hysteresis against flapping

A new sale only starts when there's energy for at least one full 15-minute slot. LT charging starts only 3 % below target. And the same rules apply to the plan and to the recommendation – so the card doesn't lie.

## For advanced users: under the hood

:::tip Technical details
- **Python integration** with config flow and options flow, `DataUpdateCoordinator`: prices every 15 minutes, plan every minute and on SOC or price changes.
- **The planner is pure Python with no Home Assistant dependency**, covered by ~80 tests (pytest).
- **The optimizer** is dynamic programming: state = energy in the battery in ~0.25 kWh steps, 15-minute steps, 192 slots for today + tomorrow. The value table is computed once per slot (~0.2 s outside HA's main loop) and the current SOC only picks the starting point. Energy left at the end of the horizon is valued at the LT purchase price – otherwise it would sell everything at the end.
- **Tests inside Home Assistant** (`pytest-homeassistant-custom-component`): the whole wizard, setup, inverter control.
- **GitHub Actions:** hassfest, HACS validation, tests. A release is created automatically when the manifest version is bumped.
- **Cards** are plain JavaScript (custom elements) and register automatically with the integration. A fun bug: in some HA versions a card loaded via `extra_module_url` registered before Home Assistant set up the "scoped custom element registry" – the card picker then showed an endless spinner. Fix: register the card only after the app has started.
- **The integration icon** lives in the `brand/` folder; HA 2026.3+ shows it without a PR to the brands repository.
:::

## Limitations – honestly

- It controls the battery through **a mode select and your own inverter automation**. There's no ready-made Deye blueprint yet.
- The **classic plan** is rule-based and may miss the optimum on unusual days. The optimizer is optional for now – I'm comparing them on real days.
- Car planning by target needs the **car SOC** in Home Assistant. Without it, the battery is held only while the car actually charges.
- **Spot-priced buying** and **virtual battery** schemes are not supported yet.
- The plan relies on the solar forecast and an estimate of house consumption. When the forecast is wrong, so is the plan – but it's recalculated every minute.
- So far it's developed and tested on one house: ZSE DD3, Deye, SmartEVSE.

## What's next

- **Comparing the classic plan and the optimizer** on real days – if the optimizer holds up, it becomes the default.
- **A Deye/Solarman blueprint.**
- **Spot-priced buying**, more tariffs and grid operators.

## Installation step by step

You need the **OKTE** integration (or Nord Pool) and a battery state-of-charge sensor in %. Optionally Solcast, an EV charger in Home Assistant and an inverter mode select with an automation.

:::info HACS is now called Marketplace
Since Home Assistant **2026.11**, HACS is built right into the system as the **Marketplace** – you'll find it in Settings on every installation type, including a container on a NAS. You no longer install HACS separately, and the new version won't even let you. If you don't see HACS in the menu, that's fine.
:::

1. **Settings → Marketplace.** The first time you open it, accept the notice that these are community add-ons.
2. Click **Add from link** and paste `https://github.com/Igypop78/ai-energy`. If Home Assistant asks to connect GitHub, it shows you a code to enter on the GitHub website.
3. Install **AI Energy** and restart Home Assistant.
4. **Settings → Devices & services → Add integration → AI Energy** and go through the wizard.
5. Add the **Igy Price Action Card**, **Igy Battery Action Card** and **Igy EV Action Card** to your dashboard.
6. Leave **control off** and compare the recommendations with what you'd do yourself for a few days. Then turn on *Battery – control* and disable your old automations so they don't overwrite each other.

**On Home Assistant 2026.10 or older?** Instead of steps 1–3: **HACS → ⋮ → Custom repositories** → paste `https://github.com/Igypop78/ai-energy`, type **Integration**, download **AI Energy** and restart. Then continue with step 4. Updating Home Assistant is easier, though – in a container (e.g. on a NAS) you do that by pulling a new image, not from Settings.

:::tip Try it without a battery
Create a Number helper called *Sim SOC* (0–100 %) and pick it as the battery SOC in the wizard. Moving the value shows how the plan and the recommended mode change.
:::

## Try it and let me know

AI Energy is open source under the MIT license: [github.com/Igypop78/ai-energy](https://github.com/Igypop78/ai-energy).

So far it runs on one house – mine. If you have a different tariff, inverter or charger, I'd love to hear how it works for you. Write to [ahoj@tinkermyhome.com](mailto:ahoj@tinkermyhome.com) or open an issue on GitHub.
