import { formatCanaryDayTime } from "../lib/format";

interface TimeSliderProps {
    hourOffset: number;
    maxHourOffset: number;
    selectedTimeMs: number;
    nowMs: number;
    onChangeHourOffset: (hourOffset: number) => void;
}

export const TimeSlider = ({ hourOffset, maxHourOffset, selectedTimeMs, nowMs, onChangeHourOffset }: TimeSliderProps) => {
    const label = hourOffset === 0 ? "now" : formatCanaryDayTime(selectedTimeMs, nowMs);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
        onChangeHourOffset(Number(event.target.value));
    };

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
                <label htmlFor="time-slider" className="text-xs font-bold tracking-[0.18em] uppercase text-clay">
                    When
                </label>
                <span className="font-display text-lg font-semibold text-terracotta" data-testid="time-label">
                    {label}
                    <span className="ml-1.5 text-xs font-body font-normal text-clay">Canary time</span>
                </span>
            </div>
            <input
                id="time-slider"
                type="range"
                min={0}
                max={maxHourOffset}
                step={1}
                value={hourOffset}
                onChange={handleChange}
                aria-label="Choose a time within the next two days"
                aria-valuetext={label}
                className="sun-slider w-full"
            />
            <div className="flex justify-between text-[11px] text-clay">
                <span>now</span>
                <span>+{maxHourOffset}h</span>
            </div>
        </div>
    );
};
