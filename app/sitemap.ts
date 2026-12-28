import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/products";
import { origin, publicPaths, indexable, productPath } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  return [
    ...publicPaths.map(path => ({url: path === "/" ? origin : origin + path})),
    ...products.filter(indexable).map(p => ({
      url: origin + productPath(p),
      images: p.images.map(i => origin + i.src)
    }))
  ];
}
