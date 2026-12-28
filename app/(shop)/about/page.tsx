import { brand } from "@/lib/brand";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = pageMeta("/about", brand.pages.about.metaTitle, brand.pages.about.metaDescription);

export default function About() {
  return (
    <div className="wrap inner-page narrow">
      <div className="page-heading">
        <h1>{brand.pages.about.heading}</h1>
        <p>{brand.pages.about.subtitle}</p>
      </div>
      <section className="about-card">
        <Image src={brand.logo} width={450} height={450} alt={`لوگوی ${brand.name}`} />
        <div>
          <h2>{brand.pages.about.cardTitle}</h2>
          {brand.pages.about.paragraphs.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
          <Link className="button navy" href="/products">
            مشاهده محصولات <ArrowLeft size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
