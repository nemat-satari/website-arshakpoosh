import { NextResponse } from "next/server";
import { origin } from "@/lib/seo";

export function GET() {
  return NextResponse.json(
    {
      serverInfo: {
        name: "arshakpoosh",
        title: "ارشک‌پوش — کاتالوگ پوشاک راحتی مردانه",
        version: "1.0.0",
        description:
          "Read-only catalog MCP server for ArshakPoosh (ارشک‌پوش) men's cotton loungewear in plus sizes XL to 5XL (pajamas, shorts, lounge pants).",
      },
      transport: {
        type: "streamable-http",
        endpoint: origin + "/mcp",
      },
      authentication: {
        required: false,
      },
      capabilities: {
        tools: true,
      },
    },
    {
      headers: {
        "Cache-Control": "public, max-age=3600",
        "Access-Control-Allow-Origin": "*",
        "Content-Signal": "ai-train=yes, search=yes, ai-input=yes",
      },
    }
  );
}
