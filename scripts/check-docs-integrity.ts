import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const docsRoot = path.join(root, "docs");

const SCHEME_PATTERN = /^[a-z][a-z+.-]*:/iu;
const MARKDOWN_LINK = /\[[^\]]*\]\((?<target>[^)\s]+)(?:\s+"[^"]*")?\)/gu;

const filesBelow = (directory: string, extension: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      return filesBelow(entryPath, extension);
    }

    return entry.name.endsWith(extension) ? [entryPath] : [];
  });

const markdownTargetExists = (
  source: string,
  rawTarget: string,
  boundary: string
): boolean => {
  const target = decodeURIComponent(
    rawTarget.split("#", 1)[0]?.split("?", 1)[0] ?? ""
  );

  if (
    target.length === 0 ||
    target.startsWith("/") ||
    target.startsWith("#") ||
    SCHEME_PATTERN.test(target)
  ) {
    return true;
  }

  const absolute = path.resolve(path.dirname(source), target);

  if (!absolute.startsWith(`${boundary}/`)) {
    return false;
  }

  if (existsSync(absolute)) {
    return true;
  }

  return path.extname(absolute) === "" && existsSync(`${absolute}.md`);
};

const readMetaPages = (metaPath: string): string[] => {
  const parsed: unknown = JSON.parse(readFileSync(metaPath, "utf-8"));

  if (parsed === null || Array.isArray(parsed) || !(parsed instanceof Object)) {
    return [];
  }

  for (const [key, value] of Object.entries(parsed)) {
    if (key === "pages" && Array.isArray(value)) {
      return value.filter((item): item is string => String(item) === item);
    }
  }

  return [];
};

const failures: string[] = [];

const markdownFiles = [
  ...filesBelow(docsRoot, ".md"),
  ...filesBelow(docsRoot, ".mdx"),
];

for (const file of markdownFiles) {
  const body = readFileSync(file, "utf-8");

  for (const match of body.matchAll(MARKDOWN_LINK)) {
    const target = match.groups?.target;

    if (target !== undefined && !markdownTargetExists(file, target, root)) {
      failures.push(
        `${path.relative(root, file)}: missing link target ${target}`
      );
    }
  }
}

const skillReferencesDir = path.join(root, "skills", "scaffold", "references");

if (existsSync(skillReferencesDir)) {
  for (const file of filesBelow(skillReferencesDir, ".md")) {
    const body = readFileSync(file, "utf-8");

    for (const match of body.matchAll(MARKDOWN_LINK)) {
      const target = match.groups?.target;

      if (
        target !== undefined &&
        !markdownTargetExists(file, target, skillReferencesDir)
      ) {
        failures.push(
          `${path.relative(root, file)}: broken or out-of-bundle link target ${target}`
        );
      }
    }
  }
}

for (const metaPath of filesBelow(docsRoot, "meta.json")) {
  for (const page of readMetaPages(metaPath)) {
    const directory = path.dirname(metaPath);
    const markdown = path.join(directory, `${page}.md`);
    const mdx = path.join(directory, `${page}.mdx`);
    const nested = path.join(directory, page);

    if (
      !existsSync(markdown) &&
      !existsSync(mdx) &&
      !(existsSync(nested) && statSync(nested).isDirectory())
    ) {
      failures.push(`${path.relative(root, metaPath)}: missing page ${page}`);
    }
  }
}

const referenceDir = path.join(docsRoot, "reference");

const referenceSlugs = readdirSync(referenceDir)
  .filter((name) => name.endsWith(".md"))
  .map((name) => name.replace(/\.md$/u, ""))
  .toSorted();

const referenceMetaPages = new Set(
  readMetaPages(path.join(referenceDir, "meta.json"))
);

const docsReadme = readFileSync(path.join(docsRoot, "README.md"), "utf-8");

const skillMd = readFileSync(
  path.join(root, "skills", "scaffold", "SKILL.md"),
  "utf-8"
);

const homePage = readFileSync(
  path.join(root, "src", "app", "page.tsx"),
  "utf-8"
);

for (const rootDoc of ["getting-started", "principles"]) {
  if (!skillMd.includes(`references/${rootDoc}.md`)) {
    failures.push(
      `skills/scaffold/SKILL.md: missing entry for references/${rootDoc}.md`
    );
  }
}

for (const slug of referenceSlugs) {
  if (!referenceMetaPages.has(slug)) {
    failures.push(`docs/reference/meta.json: missing reference page ${slug}`);
  }

  if (!docsReadme.includes(`./reference/${slug}.md`)) {
    failures.push(`docs/README.md: missing link to ./reference/${slug}.md`);
  }

  if (!skillMd.includes(`references/${slug}.md`)) {
    failures.push(
      `skills/scaffold/SKILL.md: missing entry for references/${slug}.md`
    );
  }

  if (!homePage.includes(`/docs/reference/${slug}`)) {
    failures.push(`src/app/page.tsx: missing link to /docs/reference/${slug}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `Docs integrity: ${markdownFiles.length} Markdown files, navigation manifests, and skill routes are valid.`
  );
}
