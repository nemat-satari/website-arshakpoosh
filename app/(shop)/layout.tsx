import Script from "next/script";
import { Header, Footer, BottomNav, InternalPageNav } from "@/components/shell";

export default function ShopLayout({children}:{children:React.ReactNode}){
  return <>
    <a className="skip-link" href="#main">رفتن به محتوای اصلی</a>
    <Header/>
    <main id="main" className="page-shell"><InternalPageNav/>{children}</main>
    <Footer/>
    <BottomNav/>
    <Script id="storefront-ga4" strategy="afterInteractive">{`
      if (location.hostname === 'arshakpoosh.ir' || location.hostname === 'www.arshakpoosh.ir') {
        const id = 'G-Y6TPPLLHLK';
        window.dataLayer = window.dataLayer || [];
        window.gtag = function(){ window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', id);
        const tag = document.createElement('script');
        tag.async = true;
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        document.head.appendChild(tag);
      }
    `}</Script>
    <Script id="storefront-clarity" strategy="afterInteractive">{`
      if (location.hostname === 'arshakpoosh.ir' || location.hostname === 'www.arshakpoosh.ir') {
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "1009gbl1gvd");
      }
    `}</Script>
  </>;
}
