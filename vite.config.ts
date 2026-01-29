import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// Read environment variables
const API_URL = process.env.VITE_API_URL || "http://127.0.0.1:5000"

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: "0.0.0.0", // allows external access (for ngrok)
    open: true,
    proxy: {
      // Local proxy for development only
      "/process": {
        target: API_URL,
        changeOrigin: true,
        secure: false,
      },
    },
  },
  define: {
    "process.env": {},
  },
})
