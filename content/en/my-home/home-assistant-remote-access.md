---
id: ha-remote-access
title: Home Assistant remote access – 5 ways, risks, prices and how-tos
description: How to reach Home Assistant away from home – an open port, Home Assistant Link, Tailscale, WireGuard and a Cloudflare Tunnel. Prices, risks, what a stranger sees with each one, and step-by-step guides.
section: home
also: start
level: 2
date: 2026-12-24
slug: home-assistant-remote-access
cover: /img/clanky/titulky/home-assistant-mimo-domu.jpg
tldr: By default you **can't reach Home Assistant from outside, and that's a good thing**. If you need it away from home, the easiest way is the paid **Home Assistant Link**, and the free ones are **Tailscale** or **WireGuard**. A **Cloudflare Tunnel** also works from someone else's computer, but only with protection in front of the login. Don't open a port straight to Home Assistant.
---

You install Home Assistant, put it on your phone and everything works. Then you leave the house and nothing does. **Home Assistant remote access** isn't there by default, because it runs in your home, not on someone else's server. Until you set up something extra, you can only reach it from your home network.

That's not a bug, it's an advantage. Automations keep running without you. So the first question is whether you need access from outside at all. If you do, here are five ways, each with the same check: **what does a stranger see when they come to your door?**

::youtube FXkc8zbLF6E Home Assistant remote access on video (Slovak, with an English audio track) – five ways, what a stranger sees with each one, what they cost over 5 years and the mistake I made with my tunnel.
:::chapters
- 0:00 What a stranger sees
- 0:27 Why you can’t see Home Assistant from outside
- 1:11 What can happen if someone gets in #what-happens-if-someone-gets-in
- 2:02 Way 1: open port #way-1-an-open-port
- 2:36 Why a strong password isn’t enough #why-a-good-password-isn-t-enough
- 3:20 Way 2: Home Assistant Link #way-2-home-assistant-link
- 4:18 Ways 3 and 4: Tailscale and WireGuard #way-3-tailscale
- 5:28 Way 5: Cloudflare Tunnel, and my mistake #way-5-a-cloudflare-tunnel
- 6:15 The fix: another door before the login #protection-an-e-mail-code-before-the-login
- 7:08 Comparison and 5-year cost #five-ways-side-by-side
- 7:56 Which one to choose #which-one-i-d-pick
- 8:51 Check what a stranger sees at your home #a-one-minute-test-what-a-stranger-sees
:::

:::info Where this comes from
I'm not a security expert. At home I use a **Cloudflare Tunnel** and **WireGuard**. I describe Home Assistant Link, Tailscale and the open port based on the official documentation. Prices are from 24 December 2026.
:::

## Five ways side by side

| Way | Price | What a stranger sees | Someone else's computer | Mobile app |
|---|---|---|---|---|
| Open port | €0, sometimes a public IP | the HA login | ✅ | ✅ |
| Home Assistant Link | €7.50/month or €75/year | the HA login, if they know the address | ✅ | ✅ sets itself up |
| Tailscale | €0 for a household of up to 6 people | nothing | ❌ | ⚠️ only with the VPN on |
| WireGuard | €0, sometimes a public IP | nothing | ❌ | ⚠️ only with the VPN on |
| Cloudflare Tunnel | a domain, about €10/year | the HA login | ✅ | ✅ |
| Cloudflare Tunnel with protection | a domain, about €10/year | only a Cloudflare page | ✅ with an e-mail code | ✅ with a certificate |

**Someone else's computer** means one where you can't install a VPN.

A **public IP address** is one that can be reached directly from the internet. Some providers don't give you one and you share a single address with other customers (CGNAT). In that case an open port or your own WireGuard won't work, the other ways will. As an example, a static address from Telekom in Slovakia costs €4.03 a month.

### Which one I'd pick

- **I don't want to deal with it:** Home Assistant Link.
- **My own phone is enough and I don't want to pay:** Tailscale.
- **My router can do VPN and I have a public IP:** WireGuard on the router.
- **I also need someone else's computer and don't mind tinkering:** a Cloudflare Tunnel, always with protection.
- **A port open straight to Home Assistant:** no.

:::me How I have it
I have a **Cloudflare Tunnel** and **WireGuard** next to it. The tunnel, because I don't have to keep a VPN on all the time and I can also get home from a computer where I can't get a VPN running.
:::

## What happens if someone gets in

It's not just about them flashing your lights:

1. **They watch.** They see when you're home and when you're not, when you go to sleep, and if you have cameras there, their picture too. For a burglar that's a ready-made schedule.
2. **They control.** Lights, heating, sockets, and if you've connected them, the alarm or locks too.
3. **They administer.** With an administrator account they can install their own program, get to the saved access to your other services and try other devices on your network from there.

So keep the administrator account to yourself and give everyone else a regular one. That one still controls devices, but it can't change the settings.

:::warn Do you suspect someone is in?
1. Turn off outside access.
2. In your profile, under **Security**, log out all devices and delete any long-lived tokens you don't recognise.
3. Change the passwords of all accounts and delete accounts you don't recognise.
4. If they had an administrator account, restore a backup from before the attack and change the passwords of the services connected to Home Assistant too.
:::

## Why a good password isn't enough

In 2023 a bug was found in Home Assistant that made it possible to **bypass the login**. It had been there since 2017 and affected installations with the Supervisor. Affected users got the fix automatically, and the developers hadn't heard of anyone being hacked through it. But neither a password nor two-factor authentication would have helped.

In December 2026 more critical bugs turned up in a library Home Assistant uses. Version **2026.12.2** fixed them. Check that you have at least that one.

That's why it's good to have one more door in front of the login, or not to put the login on the internet at all.

## Before you start: four things for every way

1. **Update** Home Assistant. Don't wait with a security fix.
2. **A password** you don't use anywhere else.
3. **Two-factor authentication:** click your profile, open **Security** and enable the authenticator app under multi-factor authentication. Do it for everyone who can log in from outside.
4. **Whoever doesn't need outside access shouldn't have it.** In the user's settings, allow them to log in only from the home network.

## Way 1: an open port

On the router you forward a port from the internet straight to Home Assistant. I'm leaving the how-to out on purpose. The login is on the internet right away, and without your own encryption your password travels in readable form. The [Home Assistant documentation](https://www.home-assistant.io/docs/configuration/remote/) itself says that just opening a port isn't secure.

:::warn Is a port still open from the past?
Look at Port Forwarding on your router. If you see port 8123, or any other that leads to Home Assistant, get another way running first and then remove it.
:::

## Way 2: Home Assistant Link

The official service, called **Home Assistant Cloud** until December 2026. It costs €7.50 a month or €75 a year, with a 31-day trial.

1. In the Home Assistant settings open **Home Assistant Link** (Home Assistant Cloud in older versions) and create an account.
2. Turn on **remote access**. You get your own address.
3. According to the provider, the mobile app sets itself up.

The price also includes an encrypted off-site backup and the Google and Alexa connection. The majority of net profits goes to developing Home Assistant and other open source projects. According to the provider, the connection is encrypted all the way to your home, so not even they can see into it.

**Keep in mind:** whoever knows the address sees the login. That makes two-factor authentication a must. With the December bugs, the provider temporarily switched off remote access for older versions until they were updated.

## Way 3: Tailscale

A VPN where you set up nothing on the router and don't even need a public IP. It's free for a household of up to 6 users, with no limit on devices.

1. Create an account at [tailscale.com](https://tailscale.com) and turn on two-factor authentication for it. Whoever has this account has a way into your home.
2. In Home Assistant open **Settings → Apps** (formerly Add-ons), install **Tailscale** and start it.
3. Open its web UI, log in and confirm the connection.
4. In **Settings → System → Network → HTTP server** turn on **Trust X-Forwarded-For** and add `127.0.0.1` to the trusted proxies. Home Assistant will restart.
5. In the Tailscale app settings, turn on sharing through **Serve**.
6. Install Tailscale on your phone too and log in with the same account. You'll find the address in the Tailscale admin console; put it into the Home Assistant app as the external one.

:::warn Serve, not Funnel
**Serve** makes Home Assistant available only to your devices. **Funnel** puts it on the public internet, and you don't want that here.
:::

There's a detailed walkthrough [on the Tailscale blog](https://tailscale.com/blog/remotely-access-home-assistant).

## Way 4: WireGuard

Also a VPN, but you run it yourself and need no account with anyone else. It's best when your router can do it directly. Menu names differ by manufacturer, the principle is the same:

1. Check that you have a **public IP address**. If it changes, turn on dynamic DNS on the router.
2. In the router settings find **VPN server** and create one of the **WireGuard** type.
3. Add a client for **each device separately**. You can then remove a lost phone without touching the others.
4. Install the WireGuard app on your phone and scan the QR code or load the configuration file. It contains a key to your network, so don't send it anywhere.
5. Turn off WiFi, turn on WireGuard and open Home Assistant at its **home** address.

**Keep in mind:** with the VPN on, you usually reach the whole home network, not just Home Assistant. Without the VPN the app can't connect home and your location doesn't update either. The same goes for Tailscale.

## Way 5: a Cloudflare Tunnel

Your home connects out to Cloudflare by itself and you open your own address in any browser. You open nothing on the router and need no public IP. You do need your own domain.

:::me Where I got burned
Router closed, done. Or so I thought. But a tunnel hides the router, **not the login**. That was still public. So treat the protection below as part of the guide, not as an extra.
:::

:::info You have to trust Cloudflare
The encrypted connection ends with them and a new one continues to your home. With a VPN there's no such middleman.
:::

### The tunnel

1. Add your domain to Cloudflare so it manages the DNS.
2. In Home Assistant install the [Cloudflared](https://github.com/homeassistant-apps/app-cloudflared) app. Don't start it yet.
3. In **Settings → System → Network → HTTP server** turn on **Trust X-Forwarded-For** and add the trusted proxies `172.30.33.0/24` and `fd0c:ac1e:2100::/48`. Then restart Home Assistant.
4. **Before you start the tunnel**, set up the protection from the next part. That way the address is never open, not even for a moment.
5. Enter your address in the app settings, start it and log in to Cloudflare using the link in its log.

```yaml cloudflared.yaml
external_hostname: ha.example.com
```

### Protection: an e-mail code before the login

It's called **Cloudflare Access** and it's free for up to 50 users. In Cloudflare open **Zero Trust**:

1. **Integrations → Identity providers:** add **One-time PIN**.
2. **Access controls → Applications:** create a **Self-hosted** application for `ha.example.com`, without a path.
3. **Policy:** action **Allow**, condition **Emails** and only your e-mail. Never *Everyone*.
4. **Session Duration:** 24 hours or less if you also use someone else's computer.

After saving, open the address in a private window. You should see a Cloudflare page, not Home Assistant. Turn on two-factor authentication for your e-mail too, because it's now one of the keys.

### Exceptions for location and Google

Some services can't enter a code from an e-mail. In the Access application you add them under **Public path overrides**:

| Path | When you need it |
|---|---|
| `/api/webhook/*` | location and sensors from phones that use this address |
| `/api/google_assistant` and `/auth/token` | only if you connected Google manually, without Link |

Don't add anything broader, such as `/api/*` or `/auth/*`.

:::warn A webhook is its own password
Whoever knows a webhook's address can trigger it without logging in. So in your own automations use a long random ID, not a word that can be guessed. If you block countries in Cloudflare, that applies to these paths too, and Google usually connects from abroad.
:::

### The mobile app: a certificate instead of a code

After I turned Access on, the web worked right away, but **the app stopped**. It doesn't expect a page asking for a code. The solution is a second address where the phone proves itself with a certificate. You install it once and the app works as before, even without a VPN.

The order matters: **first the rule, only then the address.**

**1. The certificate.** For your domain in Cloudflare open **SSL/TLS → Client Certificates**, choose **Add Certificate** and let it create both the key and the certificate. Save them as `phone.key` and `phone.pem`. The key won't be shown again. Under **Hosts** add `mobile.example.com`.

**2. The rule.** In **Security → Security rules** create a custom rule with the action **Block**:

```text cloudflare-rule.txt
(http.host eq "mobile.example.com" and not (starts_with(http.request.uri.path, "/api/webhook/") and len(http.request.uri.path) eq 77) and (not cf.tls_client_auth.cert_verified or cf.tls_client_auth.cert_revoked))
```

In words: no valid certificate, no entry. The only exception is 64-character webhooks, which the app uses to send your location. Check that the rule is really active, because Cloudflare asks for one more confirmation.

**3. The address.** Only now add the second address to the tunnel and restart the app:

```yaml cloudflared.yaml
external_hostname: ha.example.com
additional_hosts:
  - hostname: mobile.example.com
    service: http://homeassistant:8123
```

Check the port in **Settings → System → Network**. New Home Assistant OS installations since version 2026.8 use port 80.

**4. The file for your phone.** On a computer, combine the key and the certificate into one file. The command asks for a new password, which you'll then enter on the phone:

```bash
openssl pkcs12 -export -inkey phone.key -in phone.pem -name "HA app" -keypbe PBE-SHA1-3DES -certpbe PBE-SHA1-3DES -macalg sha1 -out phone.p12
```

**5. Installation (Android).** Move `phone.p12` to the phone with a cable, not by e-mail. Search the settings for "certificate" and install it as a **VPN & app user certificate**.

**6. The app.** In the server settings change the external address to `https://mobile.example.com`. When the app asks for a certificate, pick "HA app".

**7. The test.** Turn off WiFi and the VPN and open the app. Then open the same address on a phone without the certificate; it should be blocked.

:::warn Does the app show a 403 or fail to connect?
Turn off **HTTP/3** in Cloudflare: open **Speed → Settings → Protocol Optimization** for your domain. Over HTTP/3 the app [may not send the certificate](https://github.com/home-assistant/android/issues/8211), and Cloudflare then blocks it. Mine stopped working even over WireGuard, and this is what fixed it. A website on the same domain keeps working over HTTP/2. Then force stop the app, clear its cache (not its data) and open it again.
:::

Once everything works, delete the key files from the computer and the phone. **If you lose the phone**, revoke the certificate in Client Certificates (Revoke) and log its session out in Home Assistant.

:::me How I have it
Tested on a **Google Pixel 10 Pro**. The app opens on mobile data too, without a VPN. I haven't tried it on an iPhone. A viewer confirmed under the video that it works on their iPhone 16 too. According to the documentation, Wear OS won't use the installed certificate.
:::

## A viewer's tip: Apple Home

One more way came up in the comments under the video. If you have an iPhone and a **HomePod or an Apple TV** at home, Home Assistant can pass selected devices to the Apple Home app through the [HomeKit Bridge](https://www.home-assistant.io/integrations/homekit/) integration. Away from home you then control them from that app, with the HomePod or Apple TV acting as a [home hub](https://support.apple.com/en-us/102557). You open nothing on the router and Home Assistant stays closed at home.

- **You only see what you pick.** Not the whole Home Assistant with its dashboards and settings.
- **Without a HomePod or an Apple TV it doesn't work away from home**, and there is no Home app for Android.
- **The door here is your Apple Account.** Give it a strong password and two-factor authentication. Add locks and the alarm only if you really need them from outside.

I don't have this at home, so this is based on the Home Assistant and Apple documentation.

## A one-minute test: what a stranger sees

1. Turn off WiFi and the VPN on your phone.
2. Open a private window and enter your address.
3. Look at what comes up.

If you see the Home Assistant login, so does everyone who knows the address. With Link that's normal, with a tunnel you're missing the protection.

## How do you connect?

:::poll ha-mimo-domu How do you reach Home Assistant away from home?
- link: Home Assistant Link (Cloud)
- tailscale: Tailscale
- wireguard: WireGuard or another VPN
- tunel: Cloudflare Tunnel
- port: An open port
- nijako: I don't, home is enough
:::

## In one sentence

Pick your way by what a stranger sees with it, and if that's the Home Assistant login, put one more door in front of it.

What Home Assistant runs on in my house and how I back it up is in [My homelab](/en/my-home/homelab/). Why a home should work without the internet too is in the [rules I build my smart home by](/en/my-home/smart-home-rules/). And if you're just starting out, see [Installing Home Assistant](/en/start-here/installing-home-assistant/).
