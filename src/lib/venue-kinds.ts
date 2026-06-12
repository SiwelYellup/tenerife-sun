import type { VenueKind } from "./types";

export type KindGroup = "pubs" | "bars" | "restaurants" | "cafes" | "fastFood";

interface KindGroupMeta {
    label: string;
    kinds: VenueKind[];
}

/** Filter chips group OSM kinds into the categories visitors think in. */
export const KIND_GROUPS: Record<KindGroup, KindGroupMeta> = {
    pubs: { label: "Pubs", kinds: ["pub", "biergarten"] },
    bars: { label: "Bars", kinds: ["bar"] },
    restaurants: { label: "Restaurants", kinds: ["restaurant"] },
    cafes: { label: "Cafés", kinds: ["cafe"] },
    fastFood: { label: "Fast food", kinds: ["fast_food"] },
};

export const KIND_GROUP_ORDER: KindGroup[] = ["pubs", "bars", "restaurants", "cafes", "fastFood"];

const GROUP_BY_KIND = Object.fromEntries(
    KIND_GROUP_ORDER.flatMap((group) => KIND_GROUPS[group].kinds.map((kind) => [kind, group])),
) as Record<VenueKind, KindGroup>;

export const groupForKind = (kind: VenueKind): KindGroup => GROUP_BY_KIND[kind];

const KIND_LABELS: Record<VenueKind, string> = {
    pub: "pub",
    bar: "bar",
    biergarten: "beer garden",
    restaurant: "restaurant",
    cafe: "café",
    fast_food: "fast food",
};

export const kindLabelFor = (kind: VenueKind): string => KIND_LABELS[kind];

/** OSM cuisine tags read like "regional;spanish_tapas" — show the first two, humanised. */
export const formatCuisine = (cuisine: string): string =>
    cuisine
        .split(";")
        .slice(0, 2)
        .map((entry) => entry.trim().replaceAll("_", " "))
        .join(" · ");
