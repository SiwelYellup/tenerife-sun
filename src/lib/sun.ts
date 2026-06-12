import SunCalc from "suncalc";

import type { CellForecast, ForecastByCell, SunInfo, SunState, Venue } from "./types";
import { cellKeyFor } from "./weather";

/** Below this altitude the sun is too low to reliably reach a terrace. */
const SUNNY_ALTITUDE_DEG = 10;
const PARTLY_CLOUD_PERCENT = 45;
const CLOUDY_CLOUD_PERCENT = 80;
/** How far ahead "sunny until" looks before giving up. */
const SUNNY_UNTIL_HORIZON_MS = 24 * 60 * 60 * 1000;
const SUNNY_UNTIL_STEP_MS = 30 * 60 * 1000;
/** Forecast hours further away than this are treated as missing data. */
const FORECAST_MATCH_TOLERANCE_MS = 90 * 60 * 1000;

const RAD_TO_DEG = 180 / Math.PI;

export const sunAltitudeDeg = (lat: number, lon: number, timeMs: number): number =>
    SunCalc.getPosition(new Date(timeMs), lat, lon).altitude * RAD_TO_DEG;

const cloudCoverAt = (cell: CellForecast | undefined, timeMs: number): number | null => {
    if (!cell || cell.hours.length === 0) return null;

    let nearest = null;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const hour of cell.hours) {
        const distance = Math.abs(hour.timeMs - timeMs);
        if (distance < nearestDistance) {
            nearest = hour;
            nearestDistance = distance;
        }
    }
    if (!nearest || nearestDistance > FORECAST_MATCH_TOLERANCE_MS) return null;
    return nearest.cloudCover;
};

const classify = (altitudeDeg: number, cloudCover: number | null): SunState => {
    if (altitudeDeg <= 0) return "night";
    if (altitudeDeg < SUNNY_ALTITUDE_DEG) return "low-sun";
    if (cloudCover === null) return "sunny";
    if (cloudCover < PARTLY_CLOUD_PERCENT) return "sunny";
    if (cloudCover < CLOUDY_CLOUD_PERCENT) return "partly";
    return "cloudy";
};

const scoreFor = (state: SunState, altitudeDeg: number, cloudCover: number | null, outdoorSeating: boolean): number => {
    if (state === "night") return 0;

    const altitudeFactor = Math.min(Math.max(altitudeDeg, 0), 40) / 40;
    const cloudFactor = cloudCover === null ? 0.8 : 1 - cloudCover / 100;
    const base = altitudeFactor * 0.4 + cloudFactor * 0.6;
    return outdoorSeating ? base * 1.2 : base;
};

const sunnyUntil = (venue: Venue, cell: CellForecast | undefined, fromMs: number): number | null => {
    for (let timeMs = fromMs + SUNNY_UNTIL_STEP_MS; timeMs <= fromMs + SUNNY_UNTIL_HORIZON_MS; timeMs += SUNNY_UNTIL_STEP_MS) {
        const altitudeDeg = sunAltitudeDeg(venue.lat, venue.lon, timeMs);
        const state = classify(altitudeDeg, cloudCoverAt(cell, timeMs));
        if (state !== "sunny") return timeMs;
    }
    return null;
};

export const sunInfoFor = (venue: Venue, timeMs: number, forecast: ForecastByCell | null): SunInfo => {
    const cell = forecast?.[cellKeyFor(venue.lat, venue.lon)];
    const altitudeDeg = sunAltitudeDeg(venue.lat, venue.lon, timeMs);
    const cloudCover = cloudCoverAt(cell, timeMs);
    const state = classify(altitudeDeg, cloudCover);

    return {
        state,
        score: scoreFor(state, altitudeDeg, cloudCover, venue.outdoorSeating),
        altitudeDeg,
        cloudCover,
        sunnyUntilMs: state === "sunny" ? sunnyUntil(venue, cell, timeMs) : null,
    };
};
