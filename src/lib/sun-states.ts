import type { SunState } from "./types";

export interface SunStateMeta {
    label: string;
    markerFill: string;
    markerStroke: string;
    chipClass: string;
    dotClass: string;
}

/** Single source of truth for how each sun state looks across map, legend and cards. */
export const SUN_STATE_META: Record<SunState, SunStateMeta> = {
    sunny: {
        label: "in the sun",
        markerFill: "#F5A623",
        markerStroke: "#C2410C",
        chipClass: "bg-sunfire/20 text-terracotta",
        dotClass: "bg-[#F5A623] ring-[#C2410C]",
    },
    partly: {
        label: "patchy cloud",
        markerFill: "#CDB97E",
        markerStroke: "#8A7A4F",
        chipClass: "bg-[#CDB97E]/30 text-[#6E6140]",
        dotClass: "bg-[#CDB97E] ring-[#8A7A4F]",
    },
    cloudy: {
        label: "under cloud",
        markerFill: "#8FA3B0",
        markerStroke: "#5F7480",
        chipClass: "bg-cloud/30 text-[#4A5C66]",
        dotClass: "bg-cloud ring-[#5F7480]",
    },
    "low-sun": {
        label: "golden hour",
        markerFill: "#D97755",
        markerStroke: "#A04E2E",
        chipClass: "bg-[#D97755]/20 text-[#A04E2E]",
        dotClass: "bg-[#D97755] ring-[#A04E2E]",
    },
    night: {
        label: "after dark",
        markerFill: "#655C84",
        markerStroke: "#423C5C",
        chipClass: "bg-dusk/20 text-dusk",
        dotClass: "bg-dusk ring-[#423C5C]",
    },
};

export const SUN_STATE_ORDER: SunState[] = ["sunny", "partly", "cloudy", "low-sun", "night"];
