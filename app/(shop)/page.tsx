import { brand } from "@/lib/brand";
import { homeSchema, pageMeta } from "@/lib/seo";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Phone, Ruler, Shirt, MessageSquareText, CheckCircle2, Boxes } from "lucide-react";
import { getProducts } from "@/lib/products";
import { phone, displayPhone } from "@/lib/catalog";
import { HomeCatalog } from "@/components/home-catalog";
export const dynamic = "force-dynamic";
export const metadata = pageMeta("/", brand.pages.home.metaTitle, brand.pages.home.metaDescription);
export default async function Home() { const products = await getProducts(); return <div className="wrap home"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema()) }} /><section className="hero"><div className="hero-copy"><h1>پوشاک راحتی <br /><span>مردانه {brand.name}</span></h1><p>{brand.pages.home.heroSubtitle}</p><Link href="#home-products" className="button gold">مشاهده محصولات <ArrowLeft size={19} /></Link></div><div className="hero-art"><Image src="/images/cotton.webp" alt="نقش گل پنبه، سوزن و نخ" fill priority sizes="(max-width: 640px) 45vw, 460px" /></div></section><HomeCatalog products={products} /><section className="order-strip"><div className="order-icon"><MessageSquareText /></div><div><h2>{brand.pages.home.orderStripTitle}</h2><p>{brand.pages.home.orderStripText}</p></div><a href={`tel:${phone}`} className="button navy"><Phone size={18} /><span dir="ltr">{displayPhone}</span></a></section><div className="benefit-grid"><Link href="/size-guide"><Ruler /><div><b>سایز مناسب شما</b><small>راهنمای انتخاب سایز</small></div></Link><Link href="/products"><Shirt /><div><b>پوشاک راحتی</b><small>برای استفاده روزمره</small></div></Link><Link href="/contact"><CheckCircle2 /><div><b>سفارش مستقیم</b><small>ارتباط با فروشنده</small></div></Link><Link href="/contact"><Boxes /><div><b>فروش عمده</b><small>ویژه همکاران</small></div></Link></div><section className="brand-story"><Image src={brand.mark} width={110} height={110} alt={`نشان ${brand.name}`} /><div><h2>{brand.pages.home.storyTitle}</h2><p>{brand.pages.home.storyText}</p><Link href="/about">داستان {brand.name} <ArrowLeft size={17} /></Link></div></section></div> }


