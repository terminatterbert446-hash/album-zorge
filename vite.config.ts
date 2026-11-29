import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Адрес сайта: https://<аккаунт>.github.io/album-zorge/
  base: "/album-zorge/",
});
