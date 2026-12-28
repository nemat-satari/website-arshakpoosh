import Link from "next/link";
export const metadata={title:"صفحه پیدا نشد",robots:{index:false}};
export default function NotFound(){return <main className="wrap inner-page empty-state"><h1>صفحه پیدا نشد</h1><Link className="button navy" href="/">بازگشت به خانه</Link></main>}
