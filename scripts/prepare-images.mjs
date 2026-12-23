import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { createRequire } from "node:module";

// Use the same Sharp installation as Next, including with pnpm's isolated layout.
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const output = "public/responsive";
await mkdir(output, { recursive: true });
const manifest = {};
const files = await readdir("public", { recursive: true, withFileTypes: true });

for (const entry of files) {
  if (!entry.isFile() || !/\.(png|jpe?g|webp)$/i.test(entry.name)) continue;
  const source = join(entry.parentPath, entry.name);
  const url = "/" + relative("public", source).split(sep).join("/");
  if (url.startsWith("/responsive/") || url.startsWith("/blog-covers/")) continue;

  const bytes = await readFile(source);
  const image = sharp(bytes);
  const { pages } = await image.metadata();
  if (pages > 1) continue; // Keep animated assets intact.
  const id = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  const widths = /logo|isotipo/i.test(url) ? [128, 512] : [480, 960, 1600];
  for (const width of widths) {
    const file = `${output}/${id}-${width}.webp`;
    if (!existsSync(file)) {
      await image.clone().rotate().resize({ width, withoutEnlargement: true })
        .webp({ quality: 82 }).toFile(file);
    }
  }
  manifest[url.normalize("NFC")] = { id, widths };
}
await writeFile("image-map.json", JSON.stringify(manifest) + "\n");
console.log("Prepared", Object.keys(manifest).length, "local images");
