import process from "node:process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

const devPort = process.env.PORT;

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: devPort ? { port: Number(devPort), strictPort: true } : undefined,
});
