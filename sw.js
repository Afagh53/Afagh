'use strict';
// M.R AI 0.11.0 — network-first navigation prevents old installed PWA screens
// from remaining indefinitely after a GitHub Pages deployment.
const CACHE='mr-ai-mobile-v0-11-0-rebuild';
const RETIRED_PREFIXES=['mr-ai-mobile-v0-10-','mr-ai-v08-'];
const CORE=['./','./index.html','./style.css','./app.js','./media-studio.js','./config.js','./ai-client.js','./manifest.webmanifest','./assets/mr-ai-logo.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE&&RETIRED_PREFIXES.some(prefix=>key.startsWith(prefix))).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  event.respondWith(fetch(req).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put('./index.html',copy)).catch(()=>{});}
   return response;
  }).catch(()=>caches.open(CACHE).then(cache=>cache.match('./index.html')).then(page=>page||Response.error())));
  return;
 }
 event.respondWith(fetch(req).then(response=>{
  if(response.ok&&response.type!=='opaque'){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy)).catch(()=>{});}
  return response;
 }).catch(()=>caches.open(CACHE).then(cache=>cache.match(req)).then(hit=>hit||Response.error())));
});
