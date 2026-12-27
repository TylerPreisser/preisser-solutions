import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://preissersolutions.com",
  output: "static",
  trailingSlash: "never",
  build: {
    format: "file",
  },
  integrations: [react()],
});
