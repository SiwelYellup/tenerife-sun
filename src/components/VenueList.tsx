import type { RankedVenue } from "./SunMap";
import { VenueCard } from "./VenueCard";

interface VenueListProps {
    rankedVenues: RankedVenue[];
    nowMs: number;
    selectedVenueId: string | null;
    onSelectVenue: (venueId: string) => void;
    onRate: (venueId: string, stars: number | null) => void;
}

const MAX_RENDERED = 150;

export const VenueList = ({ rankedVenues, nowMs, selectedVenueId, onSelectVenue, onRate }: VenueListProps) => {
    if (rankedVenues.length === 0) {
        return (
            <p className="px-1 py-6 text-center text-sm text-clay">
                Nothing matches — try loosening the filters.
            </p>
        );
    }

    const visible = rankedVenues.slice(0, MAX_RENDERED);

    return (
        <div className="flex flex-col gap-2" data-testid="venue-list">
            {visible.map(({ venue, sun, rating }) => (
                <VenueCard
                    key={venue.id}
                    venue={venue}
                    sun={sun}
                    rating={rating}
                    nowMs={nowMs}
                    isSelected={venue.id === selectedVenueId}
                    onSelect={onSelectVenue}
                    onRate={onRate}
                />
            ))}
            {rankedVenues.length > MAX_RENDERED && (
                <p className="py-2 text-center text-xs text-clay">
                    Showing the top {MAX_RENDERED} of {rankedVenues.length} — all are on the map.
                </p>
            )}
        </div>
    );
};
