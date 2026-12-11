<p align="center">
  <img src="icons/tv.svg" width="96" alt="A TV with a play sign">
</p>

<h1 align="center">tvcast-firefox</h1>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.1.0-9141ac.svg" alt="Version">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-EUPL_v1.2-9141ac.svg" alt="License"></a>
  <img src="https://img.shields.io/badge/Firefox-140+-9141ac.svg" alt="Firefox 140+">
</p>

<p align="center"><b>Send the YouTube video you are watching to your TV, through your own tvcast.</b><br>
A TV button in the corner of YouTube's player: click it, and the video goes on playing on the TV<br>
from where you were. The TV stays offline; tvcast fetches the stream and passes it on.</p>

---

This is the browser add-on for [tvcast](https://github.com/xuedi/tvcast), the small Go program
that plays your FileFin library, live TV and YouTube on a TV through VLC, with the TV kept off
the internet. The add-on is only a button: tvcast (with [yt-dlp](https://github.com/yt-dlp/yt-dlp)
next to it) finds the video's stream and plays it on the TV.

## What it does

- **A TV button** in the top-right corner of YouTube's player, shown while the pointer is over
  the player (always on touch screens). A click pauses the video in the browser and sends its
  link and the current time to tvcast; a note on the page says "On the TV: <title>", or why not,
  and the video plays on in the browser if the TV did not take it.
- **"Play on TV"** in the right-click menu of any YouTube link, thumbnails included, and "Play
  this video on TV" on a video page.
- **The toolbar button** sends the video of the current tab, from where it is.
- Works on `youtube.com` and `m.youtube.com`: videos, Shorts and live streams. Firefox for
  Android too (no right-click menu there).

## What it sends where

Only to the **one address you set**, your tvcast: the video's link and the second you were at,
as `POST /api/youtube`. Nothing to anyone else, no account, no tracking, no data kept but that
address. The add-on needs no permission for your tvcast's address: tvcast allows browser add-ons
through CORS on that one route.

## Install

The add-on is not on addons.mozilla.org. Until a signed build is in the
[releases](https://github.com/xuedi/tvcast-firefox/releases):

- **Try it**: `about:debugging` → *This Firefox* → *Load Temporary Add-on…* → this folder's
  `manifest.json`. It stays until the browser restarts.
- **Keep it** in Firefox Developer Edition, Nightly or LibreWolf with
  `xpinstall.signatures.required` set to `false` in `about:config`: zip the folder's files
  (`web-ext build`) and install the zip from `about:addons` → *Install Add-on From File…*.

Then open the add-on's **options**, enter your tvcast's address (`http://192.168.1.10:8096`, the
one you open tvcast at), **Save**, and **Test** says whether tvcast answers and YouTube is on.

tvcast 0.9 or later is needed, with YouTube switched on in its Settings (the yt-dlp program set).

## Development

Plain JavaScript, no build step, no dependencies.

```bash
npx web-ext lint     # Mozilla's checks
npx web-ext run      # a fresh Firefox with the add-on loaded
npx web-ext build    # the zip, in web-ext-artifacts/
```

`background.js` talks to tvcast, `content.js` and `content.css` are the button and the note on
YouTube's page, `options.html` / `options.js` the address. The manifest's
`content_security_policy` leaves out Manifest V3's default `upgrade-insecure-requests`: with it,
Firefox turns the request to a tvcast on `http://` into `https://`, and it fails.

## License

[EUPL v1.2](LICENSE)
