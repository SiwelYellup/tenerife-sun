import { useEffect } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";

import { SUN_STATE_META } from "../lib/sun-states";
import type { SunInfo, Venue } from "../lib/types";

export interface RankedVenue {
    venue: Venue;
    sun: SunInfo;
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

export const SunMap = ({ rankedVenues, selectedVenueId, onSelectVenue }: SunMapProps) => {
    const selectedVenue = rankedVenues.find(({ venue }) => venue.id === selectedVenueId)?.venue;

    return (
        <MapContainer
            center={TENERIFE_CENTER}
            zoom={10}
            preferCanvas
            className="h-full w-full"
            aria-label="Map of pubs and bars on Tenerife coloured by sunshine"
        >
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            <FlyToSelection selectedVenue={selectedVenue} />
            {rankedVenues.map(({ venue, sun }) => {
                const meta = SUN_STATE_META[sun.state];
                const isSelected = venue.id === selectedVenueId;
                return (
                    <CircleMarker
                        key={venue.id}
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
                            {meta.label}
                            {venue.outdoorSeating ? " · outdoor seating" : ""}
                        </Popup>
                    </CircleMarker>
                );
            })}
        </MapContainer>
    );
};
