import { formatCanaryDayTime } from "../lib/format";
import { SUN_STATE_META } from "../lib/sun-states";
import type { SunInfo, Venue } from "../lib/types";
import { formatCuisine, kindLabelFor } from "../lib/venue-kinds";
import { StarRating } from "./StarRating";

interface VenueCardProps {
    venue: Venue;
    sun: SunInfo;
    rating: number;
    nowMs: number;
    isSelected: boolean;
    onSelect: (venueId: string) => void;
    onRate: (venueId: string, stars: number | null) => void;
}

export const VenueCard = ({ venue, sun, rating, nowMs, isSelected, onSelect, onRate }: VenueCardProps) => {
    const meta = SUN_STATE_META[sun.state];
    const locationText = [venue.street, venue.place].filter(Boolean).join(", ");
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${venue.lat},${venue.lon}`;

    const handleClick = (): void => {
        onSelect(venue.id);
    };

    return (
        <article
            role="button"
            tabIndex={0}
            aria-label={`${venue.name}, ${meta.label}`}
            onClick={handleClick}
            onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                handleClick();
            }}
            className={`venue-card group cursor-pointer rounded-xl border p-3 transition-colors ${
                isSelected
                    ? "border-terracotta bg-sunfire/10"
                    : "border-clay/20 bg-white/55 hover:border-terracotta/50 hover:bg-white/80"
            }`}
        >
            <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-[17px] leading-snug font-semibold text-ink">{venue.name}</h3>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${meta.chipClass}`}>
                    {meta.label}
                </span>
            </div>
            <p className="mt-0.5 text-xs text-clay">
                {kindLabelFor(venue.kind)}
                {venue.cuisine && ` · ${formatCuisine(venue.cuisine)}`}
                {venue.outdoorSeating && <span className="font-semibold text-terracotta"> · outdoor seating</span>}
                {locationText && ` · ${locationText}`}
            </p>
            {sun.state === "sunny" && sun.sunnyUntilMs !== null && (
                <p className="mt-1 text-xs font-semibold text-sunfire">
                    sunny until ~{formatCanaryDayTime(sun.sunnyUntilMs, nowMs)}
                </p>
            )}
            <div className="mt-1.5 flex items-center justify-between gap-2">
                <div className="flex gap-3 text-xs">
                    <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="font-semibold text-atlantic underline-offset-2 hover:underline"
                    >
                        directions ↗
                    </a>
                    {venue.website && (
                        <a
                            href={venue.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(event) => event.stopPropagation()}
                            className="font-semibold text-atlantic underline-offset-2 hover:underline"
                        >
                            website ↗
                        </a>
                    )}
                </div>
                <StarRating
                    venueName={venue.name}
                    rating={rating}
                    onRate={(stars) => onRate(venue.id, stars)}
                />
            </div>
        </article>
    );
};
