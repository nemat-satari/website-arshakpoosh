import Link from "next/link";
import {pageMeta} from "@/lib/seo";
import {getProducts} from "@/lib/products";
import {CatalogFilters} from "@/components/catalog-filters";
export const metadata=pageMeta("/products", "قیمت و مدل‌های لباس راحتی مردانه", "پیژامه نخی، شلوارک و شلوار راحتی مردانه را بر اساس طرح، سایز و رنگ فیلتر کنید و جزئیات پارچه و قیمت هر مدل را ببینید.");
export default async function Products({searchParams}:{searchParams:Promise<{category?:string}>}){const [{category},products]=await Promise.all([searchParams,getProducts()]);return <div className="wrap inner-page"><div className="page-heading"><h1>مدل‌های لباس راحتی مردانه</h1><p>برای مقایسه مدل‌ها، سایز، طرح یا رنگ دلخواهتان را انتخاب کنید.</p></div><CatalogFilters products={products} initialCategory={category}/><nav className="catalog-links"><Link href="/size-guide">جدول سایزبندی و اندازه‌گیری</Link><Link href="/contact">راهنمای سفارش</Link></nav></div>}
