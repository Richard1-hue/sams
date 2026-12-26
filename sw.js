// Shows a clear message if SAMS is opened with no internet.
// Nothing from the app or its data is stored on the device.
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SAMS</title>' +
    '<body style="font-family:system-ui;padding:24px"><h1>You are offline</h1><p>Connect to the internet, then open SAMS again.</p></body>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
