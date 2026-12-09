import { docs } from "collections/server";
import { loader } from "fumadocs-core/source";

import { docPathToSlug } from "@/lib/doc-slug";

export const source = loader({
  baseUrl: "/docs",
  slugs(file) {
    return docPathToSlug(file.path);
  },
  source: docs.toFumadocsSource(),
});
