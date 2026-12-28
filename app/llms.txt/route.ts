import { NextResponse } from "next/server";
import { brand } from "@/lib/brand";
import {
  basalam,
  categories,
  categoryLabel,
  displayPhone,
  formatPrice,
  groupProducts,
  minPrice,
  phone,
} from "@/lib/catalog";
import { getProducts } from "@/lib/products";
import { indexable, origin, productPath } from "@/lib/seo";

export async function GET() {
  const products = (await getProducts()).filter(indexable);
  const groups = groupProducts(products);

  const categorySummary = categories
    .map((c) => {
      const items = products.filter((p) => p.category === c.id);
      if (!items.length) return null;
      const prices = items.map(minPrice).filter((v): v is number => v !== null);
      const min = prices.length ? formatPrice(Math.min(...prices)) : "استعلام قیمت";
      return `- [${c.label}](${origin}/products?category=${c.id}): ${items.length} تنوع رنگ‌بندی، شروع قیمت از ${min}`;
    })
    .filter(Boolean)
    .join("\n");

  const modelLines = groups
    .map((g) => {
      const first = g[0];
      const title = first.model
        ? `${categoryLabel(first.category)} ${first.pattern ?? ""} مدل ${first.model}`.replace(/\s+/g, " ")
        : first.name;
      return `- [${title}](${origin}${productPath(first)}): ${g.length} رنگ (${g.map((x) => x.color).join("، ")})، سایزها: ${first.sizes.join("، ")}`;
    })
    .join("\n");

  const body = [
    `# ${brand.name} (${brand.englishName})`,
    "",
    `> ${brand.catalogSummary}`,
    "",
    "## صفحات اصلی",
    `- [صفحه اصلی](${origin}/): معرفی برند و مدل‌های ${brand.tagline}`,
    `- [کاتالوگ کامل محصولات](${origin}/products): ${brand.pages.products.metaDescription}`,
    `- [راهنمای سایزبندی](${origin}/size-guide): ${brand.pages.sizeGuide.metaDescription}`,
    `- [درباره ${brand.name}](${origin}/about): ${brand.pages.about.metaDescription}`,
    `- [تماس و راهنمای سفارش](${origin}/contact): ${brand.pages.contact.metaDescription}`,
    "",
    "## دسته‌بندی‌ها و بازه قیمت",
    categorySummary,
    "",
    "## مدل‌های موجود در کاتالوگ",
    modelLines,
    "",
    "## راه‌های سفارش و ارتباط",
    `- تلفن و پیامک سفارش: ${displayPhone} (${phone})`,
    `- غرفه باسلام: ${basalam}`,
    `- ${brand.ordering.wholesaleSummary}`,
    "",
  ].join("\n");

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "Content-Signal": "ai-train=yes, search=yes, ai-input=yes",
    },
  });
}
