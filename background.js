"use strict";
// Sends a YouTube video to tvcast, which plays it on the TV. Everything goes to the one address
// set in the options, nowhere else: the video's link and where to start, nothing more.

const api = globalThis.browser;

// A YouTube video's page, or a link to one.
const VIDEO = /^https:\/\/((www|m|music)\.)?youtube\.com\/(watch\?|shorts\/|live\/)|^https:\/\/youtu\.be\/./;
const LINKS = ["*://*.youtube.com/watch*", "*://*.youtube.com/shorts/*", "*://*.youtube.com/live/*", "*://youtu.be/*"];
const PAGES = ["https://www.youtube.com/watch*", "https://www.youtube.com/shorts/*", "https://www.youtube.com/live/*",
  "https://m.youtube.com/watch*", "https://m.youtube.com/shorts/*"];

async function tvcast() {
  const { tvcast } = await api.storage.local.get("tvcast");
  return tvcast || "";
}

// play asks tvcast to play url from t seconds (0: where the link says). It answers {ok, title} or
// {ok: false, error}, in words for the user.
async function play(url, t) {
  const base = await tvcast();
  if (!base) {
    return { ok: false, error: "Set your tvcast's address in the add-on's options first.", options: true };
  }
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 60000);
  try {
    const body = t > 0 ? { url, t: Math.round(t * 10) / 10 } : { url };
    const r = await fetch(base + "/api/youtube", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    try {
      return await r.json();
    } catch {
      return { ok: false, error: `${base} answered ${r.status}, not like tvcast. Is it your tvcast's address?` };
    }
  } catch (e) {
    if (e.name === "AbortError") {
      return { ok: false, error: "tvcast did not answer in time." };
    }
    return { ok: false, error: `Nothing answers at ${base}. Is tvcast running, and is this its address?` };
  } finally {
    clearTimeout(timer);
  }
}

// tell shows the answer in the tab (the page's note), and on the toolbar button for a moment.
async function tell(tabId, a) {
  const text = a.ok ? `On the TV: ${a.title}` : a.error;
  if (a.options) {
    api.runtime.openOptionsPage();
  }
  if (tabId !== undefined) {
    api.tabs.sendMessage(tabId, { type: "toast", ok: a.ok, text }).catch(() => {});
    await api.action.setBadgeBackgroundColor({ color: a.ok ? "#2e7d32" : "#b3261e", tabId });
    await api.action.setBadgeText({ text: a.ok ? "✓" : "!", tabId });
    await api.action.setTitle({ title: text, tabId });
    setTimeout(() => {
      api.action.setBadgeText({ text: "", tabId }).catch(() => {});
      api.action.setTitle({ title: "Play on TV", tabId }).catch(() => {});
    }, 6000);
  }
}

// fromTab sends the video the tab shows, from where it is: the page pauses it and says the time.
async function fromTab(tab) {
  if (!VIDEO.test(tab.url || "")) {
    api.runtime.openOptionsPage();
    return;
  }
  let now = { url: tab.url, t: 0 };
  try {
    now = await api.tabs.sendMessage(tab.id, { type: "now" });
  } catch {
    // the page script is not there (an old tab): the link alone
  }
  tell(tab.id, await play(now.url, now.t));
}

api.runtime.onMessage.addListener((m) => {
  if (m && m.type === "play" && typeof m.url === "string") {
    return play(m.url, Number(m.t) || 0);
  }
  return undefined;
});

api.action.onClicked.addListener(fromTab);

function menus() {
  if (!api.contextMenus) {
    return; // Firefox for Android has none
  }
  api.contextMenus.removeAll().then(() => {
    api.contextMenus.create({ id: "tvcast-link", title: "Play on TV", contexts: ["link"], targetUrlPatterns: LINKS });
    api.contextMenus.create({ id: "tvcast-page", title: "Play this video on TV", contexts: ["page", "video"], documentUrlPatterns: PAGES });
  });
}
api.runtime.onInstalled.addListener(menus);
api.runtime.onStartup.addListener(menus);

if (api.contextMenus) {
  api.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId === "tvcast-link") {
      tell(tab && tab.id, await play(info.linkUrl, 0));
    } else if (info.menuItemId === "tvcast-page" && tab) {
      fromTab(tab);
    }
  });
}
