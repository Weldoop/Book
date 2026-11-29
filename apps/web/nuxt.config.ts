import { prefsBootScript } from "./shared/reading";

export default defineNuxtConfig({
  compatibilityDate: "2026-10-11",
  css: [
    "~/assets/css/base.css",
    "~/assets/css/shell.css",
    "~/assets/css/home.css",
    "~/assets/css/play.css",
    "~/assets/css/pages.css",
  ],
  runtimeConfig: {
    supabaseSecretKey: process.env.SUPABASE_SECRET_KEY ?? "",
    public: {
      supabaseUrl: process.env.SUPABASE_URL ?? "",
      supabaseKey: process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? "",
    },
  },
  app: {
    head: {
      title: "Book",
      htmlAttrs: { lang: "en" },
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "description", content: "Text-based games where you shape the story." },
        { name: "theme-color", content: "#13110f" },
        { name: "mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
        { name: "apple-mobile-web-app-title", content: "Book" },
      ],
      link: [
        { rel: "manifest", href: "/manifest.webmanifest" },
        { rel: "icon", type: "image/svg+xml", href: "/icon.svg" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      ],
      script: [{ innerHTML: prefsBootScript(), tagPosition: "head" }],
    },
  },
  nitro: {
    externals: {
      inline: [/^@book\//],
    },
    vercel: {
      functions: {
        maxDuration: 60,
      },
    },
  },
});
