import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {setTimeout as delay} from "node:timers/promises";

const port = 4873;
const base = "http://127.0.0.1:" + port;
const origin = "https://arshakpoosh.ir";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",String(port)], {stdio:"inherit"});
async function read(path, agent="Googlebot", status=200) {
  const res=await fetch(base+path,{headers:{"user-agent":agent},redirect:"manual"});
  assert.equal(res.status,status,path);
  return res.text();
}
try {
  for(let i=0;i<80 && server.exitCode===null;i++){
    if(await fetch(base+"/robots.txt").catch(()=>null))break;
    await delay(100);
  }
  assert.equal(server.exitCode,null);
  assert.ok((await read("/robots.txt")).includes("Sitemap: "+origin+"/sitemap.xml"));
  const xml=await read("/sitemap.xml");
  const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(new Set(urls).size,urls.length);
  assert.ok(urls.length>5);
  const titles=new Set(),descs=new Set(),links=new Map();
  let offers=0,variants=0;
  for(const url of urls){
    const path=new URL(url).pathname;
    assert.equal(url,path==="/"?origin:origin+path);
    const html=await read(path);
    links.set(path,[...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m=>m[1].split("?")[0]));
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path);
    assert.ok(!html.includes('name="robots" content="noindex'),path);
    assert.ok(html.includes('property="og:url" content="'+url+'"'),path);
    assert.ok(!html.includes("arshakpoosh.com"));
    const title=html.match(/<title>(.*?)<\/title>/)?.[1];
    const desc=html.match(/name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && desc && !titles.has(title) && !descs.has(desc),path);
    titles.add(title);descs.add(desc);
    for(const body of [html,await read(path+"?size=xl&utm_source=test&category=pajamas","Mozilla/5.0")]){
      assert.ok(body.split("</head>")[0].includes('rel="canonical"'),path);
      assert.deepEqual([...body.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[url],path);
    }
    if(path.startsWith("/products/")){
      const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
      const [group,crumbs]=schema["@graph"];
      assert.equal(crumbs.itemListElement.at(-1).item,url);
      assert.ok(!/<img [^>]*src="\/images\/products\//.test(html),path);
      for(const v of group.hasVariant || [group]){
        variants++;
        assert.equal(v.url.split("?")[0],url);
        if(v.offers){
          offers++;
          assert.equal(v.offers.priceCurrency,"IRR");
          assert.ok(v.offers.price>0);
          assert.equal(v.url,v.offers.url);
        }
      }
    }
  }
  const seen=new Set(["/"]);
  for(const p of seen) for(const link of links.get(p)||[])seen.add(link);
  assert.deepEqual([...links.keys()].filter(p=>!seen.has(p)),[]);
  for(const p of ["/admin","/products/no-such-item-for-seo-test"]){
    const body=await read(p,"Googlebot",p==="/admin"?200:404);
    assert.ok(body.includes("noindex")&&!body.includes('rel="canonical"'),p);
  }
  console.log({pages:urls.length,canonicalChecks:urls.length*2,variants,offers});
} finally {
  server.kill();
}
