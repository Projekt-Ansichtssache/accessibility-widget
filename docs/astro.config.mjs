import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://projekt-ansichtssache.github.io",
  base: "/",
  output: "static",
  integrations: [
    starlight({
      title: "Accessibility Widget by Projekt Ansichtssache",
      logo: {
        light: "./src/assets/wordmark-light.svg",
        dark: "./src/assets/wordmark-dark.svg",
        alt: "Accessibility Widget by Projekt Ansichtssache",
        replacesTitle: true,
      },
      favicon: "/favicon.ico",
      components: {
        Footer: "./src/components/Footer.astro",
      },
      customCss: ["./src/styles/custom.css"],
      description:
        "Installation, integration, configuration, and feature guides for Accessibility Widget by Projekt Ansichtssache.",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/Projekt-Ansichtssache/accessibility-widget",
        },
        {
          icon: "npm",
          label: "npm",
          href: "https://www.npmjs.com/package/@projekt-ansichtssache/accessibility-widget",
        },
      ],
      editLink: {
        baseUrl:
          "https://github.com/Projekt-Ansichtssache/accessibility-widget/edit/main/docs/src/content/docs/",
      },
      sidebar: [
        {
          label: "Getting started",
          items: [
            { slug: "getting-started/introduction" },
            { slug: "getting-started/quick-start" },
            { slug: "getting-started/jsdelivr" },
            { slug: "getting-started/self-hosting" },
            { slug: "getting-started/npm" },
          ],
        },
        {
          label: "Integration",
          items: [
            { slug: "integration/html" },
            { slug: "integration/javascript" },
            { slug: "integration/frameworks" },
          ],
        },
        {
          label: "Configuration",
          items: [{ slug: "configuration/overview" }],
        },
        {
          label: "Features",
          items: [
            { slug: "features/profiles" },
            { slug: "features/display-options" },
            { slug: "features/reading-aids" },
            { slug: "features/focus-and-motion" },
            { slug: "features/preferences-and-language" },
          ],
        },
        {
          label: "More",
          items: [
            { slug: "legal/widget-privacy" },
            { slug: "troubleshooting/common-issues" },
          ],
        },
      ],
    }),
  ],
});
