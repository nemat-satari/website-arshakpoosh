import "server-only";
import { asc } from "drizzle-orm";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import fallbackData from "@/data/products.json";
import type { Product } from "./catalog";
import { getDb } from "./db";
import { productsTable, type ProductRow } from "./db/schema";

function toProduct(row: ProductRow): Product {
  return {
    slug: row.slug,
    code: row.code,
    name: row.name,
    category: row.category,
    color: row.color,
    model: row.model ?? undefined,
    pattern: row.pattern ?? undefined,
    colorKey: row.colorKey ?? undefined,
    colorPalette: row.colorPalette ?? [],
    price: row.price ?? null,
    stock: row.stock ?? null,
    basalamStock: row.basalamStock ?? null,
    sizes: row.sizes ?? [],
    sizeStock: row.sizeStock ?? {},
    basalamSizeStock: row.basalamSizeStock ?? {},
    sizePrice: row.sizePrice ?? {},
    sizeViews: row.sizeViews ?? {},
    views: row.views ?? 0,
    description: row.description ?? "",
    material: row.material ?? "",
    images: row.images ?? [],
    comingSoon: row.comingSoon,
  };
}

export async function getProductsUncached(): Promise<Product[]> {
  if (!process.env.DATABASE_URL) {
    return fallbackData as Product[];
  }
  const db = getDb();
  const rows = await db
    .select()
    .from(productsTable)
    .orderBy(asc(productsTable.sortOrder), asc(productsTable.slug));
  return rows.map(toProduct);
}


const legacyDescription = "شلوار راحتی مردانه چهارخانه، از پارچه کتان نخ‌پنبه سنگ‌شور شده، با تن‌خور آزاد، کمر کشی و دو جیب کاربردی؛ مناسب استراحت و استفاده روزمره در خانه. مطابق مشخصات ارائه‌شده، پارچه لطیف و مناسب پوست حساس است و در برابر آب‌رفت و تغییر رنگ مقاومت دارد. برای انتخاب سایز مناسب، جدول اندازه‌ها را بررسی کنید و ۲ تا ۳ سانتی‌متر خطا در نظر بگیرید.";
const localCopy = new Map(fallbackData.map(p => [p.slug, p]));

// Only replace the original boilerplate. Preserve edits from the store owner.
function storefrontProduct(p: Product): Product {
  const source = localCopy.get(p.slug);
  const description = p.description === legacyDescription && source?.color === p.color
    && source.pattern === p.pattern && source.material === p.material
    ? source.description : p.description;
  const {views, sizeViews, sizeStock, basalamStock, basalamSizeStock, ...catalog} = p;
  return {...catalog, stock:null, description};
}

const cachedCatalog = unstable_cache(
  async () => (await getProductsUncached()).map(storefrontProduct),
  ["storefront-public-v1"],
  {tags:["products"], revalidate:3600}
);

// OpenNext has no persistent incremental cache binding in this deployment.
// Keep only resolved public data in a warm isolate, never a cross-request Promise.
let workerCatalog: {expires:number; products:Product[]} | undefined;
export function clearWorkerCatalog() {
  workerCatalog = undefined;
}
export const getProducts = cache(async () => {
  if (typeof caches === "undefined" || !("default" in caches)) return cachedCatalog();
  if (workerCatalog && workerCatalog.expires > Date.now()) return workerCatalog.products;
  const products = (await getProductsUncached()).map(storefrontProduct);
  workerCatalog = {products, expires:Date.now() + 300_000};
  return products;
});
export const getProduct = cache(async (slug: string) =>
  (await getProducts()).find(p => p.slug === slug)
);
