export interface FilterState {
    showPubs: boolean;
    showBars: boolean;
    outdoorOnly: boolean;
    sunnyOnly: boolean;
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

    return (
        <div className="flex flex-col gap-2.5">
            <input
                type="search"
                value={filters.search}
                onChange={handleSearchChange}
                placeholder="Search by name or town…"
                aria-label="Search venues by name or town"
                className="w-full rounded-lg border border-clay/30 bg-white/60 px-3 py-2 text-sm text-ink placeholder:text-clay/70 focus:border-terracotta focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
                <ToggleChip
                    label="Pubs"
                    active={filters.showPubs}
                    onToggle={() => onChange({ ...filters, showPubs: !filters.showPubs })}
                />
                <ToggleChip
                    label="Bars"
                    active={filters.showBars}
                    onToggle={() => onChange({ ...filters, showBars: !filters.showBars })}
                />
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
