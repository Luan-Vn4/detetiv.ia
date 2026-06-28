import { defineConfig } from "vite";

// base: "./" keeps asset paths relative so the built site can be served from any
// static host (or opened through a simple file server) without extra config.
export default defineConfig({
  base: "./",
  server: { open: true },
});
