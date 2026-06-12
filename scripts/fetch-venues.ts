/**
 * Fetches all pubs, bars, biergartens, restaurants, cafés and fast-food
 * spots on Tenerife from the Overpass API and writes them to
 * src/data/venues.json. The output is committed so the app never depends
 * on Overpass at runtime. Re-run to refresh the data.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OVERPASS_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
];

// Bounding box covering Tenerife island only (neighbouring islands are
// outside these longitudes).
const TENERIFE_BBOX = "27.95,-17.00,28.65,-16.05";

const QUERY = `
[out:json][timeout:120];
nwr["amenity"~"^(pub|bar|biergarten|restaurant|cafe|fast_food)$"](${TENERIFE_BBOX});
out center tags;
`;

interface OverpassElement {
    type: "node" | "way" | "relation";
    id: number;
    lat?: number;
    lon?: number;
    center?: { lat: number; lon: number };
    tags?: Record<string, string>;
}

interface OverpassResponse {
    elements: OverpassElement[];
}

const KINDS = ["pub", "bar", "biergarten", "restaurant", "cafe", "fast_food"] as const;
type Kind = (typeof KINDS)[number];

export interface Venue {
    id: string;
    name: string;
    kind: Kind;
    lat: number;
    lon: number;
    outdoorSeating: boolean;
    cuisine?: string;
    street?: string;
    place?: string;
    website?: string;
    openingHours?: string;
}

const fetchFromOverpass = async (): Promise<OverpassResponse> => {
    let lastError: unknown;
    for (const endpoint of OVERPASS_ENDPOINTS) {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                console.log(`Querying ${endpoint} (attempt ${attempt})...`);
                const response = await fetch(endpoint, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        "User-Agent": "tenerife-sun/1.0 (venue data fetch script)",
                    },
                    body: `data=${encodeURIComponent(QUERY)}`,
                });
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                return (await response.json()) as OverpassResponse;
            } catch (error) {
                lastError = error;
                console.warn(`Failed: ${String(error)}`);
                await new Promise((resolve) => setTimeout(resolve, attempt * 5000));
            }
        }
    }
    throw new Error(`All Overpass endpoints failed. Last error: ${String(lastError)}`);
};

const toVenue = (element: OverpassElement): Venue | null => {
    const tags = element.tags ?? {};
    const lat = element.lat ?? element.center?.lat;
    const lon = element.lon ?? element.center?.lon;
    if (lat === undefined || lon === undefined) return null;

    const amenity = tags["amenity"] as Kind | undefined;
    if (amenity === undefined || !KINDS.includes(amenity)) return null;

    const name = tags["name"];
    if (!name) return null;

    const venue: Venue = {
        id: `${element.type}/${element.id}`,
        name,
        kind: amenity,
        lat: Number(lat.toFixed(6)),
        lon: Number(lon.toFixed(6)),
        outdoorSeating: tags["outdoor_seating"] !== undefined && tags["outdoor_seating"] !== "no",
    };
    const cuisine = tags["cuisine"];
    if (cuisine) venue.cuisine = cuisine;
    const street = tags["addr:street"];
    if (street) venue.street = street;
    const place = tags["addr:city"] ?? tags["addr:suburb"] ?? tags["addr:place"];
    if (place) venue.place = place;
    const website = tags["website"] ?? tags["contact:website"];
    if (website) venue.website = website;
    const openingHours = tags["opening_hours"];
    if (openingHours) venue.openingHours = openingHours;
    return venue;
};

const main = async (): Promise<void> => {
    const data = await fetchFromOverpass();
    const venues = data.elements
        .map(toVenue)
        .filter((venue): venue is Venue => venue !== null)
        .sort((a, b) => a.name.localeCompare(b.name));

    const counts = venues.reduce<Record<string, number>>((acc, venue) => {
        acc[venue.kind] = (acc[venue.kind] ?? 0) + 1;
        return acc;
    }, {});
    const withSeating = venues.filter((venue) => venue.outdoorSeating).length;
    console.log(`Found ${venues.length} venues:`, counts, `(${withSeating} with outdoor seating)`);

    if (venues.length < 50) {
        throw new Error(`Suspiciously few venues (${venues.length}) — refusing to overwrite data.`);
    }

    const scriptDir = dirname(fileURLToPath(import.meta.url));
    const outPath = join(scriptDir, "..", "src", "data", "venues.json");
    const payload = {
        fetchedAt: new Date().toISOString(),
        source: "OpenStreetMap via Overpass API (ODbL)",
        venues,
    };
    writeFileSync(outPath, JSON.stringify(payload, null, 2));
    console.log(`Wrote ${outPath}`);
};

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
