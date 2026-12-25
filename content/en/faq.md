---
type: page
title: FAQ
slug: faq
pair: caste-otazky
description: Short answers to the questions I get most often – solar, home battery, EV and Home Assistant. From our house, with links to the details.
---

These are the questions I get asked most. The answers are short and come from our house. You'll always find the details in the linked article.

:::faq Where to start
? Where should I start?
Today I would start by **metering electricity, water and gas**. It shows where energy goes, tells you what is running right now, keeps an eye on the house when nobody's home and even finds water leaks. → [Start with energy metering](/en/energy/start-with-energy-metering/) · the full plan in 6 steps: [Where to start and what to avoid](/en/start-here/where-to-start-and-what-to-avoid/)
? What's the best hardware to run Home Assistant on?
For beginners I recommend **Home Assistant OS** on a dedicated always-on device – Home Assistant Green, a mini PC or a Raspberry Pi. Performance doesn't matter much, power draw does. Mine runs as a virtual machine on an HP mini PC with Proxmox, but leave that for later. → [Installing Home Assistant](/en/start-here/installing-home-assistant/)
? How much power does a Home Assistant server use?
My mini PC with Proxmox (Home Assistant, cameras, NAS and other services) draws **10–20 W**. The whole rack in the pantry – router, two computers, network, three cameras, radios and the wall display – about **80 W**, or roughly **700 kWh a year**. → [My homelab](/en/my-home/homelab/)
? Which device brand do you recommend?
I don't stick to one brand – I pick by device type. **Shelly** for in-wall modules, **Aqara** for battery sensors, **Fibaro** for Z-Wave, **ESP32** for DIY projects, **Tado X** for radiator valves and **UniFi** for WiFi. **IKEA** is the best value, but with caveats, and **Tuya** didn't work for me. → [Smart home brands](/en/reviews/smart-home-brands/)
:::

:::faq Solar and battery
? What solar setup do you have?
On the roof and the carport I have **28 panels, ~13.9 kWp in total**, a **Deye 10 kW** inverter and my own **~34 kWh LiFePO4** battery. I run it all from Home Assistant. → [My solar](/en/energy/my-solar/)
? How much did the solar and the battery cost?
The whole system with the battery was around **€8,000**, of which the battery was about **€3,500**. I installed everything myself and had it checked by an inspector – with an installer it will cost more. → [My solar](/en/energy/my-solar/)
? Can you really buy at a fixed price and sell at spot prices?
Yes, that's my setup since September. **I buy from ZSE on a fixed two-rate tariff** (DD3: low tariff ~€0.12/kWh, high ~€0.21/kWh including distribution) and **sell through V-elektra at the spot price**. You need a contract to sell at spot and a two-rate tariff – without a cheap low tariff there's nothing cheap to charge from. Also check your grid connection agreement and tariff terms. This is how it works in Slovakia; elsewhere the rules differ. → [A battery that trades](/en/energy/battery-trading-on-spot/)
? Does selling electricity at spot prices pay off?
For me it does. I charge the battery at the low tariff and sell in expensive 15-minute slots – morning and evening. Electricity earned me **€352** in September and October, compared with just **€95** in July and August with a virtual battery. → [A battery that trades](/en/energy/battery-trading-on-spot/)
? Won't trading and frequent charging destroy my battery?
It does wear the battery more, so **I count it as a cost – €45/MWh** that every sale has to pay for. Below the minimum price it doesn't sell at all. My battery is guaranteed for **4,000 cycles** and on 1 Nov 2026 it had done ~491, about 12 %. In October ~1.4 MWh went through it, roughly €64 of wear – and October still earned more than July and August together. → [A battery that trades](/en/energy/battery-trading-on-spot/)
? Is a lead-acid battery worth it?
In my view, no. You shouldn't discharge lead-acid below ~50 %, so you really only use half the capacity. I got rid of mine after six months. LiFePO4 handles 80–90 % of its capacity and thousands of cycles. → [My solar journey](/en/energy/my-solar-journey/)
? Start small or do it all at once?
If you can, **do it once and do it right** – compromises cost me the most. Go for the maximum your roof and grid operator allow; the consumption will come. But starting small still beats not starting at all. → [My solar journey](/en/energy/my-solar-journey/)
? Why does my Deye inverter show an inaccurate battery SOC?
After days without a full charge, BMS state of charge drifts away from reality. A Victron SmartShunt measures it precisely – I fed it into the Deye with a €24 ESP32 board that also reads all three JK BMS and smoothly lowers the charge current based on the cells. → [Three BMS, one Deye](/en/energy/soc-from-smartshunt-to-deye/)
:::

:::faq Electric car
? How much energy does an EV use?
My Tesla Model Y RWD has averaged **16.9 kWh/100 km** since I bought it – summer and winter, city and motorway combined. → [Living with an EV](/en/my-home/living-with-an-ev/)
? How much range do you lose in winter?
Roughly a third. If you do 300 km on the motorway in summer, in winter it will be a little over 200 km. → [Living with an EV](/en/my-home/living-with-an-ev/)
? Is rear-wheel drive a problem in winter?
Not once for me. It was my biggest worry and it was for nothing. → [Living with an EV](/en/my-home/living-with-an-ev/)
? Can the car charge from solar automatically?
Yes. I have a SmartEVSE wallbox, and in AI mode my AI Energy integration picks the cheapest time based on spot prices. → [AI Energy](/en/projects/ai-energy/)
:::

:::faq Home Assistant and the smart home
? Zigbee, WiFi, Z-Wave or Matter?
WiFi is free, but with dozens of devices you need a good router. Zigbee and Z-Wave are built for smart homes and need an adapter. Matter is still young – I avoid it for now. Decide at the start. → [Zigbee, WiFi, Z-Wave or Matter](/en/start-here/zigbee-wifi-zwave-matter/)
? Which automations are really worth it?
For us, the ones that **watch and warn**: an open freezer, running water, a power outage, a doorbell with a photo on the phone. Plus room-by-room heating, a cooker hood that turns on by itself and a gate that opens when we arrive. Automatic lights only where they make sense. → [7 automations that really work in our house](/en/my-home/best-automations/)
? Which Zigbee channel should I pick so it doesn't clash with WiFi?
Keep 2.4 GHz WiFi on channels **1, 6 or 11** at 20 MHz and put Zigbee where none of your WiFi is – on **15, 20 or 25**. Zigbee2MQTT starts on channel 11, right under WiFi 1 – then put WiFi on 6 and 11 and don't use channel 1 (that's my setup). Pick the Zigbee channel at the start, changing it means re-pairing. → [A robust Wi-Fi and Zigbee network](/en/my-home/robust-wifi-and-zigbee-network/#a-zigbee-channel-that-doesn-t-clash-with-wi-fi)
? Why does my smart bulb stop working when I flip the wall switch?
It needs power all the time. Best is to keep it powered and turn the switch into a button – or use a smart relay with a detached input. → [Smart bulb and wall switch](/en/start-here/smart-bulb-and-wall-switch/)
? Does a smart relay behind the switch need a neutral wire?
Most do – the relay has to be powered all the time and a neutral is the most reliable way. There are no-neutral modules powered through the light (e.g. Shelly 1L Gen3), but LEDs may flicker and need a bypass. In my flat without a neutral I put the relay in the junction box above the switch, where the neutral was. → [Smart relay behind the wall switch](/en/my-home/smart-relay/)
? What is a dry contact (potential-free) relay?
A relay whose contact is isolated from its power supply – it just joins two wires, like pressing a button. It's used for gates, garage doors or a boiler's thermostat input, where 230 V must never go. My Shelly 1 Gen3 runs our shared gate this way. → [Smart relay behind the wall switch](/en/my-home/smart-relay/#dry-contact-potential-free-relay)
? What is an ESP32 and do I need to code?
A small board with WiFi and Bluetooth for a few euros. With ESPHome you flash it without programming and it shows up in Home Assistant by itself. → [ESP32 – my projects](/en/diy/esp32-my-projects/)
? How do I get water and gas usage from the utility meters into Home Assistant?
With pulses: an inductive sensor on the water meter (wheel with a metal plate, 1 turn = 1 l for me), a reed sensor on the gas meter (magnet in the last wheel, 0.01 m³). An ESP32 counts the pulses and sends usage, flow and gas power to the Energy dashboard. For gas, a Zigbee door sensor with its reed tube on wires works too – then Home Assistant counts the pulses. The meter itself stays untouched. → [Water and gas metering with an ESP32](/en/diy/water-and-gas-metering-esp32/) · no ESP32 or code: [Gas meter in Shelly](/en/from-your-homes/gas-meter-shelly-plus-uni/)
? Is it legal to put a sensor on the gas or water meter?
I found no rule in Slovakia or Czechia that forbids a passive sensor next to the meter. The law punishes tampering with the meter and a broken seal – so leave the seal alone, never use a magnet near the meter and photograph the seal when mounting. → [Is reading the meter legal?](/en/diy/water-and-gas-metering-esp32/#is-reading-the-gas-and-water-meter-legal)
? How can Home Assistant warn me about a water leak?
From the water meter: an alert when water runs for 30 minutes non-stop (e.g. a stuck toilet flush), when 24 hours pass without a single hour of no water use (a slow leak) and when nobody's home but water is running. A flood sensor only finds water on the floor; the water meter also catches a leak inside a wall. → [Water leak alerts](/en/diy/water-and-gas-metering-esp32/#water-leak-alerts)
? How do I get an air conditioner without WiFi into Home Assistant?
Either with an infrared transmitter that acts as the remote, or with an ESP32 connected to the communication wires inside. That is how my 2015 Samsung is connected, locally, for under €30, and the original remote still works. → [An air conditioner without WiFi in Home Assistant](/en/diy/air-conditioner-esp32-home-assistant/)
? Does a smart home need a dashboard or a wall tablet?
It should run itself, but a dashboard shows you whether it really does – energy, heating, alarm. Instead of a tablet I have a Waveshare touch display for ~€80 connected to a mini PC, with an LED frame around it that shows the state of the house in colours. → [A wall dashboard at home](/en/my-home/wall-dashboard/)
? How do I access Home Assistant away from home?
The easiest way is the paid **Home Assistant Link** (€75 a year), the free one is a VPN such as **Tailscale** or **WireGuard**. I have a Cloudflare Tunnel with WireGuard next to it. A tunnel needs protection in front of the login, though. Don't open a router port straight to Home Assistant. → [Home Assistant remote access](/en/my-home/home-assistant-remote-access/)
? Should a smart home work without the internet?
I think so – the house must work without the smart home, manual control stays, and I avoid the cloud. → [Smart home rules](/en/my-home/smart-home-rules/)
:::

:::faq My projects
? Is AI Energy free and does it work with my inverter?
Yes, it's open source (MIT licence) and installs through the Home Assistant Marketplace (HACS in older versions). It works with any inverter and you set it up in a wizard, no YAML. → [AI Energy](/en/projects/ai-energy/)
? Does Pattern Pilot use the cloud or AI?
No. It runs locally only, never runs anything by itself and just suggests automations – with evidence from your own history. It's still in development. → [Pattern Pilot](/en/projects/pattern-pilot/)
? Do I need to code to get a nice Home Assistant dashboard on my phone?
No. My Igy Cards (11 cards: energy, thermostats, collapsible rooms, weather with solar forecast, battery, cameras…) are set up entirely in the visual editor, and one dashboard works on both phone and desktop. → [Igy Cards](/en/projects/igy-cards/)
:::

Didn't find your answer? Leave a comment under a [video on YouTube](https://www.youtube.com/@TinkerMyHome) – I'll add the most common questions here.
