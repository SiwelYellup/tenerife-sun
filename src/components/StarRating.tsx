import { MAX_STARS } from "../lib/ratings";

interface StarRatingProps {
    venueName: string;
    rating: number;
    onRate: (stars: number | null) => void;
}

/** Five tappable stars; tapping the current rating clears it. */
export const StarRating = ({ venueName, rating, onRate }: StarRatingProps) => (
    <div
        role="group"
        aria-label={`Rate ${venueName}`}
        className="flex items-center"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
    >
        {Array.from({ length: MAX_STARS }, (_, index) => {
            const stars = index + 1;
            const filled = stars <= rating;
            return (
                <button
                    key={stars}
                    type="button"
                    aria-pressed={filled}
                    aria-label={
                        stars === rating
                            ? `Clear your ${stars}-star rating`
                            : `Rate ${stars} star${stars === 1 ? "" : "s"}`
                    }
                    onClick={() => onRate(stars === rating ? null : stars)}
                    className={`px-0.5 text-[15px] leading-none transition-transform hover:scale-125 ${
                        filled ? "text-gold" : "text-clay/30 hover:text-gold/70"
                    }`}
                >
                    ★
                </button>
            );
        })}
    </div>
);
