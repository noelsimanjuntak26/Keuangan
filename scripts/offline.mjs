import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(dir + "/" + e.name) : [dir + "/" + e.name],
  );
}
const assets = files("dist").filter((x) => !x.endsWith("/sw.js"));
const hash = createHash("sha256");
assets.forEach((x) => hash.update(readFileSync(x)));
writeFileSync(
  "dist/sw.js",
  `const prefix='kasku-'+self.registration.scope+'-',cache=prefix+'${hash.digest("hex").slice(0, 12)}',assets=${JSON.stringify(assets.map((x) => "./" + x.slice(5)))};
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(assets)).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(cache).then(async c=>(await c.match(e.request.mode==='navigate'?'./index.html':e.request))||fetch(e.request)))};
`,
);
