import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

export const baseOptions = (): BaseLayoutProps => ({
  githubUrl: "https://github.com/howells/scaffold",
  links: [
    {
      active: "nested-url",
      text: "Docs",
      url: "/docs/overview",
    },
  ],
  nav: {
    title: "Scaffold",
    url: "/",
  },
});
