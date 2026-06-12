# Tenerife sun

Find pubs, bars, cafés and restaurants currently in the sun on Tenerife — or at any hour over the next two days.

## How it works

- **Venues** — every OSM-tagged pub, bar, beer garden, restaurant, café and fast-food spot on the island, pre-fetched from the [Overpass API](https://overpass-api.de) into `src/data/venues.json` (committed, so the app never hits Overpass at runtime). Refresh with `pnpm fetch-venues`.
- **Cloud cover** — hourly forecast from [Open-Meteo](https://open-meteo.com) (free, no API key), fetched client-side in a single batched request across a ~10 km grid of cells. This captures Tenerife's north/south microclimate split. Cached in `localStorage` for an hour.
- **Sun position** — altitude per venue per time via [SunCalc](https://github.com/mourner/suncalc), fully client-side.
- **Ratings** — rate any venue out of five stars and sort by your top-rated places. Ratings are personal and stay in your browser's `localStorage`; there is no backend.

A venue is **in the sun** when the sun is at least 10° above the horizon and cloud cover at its grid cell is under 45%. Below 10° altitude is **golden hour** (likely shaded by terrain and buildings); 45–80% cloud is **patchy**; above 80% is **under cloud**. If the weather fetch fails, the app falls back to sun position only and says so.

## Develop

```bash
pnpm install
pnpm dev            # local dev server
pnpm build          # type-check + production build
pnpm fetch-venues   # refresh venue data from Overpass
```

No API keys, no backend, no environment variables.

## Data credits

Venue data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL) · weather by [Open-Meteo](https://open-meteo.com) (CC BY 4.0) · map tiles by [CARTO](https://carto.com/attributions).
