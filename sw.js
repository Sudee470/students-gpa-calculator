"use strict";
// Keeps the tools working without internet. Always asks the network first, so updates show at once.
const BOX = "pages-1";
const START = ["/", "/final-grade-calculator", "/grade-calculator", "/study-timer", "/assignment-planner", "/word-counter", "/citation-generator", "/style.css", "/core.js", "/grades.js", "/study.js", "/cite.js", "/font.woff2"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(c => Promise.allSettled(START.map(u => c.add(u))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k !== BOX).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const box = await caches.open(BOX);
    try {
      const r = await fetch(e.request);
      if (r.ok && r.type === "basic" && !r.redirected) e.waitUntil(box.put(url.pathname, r.clone()));
      return r;
    } catch (problem) {
      const kept = await box.match(url.pathname) || await box.match(url.pathname.replace(/(index)?\.html$/, ""));
      if (kept) return kept;
      throw problem;
    }
  })());
});
