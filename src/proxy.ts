import { isMarkdownPreferred, rewritePath } from "fumadocs-core/negotiation";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const markdownRewrite = rewritePath("/docs{/*path}", "/llms.mdx/docs{/*path}");

export const proxy = (request: NextRequest): NextResponse => {
  if (isMarkdownPreferred(request)) {
    const result = markdownRewrite.rewrite(request.nextUrl.pathname);

    if (result !== false && result !== "") {
      return NextResponse.rewrite(new URL(result, request.url));
    }
  }

  return NextResponse.next();
};

export const config = {
  matcher: "/docs/:path*",
};
