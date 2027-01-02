// Used only by the app on the home screen, never by the website in a browser tab. It keeps a copy
// of the home page and the site's own files, so the app opens at once and works without internet.
// The recipes themselves are kept by src/hooks/use-kept-recipes.ts.
const CACHE = "recipes-app-1";
const MOST_FILES = 700;

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(freshHomePage());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const ours = url.origin === self.location.origin;

  if (request.mode === "navigate") {
    if (ours && url.pathname === "/") event.respondWith(homePage(event));
    else if (ours) event.respondWith(otherPage(request));
  } else if (
    (ours && /^\/(assets|pictures)\//.test(url.pathname)) ||
    url.host.startsWith("fonts.")
  ) {
    // Site files and pictures have a new name whenever they change, so a kept one is never out of date.
    event.respondWith(keptFile(request));
  }
});

// The page asks for this before it loads a new version, see src/lib/app-version.ts
self.addEventListener("message", (event) => {
  if (event.data !== "keep-newest") return;
  const done = () => event.ports[0]?.postMessage("done");
  event.waitUntil(freshHomePage().then(done, done));
});

// The kept page at once, while a new one is fetched for next time.
async function homePage(event) {
  const cache = await caches.open(CACHE);
  const kept = await cache.match("/");
  if (!kept) return freshHomePage();
  event.waitUntil(freshHomePage().catch(() => undefined));
  return kept;
}

// A new page is only kept once its own files are, so it is never left without them.
async function freshHomePage() {
  const response = await fetch("/", { cache: "no-store" });
  if (!response.ok) return response;
  const cache = await caches.open(CACHE);
  const html = await response.clone().text();
  const files = new Set(html.match(/\/assets\/[\w.-]+\.(?:js|css)/g));
  await Promise.all(
    [...files].map(async (file) => {
      if (!(await cache.match(file))) await cache.add(file);
    }),
  );
  await cache.put("/", response.clone());
  return response;
}

// Without internet, any other page goes to the home page, where every recipe can be opened.
async function otherPage(request) {
  try {
    return await fetch(request);
  } catch {
    return Response.redirect("/", 302);
  }
}

async function keptFile(request) {
  const cache = await caches.open(CACHE);
  const kept = await cache.match(request.url);
  if (kept) return kept;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request.url, response.clone());
    const files = await cache.keys();
    const old = files.filter((file) => new URL(file.url).pathname !== "/");
    await Promise.all(old.slice(0, -MOST_FILES).map((file) => cache.delete(file)));
  }
  return response;
}
