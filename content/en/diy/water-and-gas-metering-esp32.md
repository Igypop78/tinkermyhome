---
id: water-gas-esp
cover: /img/clanky/titulky/voda-plyn-en.jpg
title: Water and gas metering in Home Assistant – with an ESP32 or a door sensor for a few euros
description: How I read pulses from the water meter with an inductive sensor and from the gas meter with a reed sensor – via an ESP32 or an ordinary Zigbee door sensor. Wiring, code, HA helpers and usage plus boiler power in the Energy dashboard.
section: diy
also: energy
level: 2
date: 2026-11-25
updated: 2026-12-12
time: '21:00'
slug: water-and-gas-metering-esp32
tldr: 'I read the water meter with an **inductive sensor** (every turn of the wheel with a metal plate = 1 litre) and the gas meter with a **reed sensor** (magnet on the last wheel = 0.01 m³). You can get gas into Home Assistant **two ways**: an ordinary **Zigbee door sensor** (no cables, Home Assistant counts) or an **ESP32** (on a cable, counts on its own). Multiply cubic metres by one number from your bill and you get **kWh, boiler power in kW and the cost in euros** in the Energy dashboard. You don’t touch the meter and the parts cost **a few euros**. Plus **3 water leak alerts** – including a slow, hidden one.'
---

In the [poll under the ESP32 article](/en/diy/esp32-my-projects/) you were clear: the first guide should be **water and gas metering**. I get it – it is one of the projects with the best value for money. For a few euros you get readings from the utility meters in Home Assistant, live water flow and the power your boiler is burning right now.

Why measure it at all is covered in [Where to start a smart home? Metering electricity, water and gas](/en/energy/start-with-energy-metering/). This one is pure practice: parts, wiring, code and above all **how to mount the sensor**, because that is the tricky part. For gas I show **two ways** – a door sensor and an ESP32.

::youtube msNhY-vlKdo Water metering on video (in Slovak) – an inductive sensor on the water meter, a diode or converter, the Energy dashboard and 3 water leak alerts.
:::chapters
- 0:00 Getting water into Home Assistant
- 0:24 Why a flood sensor is not enough
- 1:14 Does your water meter have a metal wheel? #find-out-what-water-meter-you-have
- 2:04 What you need (about €30 incl. gas) #what-you-need
- 2:43 Sensor test and wiring #test-the-inductive-sensor
- 3:39 Mounting on the meter – no drilling, no seals #how-to-mount-the-sensor-on-the-water-meter
- 4:19 When it does not detect: tuning and 12 V
- 4:52 Energy dashboard and water price #home-assistant-and-the-energy-dashboard
- 5:21 3 water leak alerts #water-leak-alerts
- 5:31 1. Water running for 30 minutes #1-water-running-for-30-minutes
- 6:02 2. Slow leak: not one hour without water #2-slow-water-leak
- 6:28 3. Nobody home, water running #3-nobody-s-home-but-water-is-running
- 6:52 How do you measure water?
:::

::youtube qc07NaX_nG4 Gas metering on video (in Slovak) – a Zigbee door sensor and an ESP32 step by step, boiler power in kW and gas in the Energy dashboard.
:::chapters
- 0:00 Gas cost me over €500 this year
- 0:27 The secret of the last wheel: a magnet #magnet-in-the-last-wheel
- 1:03 Reed switch: a switch in a glass tube
- 1:18 From turns to m³ and kWh #factor-and-price-from-your-bill
- 1:33 Careful: the gas meter is not yours #is-reading-the-gas-and-water-meter-legal
- 1:51 Method 1: Aqara door sensor #method-1-zigbee-door-sensor
- 3:12 Helpers and automation in Home Assistant
- 4:12 Test with a magnet on the desk
- 4:40 The door sensor’s weak spot
- 5:03 Method 2: an ESP32 that counts by itself #method-2-esp32-and-a-reed-module
- 5:53 8 metres of cable to the gas meter
- 6:43 ESPHome: what to change in the code #esphome-code
- 8:04 The ESP adds itself to Home Assistant #first-test
- 8:38 Mounting at the gas meter and fine-tuning
- 8:58 Energy dashboard and gas price #home-assistant-and-the-energy-dashboard
- 9:48 How I have it today: ESP32 over Zigbee, water included
- 10:13 My dashboard: winter vs. summer
- 10:43 Which method to choose? #which-method-to-choose
:::

:::me How I do it
I read the **utility water and gas meters** directly. The water meter has an **inductive proximity sensor**, the gas meter a **reed magnetic sensor**. For the first **2 seasons** I measured gas with an **Aqara door sensor**, then moved to an **ESP32 DevKit (NodeMCU)**, later to an **ESP32-C6** over Wi-Fi, and today it runs in my **Zigbee** network. I don’t cover the Zigbee ESP version here – this guide is for Wi-Fi and ESPHome. Measured like this, it has worked for me **for several years** – gas since 2022.
:::

## How water and gas metering works

Both meters have a **rotating wheel** inside. You don’t need to open or dismantle anything – you just catch from the outside **when it turns**:

- The **gas meter** has a **magnet** on the last wheel of the counter. The reed sensor picks up its field. On my gas meter **1 turn = 0.01 m³** (the manufacturer prints it right on the label, e.g. “1 pulse = 0.01 m³”).
- The **water meter** (usually) has a wheel with a **metal plate**. The inductive sensor notices the metal when it passes underneath. For me **1 turn = 1 litre**.

So you just count turns. For gas, **100 turns are 1 m³**, and one number from your bill converts cubic metres to **kWh** – then you can compare them with electricity. The time between pulses also gives you water flow and the **power your boiler is burning right now**.

![How it works: water meter → inductive sensor → logic level converter → ESP32; gas meter → reed module → ESP32; ESP32 → Home Assistant → Energy dashboard](/img/clanky/voda-plyn-princip-en.svg)

## What you need

- **ESP32** – in the video I use a small **ESP32-C6 Zero** board, and the gas-only code is for it. The water and gas code is for the classic **ESP32 DevKit (NodeMCU)** board I started on. More about ESP32 variants in the [ESP32 article](/en/diy/esp32-my-projects/#which-esp-to-buy).
- A **reed module** – a magnetic field sensor (for gas).
- An **inductive proximity sensor** that already works from **5 V** (for water).
- A **Schottky diode** (e.g. 1N5819) **or a 5 V / 3.3 V logic level converter** (for water) – [which one](#diode-or-logic-level-converter).
- A **5 V USB supply** for the ESP, cables and jumper wires, a soldering iron.
- **Patience.** I mean it – the wiring takes an hour, finding the right sensor position can take days.

Water and gas together cost me about **€30**. If you only want to measure **gas** and have a **Zigbee signal** at the gas meter, an ordinary **door sensor** will do instead of an ESP – [method 1](#method-1-zigbee-door-sensor).

## Gas metering

### Magnet in the last wheel

Most gas meters have a **magnet in the last wheel of the counter**. And underneath that part there is usually a **recess** that fits a sensor – manufacturers expect someone to read the pulses.

![Elster BK-G4 gas meter – the label says “1 pulse = 0.01 m³”, the last counter wheel is highlighted](/img/clanky/voda-plyn-plynomer.jpg)

You can buy the manufacturer’s original sensor, but it costs more. It’s cheaper to catch the magnet with a **reed contact** – a glass tube with two contacts that close near a magnet. You may already have one at home on a window: there is one in every **door sensor**.

:::warn Don’t tamper with the gas meter
The gas meter isn’t yours and it is a billing meter. **Don’t drill into it, don’t touch the seals** and don’t modify it in any way – it could be treated as unauthorised consumption. And **never put a magnet near it**, not even to try. Test the sensor with a magnet only on your desk.
:::

### Method 1: Zigbee door sensor

No cables or power to run – you just need a **Zigbee signal** at the gas meter (or Z-Wave, if your sensor uses it). An **Aqara door sensor** worked well for me: it’s small and lasted **over a year** on one battery, even though my gas meter does **almost 80,000 turns** a year – that’s 80,000 “door openings and closings”.

![Aqara door sensor (Zigbee) – the sensor with a reed contact and its magnet](/img/clanky/voda-plyn-dverovy-senzor.jpg)

**Hardware step by step:**

1. **Just holding it there does nothing.** The magnet in the gas meter is weak and the sensor in its case won’t fit into the recess – it has to be really close.
2. **Take it apart.** Remove the board from the plastic case; you’ll find a glass tube on it – the reed contact.
3. **Put the tube on wires.** Carefully desolder it and reconnect it through **two longer wires**. Only the tube goes into the recess, the board with the battery stays next to it. **Careful, it’s glass** – I broke one.
4. **Desk test.** Add the sensor to Home Assistant and hold a magnet to the tube: magnet near = closed, away = open.
5. **Mount it on the gas meter.** Logically you’d lay the tube flat, along the wheel. For me it paradoxically works better **vertically**. Try both positions.

Home Assistant now sees a door that keeps opening and closing as the gas meter turns. Let’s turn it into gas: **three helpers and one automation**. Create the helpers in **Settings → Devices & services → Helpers → Create helper**.

**1. Counter** – name **Gas pulses**, step **1**, **restore the last known value** turned on. Entity: `counter.gas_pulses`.

If the number in HA should match the gas meter, set the counter **right now, before the template** – with the `counter.set_value` action to the meter reading × 100 (e.g. 4321.56 m³ → `432156`). Otherwise the Energy dashboard counts the whole reading as usage in a single hour.

**2. Number** – name **Gas power**, minimum **0**, maximum **40**, mode **input field**, step **0.1**, unit **kW**. Entity: `input_number.gas_power`. The automation writes the boiler’s current power here.

**3. Template → Sensor** – name **Gas energy**, device class **Energy**, state class **Total increasing**, unit **kWh**. Without them the Energy dashboard won’t offer it. State:

```jinja gas-energy
{{ (states('counter.gas_pulses') | int * 0.01 * 10.98) | round(3) }}
```

`0.01` is m³ per turn from the label, `10.98` is the number from your bill – [how to find it](#factor-and-price-from-your-bill). If you also want cubic metres, create a second template **Gas usage** (class **Gas**, unit **m³**, total increasing) with `{{ (states('counter.gas_pulses') | int * 0.01) | round(2) }}`. Then add **only one** of them to the Energy dashboard, otherwise gas is counted twice.

:::info Why `int` and not `int(0)`
When Home Assistant starts, the counter has no state for a moment. With `int(0)` the template would briefly drop to zero and back, and the Energy dashboard would count the whole reading as new usage. With `int` the template is unavailable until then and nothing gets counted.
:::

**4. Automation** – **Settings → Automations & scenes → Create automation**, top right **⋮ → Edit in YAML**, paste the code and change the entity names to yours (mainly `binary_sensor.gas_meter_contact` to your door sensor):

```yaml gas-automation.yaml
alias: Gas – count a pulse
mode: restart
triggers:
  - id: pulse
    trigger: state
    entity_id: binary_sensor.gas_meter_contact
    from: "off"
    to: "on"
  - id: start
    trigger: homeassistant
    event: start
actions:
  - if:
      - condition: trigger
        id: pulse
    then:
      # 1. power from the time since the previous pulse
      - action: input_number.set_value
        target:
          entity_id: input_number.gas_power
        data:
          value: >-
            {% set s = (now() - states.counter.gas_pulses.last_changed).total_seconds() %}
            {{ [0.01 * 10.98 * 3600 / s, 40] | min | round(1) if 0 < s < 180 else 0 }}
      # 2. count the pulse
      - action: counter.increment
        target:
          entity_id: counter.gas_pulses
      # 3. until the next pulse arrives, lower the power gradually
      - repeat:
          while:
            - condition: template
              value_template: >-
                {{ (now() - states.counter.gas_pulses.last_changed).total_seconds() < 180 }}
          sequence:
            - delay:
                seconds: 10
            - action: input_number.set_value
              target:
                entity_id: input_number.gas_power
              data:
                value: >-
                  {% set s = (now() - states.counter.gas_pulses.last_changed).total_seconds() %}
                  {{ [states('input_number.gas_power') | float(0), 0.01 * 10.98 * 3600 / s] | min | round(1) }}
  # 4. after 3 quiet minutes or when HA starts, power is 0
  - action: input_number.set_value
    target:
      entity_id: input_number.gas_power
    data:
      value: 0
```

On every pulse the automation adds one to the counter and works out the power from the time between two pulses. The faster the wheel turns, the higher the power. **One pulse every 15 seconds is about 26 kW.** When the pulses stop, the power drops gradually and is zero after 3 quiet minutes. The trigger has both states set, **from** and **to** – otherwise the sensor coming back online after an outage would count as a pulse too.

- `mode: restart` is deliberate: every new pulse cancels the previous wait and starts over.
- Power = 0.01 m³ × 10.98 kWh/m³ × 3600 / seconds between pulses. The **40 kW cap** guards against nonsense when two pulses come quickly.
- Below roughly 2 kW (less than 1 pulse in 3 minutes) power shows 0 – but usage is still counted correctly. My boiler is 28 kW, and at full power a pulse comes roughly every 14 s.

**Magnet test on the desk:** hold the magnet to the tube and pull it away. The counter must go up and the power must rise. Only when it works on the desk, mount the tube on the gas meter – if something is off later, you know the problem is the position, not Home Assistant.

**Shorter alternative (untested):** a trigger-based template in `configuration.yaml` replaces the counter and the m³ template. It isn’t in the video and I haven’t tried it myself. Weak spot: if the stored state is lost, it starts from zero, and setting it to match the meter is harder. There is no power in it.

```yaml configuration.yaml
template:
  - triggers:
      - trigger: state
        entity_id: binary_sensor.gas_meter_contact
        from: "off"
        to: "on"
    sensor:
      - name: Gas usage
        unique_id: gas_usage
        unit_of_measurement: "m³"
        device_class: gas
        state_class: total_increasing
        state: "{{ (this.state | float(0) + 0.01) | round(2) }}"
```

:::warn The door sensor’s weak spot
The pulses are counted by **Home Assistant**. When you restart it or it’s unavailable for a while, turns in that time aren’t counted. The same goes for a flat battery in the sensor or a lost Zigbee signal. Method 2 solves that.
:::

Don’t want an ESP32 or code? Our reader Adam counts the pulses with a **Shelly Plus Uni** – [Gas meter in Shelly without programming](/en/from-your-homes/gas-meter-shelly-plus-uni/).

### Method 2: ESP32 and a reed module

Same principle, but the **ESP itself** counts the pulses and sends finished numbers to Home Assistant. A Home Assistant restart doesn’t bother it – it keeps counting. And there is no battery, a USB charger powers the ESP. You do need a **cable** though: my gas meter is outside and the ESP is indoors, about **8 metres** of ordinary **three-core cable** between them, and it works without problems.

The reed module has **three wires** (+, −, signal), and powered from 3.3 V it **outputs 3.3 V directly**. So unlike water, no logic level converter is needed here.

![Reed module with a glass tube, a potentiometer and four pins A0, G, +, D0](/img/clanky/voda-plyn-reed-modul.jpg)

In the video I use a small **ESP32-C6 Zero** board with the sensor on **GPIO2**:

| Reed module | ESP32 |
|---|---|
| `+` | 3.3 V |
| `G` | GND |
| `D0` | GPIO2 (pick your own pin, then change it in the code) |
| `A0` | not connected |

On an ordinary **ESP32 DevKit** board it’s the same, only D0 goes to e.g. **GPIO14** – as in the [wiring diagram](#wiring) in the water section.

**What I did differently:**

- I **carefully desoldered the glass tube** from the module board (it breaks easily!) and connected it to a **longer wire**.
- I **put the module board behind the gas meter** and placed **only the tube** in the reading recess.
- It worked most reliably when I placed it **not horizontally with the wheel, but – paradoxically – perpendicular**. It made no sense to me, but it works. So play with the position yourself.
- If you don’t want to desolder the tube, you can carefully **bend it into a different position** on the board.

The tube is light, so you can **tape it in place** or **3D print a holder**. The code is [below](#esphome-code).

## Factor and price from your bill

To convert cubic metres to kWh you need one number from your **gas bill**. You’ll find:

- the **gross calorific value** (kWh/m³) – **10.930** for me,
- the **volume conversion factor** – **1.005** for me.

Multiply them: **10.930 × 1.005 ≈ 10.98 kWh per m³**. This number goes into the template and into the ESP code. It can differ by supply point, so check it on your own bill.

The bill also shows the **price per kWh**. For the Energy dashboard add up **supply, distribution and storage** and include **VAT**. For me (bill for the first half of 2026, prices without VAT): supply 4.390 c, distribution and transport 1.415 c, storage 0.110 c – 5.915 c in total, with 23 % VAT **about 7.3 cents per kWh**.

:::tip The number can change
If you change the factor later, the template (or the ESP) recalculates the whole total and the Energy dashboard shows a jump. You can fix it in **Developer tools on the Statistics tab** (adjust the sum for the entity).
:::

## Water metering

### Find out what water meter you have

Do this first, before buying anything. **Standard utility water meters** have a small wheel in the dial with part of its surface **made of metal**. Yours may not.

![Sensus utility water meter with the lid open – dial with pointers and small wheels](/img/clanky/voda-plyn-vodomer.jpg)

If you do have the metal wheel, find out **how many litres one turn is** – 1 l, 10 l…? If you can’t read it from the dial or the meter’s documentation, run, say, 10 litres into a bucket and count the turns. For me it is **1 litre**. You will need this number in the code.

:::tip Water meter with a pulse output
Some water meters have a **ready-made pulse output** (a cable or a spot for the manufacturer’s sensor). It is rather rare, but if you have one, you skip all the position tuning – just wire the output in place of the sensor.
:::

### Test the inductive sensor

The inductive sensor has **three wires**: plus, minus and signal. It works simply – when there is **a metal object nearby**, it switches on (or off) and a voltage appears on (or disappears from) the signal wire. Whether it switches on or off depends on the version – **NO** (normally open) or **NC** (normally closed). The output type is usually on the sensor’s label.

Every switch = one turn of the wheel = **1 litre** for me.

![Inductive proximity sensor with a cable – the LED at the end lights up near metal](/img/clanky/voda-plyn-indukcny-snimac.jpg)

Before you solder anything, test it: connect the sensor to **5 V** and hold a metal object (a key, a screwdriver) to it. **The LED on the sensor should light up.** If it does, the sensor is fine.

### Diode or logic level converter

You can power the ESP32 from 5 V, but its **inputs (GPIO) only take 3.3 V**. The signal from the sensor is 5 V, so it needs protection in between. One of two things will do:

- **A diode** – the simplest, one part for a few cents. It also handles a 12 V sensor.
- **A 5 V / 3.3 V logic level converter** – more wiring, but safe. Most ordinary converters **can’t handle 12 V**, though.

#### Wiring with a diode

The diode works with an **NPN** output sensor (it’s on the label, e.g. “NPN NO”) – near metal it connects the signal to ground. The diode only lets the signal through one way: when the sensor switches, it pulls the ESP pin down to zero, and its 5 V (or 12 V) never reaches the ESP. When it doesn’t switch, the ESP’s internal pull-up resistor holds the pin at 3.3 V – it’s already on in the code below (`pullup: true`).

- **Sensor:** plus to 5 V, minus to GND, signal (black) to the diode’s **cathode** – the side with the stripe.
- The diode’s **anode** to the ESP pin of your choice – **GPIO27** in my code.
- With a **12 V** sensor, power it from a separate supply and **connect the supply’s minus to the ESP’s GND**.

Use a **Schottky diode** (e.g. 1N5819 or BAT43). Its voltage drop is small, so the ESP reliably reads a zero. With an ordinary diode (1N4148) the “zero” on the pin can already be too high.

:::info PNP output sensor
A **PNP** sensor puts the supply voltage on the signal wire near metal. A diode won’t help there – use a logic level converter.
:::

#### Wiring with a logic level converter

The converter works with both sensor types. This takes a bit of soldering, but it’s doable.

![5 V / 3.3 V logic level converter – HV side for 5 V, LV side for 3.3 V, two channels](/img/clanky/voda-plyn-konvertor.jpg)

The **HV** side is the 5 V world (sensor), the **LV** side the 3.3 V world (ESP). Connect the sensor signal to a channel input on the HV side and go from the output of **the same channel** on the LV side to the ESP pin. On the board in the photo that is the **RXI → RXO** direction (the green and blue arrows go from 5 V to 3.3 V).

:::warn Without protection you risk the ESP
For a while it ran without the converter and it worked. But 5 V on an ESP input is out of spec and you can **fry the ESP**. A diode or a converter costs a few cents – don’t skip it.
:::

### Wiring with the converter

The diagram below uses the logic level converter. With a diode the wiring is the same, just with the diode instead of the converter – [see above](#wiring-with-a-diode).

![Wiring: inductive sensor (brown +5 V, blue GND, black signal) through the logic level converter to GPIO27 of the ESP32; reed module (+ 3.3 V, G, D0) directly to GPIO14](/img/clanky/voda-plyn-zapojenie-en.svg)

- **Sensor:** plus to 5 V, minus to GND, signal to the converter’s **HV** input. Wire colours are usually brown (+), blue (−), black (signal) – check the label.
- **Converter:** HV to **5 V** (the 5V or VIN pin on the ESP), LV to **3.3 V** (3V3 pin), GND to GND.
- **Converter output** (LV side) to the ESP pin of your choice – **GPIO27** in my code.

:::info Which pin to choose
On an ESP32 DevKit board, safe inputs with an internal pull-up resistor include **GPIO 13, 14, 16–19, 21–23, 25–27, 32 and 33**. Avoid pins **0, 2, 5, 12 and 15** (they affect ESP boot), **6–11** (flash) and **34–39** (no internal pull-up). I originally had water on GPIO5 and ESPHome warned me on every upload – that’s why the code below uses GPIO27.
:::

### How to mount the sensor on the water meter

This is the **tricky part**. And one rule to start with:

:::warn Don’t physically tamper with the water meter
The water meter is a billing instrument – don’t drill into it, don’t glue anything inside, don’t remove seals. The construction must be **non-invasive**: the sensor only rests on the glass from the outside and the holder grips around the meter or the pipe.
:::

![Sensor placement: inductive sensor perpendicular on the glass right above the metal wheel, holder around the water meter; reed tube in the recess under the last wheel of the gas meter, perpendicular in my case](/img/clanky/voda-plyn-umiestnenie-en.svg)

Whether you use a **3D print** or a **metal bracket** is up to you. What matters is that the sensor **touches the glass right above the wheel** and sits exactly over it.

1. Move the sensor into a position where **the LED is on** (the metal plate is underneath).
2. Run water and watch the LED **blink** – it goes off and on with every turn.
3. If it blinks reliably at both low and high flow, you’ve got it.

This tuning took me a while, so give it time. One millimetre makes a difference.

:::tip Sensor doesn’t pick up the signal?
Inductive sensors have a shorter range at 5 V than at higher voltage. If you can’t “catch” the metal through the glass, **a higher supply (e.g. 12 V)** may help. But then the sensor needs its **own power supply** and a **diode** instead of the usual converter – most 5 V / 3.3 V logic level converters **can’t handle 12 V**. The wiring is [above](#wiring-with-a-diode).
:::

## ESPHome code

Install the **ESPHome Device Builder** in Home Assistant, create a new device and paste the code below. If ESPHome generated an encryption key in the `api:` section when you created the device (`encryption: key:`), keep it there. Wi-Fi details and passwords belong in `secrets.yaml`, not in the code.

The **first time**, upload the code over a **data USB cable** (not a charge-only one). If the computer doesn’t see the ESP, unplug it, **hold the BOOT button** and plug it back in; sometimes you need to install a USB driver. If the browser can’t reach USB (Home Assistant without HTTPS), download the file in *Factory format* and flash it through [web.esphome.io](https://web.esphome.io). **Later changes** go over Wi-Fi. More in the [ESP32 article](/en/diy/esp32-my-projects/). And if you get stuck, feel free to ask an **AI** – it really helped me.

In the code, change the `substitutions` section at the top:

- the **pin** you wired the sensor to (and the `esp32` block for a different board),
- **how many m³ one pulse is** (gas from the label, `0.01` for me; water 1 l = `0.001`),
- the **gas factor** – [the number from your bill](#factor-and-price-from-your-bill), `10.98` for me.

### Gas only

Exactly the code from the video – for an **ESP32-C6 Zero** with the sensor on **GPIO2**. This is how it runs on mine. After uploading, Home Assistant finds it on its own, you click **Add** and get cubic metres, kWh and power – no helpers, no automation.

```yaml gas-meter.yaml
substitutions:
  gas_pin: GPIO2
  pulse_m3: "0.01"      # from the gas meter label
  kwh_per_m3: "10.98"   # number from your bill

esphome:
  name: gas-meter
  friendly_name: Gas meter

esp32:
  board: esp32-c6-devkitc-1
  variant: esp32c6
  flash_size: 4MB
  framework:
    type: esp-idf

logger:

api:
  # encryption:
  #   key: "PASTE_THE_GENERATED_KEY_HERE"

ota:
  - platform: esphome

wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password

globals:
  - id: pulses
    type: int
    restore_value: true
    initial_value: '0'
  - id: last_pulse
    type: uint32_t
    restore_value: false
    initial_value: '0'
  - id: flow
    type: float
    restore_value: false
    initial_value: '0.0'

number:
  - platform: template
    name: Meter reading
    entity_category: config
    mode: box
    min_value: 0
    max_value: 99999
    step: 0.01
    unit_of_measurement: "m³"
    lambda: return id(pulses) * ${pulse_m3};
    set_action:
      - lambda: id(pulses) = lround(x / ${pulse_m3});

binary_sensor:
  - platform: gpio
    name: Pulse
    pin:
      number: ${gas_pin}
      mode:
        input: true
        pullup: true
    filters:
      - delayed_on_off: 50ms
    on_press:
      - lambda: |-
          const uint32_t now_ms = millis();
          // ignore a pulse less than 2 s after the previous one
          if (id(last_pulse) > 0 && now_ms - id(last_pulse) < 2000) return;
          id(pulses) += 1;
          if (id(last_pulse) > 0) {
            const float hours = (now_ms - id(last_pulse)) / 3600000.0f;
            if (hours > 0) id(flow) = ${pulse_m3} / hours;
          }
          id(last_pulse) = now_ms;
          id(gas_m3).update();
          id(gas_kwh).update();
          id(gas_power).update();

sensor:
  - platform: template
    name: Usage
    id: gas_m3
    unit_of_measurement: "m³"
    device_class: gas
    state_class: total_increasing
    accuracy_decimals: 2
    lambda: return id(pulses) * ${pulse_m3};
  - platform: template
    name: Energy
    id: gas_kwh
    unit_of_measurement: kWh
    device_class: energy
    state_class: total_increasing
    accuracy_decimals: 2
    lambda: return id(pulses) * ${pulse_m3} * ${kwh_per_m3};
  - platform: template
    name: Power
    id: gas_power
    unit_of_measurement: kW
    device_class: power
    state_class: measurement
    accuracy_decimals: 1
    update_interval: 10s
    lambda: |-
      // without pulses the power drops, after 3 minutes it is 0
      const uint32_t ms = millis() - id(last_pulse);
      if (ms > 180000) id(flow) = 0;
      else if (ms > 0) id(flow) = std::min<float>(id(flow), ${pulse_m3} * 3600000.0f / ms);
      return id(flow) * ${kwh_per_m3};
```

On an **ordinary ESP32 (DevKit) board** replace the `esp32` block with this and change the pin to e.g. `GPIO14`:

```yaml esp32-devkit.yaml
esp32:
  board: esp32dev
  framework:
    type: esp-idf
```

Whole pulses (`int`) are kept across ESP restarts (`restore_value`), so counting stays exact even at a high meter reading. A pulse arriving less than **2 seconds** after the previous one is ignored, so one turn is never counted twice. Real turns aren’t affected: 2 s between pulses would be almost 200 kW, and my 28 kW boiler gives a pulse roughly every 14 s. Set the **Meter reading** on the device page under Configuration **before adding it to the Energy dashboard**.

### Water and gas (+ Bluetooth proxy)

If you measure both, one ESP is enough. It can also act as a **Bluetooth proxy** for Home Assistant – one board, several jobs.

```yaml water-gas.yaml
substitutions:
  name: esp-water-gas
  friendly_name: Water and gas
  # Pins – change to wherever you wired the sensors
  water_pin: GPIO27       # water meter (diode or converter output)
  gas_pin: GPIO14         # gas meter (reed module D0)
  # How many m³ one pulse is
  water_pulse: "0.001"    # 1 turn = 1 litre
  gas_pulse: "0.01"       # from the gas meter label
  # Gas to energy: gross calorific value × volume conversion factor from your bill
  kwh_per_m3: "10.98"

esphome:
  name: ${name}
  friendly_name: ${friendly_name}
  comment: Water and gas metering (+ Bluetooth proxy)
  min_version: 2024.6.0
  name_add_mac_suffix: false

esp32:
  board: esp32dev
  framework:
    type: esp-idf

logger:

api:

ota:
  - platform: esphome

improv_serial:

wifi:
  fast_connect: true
  ssid: !secret wifi_ssid
  password: !secret wifi_password
  ap:
    ssid: "ESP Water Gas"
    password: !secret ap_password

captive_portal:

web_server:

# Optional: besides metering, the ESP also works as a Bluetooth proxy for Home Assistant
esp32_ble_tracker:
  scan_parameters:
    active: true

bluetooth_proxy:
  active: true

button:
  - platform: safe_mode
    name: Safe Mode Boot
  - platform: factory_reset
    name: Factory reset

# =====================
# COUNTERS – whole pulses, kept across restarts
# =====================
globals:
  - id: water_pulses
    type: int
    restore_value: true
    initial_value: '0'
  - id: gas_pulses
    type: int
    restore_value: true
    initial_value: '0'
  - id: last_water             # count at the last water flow calculation
    type: int
    restore_value: false
    initial_value: '-1'        # -1 = nothing to compare with yet after boot
  - id: water_flow_lpm
    type: float
    restore_value: false
    initial_value: '0.0'
  - id: last_gas_pulse
    type: uint32_t
    restore_value: false
    initial_value: '0'
  - id: gas_flow_m3h
    type: float
    restore_value: false
    initial_value: '0.0'

# =====================
# METER READINGS
# In HA under the device configuration – set once to match the meter
# =====================
number:
  - platform: template
    name: Water meter reading
    id: water_meter
    entity_category: config
    mode: box
    min_value: 0
    max_value: 999999
    step: ${water_pulse}
    unit_of_measurement: "m³"
    icon: "mdi:water"
    lambda: return id(water_pulses) * ${water_pulse};
    set_action:
      - lambda: |-
          id(water_pulses) = lround(x / ${water_pulse});
          id(last_water) = id(water_pulses);   // setting the reading is not flow
          id(water_meter).update();
          id(water_total).update();

  - platform: template
    name: Gas meter reading
    id: gas_meter
    entity_category: config
    mode: box
    min_value: 0
    max_value: 99999
    step: ${gas_pulse}
    unit_of_measurement: "m³"
    icon: "mdi:fire"
    lambda: return id(gas_pulses) * ${gas_pulse};
    set_action:
      - lambda: |-
          id(gas_pulses) = lround(x / ${gas_pulse});
          id(gas_meter).update();
          id(gas_total).update();
          id(gas_energy).update();

# =====================
# PULSES FROM THE SENSORS
# You see them in HA as binary sensors – handy for the first test
# =====================
binary_sensor:
  - platform: gpio
    name: Water pulse
    pin:
      number: ${water_pin}
      mode:
        input: true
        pullup: true
    filters:
      - delayed_on_off: 50ms
    on_press:
      - lambda: id(water_pulses) += 1;

  # Water running – stays on for 2 more minutes after the last litre (for leak alerts)
  - platform: template
    name: Water running
    lambda: return id(water_flow_lpm) > 0;
    filters:
      - delayed_off: 2min

  - platform: gpio
    name: Gas pulse
    pin:
      number: ${gas_pin}
      mode:
        input: true
        pullup: true
    filters:
      - delayed_on_off: 50ms
    on_press:
      - lambda: |-
          id(gas_pulses) += 1;
          const uint32_t now_ms = millis();
          if (id(last_gas_pulse) > 0) {
            const float hours = (now_ms - id(last_gas_pulse)) / 3600000.0f;   // time between pulses
            if (hours > 0) id(gas_flow_m3h) = ${gas_pulse} / hours;         // m³/h
          }
          id(last_gas_pulse) = now_ms;
          id(gas_total).update();
          id(gas_energy).update();
          id(gas_power).update();

# =====================
# SENSORS FOR HOME ASSISTANT
# Until you set the meter reading, usage is “unknown” – so the Energy dashboard doesn’t count a jump from zero
# =====================
sensor:
  - platform: template
    name: Water usage
    id: water_total
    unit_of_measurement: "m³"
    device_class: water
    state_class: total_increasing
    accuracy_decimals: 3
    update_interval: 15s
    lambda: |-
      if (id(water_pulses) == 0) return NAN;
      return id(water_pulses) * ${water_pulse};

  - platform: template
    name: Water flow
    unit_of_measurement: "L/min"
    device_class: volume_flow_rate
    state_class: measurement
    accuracy_decimals: 1
    update_interval: 15s
    lambda: return id(water_flow_lpm);

  - platform: template
    name: Gas usage
    id: gas_total
    unit_of_measurement: "m³"
    device_class: gas
    state_class: total_increasing
    accuracy_decimals: 2
    update_interval: 60s
    lambda: |-
      if (id(gas_pulses) == 0) return NAN;
      return id(gas_pulses) * ${gas_pulse};

  - platform: template
    name: Gas energy
    id: gas_energy
    unit_of_measurement: kWh
    device_class: energy
    state_class: total_increasing
    accuracy_decimals: 2
    update_interval: 60s
    lambda: |-
      if (id(gas_pulses) == 0) return NAN;
      return id(gas_pulses) * ${gas_pulse} * ${kwh_per_m3};

  - platform: template
    name: Gas flow
    unit_of_measurement: "m³/h"
    device_class: volume_flow_rate
    state_class: measurement
    accuracy_decimals: 3
    update_interval: 10s
    lambda: return id(gas_flow_m3h);

  - platform: template
    name: Gas power
    id: gas_power
    unit_of_measurement: kW
    device_class: power
    state_class: measurement
    accuracy_decimals: 1
    update_interval: 10s
    lambda: return id(gas_flow_m3h) * ${kwh_per_m3};   // m³/h × kWh/m³ = kW

# =====================
# RUNNING CALCULATIONS
# =====================
interval:
  # Water flow – pulses in 15 s converted to litres per minute
  - interval: 15s
    then:
      - lambda: |-
          const int now_count = id(water_pulses);
          if (id(last_water) >= 0 && now_count >= id(last_water)) {
            id(water_flow_lpm) = (now_count - id(last_water)) * ${water_pulse} * 1000.0f * 4.0f;   // m³ per 15 s → L/min
          }
          id(last_water) = now_count;

  # Gas – no pulse for 3 minutes means flow and power are 0
  - interval: 60s
    then:
      - lambda: |-
          if (id(last_gas_pulse) > 0 && millis() - id(last_gas_pulse) > 180000) {
            id(gas_flow_m3h) = 0;
          }
```

And in `secrets.yaml` in ESPHome:

```yaml secrets.yaml
wifi_ssid: "YourNetworkName"
wifi_password: "YourWiFiPassword"
ap_password: "FallbackHotspotPassword"
```

The gas-only version doesn’t need `ap_password`.

:::warn Using an older version of the code from this article? Update it
The original code (until 8 Dec 2026) added 0.01 m³ (water 0.001 m³) to a decimal number that has limited precision on the ESP. At higher meter readings every pulse was rounded down – with a gas meter **above 4,096 m³** it reads about **2.3 % low**, a water meter similarly already **above 1,000 m³**. The new code counts **whole pulses** and converts them to m³ only when sending, so nothing gets lost.

After uploading the new code the **old reading doesn’t carry over**. Usage stays **unknown** in HA until you set **Water meter reading** and **Gas meter reading** again in the device configuration. Sensor names stayed the same, so you don’t need to set up the Energy dashboard again. The amount the old code under-counted gets added in one go when you set the reading – if that bothers you, fix it in **Developer tools → Statistics**. There is also a new **Gas energy** sensor in kWh.
:::

:::info What I changed in the code compared to the version that ran for me
- The **fallback Wi-Fi password** (`ap:`) is in `secrets.yaml` – in my original code it was written straight into the file.
- **Water moved from GPIO5 to GPIO27** – GPIO5 affects how the ESP boots.
- **The counters are visible in HA** – before they were hidden (`internal: true`) and you couldn’t set the starting reading to match the meter.
- **Gas flow in m³/h** and water flow in **L/min** – units Home Assistant knows.
- **Water running sensor** (since 12 Dec 2026) – for the [water leak alerts](#water-leak-alerts).
:::

## First test

Once the code is uploaded and you see the device in Home Assistant, it’s time for the first test – still **on the desk**, not on the meter:

1. Open the device in HA and find **Gas pulse** (just **Pulse** in the gas-only version), or **Water pulse**.
2. Hold a **magnet** to the reed sensor and a **metal object** to the inductive sensor.
3. The pulse should toggle every time. Wave the magnet faster and the **power** goes up.

Then set the gas (and water) meter reading in the device configuration to match the meters – **before adding it to the Energy dashboard**. The water + gas version only shows usage once the reading is set (until then it’s **unknown**), so the Energy dashboard doesn’t count a jump from zero. Finally mount the sensors on the meters and tune the position.

## Home Assistant and the Energy dashboard

In Home Assistant you’ll see these sensors:

| Sensor | What it shows |
|---|---|
| **Water usage** | total reading in m³ |
| **Water flow** | current flow in L/min (calculated every 15 s) |
| **Water running** | on while water runs (and 2 min after the last litre) – for alerts |
| **Gas usage** | total reading in m³ |
| **Gas energy** | total in kWh |
| **Gas flow** | current flow in m³/h |
| **Gas power** | the power your boiler is burning right now, in kW |

In the gas-only version they are called **Usage**, **Energy** and **Power**. With the door sensor they are your helpers **Gas energy** and **Gas power**.

Door sensor or ESP, from here it’s the same: **Settings → Dashboards → Energy → Edit**. Under **gas consumption** click **Add source**, pick the sensor in **kWh** (the “Gas energy” helper or “Energy” from the ESP) and choose a **static price** in €/kWh from your bill – €0.073/kWh for me. Wait for the first bar – it can take up to an hour, nothing is broken. Add water the same way, with the price per m³ (supply + sewage).

The Energy dashboard then gives you daily, weekly and monthly usage – straight **in euros**.

![Water usage in the Energy dashboard for October 2026 – one bar per day, 17.81 m³ in total (screenshot from my HA)](/img/clanky/voda-plyn-ha-spotreba-oktober.png)

![Water summary for October 2026 in the Energy dashboard: 17.81 m³ for €58.32](/img/clanky/voda-plyn-ha-naklady-oktober.png)

In October that was **17.81 m³ of water for €58.32** at our house. You can also clearly see days when something extra happened – almost 1.6 m³ on 13 October. Gas is high in winter for heating and hot water and almost zero in summer. **A winter day costs me roughly €3 to €4**, in summer it’s almost zero because solar heats the water. From 1 Jan to 6 Dec 2026 it was **7,343 kWh for €524.29**. With a well-placed sensor the readings match the gas meter and the bill to **99 %**.

## Water leak alerts

The usage chart is nice, but the real value of water metering is in the **alerts**. They save you from a flooded flat or a wet wall. I have three:

1. **Water running for 30 minutes non-stop** – exactly what caught our stuck toilet flush. On a normal day we use around 500 litres; that day almost 1,600.
2. **Slow leak** – in 24 hours there isn’t a single hour without water running.
3. **Nobody’s home, but water is running.**

You add all three the same way: **Settings → Automations & scenes → Create automation**, top right **⋮ → Edit in YAML**. Change the entity names to yours. `binary_sensor.water_and_gas_water_running` and `sensor.water_and_gas_water_flow` are the **Water running** and **Water flow** sensors from the water + gas code above, and replace `notify.notify` with your own service, e.g. `notify.mobile_app_your_phone`.

### The “Water running” sensor from the ESP

Flow is calculated every 15 seconds. When water runs slowly, it alternates between 0 and 4 L/min – and the automation would start counting from scratch at every zero. That’s why the water + gas code has a **Water running** sensor: it turns on with the first litre and only turns off **2 minutes** after the last one. You don’t need to add anything to `configuration.yaml` – just upload the current code to the ESP. In Home Assistant it’s `binary_sensor.water_and_gas_water_running`, handy on a dashboard too.

### 1. Water running for 30 minutes

```yaml water-30-minutes.yaml
alias: Water running for 30 minutes
description: Alerts when water has been running for half an hour non-stop (stuck toilet flush, open tap).
triggers:
  - trigger: state
    entity_id: binary_sensor.water_and_gas_water_running
    to: "on"
    for:
      minutes: 30
actions:
  - action: notify.notify
    data:
      title: 💧 Water has been running for 30 minutes
      message: >-
        Current flow: {{ states('sensor.water_and_gas_water_flow') }} L/min.
        Check the toilet and the taps.
mode: single
```

:::tip False alarm during a long shower
We once got an alert because someone took a long shower. Set the time limit to suit you – just change `minutes: 30` to, say, 60. But better one false alarm than thousands of litres down the drain.
:::

### 2. Slow water leak

A dripping toilet barely shows in the chart. But a normal household has at least **one hour a day when no water flows at all** – usually at night. If no such hour comes in a full 24 hours, you probably have a leak somewhere.

This needs one helper: **Settings → Devices & services → Helpers → Create helper → Date and/or time**, name **Last hour without water**, type **date and time**. Entity: `input_datetime.last_hour_without_water`. Set it to the current date and time right after creating it.

The automation writes the time into it while it’s quiet: as soon as water hasn’t run for an hour, and then every 10 minutes **for as long as the quiet lasts**. If no water runs for 3 days (say you’re on holiday), the time keeps moving forward the whole time, so there’s no false alarm. The alert only comes when 24 hours pass since the last quiet hour:

```yaml water-slow-leak.yaml
alias: Slow water leak
description: Alerts when there hasn't been a single hour without water use in 24 hours.
triggers:
  - trigger: state
    entity_id: binary_sensor.water_and_gas_water_running
    to: "off"
    for:
      hours: 1
    id: quiet
  - trigger: time_pattern
    minutes: /10
    id: quiet
  - trigger: template
    value_template: >-
      {{ now().timestamp()
         - state_attr('input_datetime.last_hour_without_water', 'timestamp') | float(now().timestamp())
         > 24 * 3600 }}
    id: leak
actions:
  - choose:
      # Quiet for at least an hour (even if it lasts days) – move the last-quiet-hour time forward
      - conditions:
          - condition: trigger
            id: quiet
          - condition: state
            entity_id: binary_sensor.water_and_gas_water_running
            state: "off"
            for:
              hours: 1
        sequence:
          - action: input_datetime.set_datetime
            target:
              entity_id: input_datetime.last_hour_without_water
            data:
              timestamp: "{{ now().timestamp() }}"
      # 24 hours without a single quiet hour
      - conditions:
          - condition: trigger
            id: leak
          - condition: state
            entity_id: binary_sensor.water_and_gas_water_running
            state: "on"
        sequence:
          - action: notify.notify
            data:
              title: 💧 Possible water leak
              message: >-
                In the last 24 hours there wasn't a single hour without water use.
                Check the toilet, the taps and the water meter.
mode: queued
```

The `state: "on"` condition on the alert also stops a report when the ESP is off (the sensor is then unavailable, not “running”).

You see it best when you’re away for a while, like on holiday. Then the water meter shouldn’t move by a single litre.

### 3. Nobody’s home, but water is running

If the washing machine, dishwasher and watering are all off and nobody’s home, running water means trouble. The automation takes presence from the **Home** zone (`zone.home` shows how many people are home). Change the washer, dishwasher and watering entities to yours – if you don’t have one, delete the line.

```yaml water-nobody-home.yaml
alias: Water running and nobody home
description: Alerts when nobody is home and water is running anyway.
triggers:
  - trigger: state
    entity_id: binary_sensor.water_and_gas_water_running
    to: "on"
    for:
      minutes: 2
  - trigger: numeric_state
    entity_id: zone.home
    below: 1
    for:
      minutes: 10
conditions:
  - condition: numeric_state
    entity_id: zone.home
    below: 1
  - condition: state
    entity_id: binary_sensor.water_and_gas_water_running
    state: "on"
  - condition: state
    entity_id:
      - binary_sensor.washer_running
      - binary_sensor.dishwasher_running
      - switch.watering
    state: "off"
actions:
  - action: notify.notify
    data:
      title: 💧 Water running and nobody home
      message: >-
        Flow: {{ states('sensor.water_and_gas_water_flow') }} L/min.
  # If your main water valve is controlled from HA, you can close it right here:
  # - action: valve.close_valve
  #   target:
  #     entity_id: valve.main_water_valve
mode: single
```

:::me How I have it
I don’t have a main water valve controlled from Home Assistant – there’s nowhere to fit one without breaking walls. The notification is enough for me.
:::

## Which method to choose

| | Door sensor | ESP32 |
|---|---|---|
| Power | battery, over a year for me | USB supply |
| Connection | Zigbee | Wi-Fi |
| Cable to the gas meter | not needed | yes, even several metres |
| Who counts | Home Assistant | the ESP |
| When HA restarts | pulses are lost | keeps counting |
| Setup in HA | 3 helpers + automation | ready-made entities |

Can’t get a cable to the gas meter but have Zigbee there? **Door sensor** – it’s the simplest. Can you run a cable there and have somewhere to hide the ESP? Definitely go with the **ESP32**.

## Is reading the gas and water meter legal?

This is the question I get most often, so I went through the Slovak and Czech energy acts and court rulings on unauthorised consumption. **I found no rule that forbids a passive sensor next to the meter**, and no dispute about such a sensor.

- **What the law punishes:** consumption through a meter that someone tampered with so it measures less, or through a meter with a **broken seal**. That is how both the Slovak Energy Act (§ 82) and the Czech Energy Act (§ 74) define it. A sensor that doesn’t touch the meter and doesn’t affect the measurement is neither.
- **The pulse output is meant for this.** The Slovak metrology decree expects add-on devices to be connected to gas meters and lists a potential-free switching contact for the low-frequency output – which is exactly a reed switch.
- **The disputes are about seals.** Fines in Slovakia are around €1,500–1,900, and every case I found was about a damaged or replaced seal.
- **You are liable for the seal even if someone else broke it.** Courts call it strict liability. So the biggest risk is damaging the seal while mounting, not the sensor itself.

:::tip Stay on the safe side
- Leave the seal, the glass and the meter body alone. No glue, no drilling, no screws.
- **Never use a magnet** near the meter.
- When mounting, **take a photo of the seal and the whole meter** – if anyone claims it was damaged, you have proof.
- The sensor must come off without a trace and must not block reading or replacing the meter.
- If the meter is in the fence and the reader comes while you are away, add a label: “Sensor for my own consumption monitoring, does not interfere with the meter”.
:::

This is my reading of the rules and rulings, not legal advice.

## Things to watch out for

- **Don’t tamper with the meter.** The sensor only rests on the outside, the holder grips around. Never put a magnet near the gas meter.
- **Never 5 V straight into an ESP pin.** Water always goes through a diode or a logic level converter.
- **Compare HA with the meter for a few days.** If the numbers drift apart, the sensor misses some turns (or catches them twice) – move the tube by a millimetre or two, or change its orientation.
- **Power cuts.** The reading is saved to the ESP’s memory (by default ESPHome does this once a minute), so after a power cut you lose at most the pulses from the last minute. And while the ESP isn’t running, pulses aren’t counted at all.
- **Low gas usage.** Power is calculated from the time between pulses and drops to 0 after 3 minutes without a pulse. At 0.01 m³ per pulse this means usage below roughly 2 kW shows as 0 – but the consumption is still counted correctly.
- **Water flow in steps.** With 1 litre per pulse and a calculation every 15 s, the smallest step is 4 L/min. That is enough for tracking usage and leaks.

## Result

It takes some fiddling – mainly with the sensor position. But for **a few euros** you get **reliable metering** straight from the utility meters, live water flow, [water leak alerts](#water-leak-alerts), the boiler’s power in kW and gas usage in euros. It has been working like this for me for several years.

If you get stuck or have a different type of water or gas meter, [write to me](/en/about/) – happy to help. And if you want to know what to do with the numbers next, see [Where to start a smart home? Metering electricity, water and gas](/en/energy/start-with-energy-metering/). How I show the boiler’s power on the wall in our living room is in the [wall dashboard](/en/my-home/wall-dashboard/) article.
