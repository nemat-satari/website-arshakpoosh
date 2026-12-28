import {mkdir, readdir, stat} from "node:fs/promises";
import sharp from "sharp";

// Cloudflare serves these as static assets. Keep originals for the lightbox.
const folder = "public/images/products";
const out = "public/catalog-webp";
await mkdir(out, {recursive:true});
const files = (await readdir(folder)).filter(name => /\.(png|jpe?g|webp)$/i.test(name));
async function worker() {
  while (files.length) {
    const name = files.pop();
    const src = folder + "/" + name;
    const modified = (await stat(src)).mtimeMs;
    for (const width of [176, 540, 1080]) {
      const dest = out + "/" + width + "-" + name + ".webp";
      if ((await stat(dest).catch(()=>null))?.mtimeMs >= modified) continue;
      await sharp(src).rotate().resize({width, withoutEnlargement:true})
        .webp({quality: width === 1080 ? 86 : 80}).toFile(dest);
    }
  }
}
await Promise.all(Array.from({length:4},worker));
