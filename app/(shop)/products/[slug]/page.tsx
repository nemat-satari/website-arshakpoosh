import {notFound} from "next/navigation";
import {getProducts,getProduct} from "@/lib/products";
import {ProductDetail} from "@/components/product-detail";
import {modelKey,groupProducts} from "@/lib/catalog";
import {ModelCard} from "@/components/product-card";
import {indexable,pageMeta,productPath,productSchema} from "@/lib/seo";

type Props = {params: Promise<{slug:string}>};

export async function generateMetadata({params}:Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const title = p.name + (p.model ? " مدل " + p.model : "");
  return pageMeta(productPath(p), title, p.description || title, p.images[0]?.src, indexable(p));
}

export default async function Detail({params}:Props) {
  const {slug} = await params;
  const p = await getProduct(slug);
  if (!p) notFound();
  const products = await getProducts();
  const others = groupProducts(products.filter(x=>modelKey(x)!==modelKey(p))).slice(0,4);
  return <div className="wrap inner-page detail-page">
    {indexable(p) && <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html:JSON.stringify(productSchema(p)).replace(/</g,"\\u003c")
    }}/>}
    <ProductDetail key={p.slug} product={p} variants={products.filter(x=>modelKey(x)===modelKey(p))}/>
    <section className="related">
      <h2>محصولات دیگر</h2>
      <div className="product-grid">{others.map(g=><ModelCard variants={g} key={g[0].slug}/>)}</div>
    </section>
  </div>
}
