/** What the site may load and do. Pages are ready-made files, so their small start scripts are allowed by 'unsafe-inline'. */
export const securityHeaders = (dev = false) => [
  {
    key: 'Content-Security-Policy',
    value: Object.entries({
      'default-src': "'self'",
      'script-src': `'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:${dev ? " 'unsafe-eval'" : ''}`,
      'style-src': "'self' 'unsafe-inline'",
      'img-src': "'self' data: blob: https://tile.openstreetmap.org",
      'media-src': "'self' blob:",
      // The photo model, the drop-off map and the barcodes.
      'connect-src': "'self' blob: data: https://huggingface.co https://*.hf.co https://overpass-api.de https://nominatim.openstreetmap.org https://world.openfoodfacts.org",
      'worker-src': "'self' blob:",
      'object-src': "'none'",
      'base-uri': "'none'",
      'form-action': "'self'",
      'frame-ancestors': "'none'",
    }).map(([k, v]) => `${k} ${v}`).join('; '),
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Permissions-Policy', value: 'camera=(self), geolocation=(self), microphone=(), payment=()' },
]
