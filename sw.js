// =====================================================================
// sw.js — "Service worker"
// Guarda una copia de la app en el móvil para que funcione sin internet.
// Primero intenta descargar la versión nueva; si no hay internet, usa la copia.
// =====================================================================

const NOMBRE_CACHE = 'mi-rutina-v1';
const ARCHIVOS = [
  './',
  './index.html',
  './estilos.css',
  './ejercicios.js',
  './animaciones.js',
  './app.js',
  './manifest.json',
  './icono-192.png',
  './icono-512.png',
];

// Al instalar: guardar todos los archivos
self.addEventListener('install', function (evento) {
  evento.waitUntil(
    caches.open(NOMBRE_CACHE).then(function (cache) { return cache.addAll(ARCHIVOS); })
  );
  self.skipWaiting();
});

// Al activar: borrar copias viejas
self.addEventListener('activate', function (evento) {
  evento.waitUntil(
    caches.keys().then(function (nombres) {
      return Promise.all(
        nombres.filter(function (nombre) { return nombre !== NOMBRE_CACHE; })
          .map(function (nombre) { return caches.delete(nombre); })
      );
    })
  );
  self.clients.claim();
});

// Cada vez que la app pide un archivo
self.addEventListener('fetch', function (evento) {
  if (evento.request.method !== 'GET') return;
  evento.respondWith(
    fetch(evento.request)
      .then(function (respuesta) {
        // Hay internet: guardamos la versión nueva y la usamos
        const copia = respuesta.clone();
        caches.open(NOMBRE_CACHE).then(function (cache) { cache.put(evento.request, copia); });
        return respuesta;
      })
      .catch(function () {
        // No hay internet: usamos la copia guardada
        return caches.match(evento.request);
      })
  );
});
