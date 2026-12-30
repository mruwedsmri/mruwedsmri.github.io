# Custom Artwork Drop-In Guide

The 3D website comes with built-in procedural 2.5D illustrations so it works immediately out of the box.

When **Mrunal** finishes custom transparent PNG illustrations in Figma / Illustrator, simply drop them into this `public/images/` folder using the filenames below (configured in `src/config/site.js`). The 3D stages will automatically load and display them in place of the placeholders:

- `monogram.svg` — Couple crest / monogram for the Entry screen & 3D Welcome Gate (light-background interlocked M&M mark; `monogram-light.svg` is the dark-background variant)
- `monogram-mark.svg` / `monogram-mark-light.svg` — Compact interlocked M&M marks for the top-left HUD pill & preloader (light / dark surfaces)
- `public/favicon.svg` — Browser tab icon matching the interlocked M&M monogram (referenced by `index.html`)
- `gate-floral.png` — Decorative floral arch / peacock motif for the Welcome Gate stage
- `sangeet-couple.png` — Couple dancing illustration for the Sangeet & Ring Ceremony stage (transparent PNG, ~900×1100)
- `wedding-couple.png` — Couple in wedding attire / mandap illustration for the Wedding stage (transparent PNG, ~900×1100)
- `reception-couple.png` — Couple in reception attire for the Wedding Reception stage (transparent PNG, ~900×1100)

## Post-Wedding Photo Archive

Put compressed WebP highlight photos (~150–250 KB each) under `public/archive/` (e.g., `public/archive/sangeet-01.webp`) and list them in `src/data/archive.json`:

```json
{
  "updatedAt": "2027-03-15",
  "photographerCredit": "Studio Name",
  "photos": [
    {
      "id": "sangeet-01",
      "event": "sangeet",
      "src": "/archive/sangeet-01.webp",
      "caption": "Ring exchange under the Nagpur night sky",
      "aspect": "landscape"
    }
  ]
}
```

Valid `event` values: `"sangeet"`, `"wedding"`, `"reception"`.
Then set `mode: 'archive'` in `src/config/site.js` and push to `main`.
