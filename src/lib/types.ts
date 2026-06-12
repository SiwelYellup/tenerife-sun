export type VenueKind = "pub" | "bar" | "biergarten" | "restaurant" | "cafe" | "fast_food";

export interface Venue {
    id: string;
    name: string;
    kind: VenueKind;
    lat: number;
    lon: number;
    outdoorSeating: boolean;
    cuisine?: string;
    street?: string;
    place?: string;
    website?: string;
    openingHours?: string;
}

export interface VenuesFile {
    fetchedAt: string;
    source: string;
    venues: Venue[];
}

export type SunState = "sunny" | "partly" | "cloudy" | "low-sun" | "night";

export interface HourForecast {
    timeMs: number;
    cloudCover: number;
    directRadiation: number;
}

export interface CellForecast {
    hours: HourForecast[];
}

export type ForecastByCell = Record<string, CellForecast>;

export interface SunInfo {
    state: SunState;
    score: number;
    altitudeDeg: number;
    cloudCover: number | null;
    sunnyUntilMs: number | null;
}
