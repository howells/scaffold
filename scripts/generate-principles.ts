import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  principleGroups,
  principlesIntro,
  principlesMeta,
} from "../src/content/principles.ts";

const ROOT = path.join(import.meta.dirname, "..");
const OUT = path.join(ROOT, "docs", "principles.md");

const render = (): string => {
  const parts: string[] = [
    `---\ntitle: "${principlesMeta.title}"\ndescription: "${principlesMeta.description}"\n---`,
    `# ${principlesMeta.title}`,
    ...principlesIntro,
  ];

  for (const group of principleGroups) {
    parts.push(`## ${group.group}`);

    for (const principle of group.principles) {
      parts.push(`### ${principle.title}`, principle.body);
    }
  }

  return `${parts.join("\n\n")}\n`;
};

const main = (): void => {
  const check = process.argv.slice(2).includes("--check");
  const generated = render();

  if (check) {
    const existing = readFileSync(OUT, "utf-8");

    if (existing !== generated) {
      console.error(
        "docs/principles.md is out of sync with src/content/principles.ts.\n" +
          "Run `pnpm generate:principles` to regenerate."
      );
      process.exit(1);
    }

    console.log(
      "docs/principles.md is in sync with src/content/principles.ts."
    );

    return;
  }

  writeFileSync(OUT, generated);
  console.log("Generated docs/principles.md from src/content/principles.ts.");
};

main();
