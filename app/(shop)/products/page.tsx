import Link from "next/link";
import { brand } from "@/lib/brand";
import { pageMeta } from "@/lib/seo";
import { getProducts } from "@/lib/products";
import { CatalogFilters } from "@/components/catalog-filters";

export const metadata = pageMeta("/products", brand.pages.products.metaTitle, brand.pages.products.metaDescription);

export default async function Products({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ category }, products] = await Promise.all([searchParams, getProducts()]);
  return (
    <div className="wrap inner-page">
      <div className="page-heading">
        <h1>{brand.pages.products.heading}</h1>
        <p>{brand.pages.products.subtitle}</p>
      </div>
      <CatalogFilters products={products} initialCategory={category} />
      <nav className="catalog-links">
        <Link href="/size-guide">جدول سایزبندی و اندازه‌گیری</Link>
        <Link href="/contact">راهنمای سفارش</Link>
      </nav>
    </div>
  );
}
