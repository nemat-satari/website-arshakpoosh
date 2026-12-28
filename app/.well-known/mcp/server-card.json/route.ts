import { NextResponse } from "next/server";
import { brand } from "@/lib/brand";
import { origin } from "@/lib/seo";

export function GET() {
  return NextResponse.json(
    {
      serverInfo: {
        name: "arshakpoosh",
        title: `${brand.name} - کاتالوگ ${brand.tagline}`,
        version: "1.0.0",
        description: brand.summary,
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
