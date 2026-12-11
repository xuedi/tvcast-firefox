<h1 align="center">tvcast-firefox</h1>

<p align="center"><b>Send the YouTube video you are watching to your TV, through tvcast.</b><br>
A small TV icon on the YouTube player: click it, and the video goes on playing on the TV<br>
from where you were. The TV stays offline; tvcast fetches the stream and passes it on.</p>

---

**Not written yet.** This is the browser add-on for [tvcast](https://github.com/xuedi/tvcast),
planned to work like this:

- A **TV icon** in the top-right corner of the YouTube player, shown while the pointer is over
  the player. A click pauses the video in the browser and sends its link and the current time to
  tvcast, which plays it on the TV with VLC.
- **Play on TV** in the right-click menu of any YouTube link.
- An options page with your tvcast address and a Test button. The add-on talks to nothing else.

It needs a tvcast with YouTube switched on (yt-dlp installed next to it). Firefox and LibreWolf,
Manifest V3, plain JavaScript, no build step, no dependencies.

## Licence

[EUPL v1.2](LICENSE).
