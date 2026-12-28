import Link from "next/link";
import {pageMeta} from "@/lib/seo";
import {Ruler,Phone} from "lucide-react";
import {SizeInstructions} from "@/components/size-instructions";
import {SizeTable} from "@/components/size-table";
import {phone} from "@/lib/catalog";
export const metadata=pageMeta("/size-guide", "جدول سایزبندی پیژامه و راهنمای شلوار راحتی مردانه", "دور کمر، باسن، ران، فاق و قد پیژامه نخی مردانه را به سانتی‌متر بررسی کنید و روش اندازه‌گیری شلوار راحتی را یاد بگیرید.");
export default function SizeGuide(){return <div className="wrap inner-page narrow"><div className="page-heading"><h1>راهنمای سایز پیژامه و شلوار راحتی مردانه</h1><p>انتخاب سایز درست، برای راحتی بیشتر.</p></div><section className="info-panel"><h2>جدول سایزبندی بیژامه نخی</h2><SizeTable/><a className="button navy" href={`tel:${phone}`}><Phone size={18}/> مشاوره انتخاب سایز</a></section><section className="info-panel"><h2>شلوار راحتی مردانه</h2><SizeTable category="lounge"/><a className="button navy" href={`tel:${phone}`}><Phone size={18}/> مشاوره انتخاب سایز</a></section><section className="info-panel"><Ruler size={34}/><h2>چطور اندازه بگیریم؟</h2><SizeInstructions/></section><nav className="catalog-links"><Link href="/products">انتخاب مدل و سایز لباس</Link><Link href="/contact">راهنمای سفارش</Link></nav></div>}

