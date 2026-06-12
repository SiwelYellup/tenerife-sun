import { memo, useEffect } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";

import { SUN_STATE_META } from "../lib/sun-states";
import type { SunInfo, Venue } from "../lib/types";
import { formatCuisine, kindLabelFor } from "../lib/venue-kinds";

export interface RankedVenue {
    venue: Venue;
    sun: SunInfo;
    rating: number;
}

interface SunMapProps {
    rankedVenues: RankedVenue[];
    selectedVenueId: string | null;
    onSelectVenue: (venueId: string | null) => void;
}

const TENERIFE_CENTER: [number, number] = [28.29, -16.55];

interface FlyToSelectionProps {
    selectedVenue: Venue | undefined;
}

const FlyToSelection = ({ selectedVenue }: FlyToSelectionProps) => {
    const map = useMap();

    useEffect(() => {
        if (!selectedVenue) return;
        map.flyTo([selectedVenue.lat, selectedVenue.lon], Math.max(map.getZoom(), 15), {
            duration: 0.8,
        });
    }, [map, selectedVenue]);

    return null;
};

interface VenueMarkerProps {
    venue: Venue;
    sun: SunInfo;
    rating: number;
    isSelected: boolean;
    onSelectVenue: (venueId: string | null) => void;
}

/** Memoised so dragging the time slider only re-renders markers whose state changed. */
const VenueMarker = memo(
    ({ venue, sun, rating, isSelected, onSelectVenue }: VenueMarkerProps) => {
        const meta = SUN_STATE_META[sun.state];
        return (
            <CircleMarker
                center={[venue.lat, venue.lon]}
                radius={isSelected ? 10 : sun.state === "sunny" ? 7 : 5}
                pathOptions={{
                    fillColor: meta.markerFill,
                    color: isSelected ? "#2C2014" : meta.markerStroke,
                    weight: isSelected ? 2.5 : 1.5,
                    fillOpacity: 0.85,
                }}
                eventHandlers={{
                    click: () => onSelectVenue(venue.id),
                }}
            >
                <Popup>
                    <span className="font-semibold">{venue.name}</span>
                    <br />
                    {kindLabelFor(venue.kind)}
                    {venue.cuisine ? ` · ${formatCuisine(venue.cuisine)}` : ""}
                    <br />
                    {meta.label}
                    {venue.outdoorSeating ? " · outdoor seating" : ""}
                    {rating > 0 && (
                        <>
                            <br />
                            <span className="text-gold">{"★".repeat(rating)}</span> your rating
                        </>
                    )}
                </Popup>
            </CircleMarker>
        );
    },
    (prev, next) =>
        prev.venue === next.venue &&
        prev.sun.state === next.sun.state &&
        prev.rating === next.rating &&
        prev.isSelected === next.isSelected &&
        prev.onSelectVenue === next.onSelectVenue,
);

export const SunMap = ({ rankedVenues, selectedVenueId, onSelectVenue }: SunMapProps) => {
    const selectedVenue = rankedVenues.find(({ venue }) => venue.id === selectedVenueId)?.venue;

    return (
        <MapContainer
            center={TENERIFE_CENTER}
            zoom={10}
            preferCanvas
            className="h-full w-full"
            aria-label="Map of pubs, bars, cafés and restaurants on Tenerife coloured by sunshine"
        >
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            <FlyToSelection selectedVenue={selectedVenue} />
            {rankedVenues.map(({ venue, sun, rating }) => (
                <VenueMarker
                    key={venue.id}
                    venue={venue}
                    sun={sun}
                    rating={rating}
                    isSelected={venue.id === selectedVenueId}
                    onSelectVenue={onSelectVenue}
                />
            ))}
        </MapContainer>
    );
};
