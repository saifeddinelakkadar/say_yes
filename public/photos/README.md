# Local Photos

Drop your own photos into this folder and reference them by filename in `proposal.config.json` (or the Creator Studio) under `timelineCards[].imageUrl`.

**Supported formats:** PNG, JPG, WebP, GIF.

**Example:**
```json
{
  "id": "tl-1",
  "date": "June 12",
  "title": "The First Hello",
  "location": "Corner Café",
  "caption": "You spilled your latte and I laughed.",
  "imageUrl": "./photos/first-hello.jpg"
}
```

**Tip:** If a photo fails to load, a themed placeholder card is shown automatically — no broken image icons.

Photos are loaded entirely from the same origin, so they work with GitHub Pages and offline caches.
