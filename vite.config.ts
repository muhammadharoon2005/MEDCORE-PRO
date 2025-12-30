import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: {
    // Isse 'process is not defined' wala error khatam ho jayega
    "process.env": {
      API_KEY: JSON.stringify(process.env.API_KEY || ""),
    },
    "process.env.API_KEY": JSON.stringify(process.env.API_KEY || ""),
  },
  server: {
    port: 5173,
    host: true,
  },
});
