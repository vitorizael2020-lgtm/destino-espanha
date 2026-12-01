import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, ".cloudflare-dist");

// Lista positiva: somente estes arquivos chegam ao site público.
// Documentos .md, código de infraestrutura, templates protegidos e backups
// permanecem fora do bundle publicado.
const publicEntries = [
  "_headers",
  "atendimento.html",
  "aviso-legal.html",
  "cap-site.css",
  "cookies.html",
  "documentacao.html",
  "estudos.html",
  "guias.html",
  "index.html",
  "login.html",
  "madrid-3d.html",
  "madrid-3d.css",
  "madrid-3d.js",
  "motorista.html",
  "obrigado-diagnostico.html",
  "passagens.html",
  "premium-familia.html",
  "privacidade.html",
  "public-site.css",
  "relocation.html",
  "robots.txt",
  "sitemap.xml",
  "style.css",
  "script.js",
  "termos.html",
  "vistos.html",
  "logo.jpg",
  "hero-bg.png",
  "visuals",
  "admin",
  "cliente",
  "css",
  "shared",
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const entry of publicEntries) {
  await cp(join(root, entry), join(output, entry), {
    recursive: true,
    force: true,
  });
}

// O responsável autoriza esta imagem apenas para o domínio do site.
// Builds a partir do repositório público funcionam sem esse arquivo.
const portraitPath = process.env.DESTINO_SITE_PORTRAIT;
if (portraitPath) {
  const portrait = await readFile(portraitPath);
  if (portrait.length < 20 || portrait.length > 150_000 ||
      portrait.toString("ascii", 0, 4) !== "RIFF" ||
      portrait.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error("O retrato da publicação deve ser um WebP de até 150 KB.");
  }
  await writeFile(join(output, "visuals", "vitor-lemos-cap.webp"), portrait);
}

console.log(`Bundle público criado com ${publicEntries.length} entradas permitidas.`);
