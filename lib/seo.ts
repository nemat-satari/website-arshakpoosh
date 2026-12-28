import type { Metadata } from "next";
import { brand } from "./brand";
import { categoryLabel, sizePrice, type Product } from "./catalog";

export const origin = brand.origin;
export const publicPaths = ["/", "/products", "/size-guide", "/about", "/contact"];
export const productPath = (p: Product) => "/products/" + encodeURIComponent(p.slug);
export const indexable = (p: Product) => !p.comingSoon && p.images.length > 0;

export function pageMeta(path: string, title: string, description: string,
  image: string = brand.banner, index = true): Metadata {
  const canonical = origin + path;
  const fullTitle = `${title} | ${brand.name}`;
  return {
    title: { absolute: fullTitle }, description,
    alternates: { canonical },
    robots: { index, follow: true },
    openGraph: {
      type: "website", siteName: brand.name, locale: "fa_IR",
      title: fullTitle, description, url: canonical, images: [origin + image]
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [origin + image] }
  };
}

export function productSchema(p: Product) {
  const url = origin + productPath(p);
  const group = p.model && p.category + "-" + p.model;
  const variants = p.sizes.map(size => {
    const price = sizePrice(p, size);
    // Wholesale and Basalam inventory do not define availability for phone orders.
    const variantUrl = url + "?size=" + size.toLowerCase();
    return {
      "@type": "Product", "@id": variantUrl + "#product", url: variantUrl,
      name: p.name + " سایز " + size, description: p.description,
      image: p.images.map(i => origin + i.src), color: p.color, size,
      material: p.material || undefined, pattern: p.pattern, model: p.model,
      sku: p.code + "-" + size,
      offers: price != null && price > 0 && !p.comingSoon ? {
        "@type": "Offer", url: variantUrl, priceCurrency: "IRR", price: price * 10,
        seller: { "@type": "Organization", name: brand.name, url: origin }
      } : undefined
    };
  });
  return {
    "@context": "https://schema.org",
    "@graph": [
      variants.length ? {
        "@type": "ProductGroup", productGroupID: group || p.code,
        name: [categoryLabel(p.category), "مردانه", p.pattern, p.model].filter(Boolean).join(" "),
        variesBy: ["https://schema.org/color", "https://schema.org/size"],
        hasVariant: variants
      } : {
        "@type": "Product", name: p.name, url, sku: p.code, description: p.description,
        image: p.images.map(i => origin + i.src), color: p.color
      },
      {
        "@type": "BreadcrumbList", itemListElement: [
          ["خانه", origin + "/"], ["محصولات", origin + "/products"], [p.name, url]
        ].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item }))
      }
    ]
  };
}

export function homeSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ClothingStore",
        "@id": origin + "/#store",
        name: brand.name,
        alternateName: [...brand.alternateNames],
        url: origin,
        logo: origin + brand.logo,
        image: origin + brand.logo,
        description: brand.summary,
        telephone: brand.contact.phone,
        priceRange: brand.contact.priceRange,
        address: {
          "@type": "PostalAddress",
          addressLocality: brand.contact.city,
          addressRegion: brand.contact.region,
          addressCountry: brand.contact.country,
        },
        areaServed: brand.contact.country,
        sameAs: [brand.contact.basalamUrl],
      },
      {
        "@type": "FAQPage",
        "@id": origin + "/#faq",
        mainEntity: brand.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}
