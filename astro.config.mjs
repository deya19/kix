// @ts-check
import { defineConfig, envField } from 'astro/config';
import wix from "@wix/astro";
import wixPages from "@wix/astro-pages";

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import wixHostingAdapter from "@wix/astro-wix-hosting-adapter";

// https://astro.build/config
export default defineConfig({
  integrations: [wix(), wixPages(), react()],
  security: { checkOrigin: false },
  adapter: wixHostingAdapter(),

  image: {
    domains: ["static.wixstatic.com"],
  },

  output: "server",

  // Secrets: set with `npm run wix env set`, read only in server code from astro:env/server (AGENTS.md).
  env: {
    schema: {
      UNSPLASH_ACCESS_KEY: envField.string({ context: "server", access: "secret" }),
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },
});