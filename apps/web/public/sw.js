// Minimal service worker so the game is installable (PWA / Trusted Web Activity).
// Network-only: game state lives on-chain, nothing is cached.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
