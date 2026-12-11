"use strict";
const api = globalThis.browser;
const addr = document.getElementById("addr");
const out = document.getElementById("out");

function say(text, ok) {
  out.textContent = text;
  out.className = ok === undefined ? "" : ok ? "ok" : "err";
}

// address reads what was typed as tvcast's origin: http:// when no scheme is given, no path.
function address(s) {
  s = s.trim();
  if (!s) {
    return "";
  }
  if (!/^https?:\/\//i.test(s)) {
    s = "http://" + s;
  }
  const u = new URL(s);
  return u.origin;
}

async function test(base) {
  say("Asking " + base + "…");
  try {
    const r = await fetch(base + "/api/youtube", { cache: "no-store" });
    const a = await r.json();
    if (!a.ok || !a.version) {
      throw new Error("not tvcast");
    }
    if (a.youtube) {
      say(`tvcast ${a.version} answers, and YouTube is on.`, true);
    } else {
      say(`tvcast ${a.version} answers, but YouTube is off: set the yt-dlp program in tvcast's Settings.`, false);
    }
  } catch {
    say(`No tvcast with YouTube answers at ${base} (tvcast 0.9 or later is needed).`, false);
  }
}

document.getElementById("form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  let base;
  try {
    base = address(addr.value);
  } catch {
    say("That is not an address, e.g. http://192.168.1.10:8096", false);
    return;
  }
  await api.storage.local.set({ tvcast: base });
  addr.value = base;
  if (base) {
    await test(base);
  } else {
    say("Saved: no address, so the add-on sends nothing.");
  }
});

document.getElementById("test").addEventListener("click", async () => {
  try {
    const base = address(addr.value);
    if (base) {
      await test(base);
    }
  } catch {
    say("That is not an address, e.g. http://192.168.1.10:8096", false);
  }
});

api.storage.local.get("tvcast").then(({ tvcast }) => {
  addr.value = tvcast || "";
});
