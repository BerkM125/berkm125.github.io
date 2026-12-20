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
      },
    },
  },
});
