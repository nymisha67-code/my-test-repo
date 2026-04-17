import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const frontendUrl = env.VITE_FRONTEND_URL || 'localhost:5173';
  const port = parseInt(frontendUrl.split(':')[1]) || 5173;

  return {
    plugins: [react()],
    server: {
      host: true,
      port: port,
      allowedHosts: [frontendUrl],
      watch: {
        usePolling: true,
      },
    },
  };
});
