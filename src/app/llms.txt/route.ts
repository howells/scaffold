import { llms } from "fumadocs-core/source";

import { markdownLinks } from "@/lib/get-llm-text";
import { source } from "@/lib/source";

export const revalidate = false;

export const GET = (): Response =>
  new Response(markdownLinks(llms(source).index()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
