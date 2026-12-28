import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PREFIXES = ["/", "/products", "/size-guide", "/about", "/contact"];

function isPublicPage(pathname: string): boolean {
  if (pathname === "/") return true;
  return PUBLIC_PREFIXES.some(
    (p) => p !== "/" && (pathname === p || pathname.startsWith(p + "/"))
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accept = request.headers.get("accept") || "";

  // Markdown Negotiation for AI agents sending Accept: text/markdown
  if (
    request.method === "GET" &&
    isPublicPage(pathname) &&
    accept.toLowerCase().includes("text/markdown")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/markdown";
    url.searchParams.set("path", pathname);
    return NextResponse.rewrite(url);
  }

  const response = NextResponse.next();
  if (isPublicPage(pathname)) {
    response.headers.set("Content-Signal", "ai-train=yes, search=yes, ai-input=yes");
    response.headers.set(
      "Link",
      '</sitemap.xml>; rel="sitemap", </llms.txt>; rel="describedby"; type="text/plain"'
    );
    response.headers.append("Vary", "Accept");
  }
  return response;
}

export const config = {
  matcher: ["/", "/products/:path*", "/size-guide", "/about", "/contact"],
};
