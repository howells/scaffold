// Root docs and reference docs lose frontmatter. Root-doc links are flattened
// to match the generated tree.

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const DOCS = path.join(ROOT, "docs");
const OUT = path.join(ROOT, "skills", "scaffold", "references");

const TITLE_PREFIX = /^title:\s*/u;
const SURROUNDING_QUOTES = /^["']|["']$/gu;

const stripFrontmatter = (text: string, sourceLabel: string): string => {
  if (!text.startsWith("---\n")) {
    throw new Error(
      `Expected leading YAML frontmatter (\`---\`) in ${sourceLabel}, ` +
        `but the file does not start with one.`
    );
  }

  const lines = text.split("\n");
  let closingIndex = -1;

  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i] === "---") {
      closingIndex = i;
      break;
    }
  }

  if (closingIndex === -1) {
    throw new Error(`Unterminated YAML frontmatter in ${sourceLabel}.`);
  }

  let bodyStart = closingIndex + 1;

  if (lines[bodyStart] === "") {
    bodyStart += 1;
  }

  let body = lines.slice(bodyStart).join("\n");

  if (!body.startsWith("# ")) {
    const frontmatter = lines.slice(1, closingIndex);
    const titleLine = frontmatter.find((line) => TITLE_PREFIX.test(line));

    if (titleLine === undefined) {
      throw new Error(
        `${sourceLabel}: stripped body has no H1 and frontmatter has no \`title\` to synthesise one from.`
      );
    }

    const title = titleLine
      .replace(TITLE_PREFIX, "")
      .trim()
      .replaceAll(SURROUNDING_QUOTES, "");

    body = `# ${title}\n\n${body}`;
  }

  return body;
};

const ADR_LINK = /\(\.\.\/adr\/(?<slug>[^)#\s]+?)\.md(?<hash>#[^)\s]*)?\)/gu;

const flattenReferenceLinks = (text: string): string =>
  text.split("./reference/").join("./");

const rewriteOutOfBundleLinks = (text: string): string =>
  text.replaceAll(
    ADR_LINK,
    (_match, slug: string, hash: string | undefined) =>
      `(https://scaffold.danielhowells.com/docs/adr/${slug}${hash ?? ""})`
  );

const listFlatMarkdown = (dir: string): string[] =>
  readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .filter((name) => statSync(path.join(dir, name)).isFile())
    .toSorted();

const walk = (dir: string): string[] => {
  const out: string[] = [];

  const recurse = (current: string): void => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);

      if (entry.isDirectory()) {
        recurse(full);
      } else if (entry.isFile()) {
        out.push(path.relative(dir, full));
      } else {
        throw new Error(`Unexpected non-file, non-directory entry: ${full}`);
      }
    }
  };

  recurse(dir);

  return out.toSorted();
};

const generate = (): Map<string, Buffer> => {
  const tree = new Map<string, Buffer>();

  const add = (relPath: string, content: Buffer): void => {
    if (tree.has(relPath)) {
      throw new Error(`Two passes produced the same output path: ${relPath}`);
    }

    tree.set(relPath, content);
  };

  for (const name of listFlatMarkdown(DOCS)) {
    if (name === "README.md") {
      continue;
    }

    const src = path.join(DOCS, name);

    const stripped = stripFrontmatter(
      readFileSync(src, "utf-8"),
      `docs/${name}`
    );

    add(
      name,
      Buffer.from(
        rewriteOutOfBundleLinks(flattenReferenceLinks(stripped)),
        "utf-8"
      )
    );
  }

  for (const name of listFlatMarkdown(path.join(DOCS, "reference"))) {
    const src = path.join(DOCS, "reference", name);

    const stripped = stripFrontmatter(
      readFileSync(src, "utf-8"),
      `docs/reference/${name}`
    );

    add(name, Buffer.from(rewriteOutOfBundleLinks(stripped), "utf-8"));
  }

  return tree;
};

const checkMode = (tree: Map<string, Buffer>): number => {
  const existing = existsSync(OUT) ? new Set(walk(OUT)) : new Set<string>();
  const drift: string[] = [];

  for (const [rel, content] of tree) {
    const abs = path.join(OUT, rel);

    if (!existsSync(abs)) {
      drift.push(`missing:  ${rel}`);
    } else if (!readFileSync(abs).equals(content)) {
      drift.push(`changed:  ${rel}`);
    }

    existing.delete(rel);
  }

  for (const rel of [...existing].toSorted()) {
    drift.push(`stale:    ${rel}`);
  }

  if (drift.length > 0) {
    console.error("skills/scaffold/references/ is out of sync with docs/:");

    for (const line of drift.toSorted()) {
      console.error(`  ${line}`);
    }

    console.error("\nRun `pnpm sync:skill` to regenerate.");

    return 1;
  }

  console.log("skills/scaffold/references/ is in sync with docs/.");

  return 0;
};

const pruneEmptyDirs = (dir: string): void => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      pruneEmptyDirs(path.join(dir, entry.name));
    }
  }

  if (dir !== OUT && readdirSync(dir).length === 0) {
    rmdirSync(dir);
  }
};

const writeMode = (tree: Map<string, Buffer>): number => {
  const existing = existsSync(OUT) ? new Set(walk(OUT)) : new Set<string>();

  for (const [rel, content] of tree) {
    const abs = path.join(OUT, rel);

    if (!existsSync(abs) || !readFileSync(abs).equals(content)) {
      mkdirSync(path.dirname(abs), { recursive: true });
      writeFileSync(abs, content);
    }

    existing.delete(rel);
  }

  for (const rel of existing) {
    rmSync(path.join(OUT, rel));
  }

  if (existsSync(OUT)) {
    pruneEmptyDirs(OUT);
  }

  console.log(`Synced ${tree.size} file(s) into skills/scaffold/references/.`);

  return 0;
};

const main = (): void => {
  const check = process.argv.slice(2).includes("--check");
  const tree = generate();
  const code = check ? checkMode(tree) : writeMode(tree);
  process.exit(code);
};

main();
