/** Personal venue ratings, kept on-device in localStorage. */
const STORAGE_KEY = "tenerife-sun:ratings:v1";

export const MAX_STARS = 5;

export type Ratings = Record<string, number>;

export const loadRatings = (): Ratings => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw) as unknown;
        if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return {};
        const ratings: Ratings = {};
        for (const [venueId, stars] of Object.entries(parsed)) {
            if (typeof stars === "number" && stars >= 1 && stars <= MAX_STARS) {
                ratings[venueId] = Math.round(stars);
            }
        }
        return ratings;
    } catch {
        return {};
    }
};

/** Returns the updated set and persists it; `stars` null clears the rating. */
export const withRating = (ratings: Ratings, venueId: string, stars: number | null): Ratings => {
    const next = { ...ratings };
    if (stars === null) {
        delete next[venueId];
    } else {
        next[venueId] = stars;
    }
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
        // Storage unavailable (private mode) — ratings just won't persist.
    }
    return next;
};
