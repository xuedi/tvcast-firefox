"use strict";
// On YouTube's video pages: a TV button in the top-right corner of the player, shown while the
// pointer is over it. A click pauses the video here and asks the add-on to send it to tvcast,
// from where it was; a note on the page says how it went.

(() => {
  const api = globalThis.browser;
  const BTN = "tvcast-btn";
  let paused = null; // the video this script paused, to start again if the TV did not take it

  function videoPage() {
    const p = location.pathname;
    return (p === "/watch" && new URLSearchParams(location.search).has("v")) || /^\/(shorts|live)\/./.test(p);
  }

  function player() {
    const id = location.pathname.startsWith("/shorts/") ? "#shorts-player" : "#movie_player";
    return document.querySelector(id) || document.querySelector(".html5-video-player");
  }

  function video() {
    const p = player();
    return p && p.querySelector("video");
  }

  // pause stops the video and says where it was.
  function pause() {
    const v = video();
    if (!v) {
      return 0;
    }
    if (!v.paused) {
      v.pause();
      paused = v;
    }
    return v.currentTime || 0;
  }

  function resume() {
    if (paused) {
      paused.play().catch(() => {});
      paused = null;
    }
  }

  function svg() {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    const parts = [
      ["rect", { x: "2", y: "4", width: "20", height: "14", rx: "2", fill: "none", stroke: "currentColor", "stroke-width": "2" }],
      ["path", { d: "M8 21h8M12 18v3", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" }],
      ["path", { d: "M10 8.5v5l4.2-2.5z", fill: "currentColor" }],
    ];
    for (const [tag, attrs] of parts) {
      const e = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) {
        e.setAttribute(k, v);
      }
      s.append(e);
    }
    return s;
  }

  let toastTimer;
  function toast(text, ok) {
    let t = document.querySelector(".tvcast-toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "tvcast-toast";
      t.setAttribute("role", "status");
    }
    (document.fullscreenElement || document.body).append(t); // seen in full screen too
    t.textContent = text;
    t.classList.toggle("err", ok === false);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), ok === false ? 9000 : 5000);
  }

  async function send(ev) {
    ev.preventDefault();
    ev.stopPropagation();
    const b = ev.currentTarget;
    if (b.disabled) {
      return;
    }
    const t = pause();
    b.disabled = true;
    b.classList.add("busy");
    toast("Sending it to the TV…");
    let a;
    try {
      a = await api.runtime.sendMessage({ type: "play", url: location.href, t });
    } catch (e) {
      a = { ok: false, error: "The tvcast add-on did not answer: " + e.message };
    }
    b.disabled = false;
    b.classList.remove("busy");
    show(a.ok, a.ok ? "On the TV: " + a.title : a.error);
  }

  function show(ok, text) {
    toast(text, ok);
    if (ok) {
      paused = null;
    } else {
      resume();
    }
  }

  // keep YouTube's player from taking the button's clicks and taps as its own
  const swallow = (ev) => ev.stopPropagation();

  function ensure() {
    const p = videoPage() ? player() : null;
    for (const b of document.querySelectorAll("." + BTN)) {
      if (b.parentElement !== p) {
        b.remove();
      }
    }
    if (!p || p.querySelector(":scope > ." + BTN)) {
      return;
    }
    const b = document.createElement("button");
    b.type = "button";
    b.className = BTN;
    b.title = "Play on TV";
    b.setAttribute("aria-label", "Play on TV");
    b.append(svg());
    b.addEventListener("click", send);
    for (const e of ["mousedown", "mouseup", "pointerdown", "pointerup", "dblclick", "touchstart", "touchend", "keydown"]) {
      b.addEventListener(e, swallow);
    }
    p.append(b);
  }

  api.runtime.onMessage.addListener((m) => {
    if (m && m.type === "now") {
      return Promise.resolve({ url: location.href, t: pause() });
    }
    if (m && m.type === "toast") {
      show(m.ok, m.text);
    }
    return undefined;
  });

  let queued = false;
  const later = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        ensure();
      });
    }
  };
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("yt-navigate-finish", later);
  ensure();
})();
