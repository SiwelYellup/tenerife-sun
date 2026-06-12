import { SUN_STATE_META, SUN_STATE_ORDER } from "../lib/sun-states";

export const Legend = () => (
    <ul className="flex flex-wrap gap-x-3.5 gap-y-1" aria-label="Map legend">
        {SUN_STATE_ORDER.map((state) => {
            const meta = SUN_STATE_META[state];
            return (
                <li key={state} className="flex items-center gap-1.5 text-xs text-clay">
                    <span className={`inline-block h-2.5 w-2.5 rounded-full ring-1 ${meta.dotClass}`} aria-hidden="true" />
                    {meta.label}
                </li>
            );
        })}
    </ul>
);
