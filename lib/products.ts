import "server-only";
import { asc } from "drizzle-orm";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Product } from "./catalog";
import { getDb, requireDatabaseUrl } from "./db";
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
  const db = getDb();
  const rows = await db
    .select()
    .from(productsTable)
    .orderBy(asc(productsTable.sortOrder), asc(productsTable.slug));
  return rows.map(toProduct);
}

function storefrontProduct(p: Product): Product {
  const {views, sizeViews, sizeStock, basalamStock, basalamSizeStock, ...catalog} = p;
  return {...catalog, stock:null};
}

const cachedCatalog = unstable_cache(
  async () => (await getProductsUncached()).map(storefrontProduct),
  ["neon-catalog-v1"],
  {tags:["products"], revalidate:3600}
);

// OpenNext has no persistent incremental cache binding in this deployment.
// Keep only resolved public data in a warm isolate, never a cross-request Promise.
let workerCatalog: {expires:number; products:Product[]} | undefined;
export function clearWorkerCatalog() {
  workerCatalog = undefined;
}
export const getProducts = cache(async () => {
  requireDatabaseUrl();
  if (typeof caches === "undefined" || !("default" in caches)) return cachedCatalog();
  if (workerCatalog && workerCatalog.expires > Date.now()) return workerCatalog.products;
  const products = (await getProductsUncached()).map(storefrontProduct);
  workerCatalog = {products, expires:Date.now() + 300_000};
  return products;
});
export const getProduct = cache(async (slug: string) =>
  (await getProducts()).find(p => p.slug === slug)
);
