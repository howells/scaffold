import { defineConfig, defineDocs } from "fumadocs-mdx/config";

import { remarkMdLinks } from "@/lib/remark-md-links";

const markdownFiles = [
  "README.md",
  "principles.md",
  "getting-started.md",
  "adr/*.md",
  "reference/*.md",
];

const metaFiles = ["meta.json", "adr/meta.json", "reference/meta.json"];

const TITLE_PATTERN = /^#\s+(?<title>.+)$/mu;

const titleFromSource = (source: string): string =>
  TITLE_PATTERN.exec(source)?.groups?.title ?? "Untitled";

const descriptionFromSource = (source: string): string | undefined => {
  const paragraph = source
    .split(/\n{2,}/u)
    .map((block) => block.trim())
    .find(
      (block) =>
        block.length > 0 && !block.startsWith("#") && !block.startsWith("```")
    );

  return paragraph?.replaceAll(/\s+/gu, " ");
};

export const docs = defineDocs({
  dir: "docs",
  docs: {
    files: markdownFiles,
    postprocess: {
      includeProcessedMarkdown: {
        headingIds: false,
        // Avoid broken emphasis escapes around inline code in agent output.
        stringify: (node, _parent, state, info) =>
          node.type === "strong" && node.children[0]?.type === "inlineCode"
            ? state.containerPhrasing(node, info)
            : undefined,
      },
    },
  },
  meta: {
    files: metaFiles,
  },
});

export default defineConfig({
  mdxOptions: {
    remarkPlugins: (plugins) => [...plugins, remarkMdLinks],
  },
  plugins: [
    {
      doc: {
        frontmatter(data) {
          return {
            ...data,
            description:
              data.description === undefined
                ? descriptionFromSource(this.source)
                : data.description,
            title:
              data.title === undefined
                ? titleFromSource(this.source)
                : data.title,
          };
        },
      },
      name: "scaffold-doc-frontmatter",
    },
  ],
});
