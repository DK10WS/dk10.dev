import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { parseSite } from "./src/lib/parse-site.ts";

const contentPath = fileURLToPath(
  new URL("./content/site.md", import.meta.url),
);

const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) => entities[character] ?? character,
  );
}

// Keep the static <head> in sync with content/site.md at build time.
function siteMetaPlugin(): Plugin {
  return {
    name: "site-meta",
    transformIndexHtml(html) {
      const source = readFileSync(contentPath, "utf8");
      const site = parseSite(source);
      const values: Record<string, string> = {
        "%SITE_TITLE%": escapeHtml(site.meta.title),
        "%SITE_DESCRIPTION%": escapeHtml(site.meta.description),
        "%SITE_OG_DESCRIPTION%": escapeHtml(site.meta.ogDescription),
        "%SITE_URL%": escapeHtml(site.meta.url),
        "%SITE_NAME%": escapeHtml(site.meta.siteName),
        "%THEME_COLOR_LIGHT%": escapeHtml(site.meta.themeColor.light),
        "%THEME_COLOR_DARK%": escapeHtml(site.meta.themeColor.dark),
      };

      return html.replace(/%[A-Z_]+%/g, (token) => values[token] ?? token);
    },
  };
}

export default defineConfig({
  plugins: [react(), siteMetaPlugin()],
});
