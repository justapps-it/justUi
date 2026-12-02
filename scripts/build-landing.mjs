// Compila la landing di just UI in una cartella statica: HTML già renderizzato
// (la pagina si vede anche prima del JavaScript), CSS e un solo file JS.
// Uso: npm run landing -- --out ../uisite
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// React e le altre dipendenze caricate in Node usano la versione di produzione
process.env.NODE_ENV = "production";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outFlag = process.argv.indexOf("--out");
const out = resolve(outFlag !== -1 ? process.argv[outFlag + 1] : join(root, "landing/dist"));

await mkdir(out, { recursive: true });

const common = {
  bundle: true,
  jsx: "automatic",
  legalComments: "none",
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
};

// 1. Il JavaScript del browser, che rende interattivo l'HTML
await build({
  ...common,
  entryPoints: [join(root, "landing/client.tsx")],
  outfile: join(out, "landing.js"),
  minify: true,
  target: "es2020",
  // Il codice di next/link e next/image legge process.env: nel browser lo forniamo noi
  banner: {
    js: 'var process={env:{NODE_ENV:"production",__NEXT_IMAGE_OPTS:{deviceSizes:[640,1080],imageSizes:[16,32,48],path:"/_next/image",loader:"default",unoptimized:true,qualities:[75]}}};',
  },
});

// 2. Gli stili: quelli della libreria (come dist/styles.css) e quelli della pagina
const css = (await Promise.all(["styles", "additions", "mobile"].map((f) => readFile(join(root, `src/styles/${f}.css`), "utf8")))).join("");
const landingCss = (await Promise.all(["landing/landing", "docs/demos"].map((f) => readFile(join(root, `${f}.css`), "utf8")))).join("\n");
await writeFile(join(out, "styles.css"), css);
await writeFile(join(out, "landing.css"), landingCss);

// 3. L'HTML: gli stessi componenti, renderizzati in Node
const serverFile = join(root, "node_modules/.cache/just-ui-landing/server.cjs");
await build({
  ...common,
  entryPoints: [join(root, "landing/server.tsx")],
  outfile: serverFile,
  platform: "node",
  format: "cjs",
  packages: "external",
});
const { render, boot } = createRequire(import.meta.url)(serverFile);
// Le funzioni evitano che un "$" nell'HTML venga letto come segnaposto di replace
let html = (await readFile(join(root, "landing/index.html"), "utf8")).replace("<!--boot-->", () => boot()).replace("<!--app-->", () => render());

// Ogni link porta l'impronta del file: dopo un aggiornamento il browser non usa la copia vecchia
const stamp = (content) => createHash("sha256").update(content).digest("hex").slice(0, 10);
const assets = [
  ["href", "styles.css", css],
  ["href", "landing.css", landingCss],
  ["src", "landing.js", await readFile(join(out, "landing.js"))],
];
for (const [attr, file, content] of assets) {
  const ref = `${attr}="${file}"`;
  if (!html.includes(ref)) throw new Error(`landing/index.html non contiene ${ref}`);
  html = html.replace(ref, `${attr}="${file}?v=${stamp(content)}"`);
}
await writeFile(join(out, "index.html"), html);

console.log(`Landing pronta in ${out}`);
