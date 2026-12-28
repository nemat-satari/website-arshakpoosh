import { NextResponse, type NextRequest } from "next/server";
import {
  basalam,
  categories,
  categoryLabel,
  displayPhone,
  formatPrice,
  phone,
  priceRangeLabel,
  sizePrice,
  sizes,
  type Product,
  type Size,
} from "@/lib/catalog";
import { getProduct, getProducts } from "@/lib/products";
import { indexable, origin, productPath } from "@/lib/seo";
import { pajamaMeasurements } from "@/lib/size-guide";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version",
  "Content-Signal": "ai-train=yes, search=yes, ai-input=yes",
};

const TOOLS = [
  {
    name: "search_products",
    description:
      "Search ArshakPoosh (ارشک‌پوش) men's cotton loungewear catalog (pajamas, shorts, lounge pants in XL to 5XL). Returns public catalog info, prices, sizes, colors, and product URLs.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Optional Persian or English keyword (name, pattern, color, or model code like M1010).",
        },
        category: {
          type: "string",
          enum: ["pajamas", "shorts", "lounge"],
          description: "Filter by product category: pajamas (بیژامه نخی), shorts (شلوارک), lounge (شلوار راحتی).",
        },
        size: {
          type: "string",
          enum: [...sizes],
          description: "Filter by available size (XL, XXL, XXXL, XXXXL, 5XL).",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 30,
          description: "Maximum number of results to return (default 10, max 30).",
        },
      },
    },
  },
  {
    name: "get_product",
    description:
      "Get full public details for a specific ArshakPoosh product by slug or product code, including per-size prices, fabric description, images, and ordering channels.",
    inputSchema: {
      type: "object",
      required: ["slugOrCode"],
      properties: {
        slugOrCode: {
          type: "string",
          description: "Product slug (e.g. shorts-m1010-navy-blue-grey) or code (e.g. M1010-NAVY-BLUE-GREY).",
        },
      },
    },
  },
  {
    name: "get_size_guide",
    description:
      "Get the official ArshakPoosh men's plus-size (XL to 5XL) measurement chart in centimeters (length, waist, hips, thigh, rise) and sizing guidance.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_store_info",
    description:
      "Get ArshakPoosh brand information, location (Quchan, Iran), retail and wholesale ordering channels (phone/SMS and Basalam shop).",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
] as const;

/** Strictly public product projection — never exposes warehouse stock or view counts. */
function publicProductSummary(p: Product) {
  return {
    slug: p.slug,
    code: p.code,
    name: p.name,
    category: p.category,
    categoryLabel: categoryLabel(p.category),
    model: p.model ?? null,
    pattern: p.pattern ?? null,
    color: p.color,
    sizes: p.sizes,
    priceLabel: priceRangeLabel(p),
    url: origin + productPath(p),
    image: p.images[0] ? origin + p.images[0].src : null,
  };
}

function publicProductDetail(p: Product) {
  return {
    ...publicProductSummary(p),
    material: p.material || null,
    description: p.description || null,
    sizePrices: Object.fromEntries(
      p.sizes.map((s) => {
        const price = sizePrice(p, s);
        return [s, { toman: price, formatted: formatPrice(price) }];
      })
    ),
    images: p.images.map((img) => ({ url: origin + img.src, alt: img.alt })),
    order: {
      phone,
      displayPhone,
      basalam,
    },
  };
}

async function runTool(name: string, args: Record<string, unknown> = {}) {
  if (name === "search_products") {
    const all = (await getProducts()).filter(indexable);
    const q = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
    const cat = typeof args.category === "string" ? args.category : "";
    const size = typeof args.size === "string" ? (args.size.toUpperCase() as Size) : "";
    const limit =
      typeof args.limit === "number" && Number.isFinite(args.limit)
        ? Math.min(30, Math.max(1, Math.floor(args.limit)))
        : 10;

    const filtered = all.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (size && !p.sizes.includes(size)) return false;
      if (q) {
        const hay = [p.name, p.code, p.model, p.pattern, p.color, p.slug, categoryLabel(p.category)]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return {
      totalMatched: filtered.length,
      returned: Math.min(filtered.length, limit),
      products: filtered.slice(0, limit).map(publicProductSummary),
    };
  }

  if (name === "get_product") {
    const key = typeof args.slugOrCode === "string" ? args.slugOrCode.trim() : "";
    if (!key) throw new Error("slugOrCode is required");
    let p = await getProduct(key);
    if (!p) {
      const all = (await getProducts()).filter(indexable);
      const lower = key.toLowerCase();
      p = all.find((x) => x.slug.toLowerCase() === lower || x.code.toLowerCase() === lower);
    }
    if (!p || !indexable(p)) {
      return { found: false, message: "محصولی با این شناسه پیدا نشد." };
    }
    return { found: true, product: publicProductDetail(p) };
  }

  if (name === "get_size_guide") {
    return {
      unit: "cm",
      availableSizes: [...sizes],
      pajamaMeasurements,
      note: "لطفاً ۲ تا ۳ سانتی‌متر خطای دوخت در نظر بگیرید. برای مشاوره انتخاب سایز با شماره ۰۹۰۵۲۴۲۰۰۲۲ تماس بگیرید.",
      url: origin + "/size-guide",
    };
  }

  if (name === "get_store_info") {
    return {
      brand: "ارشک‌پوش (ArshakPoosh)",
      description:
        "فروشگاه تخصصی پوشاک راحتی نخی مردانه در سایزهای بزرگ (XL تا 5XL) شامل بیژامه نخی، شلوار راحتی و شلوارک مردانه با فروش تکی و عمده.",
      location: "قوچان، خراسان رضوی، ایران",
      categories: categories.filter((c) => c.id !== "undershirt"),
      ordering: {
        retail: "سفارش مستقیم بدون ثبت‌نام از طریق تماس/پیامک یا غرفه رسمی باسلام",
        wholesale: "تأمین عمده ویژه همکاران و فروشگاه‌داران با ارسال به سراسر ایران",
        phone,
        displayPhone,
        basalam,
      },
      urls: {
        home: origin + "/",
        catalog: origin + "/products",
        sizeGuide: origin + "/size-guide",
        about: origin + "/about",
        contact: origin + "/contact",
        llmsTxt: origin + "/llms.txt",
      },
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

function jsonRpcResult(id: unknown, result: unknown) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id ?? null, result },
    { headers: CORS_HEADERS }
  );
}

function jsonRpcError(id: unknown, code: number, message: string, status = 200) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id ?? null, error: { code, message } },
    { status, headers: CORS_HEADERS }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      name: "arshakpoosh",
      protocol: "MCP Streamable HTTP (JSON-RPC 2.0 over POST)",
      endpoint: origin + "/mcp",
      tools: TOOLS.map((t) => t.name),
    },
    { status: 405, headers: { ...CORS_HEADERS, Allow: "POST, OPTIONS" } }
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonRpcError(null, -32700, "Parse error", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonRpcError(null, -32600, "Invalid Request", 400);
  }

  const msg = body as { jsonrpc?: string; id?: unknown; method?: string; params?: Record<string, unknown> };
  if (msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return jsonRpcError(msg.id, -32600, "Invalid JSON-RPC 2.0 request", 400);
  }

  // Notifications have no id and expect 202 Accepted
  if (msg.method.startsWith("notifications/")) {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
  }

  switch (msg.method) {
    case "initialize": {
      const clientVersion =
        typeof msg.params?.protocolVersion === "string" ? msg.params.protocolVersion : "2025-03-26";
      return jsonRpcResult(msg.id, {
        protocolVersion: clientVersion,
        capabilities: { tools: {} },
        serverInfo: { name: "arshakpoosh", version: "1.0.0" },
        instructions:
          "Public read-only catalog MCP server for ArshakPoosh (ارشک‌پوش) men's plus-size cotton loungewear (XL-5XL).",
      });
    }
    case "ping":
      return jsonRpcResult(msg.id, {});
    case "tools/list":
      return jsonRpcResult(msg.id, { tools: TOOLS });
    case "tools/call": {
      const toolName = typeof msg.params?.name === "string" ? msg.params.name : "";
      const toolArgs =
        msg.params?.arguments && typeof msg.params.arguments === "object"
          ? (msg.params.arguments as Record<string, unknown>)
          : {};
      try {
        const data = await runTool(toolName, toolArgs);
        return jsonRpcResult(msg.id, {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
          isError: false,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Tool execution failed";
        return jsonRpcResult(msg.id, {
          content: [{ type: "text", text: message }],
          isError: true,
        });
      }
    }
    default:
      return jsonRpcError(msg.id, -32601, `Method not found: ${msg.method}`);
  }
}
