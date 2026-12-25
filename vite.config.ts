import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the same build works on the github.io subpath
// today and on hachi.lol once the domain is pointed at it.
export default defineConfig({
  plugins: [react()],
  base: "./",
});
