---
id: plynomer-shelly
author: adam-holka
cover: /img/clanky/titulky/plynomer-shelly.jpg
title: Gas meter in Shelly without programming – a €1 sensor and two formulas
description: How Adam tracks gas usage with a Shelly Plus Uni and a €1 magnetic contact. Wiring, formulas for m³ and m³/h, no ESP32 and no code.
section: community
also: diy
level: 1
date: 2026-12-25
time: '20:45'
slug: gas-meter-shelly-plus-uni
tldr: 'I stuck a **€1 magnetic contact** to the underside of my gas meter and connected it to a **Shelly Plus Uni** with two wires. The Shelly counts the turns of the last wheel and one formula turns them into **cubic metres**. No ESP32, no code and no Home Assistant. I can see hourly usage on my phone.'
---

:::info From your homes
I didn't write this article – a reader did: **Adam Holka**. He started from my guide to [water and gas metering](/en/diy/water-and-gas-metering-esp32/) and built a simpler version with a Shelly. The setup and the numbers are Adam's; I put the text together from his messages in the style of the site.
:::

I liked Igy's idea of reading the **gas meter** with a magnetic contact. Instead of an ESP32 I used a **Shelly Plus Uni**, which has its own pulse counter input. Mine has been running other things at home for years and that input was free. I placed the sensor by eye and it counts without any further tuning.

:::warn Careful – don't tamper with the gas meter
The gas meter is a billing meter and it isn't yours. The sensor is only stuck on from the outside. **Don't drill, don't touch the seals and never hold a magnet to the meter**, not even as a test.
:::

## What I used

| Part | What I have | Price |
|---|---|---|
| Gas meter | Elster BK-G4MT, label says “1 imp = 0.01 m³” | – |
| Sensor | MC-38 magnetic (reed) contact for windows and doors | €1 |
| Module | Shelly Plus Uni | already had it |
| Power | 24 V DC adapter from a MikroTik device | already had it |
| Cable | telephone cable, 10 m | about €11 per 100 m |
| Outdoor cable protection | UV-resistant conduit | – |

The Shelly Plus Uni accepts **9–28 V DC** or **8–24 V AC** ([Shelly documentation](https://kb.shelly.cloud/knowledge-base/shelly-plus-uni)), so an adapter from the drawer is often enough. On a solar system, where the voltage can get close to the upper limit, I'd put a voltage regulator in front of it.

## Where the sensor goes on the gas meter

The last wheel of the counter has a magnet in it. There is a recess underneath it, and the MC-38 contact fits in. I stuck it on with its own adhesive pad and **it needs no modification**. You won't need the separate magnet sold with the contact.

![White magnetic contact stuck in the recess under the counter of an Elster gas meter](/img/clanky/plynomer-shelly-snimac.jpg)
*The contact stuck on from below, right under the last wheel of the counter.*

The contact closes once per turn of the wheel. According to the label, that is **0.01 m³ of gas**.

![Elster BK-G4MT gas meter outdoors with two white sensor wires coming from under the counter](/img/clanky/plynomer-shelly-celok.jpg)
*Everything at the meter: the sensor and two wires. The serial number is blurred.*

## Wiring the Shelly Plus Uni

| Wire on the Shelly Plus Uni | Goes to |
|---|---|
| red | + of the 24 V DC adapter |
| black (outermost, power) | − of the adapter |
| green (GND) | one sensor wire |
| purple (COUNT IN) | the other sensor wire |

The order of the sensor wires doesn't matter, it's a plain switch. The Shelly has more black wires; those belong to the outputs.

![Junction box with the Shelly Plus Uni, connectors and cables](/img/clanky/plynomer-shelly-zapojenie.jpg)
*The Shelly Plus Uni in its box. Most of the connectors belong to other sensors, not the gas meter.*

Don't be put off by all the cables in the photo. The same Shelly also reads **1-Wire thermometers** (outdoor temperature and water in the tanks), which drive my scenes, and **float switches** on the digital inputs. The gas meter alone only needs the wiring from the table above.

I didn't want to add a new module just for gas. My network, IoT and cameras already draw over 200 W around the clock, so I consolidate whatever I can when it makes sense.

:::tip A cheap cable for pulses
For simple signals like this one I use **telephone cable**. It's much cheaper than FTP. I paired up the cores: two for GND, two for COUNT IN. I've also tested it over 40 metres in a place without electromagnetic interference. I wouldn't dare use it for 1-Wire sensors, though.
:::

## Counter settings: two formulas

Once wired, the Shelly starts counting pulses by itself. You only have to tell it how much gas one pulse is. Open the counter settings in the app (**Plus Uni Counter**):

| Setting | Formula | Unit |
|---|---|---|
| Counts Custom Expression | `x * 0.01` | m³ |
| Frequency Custom Expression | `x * 36` | m³/h |

- **The first formula** turns pulses into cubic metres: 2,024 pulses × 0.01 = 20.24 m³.
- **The second formula** turns frequency into flow: 0.01 m³ × 3,600 seconds = 36.

If your meter's label shows a different number, for example 0.1 m³ per pulse, the formulas are `x * 0.1` and `x * 360`. I didn't set anything else.

![Formulas in the Shelly app: x * 0.01 in m³ and x * 36 in m³/h](/img/clanky/plynomer-shelly-vzorce.jpg)
*The formula for cubic metres on the left, for flow on the right.*

## What I see in the app

The app gives me an hourly usage graph. From noon on 24 December to noon on 25 December I used **10.7 m³**. Most of the day it was around 0.4 m³ per hour, with a peak of 0.7 m³ in the afternoon.

![24-hour gas usage graph in the Shelly app, 10.7 m³ in total](/img/clanky/plynomer-shelly-graf.jpg)
*Gas usage over 24 hours in the Shelly app.*

## How accurate it is

At the start I took a photo of the Shelly counter and of the gas meter, and did the same a few hours later. I had AI compare them and the result was a **100% match**. That's only a few hours so far; I'll repeat it after a month and see how it holds up in the long run.

:::tip Check yours too
Take photos of the gas meter and the Shelly screen at the same time and repeat it a few hours later. **Whatever the gas meter added, the Shelly should have added too.** If the Shelly added less, the sensor missed some turns and needs to be moved.
:::

## Where the data is stored

The readings are stored **in Shelly Cloud**, not in the device. A restart doesn't erase them, I tried it. According to the documentation they stay there for three years. I still export them to **CSV** from time to time to have my own archive.

I then work with the CSV further and have AI analyse it. Thanks to a monthly audit of the Shelly Pro 3EM data and a few smart plugs and relays, I moved water heating, for example, to the low tariff. **It saves me hundreds of euros a year**, and that alone has paid back my investment in the smart home.

:::warn Buying or selling a used Shelly?
The cloud data is tied to the device. When I bought a second-hand Pro 3EM, it still had data from two years ago, even after the transfer to a new owner. I had to erase it. **So erase your data before you sell.**
:::

## What I'm missing

- **Gas on the dashboard.** I haven't found a way to add the counter to the dashboard in the Shelly app.
- **Independence from the cloud.** I use Shelly Cloud only. It covers my needs, but it depends on the internet. That's why I have an LTE backup connection at home.
- **Some features are paid.** The sunrise/sunset condition in scenes is Premium only. I solved it with my own twilight switch.

## What's next

I want all of the household's usage in one place, in **Grafana**. I have a Shelly Pro 3EM, gas is now counted too, and a capacitive sensor for the water meter is on its way. It will go to another Shelly Uni.

I don't use Home Assistant yet. I see great potential in it for anyone whose smart home is bigger than mine.

:::me Igy's note: Shelly, door sensor or ESP32?
- **Shelly Plus Uni** (Adam): no code. It needs power, a cable to the meter and Wi-Fi.
- **Zigbee door sensor:** battery powered, no cable. But Home Assistant counts the pulses, so nothing is counted while it restarts.
- **ESP32:** counts by itself and can also show boiler power in kW, but it needs ESPHome and code.

Both of my methods are in the guide to [water and gas metering](/en/diy/water-and-gas-metering-esp32/). It also shows how to get from cubic metres to kWh and euros. With the number from my bill (10.98 kWh/m³), Adam's 10.7 m³ would be about 117 kWh.
:::

Do you have a setup at home that could help others? Write to me at [ahoj@tinkermyhome.com](mailto:ahoj@tinkermyhome.com).
