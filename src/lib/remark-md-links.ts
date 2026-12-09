import path from "node:path";

import { docPathToSlug } from "@/lib/doc-slug";

interface MdastNode {
  readonly type?: string;
  url?: string;
  readonly children?: readonly MdastNode[];
}

interface RemarkVFile {
  readonly path?: string;
  readonly cwd?: string;
}

const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:/iu;

const isRelativeMdLink = (url: string): boolean => {
  if (SCHEME_PATTERN.test(url) || url.startsWith("/") || url.startsWith("#")) {
    return false;
  }

  const hashIndex = url.indexOf("#");
  const target = hashIndex === -1 ? url : url.slice(0, hashIndex);

  return target.endsWith(".md");
};

const visitLinks = (
  node: MdastNode,
  visitor: (link: MdastNode) => void
): void => {
  if (node.type === "link") {
    visitor(node);
  }

  if (node.children !== undefined) {
    for (const child of node.children) {
      visitLinks(child, visitor);
    }
  }
};

export const remarkMdLinks =
  () =>
  (tree: MdastNode, file: RemarkVFile): void => {
    if (file.path === undefined || file.path === "") {
      return;
    }

    const docsRoot = path.join(file.cwd ?? process.cwd(), "docs");

    const relativeFilePath = path
      .relative(docsRoot, file.path)
      .split(path.sep)
      .join("/");

    const fileDir = path.posix.dirname(relativeFilePath);

    visitLinks(tree, (link) => {
      const { url } = link;

      if (url === undefined || !isRelativeMdLink(url)) {
        return;
      }

      const hashIndex = url.indexOf("#");
      const target = hashIndex === -1 ? url : url.slice(0, hashIndex);
      const fragment = hashIndex === -1 ? "" : url.slice(hashIndex);
      const resolved = path.posix.normalize(path.posix.join(fileDir, target));

      link.url = `/docs/${docPathToSlug(resolved).join("/")}${fragment}`;
    });
  };
