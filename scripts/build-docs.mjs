// Compila la documentazione in una cartella statica (HTML, CSS e un solo file JS).
// Uso: npm run docs -- --out ../uisite/docs
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outFlag = process.argv.indexOf("--out");
const out = resolve(outFlag !== -1 ? process.argv[outFlag + 1] : join(root, "docs/dist"));

await mkdir(out, { recursive: true });

await build({
  entryPoints: [join(root, "docs/app.tsx")],
  outfile: join(out, "docs.js"),
  bundle: true,
  minify: true,
  jsx: "automatic",
  target: "es2020",
  legalComments: "none",
  define: {
    "process.env.NODE_ENV": '"production"',
  },
  // Il codice di next/link e next/image legge process.env: nel browser lo forniamo noi
  banner: {
    js: 'var process={env:{NODE_ENV:"production",__NEXT_IMAGE_OPTS:{deviceSizes:[640,1080],imageSizes:[16,32,48],path:"/_next/image",loader:"default",unoptimized:true,qualities:[75]}}};',
  },
  logLevel: "warning",
});

// Gli stili della libreria: CSS di login + aggiunte + mobile, come in dist/styles.css
const css = (await Promise.all(["styles", "additions", "mobile"].map((f) => readFile(join(root, `src/styles/${f}.css`), "utf8")))).join("");
await writeFile(join(out, "styles.css"), css);
const docsCss = (await Promise.all(["docs", "demos"].map((f) => readFile(join(root, `docs/${f}.css`), "utf8")))).join("\n");
await writeFile(join(out, "docs.css"), docsCss);

// Ogni link porta l'impronta del file: dopo un aggiornamento il browser non usa la copia vecchia
const stamp = (content) => createHash("sha256").update(content).digest("hex").slice(0, 10);
let html = await readFile(join(root, "docs/index.html"), "utf8");
for (const [attr, file] of [["href", "styles.css"], ["href", "docs.css"], ["src", "docs.js"]]) {
  const ref = `${attr}="${file}"`;
  if (!html.includes(ref)) throw new Error(`docs/index.html non contiene ${ref}`);
  html = html.replace(ref, `${attr}="${file}?v=${stamp(await readFile(join(out, file)))}"`);
}
await writeFile(join(out, "index.html"), html);

console.log(`Documentazione pronta in ${out}`);
