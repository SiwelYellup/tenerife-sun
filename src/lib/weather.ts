import type { CellForecast, ForecastByCell, HourForecast, Venue } from "./types";

/**
 * Venues are clustered into a ~10km grid so the whole island's cloud
 * forecast comes back in a single keyless Open-Meteo request. The grid is
 * coarse enough for one request, fine enough to capture Tenerife's
 * north/south microclimate split.
 */
const GRID_SIZE = 0.1;
const CACHE_KEY = "tenerife-sun:forecast:v1";
const CACHE_TTL_MS = 60 * 60 * 1000;
const FORECAST_DAYS = 3;

export const cellKeyFor = (lat: number, lon: number): string => {
    const cellLat = (Math.round(lat / GRID_SIZE) * GRID_SIZE).toFixed(1);
    const cellLon = (Math.round(lon / GRID_SIZE) * GRID_SIZE).toFixed(1);
    return `${cellLat},${cellLon}`;
};

const cellKeysFor = (venues: Venue[]): string[] => {
    const keys = new Set<string>();
    for (const venue of venues) {
        keys.add(cellKeyFor(venue.lat, venue.lon));
    }
    return [...keys].sort();
};

interface OpenMeteoHourly {
    time: number[];
    cloud_cover: (number | null)[];
    direct_radiation: (number | null)[];
}

interface OpenMeteoLocation {
    hourly?: OpenMeteoHourly;
}

const parseLocation = (location: OpenMeteoLocation): CellForecast => {
    const hourly = location.hourly;
    if (!hourly) return { hours: [] };

    const hours: HourForecast[] = [];
    for (let index = 0; index < hourly.time.length; index++) {
        const timeSeconds = hourly.time[index];
        const cloudCover = hourly.cloud_cover[index];
        if (timeSeconds === undefined || cloudCover === null || cloudCover === undefined) {
            continue;
        }
        hours.push({
            timeMs: timeSeconds * 1000,
            cloudCover,
            directRadiation: hourly.direct_radiation[index] ?? 0,
        });
    }
    return { hours };
};

const fetchForecastForCells = async (cellKeys: string[]): Promise<ForecastByCell> => {
    const latitudes = cellKeys.map((key) => key.split(",")[0]).join(",");
    const longitudes = cellKeys.map((key) => key.split(",")[1]).join(",");
    const url =
        "https://api.open-meteo.com/v1/forecast" +
        `?latitude=${latitudes}&longitude=${longitudes}` +
        "&hourly=cloud_cover,direct_radiation" +
        `&forecast_days=${FORECAST_DAYS}&timeformat=unixtime&timezone=UTC`;

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Open-Meteo responded with HTTP ${response.status}`);
    }
    const payload = (await response.json()) as OpenMeteoLocation | OpenMeteoLocation[];
    const locations = Array.isArray(payload) ? payload : [payload];

    const forecast: ForecastByCell = {};
    for (let index = 0; index < cellKeys.length; index++) {
        const key = cellKeys[index];
        const location = locations[index];
        if (key === undefined || location === undefined) continue;
        forecast[key] = parseLocation(location);
    }
    return forecast;
};

interface CachedForecast {
    fetchedAtMs: number;
    forecast: ForecastByCell;
}

const readCache = (): ForecastByCell | null => {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const cached = JSON.parse(raw) as CachedForecast;
        if (Date.now() - cached.fetchedAtMs > CACHE_TTL_MS) return null;
        return cached.forecast;
    } catch {
        return null;
    }
};

const writeCache = (forecast: ForecastByCell): void => {
    try {
        const cached: CachedForecast = { fetchedAtMs: Date.now(), forecast };
        localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
    } catch {
        // Storage full or unavailable (private mode) — caching is best-effort.
    }
};

export const loadForecast = async (venues: Venue[]): Promise<ForecastByCell> => {
    const cached = readCache();
    if (cached) return cached;

    const forecast = await fetchForecastForCells(cellKeysFor(venues));
    writeCache(forecast);
    return forecast;
};
