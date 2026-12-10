---
id: opentherm-baxi
author: peter-glemba
cover: /img/clanky/titulky/opentherm.jpg
title: OpenTherm and Home Assistant – a Baxi boiler with custom weather compensation and 16 burner starts an hour
description: How Peter connected a Baxi gas boiler to Home Assistant via OpenTherm and an ESPHome gateway, built his own weather-compensation curve and found the burner lighting 16 times in one hour.
section: community
also: diy
level: 3
date: 2026-12-10
time: '22:00'
slug: opentherm-baxi-boiler-home-assistant
tldr: 'I connected my Baxi gas boiler to Home Assistant via **OpenTherm** and an ESPHome gateway. The thermostat in HA decides *when* to heat, my own weather-compensation curve decides *what water temperature*. Once I started tracking the heat demand, heating and flame separately, I found the burner **lit 16 times** during a single hour of heating. Raising the bottom point of the curve helped in my case.'
---

:::info From your homes
I didn't write this article – a reader did: **Peter** from western Slovakia. It's the first article in the [From your homes](/en/from-your-homes/) section: real setups from your homes, with your numbers and your mistakes. The text is Peter's, I only edited it to fit the style of the site.
:::

When the thermostat calls for heat, it looks as if the boiler runs for an hour straight. In my house, though, the burner lit **16 times** in one such hour. I only found out when I started tracking the thermostat demand, heating and flame separately through **OpenTherm in Home Assistant**.

In this article I'll show what I run, what helped me while tuning it and what I'm still testing. It's the experience from one specific house with radiators, not a universal guide.

:::warn Careful – boiler service settings
While commissioning, my boiler locked out with error **E133**, and only a full automatic calibration brought it back. The values in this article apply to my boiler and my setup. Before changing any parameters, **write down the original values**, change **only one at a time**, and leave a persistent fault to an authorised service technician.
:::

## What I have at home

| Part | What I have | Price |
|---|---|---|
| Boiler | Baxi Duo‑Tec Compact E 1.24, condensing gas boiler | – |
| Heating | cast radiators with 156 sections in eight rooms, a towel radiator in the bathroom and five other, newer radiators; ordinary thermostatic valves | – |
| OpenTherm gateway | HomeMaster OpenTherm Gateway OTGW‑R1 (ESP32, DIN rail, optically isolated OpenTherm, 2 × 1‑Wire, relay) | €121.05 incl. shipping from Romania |
| Control | Home Assistant, ESPHome (local API) | – |
| Room sensor | Aqara in the hallway (reference) | €18 |
| Installation | DIY | no labour cost |

![Baxi Duo-Tec Compact boiler with the HomeMaster OTGW-R1 gateway on a DIN rail to its left](/img/clanky/opentherm-kotol-baxi-brana.jpg)
*The Baxi boiler, with the HomeMaster OTGW‑R1 gateway on a DIN rail on the left (green LED).*

The gateway talks to the boiler over OpenTherm and to Home Assistant over the local ESPHome API – **no cloud**. Details are in the [HomeMaster documentation](https://github.com/isystemsautomation/homemaster-dev/blob/site/OpenthermGateway/README.md).

The Baxi was installed in May 2026, replacing the original 18-year-old boiler. That one supported OpenTherm too, but I ran it with a classic room thermostat that was badly placed in the house.

With the gateway and Home Assistant I got a **clear view of what's happening inside the boiler** and the ability to tune the heating water temperature with my own weather compensation. Fault alerts help too, for example on low water pressure. That way I can deal with a problem before it shows up as no hot water or a cold house.

## How the control is split

Control has two independent jobs. The thermostat decides **when** the house wants heat. Weather compensation decides **what temperature** the water in the radiators should be.

1. **Thermostat in HA** (a virtual thermostat called House heating) watches the hallway temperature and switches the demand to the boiler via `CH enable`.
2. **Weather compensation in HA** calculates the target heating water temperature `T_set` from the outdoor temperature.
3. **The HomeMaster gateway** sends both commands to the boiler over OpenTherm and returns its data to HA: flame, heating, hot water, temperatures.

![Control diagram: room sensor → thermostat in HA, outdoor temperature → weather compensation in HA, both into the HomeMaster OTGW gateway and on to the Baxi boiler; feedback goes to history and alerts in HA](/img/clanky/opentherm-schema.png)
*The thermostat decides when, weather compensation decides how hot. Home Assistant stores the feedback from the boiler. (Diagram labels in Slovak.)*

For diagnostics I track three separate signals: **thermostat demand**, **heating reported by the boiler** and **flame**. That's exactly how I can see the burner lighting several times during one long demand.

## Setting up the Baxi boiler for OpenTherm

After connecting the gateway, I changed the service parameters one at a time. After each change I checked the boiler start, communication, heating and hot water.

To unlock the extended service parameters I set **P22 = 22** in the service menu. Only then could I set P45 and P67 for my OpenTherm setup ([Baxi service manual, p. 23](https://baxi.ru/upload/iblock/a5e/hy18osducqcjnt45ngm0dezzrcq06j5i/Servisnaya-instruktsiya-dlya-kotlov-DUO-TEC-_ENG_novaya-versiya_.pdf#page=23)).

| Parameter | My value | What it does |
|---|---|---|
| P10 | 02 | The water setpoint comes from an external controller. With other values, heating over OpenTherm didn't work. |
| P16 | 00 | Upper water limit in the boiler is 85 °C; my automation in HA only writes 30–60 °C. |
| P45 | 01 | OpenTherm enabled on the boiler. |
| P67 | 02 | OpenTherm mode: 00 = automatic, 01 = Baxi, 02 = standard. With 00 and 01 heating worked, but the boiler didn't heat hot water. |
| P13 | 100 | Maximum heating output (factory value). |
| P15 | 00 | Minimum heating output (factory value). |
| P18 | 03 | 3-minute wait before relighting in heating mode (factory value). |

Source: [official Slovak manual for the Baxi Duo‑Tec Compact E](https://www.baxi.sk/index.php?cmd=download&id=2230#page=102), chapter 14 – parameter settings.

### What held me up during commissioning

- **Error E133 after start-up.** The boiler locked out, and the lockout persisted even after disconnecting the gateway and restoring the original settings. Only a full automatic calibration helped. I never found the cause. Baxi lists E133 as a failed ignition.
- **An acknowledged write is not heating.** The boiler confirmed a setpoint change from 45 to 48 °C (`WRITE_ACK`), but heating was off and the display showed about 28 °C – more likely the current water temperature. The acknowledgement only says the boiler accepted the value. Whether it's actually heating, I check by the flame and water temperature.
- **The protocol vs. your boiler.** To a request for `otc_hc_ratio` (ID 58) the boiler replied `UNKNOWN_DATAID`, but it accepted the modulation limit (ID 14). Not everything OpenTherm knows is supported by your boiler.
- **Recovery after a restart.** After a gateway restart, ESPHome may restore the last water setpoint. The `CH enable` switch is set to `RESTORE_DEFAULT_OFF` – the gateway tries to restore its saved state and stays off if there isn't one ([ESPHome documentation](https://esphome.io/components/switch/#base-switch-configuration)). After a Home Assistant restart, a separate safeguard blocks any new `T_set` write for at least 10 minutes and then waits for valid data and an available gateway.

## My own weather-compensation curve in Home Assistant

Weather compensation sets the radiator water temperature from the outdoor temperature: **the colder it is outside, the warmer the water**. The boiler then heats more evenly, and a condensing boiler is more efficient at lower water temperatures.

**Shadow mode first.** I let the calculation run without writing to the boiler. I compared the calculated and the set water temperature and checked the points in between as well as invalid inputs. Only then did I switch writes on.

The curve has 8 points, with linear interpolation between them.

| Outside (°C) | Starting curve T_set (°C) | Current curve T_set (°C) |
|---|---|---|
| +15 | 30 | 34 |
| +10 | 32 | 36 |
| +5 | 36 | 38 |
| 0 | 40 | 40 |
| −5 | 45 | 45 |
| −10 | 50 | 48 |
| −15 | 55 | 50 |
| −20 | 60 | 52 |

In mild weather I gradually **raised the bottom point of the curve**, because the boiler kept cycling at low water temperatures. For frosty weather I **lowered** the points instead and keep tuning them depending on whether the boiler holds the required temperature in the house. The goal: heat with the lowest water temperature that still keeps us comfortable and lets the boiler condense.

Alerts from Home Assistant help. A few times they caught the boiler heating while the hallway temperature was dropping. It turned out my wife was airing the house. So before the next change to the curve, I first check what caused the drop.

### When it writes to the boiler

- When heating starts, after data recovers, after weather compensation is switched on, and **every 10 minutes** while heating.
- Only with fresh data and a difference of **at least 1 °C** (a 0.4 °C difference won't trigger a write).
- Only within **30 to 60 °C**.

I get the outdoor temperature from the boiler over OpenTherm (`t_outside`). Once a minute, Home Assistant samples a validated helper value and calculates an approximately 30-minute average from it.

### When the outdoor temperature doesn't change

On the night of 25–26 November, Home Assistant received no new report from the outdoor sensor for almost seven hours. The last known value was 1 °C and the gateway kept sending other data. After three hours without a fresh outdoor temperature, the calculation and new writes were blocked – exactly as intended.

**Fix:** `force_update: true` on the outdoor sensor in ESPHome. Since then, even identical values come through, roughly every 8 seconds. The three-hour safeguard stayed, and a separate automation reports invalid data and its recovery.

## 16 burner starts in an hour – what 29 October showed

The thermostat called for heat for a full hour without a break. In that time the burner **lit 16 times**.

![Chart of 29 Oct 2026, 14:08 to 15:08: HA demand lasts the whole hour, the burner flame comes on 16 times, boiler water temperature swings between about 31 and 43 °C with a setpoint of 32.6 °C](/img/clanky/opentherm-cyklovanie-29-oktobra.png)
*Green bar = heat demand, orange = individual burns, purple = hot water heating (ended at 14:08:15). The blue line is the boiler water temperature, the brick-red one the 32.6 °C setpoint. (Chart labels in Slovak.)*

The required water temperature was 32.6 °C. After each ignition it rose to about 43 °C, the burner switched off and a moment later lit again. One possible explanation: under those conditions the radiators were taking less heat than the boiler delivered even at its lowest output.

| Date (October 2026) | Starts while heating | Of which burns shorter than 3 min |
|---|---|---|
| 22 October | 13 | 11 |
| 27 October | 4 | 1 |
| 29 October | 25 | 23 |
| 30 October | 13 | 12 |

*Source: Home Assistant history export. The detailed record starts on 21 October and has gaps during outages.*

### What I did about it

I started with the bottom point of the curve at **30 °C** at +15 °C outside. While tuning, I raised it to **32 °C** – in one hour on 1 November the boiler lit once and the flame burned for about 58 minutes. In other hours at 32 °C, though, the short starts came back. So I gradually raised the bottom point to **34 °C**. Since then I've stopped seeing repeated short cycles in the operation I monitor – it's my observation from everyday running, not a lab measurement.

![Comparison of two hours with similar outdoor temperature: 29 October with a 30 °C bottom point and 16 new flame starts, 1 November with a 32 °C bottom point, one start and continuous burning](/img/clanky/opentherm-porovnanie-hodin.png)
*Top: 29 October (bottom point 30 °C, 16 starts); bottom: 1 November (bottom point 32 °C, 1 start). Green = heating reported by the boiler, orange = flame, purple = hot water. (Chart labels in Slovak.)*

While tuning I also took into account **delayed room temperature reports** from the Aqara in the hallway. When a new reading arrives late, the thermostat may hold the heat demand longer – and with it how long the boiler stays in heating mode. I haven't verified that this causes individual burner starts, though.

### Alert to my phone

An automation alerts me when cycling is likely: **5 completed burns within 30 minutes**, averaging under 3 minutes, a demand lasting at least 20 minutes and at least 10 minutes since the last hot water heating. The message arrives at most once every 3 hours. Then I go back to the history and compare days with similar weather and hot water use.

## What the room sensors showed me

A thermostat is only as good as the sensor it heats by.

- **Aqara in the hallway** – the reference sensor. For the thermostat I also track the time of the last report, because the thermostat only reacts to a reading it actually receives.
- **Meross in the kitchen** – on 21 October it showed the target temperature about 35 minutes before the demand ended. It's a different room, so it also says something about differences between rooms.
- **SHT40 with Tasmota** – across 159 paired readings (14–21 Nov), after filtering it read on average 0.37 °C higher than the Aqara (median +0.43 °C). Before switching the reference, I'd compare the sensors side by side at the same height.
- **AM2302 on an ESP32 in the boiler room** – swings of roughly 18 to 28 °C. I haven't found the cause yet; first I'm checking placement and power supply.

## Dashboard in Home Assistant

On the main dashboard I see the status of heating, the boiler and hot water. For diagnostics I have a separate **Boiler** view: faults, gateway availability, water, return, hot water and flue gas temperatures.

![Main dashboard Domov Pro: house consumption, air conditioning and heating status, boiler and hot water, room temperatures](/img/clanky/opentherm-dashboard-domov.png)
*Main dashboard – heating, boiler, hot water and room temperatures in one place (Slovak UI).*

![Diagnostic Boiler view: boiler faults, low water pressure, burner fault, gateway WiFi, ESP uptime, water, return, hot water and flue gas temperatures](/img/clanky/opentherm-dashboard-kotol.png)
*Boiler view – all fault flags from OpenTherm, gateway status and temperatures.*

![ESPHome device page: heating controls, maximum output 100 %, temperatures, burner activity and related automations](/img/clanky/opentherm-zariadenie-esphome.png)
*The gateway's device page in Home Assistant – output limit set to 100 %, current output 0 % and the list of automations that work with the boiler.*

## Boiler and heating automations

| Automation | What it does |
|---|---|
| Weather compensation – sampling | Every minute refreshes the validated helper input feeding an approximately 30-minute average. |
| Weather compensation – restart protection | After an HA start waits 10 minutes; allows writes only with valid data and an available gateway. |
| Weather compensation – T_set write | While there's demand, checks every 10 minutes and writes on a difference ≥ 1 °C within 30–60 °C. |
| Weather compensation – data outage | Reports 2 minutes of invalid data (at the earliest 15 min after an HA start) and its recovery. |
| Weather compensation – curve too low | At least an hour of demand, room more than 0.5 °C below target and no improvement in 30 min. Max. once every 6 h. |
| Weather compensation – curve too high | At least 3 thermostat cycles in 2 h averaging under 15 min. Max. once every 6 h. |
| Boiler – frequent burner switching | 5 burns in 30 min averaging under 3 min (details above). |
| Heating – demand mismatch | Alerts on a mismatch between demand and heating after 5 minutes outside active hot water heating. |
| Boiler – fault | New fault after 1 minute, reminder every 30 minutes, notice when cleared. |
| Boiler – unusual behaviour | Extreme temperatures, long burner run, long hot water heating, burner without demand. |
| Heating – hallway getting colder | After 3 hours of heating the temperature dropped by at least 0.3 °C – a draught or weak heating. |
| Heating – thermometer LED | Red = heating, green = not heating, off = unclear state. |

The curve-too-low and curve-too-high diagnostics only alert me – I adjust the curve points by hand.

### Three automations to download

Below are three complete automations: **restart protection**, **controlled T_set write** and **sampling** of the outdoor temperature every minute. The comment at the top lists the helper entities and sensors they need. The heating curve, filters, thermostat and ESPHome config are separate – rename the entities to match your installation (the IDs are Slovak, as in my setup). You can also [download the file](/subory/opentherm-weather-compensation.yaml).

```yaml opentherm-weather-compensation.yaml
# OpenTherm and Home Assistant – weather-compensated heating in a family house
# Attachment to Peter's article on TinkerMyHome. Source: config export from 26 Nov 2026.
# (Entity IDs are Slovak, as in Peter's setup – rename them to match yours.)
#
# Three complete automations in list format for Home Assistant.
# Add them to your automations file and adjust the references to existing entities.
# The file does not define the heating curve, filters, thermostat or ESPHome config.
#
# Inputs from the installation
# - sensor.kotol_vonkajsia_teplota_opentherm: placeholder ID of the raw outdoor temperature.
#   Use a sensor that regularly reports even an unchanged value. The original ESPHome
#   sensor uses force_update: true.
# - sensor.ekvitermika_vonkajsia_teplota_validovany_zdroj: validated filter input.
# - sensor.ekvitermika_vonkajsia_teplota_filtrovana: filtered outdoor temperature.
# - sensor.ekvitermika_vypocitany_t_set: target water temperature from the heating curve.
# - binary_sensor.ekvitermika_poziadavka_na_kurenie: the thermostat calls for heat.
# - binary_sensor.kotol_esp_status and device_tracker.kotol: gateway availability.
#   The original check requires both on and home at the same time.
# - number.kotol_boiler_ch_setpoint: heating water setpoint written to the gateway.
#
# Helpers in Home Assistant
# - input_boolean.ekvitermika_povolena: manual permission to write.
# - input_boolean.ekvitermika_data_pripravene: data-ready flag.
# - input_datetime.ekvitermika_posledny_start_ha and
#   input_datetime.ekvitermika_posledny_zapis_t_set: date and time.
# - input_number.ekvitermika_minimalna_zmena: minimum difference for a write in °C.
#   If the value is missing or invalid, the automation uses 1 °C.
#
# Before enabling writes, check that the inputs are available, the temperature is
# calculated correctly and the ready flag behaves after a restart. The 30–60 °C range
# belongs to the setup described in the article.

- id: opentherm_ekvitermika_ochrana_po_restarte
  alias: Weather compensation - data ready and restart protection
  description: After a start, clears the ready flag for 10 minutes. Data is allowed only with a valid raw
    outdoor temperature at most 3 hours old, a valid filter and the boiler online.
  triggers:
    - trigger: homeassistant
      event: start
      id: start
    - trigger: state
      entity_id:
        - sensor.kotol_vonkajsia_teplota_opentherm
        - sensor.ekvitermika_vonkajsia_teplota_filtrovana
        - binary_sensor.kotol_esp_status
        - device_tracker.kotol
      id: data
    - trigger: time_pattern
      minutes: /1
      id: watchdog
  conditions: []
  actions:
    - choose:
        - conditions:
            - condition: trigger
              id:
                - start
          sequence:
            - action: input_boolean.turn_off
              target:
                entity_id: input_boolean.ekvitermika_data_pripravene
            - action: input_datetime.set_datetime
              target:
                entity_id: input_datetime.ekvitermika_posledny_start_ha
              data:
                datetime: '{{ now().strftime(''%Y-%m-%d %H:%M:%S'') }}'
    - choose:
        - conditions:
            - condition: template
              value_template: |-
                {% set source = states['sensor.kotol_vonkajsia_teplota_opentherm'] %}
                {% set value = states('sensor.ekvitermika_vonkajsia_teplota_filtrovana') %}
                {% set stamp = as_timestamp(source.last_reported, 0) if source is not none else 0 %}
                {{ not (source is not none and is_number(source.state) and -40 <= source.state | float <= 50
                and is_number(value) and -40 <= value | float <= 50
                and ((value | float) - (source.state | float)) | abs <= 10
                and stamp > 0 and 0 <= as_timestamp(now()) - stamp < 10800
                and is_state('binary_sensor.kotol_esp_status', 'on') and is_state('device_tracker.kotol', 'home')) }}
          sequence:
            - action: input_boolean.turn_off
              target:
                entity_id: input_boolean.ekvitermika_data_pripravene
        - conditions:
            - condition: template
              value_template: |-
                {% set source = states['sensor.kotol_vonkajsia_teplota_opentherm'] %}
                {% set value = states('sensor.ekvitermika_vonkajsia_teplota_filtrovana') %}
                {% set stamp = as_timestamp(source.last_reported, 0) if source is not none else 0 %}
                {{ source is not none and is_number(source.state) and -40 <= source.state | float <= 50
                and is_number(value) and -40 <= value | float <= 50
                and ((value | float) - (source.state | float)) | abs <= 10
                and stamp > 0 and 0 <= as_timestamp(now()) - stamp < 10800
                and is_state('binary_sensor.kotol_esp_status', 'on') and is_state('device_tracker.kotol', 'home') }}
            - condition: template
              value_template: '{{ (as_timestamp(now()) - state_attr(''input_datetime.ekvitermika_posledny_start_ha'',
                ''timestamp'') | float(as_timestamp(now()))) >= 600 }}'
          sequence:
            - action: input_boolean.turn_on
              target:
                entity_id: input_boolean.ekvitermika_data_pripravene
  mode: restart
- id: opentherm_ekvitermika_zapis_t_set
  alias: Weather compensation - controlled T_set write to the boiler
  description: While heating, writes only a calculated T_set of 30–60 °C, with fresh data and a difference
    of at least 1 °C. Never touches the thermostat or CH enable.
  triggers:
    - trigger: state
      entity_id: binary_sensor.ekvitermika_poziadavka_na_kurenie
      to: 'on'
      id: start_kurenia
    - trigger: state
      entity_id: input_boolean.ekvitermika_povolena
      to: 'on'
      id: povolenie_ekvitermiky
    - trigger: state
      entity_id: input_boolean.ekvitermika_data_pripravene
      to: 'on'
      id: obnovenie_dat
    - trigger: time_pattern
      minutes: /10
      id: periodicka_kontrola
  conditions:
    - condition: state
      entity_id: input_boolean.ekvitermika_povolena
      state: 'on'
    - condition: state
      entity_id: input_boolean.ekvitermika_data_pripravene
      state: 'on'
    - condition: state
      entity_id: binary_sensor.ekvitermika_poziadavka_na_kurenie
      state: 'on'
    - condition: template
      value_template: |-
        {% set source = states['sensor.kotol_vonkajsia_teplota_opentherm'] %}
        {% set value = states('sensor.ekvitermika_vonkajsia_teplota_filtrovana') %}
        {% set stamp = as_timestamp(source.last_reported, 0) if source is not none else 0 %}
        {{ source is not none and is_number(source.state) and -40 <= source.state | float <= 50
        and is_number(value) and -40 <= value | float <= 50
        and ((value | float) - (source.state | float)) | abs <= 10
        and stamp > 0 and 0 <= as_timestamp(now()) - stamp < 10800
        and is_state('binary_sensor.kotol_esp_status', 'on') and is_state('device_tracker.kotol', 'home') }}
    - condition: template
      value_template: '{{ states(''sensor.ekvitermika_vypocitany_t_set'') | float(none) is not none and
        30 <= states(''sensor.ekvitermika_vypocitany_t_set'') | float <= 60 }}'
    - condition: template
      value_template: '{{ states(''number.kotol_boiler_ch_setpoint'') | float(none) is not none }}'
    - condition: template
      value_template: '{{ (states(''sensor.ekvitermika_vypocitany_t_set'') | float - states(''number.kotol_boiler_ch_setpoint'')
        | float) | abs >= states(''input_number.ekvitermika_minimalna_zmena'') | float(1) }}'
  actions:
    - condition: template
      value_template: |-
        {% set source = states['sensor.kotol_vonkajsia_teplota_opentherm'] %}
        {% set value = states('sensor.ekvitermika_vonkajsia_teplota_filtrovana') %}
        {% set stamp = as_timestamp(source.last_reported, 0) if source is not none else 0 %}
        {{ source is not none and is_number(source.state) and -40 <= source.state | float <= 50
        and is_number(value) and -40 <= value | float <= 50
        and ((value | float) - (source.state | float)) | abs <= 10
        and stamp > 0 and 0 <= as_timestamp(now()) - stamp < 10800
        and is_state('binary_sensor.kotol_esp_status', 'on') and is_state('device_tracker.kotol', 'home') }}
    - action: number.set_value
      target:
        entity_id: number.kotol_boiler_ch_setpoint
      data:
        value: '{{ [30, [60, states(''sensor.ekvitermika_vypocitany_t_set'') | float] | min] | max | round(1)
          }}'
    - action: input_datetime.set_datetime
      target:
        entity_id: input_datetime.ekvitermika_posledny_zapis_t_set
      data:
        datetime: '{{ now().strftime(''%Y-%m-%d %H:%M:%S'') }}'
  mode: single
  max_exceeded: silent
- id: opentherm_ekvitermika_minutove_vzorkovanie
  alias: Weather compensation – outdoor temperature sampling every minute
  description: Once a minute, refreshes only the validated helper sensor so the average gets samples even when
    the temperature doesn't change. Does not refresh the physical sensor or the boiler and does not extend the freshness of the original reading.
  triggers:
    - trigger: time_pattern
      minutes: /1
    - trigger: homeassistant
      event: start
  conditions: []
  actions:
    - action: homeassistant.update_entity
      target:
        entity_id: sensor.ekvitermika_vonkajsia_teplota_validovany_zdroj
  mode: single
```

:::tip Before you enable writing to the boiler
Let the weather compensation calculate without writing first (helper `input_boolean.ekvitermika_povolena` off). Check the inputs, the calculation and the ready flag after an HA restart. The 30–60 °C range applies to my setup – with underfloor heating it would be completely different.
:::

## Next step: backup control over ESP‑NOW

I'm still developing this part. The goal: **keep basic heating running even if Home Assistant or the home network goes down** (as long as the boiler and ESP modules have power).

A room node would send its reading straight to the boiler node over [ESP‑NOW](https://esphome.io/components/espnow/). The boiler node would take over control only after a confirmed outage, within fixed limits and checking the age of the last message. Once HA is back, it hands control back.

Before deploying it I want to test an HA restart, a Wi‑Fi outage, losing the room node and devices coming back in different orders.

## How I'd start today

1. Check OpenTherm support for the exact boiler model and write down the original settings.
2. Get data collection running – and check heating and hot water separately.
3. Let the weather compensation calculate in shadow mode and compare it with how the boiler actually behaves.
4. Switch writes on under supervision and tune the curve in small steps based on history, comfort and burn length.

## ESPHome configuration of the gateway

An excerpt of the OpenTherm blocks from the live config ([ESPHome OpenTherm documentation](https://esphome.io/components/opentherm/)). `initial_value: 48` is only used when there's no saved value. The entity range in ESPHome (20–70 °C) and the write limit in HA (30–60 °C) are two separate settings.

```yaml opentherm-gateway.yaml
opentherm:
  id: ot_bus
  in_pin: GPIO21
  out_pin: GPIO26

binary_sensor:
  - platform: opentherm
    fault_indication:
      name: "Boiler Fault Indication"
      entity_category: diagnostic
    flame_on:
      name: "Boiler Flame On"
    ch_active:
      name: "Boiler CH Active"
    dhw_active:
      name: "Boiler DHW Active"
    low_water_pressure:
      name: "Boiler Low Water Pressure"
      entity_category: diagnostic

sensor:
  - platform: opentherm
    t_boiler:
      name: "Boiler Water Temperature"
    rel_mod_level:
      name: "Boiler Relative Modulation Level"
    t_dhw:
      name: "Boiler DHW Temperature"
    t_ret:
      name: "Boiler Return Temperature"
    t_outside:
      name: "Boiler Outside Temperature"
      force_update: true   # send even an unchanged value to HA

number:
  - platform: opentherm
    t_set:
      name: "Boiler CH Setpoint"
      min_value: 20
      max_value: 70
      restore_value: true
      initial_value: 48
    t_dhw_set:
      name: "Boiler DHW Setpoint"
      min_value: 35
      max_value: 60
      restore_value: true
      initial_value: 48
    max_rel_mod_level:
      name: "Boiler Max Relative Modulation Level"
      min_value: 0
      max_value: 100
      restore_value: true
      initial_value: 100

switch:
  - platform: opentherm
    ch_enable:
      name: "Boiler CH Enable"
      restore_mode: RESTORE_DEFAULT_OFF   # restore saved state, otherwise off
```

The excerpt is cut down to the OpenTherm blocks. The full gateway config also includes other ESPHome settings (WiFi, API, OTA).

:::me Igy's note
I only switch my boiler on via an ESP relay on the external thermostat input – simpler, but with no burner data and no weather compensation. How I do it is in [Smart heating](/en/my-home/smart-heating/). Peter's article shows how much you can get out of a boiler that speaks OpenTherm – and above all, that **"the boiler is heating" doesn't mean it's burning evenly**. If you have something at home worth showing too, write to [ahoj@tinkermyhome.com](mailto:ahoj@tinkermyhome.com).
:::
