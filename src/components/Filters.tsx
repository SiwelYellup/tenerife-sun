import { KIND_GROUP_ORDER, KIND_GROUPS, type KindGroup } from "../lib/venue-kinds";

export type SortMode = "sun" | "rating";

export interface FilterState {
    kinds: Record<KindGroup, boolean>;
    outdoorOnly: boolean;
    sunnyOnly: boolean;
    sort: SortMode;
    search: string;
}

interface FiltersProps {
    filters: FilterState;
    onChange: (filters: FilterState) => void;
}

interface ToggleChipProps {
    label: string;
    active: boolean;
    onToggle: () => void;
}

const ToggleChip = ({ label, active, onToggle }: ToggleChipProps) => (
    <button
        type="button"
        onClick={onToggle}
        aria-pressed={active}
        className={`rounded-full border px-3 py-1 text-sm font-semibold transition-colors ${
            active
                ? "border-terracotta bg-terracotta text-cream"
                : "border-clay/40 bg-transparent text-clay hover:border-terracotta/60 hover:text-terracotta"
        }`}
    >
        {label}
    </button>
);

export const Filters = ({ filters, onChange }: FiltersProps) => {
    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
        onChange({ ...filters, search: event.target.value });
    };

    const toggleKind = (group: KindGroup): void => {
        onChange({ ...filters, kinds: { ...filters.kinds, [group]: !filters.kinds[group] } });
    };

    return (
        <div className="flex flex-col gap-2.5">
            <input
                type="search"
                value={filters.search}
                onChange={handleSearchChange}
                placeholder="Search by name, town or cuisine…"
                aria-label="Search venues by name, town or cuisine"
                className="w-full rounded-lg border border-clay/30 bg-white/60 px-3 py-2 text-sm text-ink placeholder:text-clay/70 focus:border-terracotta focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
                {KIND_GROUP_ORDER.map((group) => (
                    <ToggleChip
                        key={group}
                        label={KIND_GROUPS[group].label}
                        active={filters.kinds[group]}
                        onToggle={() => toggleKind(group)}
                    />
                ))}
                <ToggleChip
                    label="Outdoor seating"
                    active={filters.outdoorOnly}
                    onToggle={() => onChange({ ...filters, outdoorOnly: !filters.outdoorOnly })}
                />
                <ToggleChip
                    label="In the sun only"
                    active={filters.sunnyOnly}
                    onToggle={() => onChange({ ...filters, sunnyOnly: !filters.sunnyOnly })}
                />
            </div>
        </div>
    );
};

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
    { value: "sun", label: "Sunniest" },
    { value: "rating", label: "Top rated" },
];

interface SortToggleProps {
    sort: SortMode;
    onChange: (sort: SortMode) => void;
}

export const SortToggle = ({ sort, onChange }: SortToggleProps) => (
    <div role="group" aria-label="Sort venues" className="flex shrink-0 rounded-full border border-clay/30 bg-white/60 p-0.5">
        {SORT_OPTIONS.map(({ value, label }) => (
            <button
                key={value}
                type="button"
                aria-pressed={sort === value}
                onClick={() => onChange(value)}
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors ${
                    sort === value ? "bg-terracotta text-cream" : "text-clay hover:text-terracotta"
                }`}
            >
                {label}
            </button>
        ))}
    </div>
);
