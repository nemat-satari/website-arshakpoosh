import type { Metadata } from "next";
import { categoryLabel, sizePrice, type Product } from "./catalog";

export const origin = "https://arshakpoosh.ir";
export const publicPaths = ["/", "/products", "/size-guide", "/about", "/contact"];
export const productPath = (p: Product) => "/products/" + encodeURIComponent(p.slug);
export const indexable = (p: Product) => !p.comingSoon && p.images.length > 0;

export function pageMeta(path: string, title: string, description: string,
  image = "/images/brand/logo.webp", index = true): Metadata {
  const canonical = origin + path;
  const fullTitle = title + " | ارشک‌پوش";
  return {
    title: { absolute: fullTitle }, description,
    alternates: { canonical },
    robots: { index, follow: true },
    openGraph: {
      type: "website", siteName: "ارشک‌پوش", locale: "fa_IR",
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
        seller: { "@type": "Organization", name: "ارشک‌پوش", url: origin }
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
        name: "ارشک‌پوش",
        alternateName: ["ArshakPoosh", "ARSHAK POOSH", "ارشک پوش", "آرشک پوش"],
        url: origin,
        logo: origin + "/images/brand/logo.webp",
        image: origin + "/images/brand/logo.webp",
        description: "فروشگاه تخصصی پوشاک راحتی نخی مردانه در سایزهای بزرگ (XL تا 5XL) شامل بیژامه نخی، شلوار راحتی و شلوارک مردانه با فروش تکی و عمده.",
        telephone: "+989052420022",
        priceRange: "۶۶۶٬۰۰۰ تا ۷۸۷٬۰۰۰ تومان",
        address: {
          "@type": "PostalAddress",
          addressLocality: "قوچان",
          addressRegion: "خراسان رضوی",
          addressCountry: "IR",
        },
        areaServed: "IR",
        sameAs: ["https://basalam.com/arshakpoosh"],
      },
      {
        "@type": "FAQPage",
        "@id": origin + "/#faq",
        mainEntity: [
          {
            "@type": "Question",
            name: "پوشاک راحتی مردانه ارشک‌پوش در چه سایزهایی تولید و عرضه می‌شود؟",
            acceptedAnswer: {
              "@type": "Answer",
              text: "محصولات ارشک‌پوش با تمرکز ویژه بر سایزهای بزرگ در سایزهای XL، XXL، XXXL، XXXXL و 5XL عرضه می‌شوند و جدول دقیق اندازه‌های دور کمر، قد و دور ران در صفحه راهنمای سایزبندی موجود است.",
            },
          },
          {
            "@type": "Question",
            name: "جنس پارچه بیژامه‌ها و شلوارک‌های نخی ارشک‌پوش چیست؟",
            acceptedAnswer: {
              "@type": "Answer",
              text: "بیژامه‌ها و شلوارک‌های ارشک‌پوش از پارچه کتان نخ‌پنبه سنگ‌شور شده و تنفس‌پذیر با دوخت محکم، کمر کشی و جیب کاربردی تولید شده‌اند که لطیف، خنک و مناسب استفاده روزمره و پوست حساس هستند.",
            },
          },
          {
            "@type": "Question",
            name: "نحوه ثبت سفارش تکی در ارشک‌پوش چگونه است؟",
            acceptedAnswer: {
              "@type": "Answer",
              text: "برای خرید تکی می‌توانید بدون نیاز به ثبت‌نام، محصول و سایز دلخواه خود را انتخاب کنید و مستقیم از طریق تماس تلفنی یا پیامک با شماره ۰۹۰۵۲۴۲۰۰۲۲ و یا از طریق غرفه رسمی ارشک‌پوش در باسلام (basalam.com/arshakpoosh) سفارش دهید.",
            },
          },
          {
            "@type": "Question",
            name: "آیا ارشک‌پوش فروش عمده ویژه همکاران و فروشگاه‌داران دارد؟",
            acceptedAnswer: {
              "@type": "Answer",
              text: "بله، ارشک‌پوش تأمین عمده بیژامه نخی، شلوار راحتی و شلوارک مردانه ویژه فروشگاه‌داران و همکاران صنف پوشاک را با ارسال به سراسر ایران انجام می‌دهد. برای استعلام قیمت همکاری با شماره ۰۹۰۵۲۴۲۰۰۲۲ تماس بگیرید.",
            },
          },
        ],
      },
    ],
  };
}
