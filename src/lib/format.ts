/** All times are shown in Tenerife's timezone, wherever the visitor is. */
const CANARY_TZ = "Atlantic/Canary";

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: CANARY_TZ,
    hour: "2-digit",
    minute: "2-digit",
});

const weekdayFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: CANARY_TZ,
    weekday: "short",
});

const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: CANARY_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
});

export const formatCanaryTime = (timeMs: number): string => timeFormatter.format(new Date(timeMs));

/** "17:00" for today, "tomorrow 11:00", or "Sat 14:00" further out. */
export const formatCanaryDayTime = (timeMs: number, nowMs: number): string => {
    const dayKey = dayKeyFormatter.format(new Date(timeMs));
    const todayKey = dayKeyFormatter.format(new Date(nowMs));
    const tomorrowKey = dayKeyFormatter.format(new Date(nowMs + 24 * 60 * 60 * 1000));

    if (dayKey === todayKey) return formatCanaryTime(timeMs);
    if (dayKey === tomorrowKey) return `tomorrow ${formatCanaryTime(timeMs)}`;
    return `${weekdayFormatter.format(new Date(timeMs))} ${formatCanaryTime(timeMs)}`;
};
