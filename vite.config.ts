import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  server: {
    port: 3000,
    strictPort: true,
    open: true,
  },
  build: {
    rollupOptions: {
      // Every HTML page of the site. Add new pages here so they get built.
      input: {
        home: page("./index.html"),
        "ml-phenotyping": page("./research/ml-phenotyping/index.html"),
        "project-nazar": page("./projects/nazar/index.html"),
        "project-altigoz": page("./projects/altigoz/index.html"),
        "project-demeter": page("./projects/demeter/index.html"),
        "project-satshark": page("./projects/satshark/index.html"),
        "project-locked-in-dubs": page("./projects/locked-in-dubs/index.html"),
        "project-litterly": page("./projects/litterly/index.html"),
      },
    },
  },
});
