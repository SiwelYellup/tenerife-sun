import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    build: {
        rollupOptions: {
            output: {
                // The venue dataset and vendor code change on different
                // cadences — keep them in separate cacheable chunks.
                manualChunks: (id) => {
                    if (id.includes("src/data/venues.json")) return "venues";
                    if (id.includes("node_modules")) return "vendor";
                    return undefined;
                },
            },
        },
    },
});
