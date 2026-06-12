import { useCallback, useEffect, useMemo, useState } from "react";

import { Filters, SortToggle, type FilterState } from "./components/Filters";
import { Legend } from "./components/Legend";
import { SunMap, type RankedVenue } from "./components/SunMap";
import { TimeSlider } from "./components/TimeSlider";
import { VenueList } from "./components/VenueList";
import venuesJson from "./data/venues.json";
import { loadRatings, withRating, type Ratings } from "./lib/ratings";
import { sunInfoFor } from "./lib/sun";
import type { ForecastByCell, Venue, VenuesFile } from "./lib/types";
import { groupForKind } from "./lib/venue-kinds";
import { loadForecast } from "./lib/weather";

const { venues } = venuesJson as unknown as VenuesFile;

const HOUR_MS = 60 * 60 * 1000;
const MAX_HOUR_OFFSET = 48;

type WeatherStatus = "loading" | "ready" | "unavailable";

const matchesFilters = (venue: Venue, filters: FilterState): boolean => {
    if (!filters.kinds[groupForKind(venue.kind)]) return false;
    if (filters.outdoorOnly && !venue.outdoorSeating) return false;

    const query = filters.search.trim().toLowerCase();
    if (query === "") return true;
    const haystack =
        `${venue.name} ${venue.place ?? ""} ${venue.street ?? ""} ${venue.cuisine?.replaceAll("_", " ") ?? ""}`.toLowerCase();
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
        kinds: { pubs: true, bars: true, restaurants: true, cafes: true, fastFood: true },
        outdoorOnly: false,
        sunnyOnly: false,
        sort: "sun",
        search: "",
    });
    const [ratings, setRatings] = useState<Ratings>(loadRatings);
    const [forecast, setForecast] = useState<ForecastByCell | null>(null);
    const [weatherStatus, setWeatherStatus] = useState<WeatherStatus>("loading");
    const [weatherAttempt, setWeatherAttempt] = useState(0);
    const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        setWeatherStatus("loading");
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
    }, [weatherAttempt]);

    const selectedTimeMs = timeForOffset(nowMs, hourOffset);

    const rankedVenues = useMemo<RankedVenue[]>(() => {
        const bySun = (a: RankedVenue, b: RankedVenue): number =>
            b.sun.score - a.sun.score || a.venue.name.localeCompare(b.venue.name);
        const byRating = (a: RankedVenue, b: RankedVenue): number => b.rating - a.rating || bySun(a, b);

        return venues
            .filter((venue) => matchesFilters(venue, filters))
            .map((venue) => ({
                venue,
                sun: sunInfoFor(venue, selectedTimeMs, forecast),
                rating: ratings[venue.id] ?? 0,
            }))
            .filter(({ sun }) => !filters.sunnyOnly || sun.state === "sunny")
            .sort(filters.sort === "rating" ? byRating : bySun);
    }, [filters, selectedTimeMs, forecast, ratings]);

    const sunnyCount = rankedVenues.filter(({ sun }) => sun.state === "sunny").length;

    const handleSelectVenue = useCallback((venueId: string | null): void => {
        setSelectedVenueId(venueId);
    }, []);

    const handleRate = useCallback((venueId: string, stars: number | null): void => {
        setRatings((current) => withRating(current, venueId, stars));
    }, []);

    return (
        <div className="grain flex h-dvh flex-col bg-cream font-body text-ink md:flex-row">
            <aside className="reveal flex min-h-0 flex-1 flex-col gap-3 px-4 pt-4 pb-2 md:h-full md:w-[410px] md:flex-none md:gap-4 md:px-5 md:pt-6">
                <header className="reveal-item">
                    <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-atlantic">
                        Tenerife · 28°N
                    </p>
                    <h1 className="font-display text-[34px] leading-[1.05] font-black text-terracotta md:text-[40px]">
                        Eat &amp; drink
                        <br />
                        in the sun<span className="text-sunfire">.</span>
                    </h1>
                    <p className="mt-1.5 text-sm text-clay">
                        Every pub, bar, café and restaurant on the island, ranked by sunshine — now or any
                        hour ahead.
                    </p>
                </header>

                {weatherStatus === "unavailable" && (
                    <p className="reveal-item rounded-lg border border-gold/50 bg-gold/15 px-3 py-2 text-xs text-ink" role="status">
                        Live cloud data couldn't load — showing sun position only.{" "}
                        <button
                            type="button"
                            onClick={() => setWeatherAttempt((attempt) => attempt + 1)}
                            className="font-bold text-terracotta underline underline-offset-2 hover:text-sunfire"
                        >
                            retry
                        </button>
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
                    <SortToggle sort={filters.sort} onChange={(sort) => setFilters({ ...filters, sort })} />
                </div>

                <div className="reveal-item">
                    <Legend />
                </div>

                <div className="reveal-item min-h-0 flex-1 overflow-y-auto pb-3 md:pb-4" tabIndex={0} aria-label="Venue list">
                    <VenueList
                        rankedVenues={rankedVenues}
                        nowMs={nowMs}
                        selectedVenueId={selectedVenueId}
                        onSelectVenue={handleSelectVenue}
                        onRate={handleRate}
                    />
                </div>

                <footer className="reveal-item hidden pb-3 text-[10px] text-clay/80 md:block">
                    Venue data © OpenStreetMap contributors (ODbL) · weather by Open-Meteo · sun position by SunCalc · ratings stay in your browser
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
