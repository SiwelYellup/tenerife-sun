import { useEffect, useMemo, useState } from "react";

import { Filters, type FilterState } from "./components/Filters";
import { Legend } from "./components/Legend";
import { SunMap, type RankedVenue } from "./components/SunMap";
import { TimeSlider } from "./components/TimeSlider";
import { VenueList } from "./components/VenueList";
import venuesJson from "./data/venues.json";
import { sunInfoFor } from "./lib/sun";
import type { ForecastByCell, Venue, VenuesFile } from "./lib/types";
import { loadForecast } from "./lib/weather";

const { venues } = venuesJson as unknown as VenuesFile;

const HOUR_MS = 60 * 60 * 1000;
const MAX_HOUR_OFFSET = 48;

type WeatherStatus = "loading" | "ready" | "unavailable";

const matchesFilters = (venue: Venue, filters: FilterState): boolean => {
    const isPub = venue.kind === "pub";
    if (isPub && !filters.showPubs) return false;
    if (!isPub && !filters.showBars) return false;
    if (filters.outdoorOnly && !venue.outdoorSeating) return false;

    const query = filters.search.trim().toLowerCase();
    if (query === "") return true;
    const haystack = `${venue.name} ${venue.place ?? ""} ${venue.street ?? ""}`.toLowerCase();
    return haystack.includes(query);
};

/** Offset 0 means "right now"; offsets 1..n are the next whole hours. */
const timeForOffset = (nowMs: number, hourOffset: number): number => {
    if (hourOffset === 0) return nowMs;
    const nextWholeHour = Math.ceil(nowMs / HOUR_MS) * HOUR_MS;
    return nextWholeHour + (hourOffset - 1) * HOUR_MS;
};

const App = () => {
    const [nowMs] = useState(() => Date.now());
    const [hourOffset, setHourOffset] = useState(0);
    const [filters, setFilters] = useState<FilterState>({
        showPubs: true,
        showBars: true,
        outdoorOnly: false,
        sunnyOnly: false,
        search: "",
    });
    const [forecast, setForecast] = useState<ForecastByCell | null>(null);
    const [weatherStatus, setWeatherStatus] = useState<WeatherStatus>("loading");
    const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        loadForecast(venues)
            .then((loaded) => {
                if (cancelled) return;
                setForecast(loaded);
                setWeatherStatus("ready");
            })
            .catch(() => {
                if (cancelled) return;
                setWeatherStatus("unavailable");
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const selectedTimeMs = timeForOffset(nowMs, hourOffset);

    const rankedVenues = useMemo<RankedVenue[]>(() => {
        return venues
            .filter((venue) => matchesFilters(venue, filters))
            .map((venue) => ({ venue, sun: sunInfoFor(venue, selectedTimeMs, forecast) }))
            .filter(({ sun }) => !filters.sunnyOnly || sun.state === "sunny")
            .sort((a, b) => b.sun.score - a.sun.score || a.venue.name.localeCompare(b.venue.name));
    }, [filters, selectedTimeMs, forecast]);

    const sunnyCount = rankedVenues.filter(({ sun }) => sun.state === "sunny").length;

    const handleSelectVenue = (venueId: string | null): void => {
        setSelectedVenueId(venueId);
    };

    return (
        <div className="grain flex h-dvh flex-col bg-cream font-body text-ink md:flex-row">
            <aside className="reveal flex min-h-0 flex-1 flex-col gap-3 px-4 pt-4 pb-2 md:h-full md:w-[410px] md:shrink-0 md:gap-4 md:px-5 md:pt-6">
                <header className="reveal-item">
                    <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-atlantic">
                        Tenerife · 28°N
                    </p>
                    <h1 className="font-display text-[34px] leading-[1.05] font-black text-terracotta md:text-[40px]">
                        Drink in
                        <br />
                        the sun<span className="text-sunfire">.</span>
                    </h1>
                    <p className="mt-1.5 text-sm text-clay">
                        Every pub and bar on the island, ranked by sunshine — now or any hour ahead.
                    </p>
                </header>

                {weatherStatus === "unavailable" && (
                    <p className="reveal-item rounded-lg border border-gold/50 bg-gold/15 px-3 py-2 text-xs text-ink" role="status">
                        Live cloud data couldn't load — showing sun position only.
                    </p>
                )}

                <div className="reveal-item">
                    <TimeSlider
                        hourOffset={hourOffset}
                        maxHourOffset={MAX_HOUR_OFFSET}
                        selectedTimeMs={selectedTimeMs}
                        nowMs={nowMs}
                        onChangeHourOffset={setHourOffset}
                    />
                </div>

                <div className="reveal-item">
                    <Filters filters={filters} onChange={setFilters} />
                </div>

                <div className="reveal-item flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink" data-testid="sunny-count">
                        <span className="font-display text-xl text-sunfire">{sunnyCount}</span> of {rankedVenues.length} in the sun
                    </p>
                    <Legend />
                </div>

                <div className="reveal-item min-h-0 flex-1 overflow-y-auto pb-3 md:pb-4" tabIndex={0} aria-label="Venue list">
                    <VenueList
                        rankedVenues={rankedVenues}
                        nowMs={nowMs}
                        selectedVenueId={selectedVenueId}
                        onSelectVenue={handleSelectVenue}
                    />
                </div>

                <footer className="reveal-item hidden pb-3 text-[10px] text-clay/80 md:block">
                    Venue data © OpenStreetMap contributors (ODbL) · weather by Open-Meteo · sun position by SunCalc
                </footer>
            </aside>

            <main className="h-[42dvh] shrink-0 md:h-full md:min-h-0 md:flex-1">
                <SunMap
                    rankedVenues={rankedVenues}
                    selectedVenueId={selectedVenueId}
                    onSelectVenue={handleSelectVenue}
                />
            </main>
        </div>
    );
};

export default App;
