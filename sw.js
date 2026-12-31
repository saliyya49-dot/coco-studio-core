"use strict";

/* Offline application shell. User project data remains in browser localStorage. */
const CACHE_NAME = "coco-studio-core-shell-v0.4.0";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./i18n.js",
  "./app.js",
  "./manifest.webmanifest",
  "./assets/icon-192.svg",
  "./assets/icon-512.svg"
];
const base = self.registration.scope;
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS.map((path) => new URL(path, base)))));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(Promise.all([
    caches.keys().then((keys) => Promise.all(keys.filter((key) =>
      key.startsWith("coco-studio-core-shell-") && key !== CACHE_NAME
    ).map((key) => caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !request.url.startsWith(base)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      const response = await caches.match(request);
      if (response) return response;
      if (request.mode === "navigate") {
        const fallback = await caches.match(new URL("./index.html", base).href);
        if (fallback) return fallback;
      }
      throw error;
    }
  })());
});
