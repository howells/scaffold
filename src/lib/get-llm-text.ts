import type { InferPageType } from "fumadocs-core/source";

import { siteUrl } from "@/lib/site-url";
import type { source } from "@/lib/source";

export const markdownLinks = (text: string): string =>
  text.replaceAll("](/docs/", `](${siteUrl()}/llms.mdx/docs/`);

export const getLLMText = async (
  page: InferPageType<typeof source>
): Promise<string> => {
  const processed = await page.data.getText("processed");

  return `Source: ${siteUrl()}${page.url}\n\n${markdownLinks(processed.trimStart())}`;
};
