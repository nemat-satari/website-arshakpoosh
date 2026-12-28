import { NextResponse, type NextRequest } from "next/server";
import {
  basalam,
  categories,
  categoryLabel,
  displayPhone,
  formatPrice,
  groupProducts,
  phone,
  priceRangeLabel,
  sizePrice,
} from "@/lib/catalog";
import { getProduct, getProducts } from "@/lib/products";
import { indexable, origin, productPath } from "@/lib/seo";

const MD_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "public, max-age=300",
  Vary: "Accept",
  "Content-Signal": "ai-train=yes, search=yes, ai-input=yes",
};

export async function GET(request: NextRequest) {
  const rawPath = request.nextUrl.searchParams.get("path") || "/";
  const pathname = rawPath.replace(/\/+$/, "") || "/";

  if (pathname.startsWith("/products/")) {
    const slug = decodeURIComponent(pathname.slice("/products/".length));
    const p = await getProduct(slug);
    if (!p) {
      return new NextResponse("# محصول پیدا نشد\n", { status: 404, headers: MD_HEADERS });
    }
    const sizeLines = p.sizes
      .map((s) => `- **${s}**: ${formatPrice(sizePrice(p, s))}`)
      .join("\n");
    const md = [
      `# ${p.name}`,
      "",
      `- **برند:** ارشک‌پوش (ArshakPoosh)`,
      `- **دسته‌بندی:** ${categoryLabel(p.category)}`,
      `- **کد محصول:** ${p.code}`,
      p.model ? `- **کد مدل:** ${p.model}` : "",
      `- **رنگ:** ${p.color}`,
      p.pattern ? `- **طرح پارچه:** ${p.pattern}` : "",
      p.material ? `- **جنس:** ${p.material}` : "",
      `- **قیمت:** ${priceRangeLabel(p)}`,
      `- **آدرس صفحه:** ${origin}${productPath(p)}`,
      "",
      "## توضیحات",
      p.description || "پوشاک راحتی مردانه ارشک‌پوش.",
      "",
      "## سایزها و قیمت",
      sizeLines,
      "",
      "## سفارش",
      `- تماس مستقیم: ${displayPhone} (${phone})`,
      `- غرفه باسلام: ${basalam}`,
      "",
    ]
      .filter(Boolean)
      .join("\n");
    return new NextResponse(md, { headers: MD_HEADERS });
  }

  if (pathname === "/size-guide") {
    const md = [
      "# راهنمای سایزبندی پوشاک راحتی مردانه ارشک‌پوش",
      "",
      "پوشاک راحتی مردانه ارشک‌پوش در سایزهای بزرگ **XL، XXL، XXXL، XXXXL و 5XL** عرضه می‌شود.",
      "در اندازه‌گیری‌ها ۲ تا ۳ سانتی‌متر خطای دوخت در نظر بگیرید.",
      "",
      `- صفحه راهنمای سایز: ${origin}/size-guide`,
      `- مشاوره انتخاب سایز: ${displayPhone} (${phone})`,
      "",
    ].join("\n");
    return new NextResponse(md, { headers: MD_HEADERS });
  }

  if (pathname === "/about") {
    const md = [
      "# درباره ارشک‌پوش (ArshakPoosh)",
      "",
      "ارشک‌پوش (ARSHAK POOSH) فروشگاه تخصصی پوشاک راحتی نخی مردانه با تمرکز بر سایزهای بزرگ (XL تا 5XL) است؛ با الهام از اصالت تاریخی ارشک اشکانی در قوچان (خراسان رضوی) و تمرکز بر پارچه نخی تنفس‌پذیر و فروش تکی و عمده به سراسر ایران.",
      "",
      `- وب‌سایت: ${origin}`,
      `- غرفه باسلام: ${basalam}`,
      `- تماس: ${displayPhone} (${phone})`,
      "",
    ].join("\n");
    return new NextResponse(md, { headers: MD_HEADERS });
  }

  if (pathname === "/contact") {
    const md = [
      "# تماس و راهنمای سفارش ارشک‌پوش",
      "",
      "- **تلفن و پیامک سفارش (تکی و عمده):** " + displayPhone + " (" + phone + ")",
      "- **غرفه باسلام:** " + basalam,
      "- **وب‌سایت:** " + origin,
      "",
    ].join("\n");
    return new NextResponse(md, { headers: MD_HEADERS });
  }

  // Home ("/") and Catalog ("/products")
  const products = (await getProducts()).filter(indexable);
  const groups = groupProducts(products);

  const catLines = categories
    .map((c) => {
      const count = products.filter((p) => p.category === c.id).length;
      return `- **${c.label}** (${count} رنگ‌بندی): ${origin}/products?category=${c.id}`;
    })
    .join("\n");

  const productLines = groups
    .map((g) => {
      const first = g[0];
      const colors = g.map((x) => x.color).join("، ");
      return `- **${first.model ? `${categoryLabel(first.category)} ${first.pattern ?? ""} (${first.model})` : first.name}** — ${priceRangeLabel(first)} — رنگ‌ها: ${colors} — [مشاهده](${origin}${productPath(first)})`;
    })
    .join("\n");

  const md = [
    "# ارشک‌پوش (ArshakPoosh) — پوشاک راحتی نخی مردانه",
    "",
    "> فروشگاه تخصصی پوشاک راحتی مردانه نخی در سایزهای بزرگ (XL تا 5XL): بیژامه نخی چهارخانه، شلوار راحتی ساده و شلوارک نخی با فروش تکی و عمده به سراسر ایران.",
    "",
    "## دسته‌بندی محصولات",
    catLines,
    "",
    "## مدل‌های فعال کاتالوگ",
    productLines,
    "",
    "## اطلاعات سفارش و تماس",
    `- تماس و پیامک سفارش (تکی و عمده): ${displayPhone} (${phone})`,
    `- غرفه باسلام: ${basalam}`,
    `- راهنمای سایزبندی: ${origin}/size-guide`,
    `- مستندات کامل برای هوش مصنوعی: ${origin}/llms.txt`,
    "",
  ].join("\n");

  return new NextResponse(md, { headers: MD_HEADERS });
}
