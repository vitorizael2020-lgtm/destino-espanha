import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFile(resolve(root, file), "utf8");
const marketingFiles = [
  "index.html",
  "motorista.html",
  "passagens.html",
  "documentacao.html",
  "estudos.html",
  "guias.html",
  "premium-familia.html",
  "relocation.html",
  "vistos.html",
  "aviso-legal.html",
  "termos.html",
  "privacidade.html",
  "cookies.html",
  "atendimento.html",
];

test("publica identidade empresarial e base de confiança verificável", async () => {
  const [home, legal] = await Promise.all([read("index.html"), read("aviso-legal.html")]);
  for (const source of [home, legal]) {
    assert.match(source, /42\.952\.684\/0001-71/u);
    assert.match(source, /Cadastur/u);
  }
  assert.match(home, /Empresa formal desde 2021/u);
  assert.match(home, /atendimento sobre seu processo continua em conversa privada/u);
  assert.match(home, /Diagnóstico Estratégico/u);
  assert.match(home, /Triagem inicial/u);
});

test("não publica antigos argumentos comerciais enganosos", async () => {
  const content = (await Promise.all(marketingFiles.map(read))).join("\n");
  assert.doesNotMatch(content, /30 mil caminhoneiros|€2\.800|70% dos caminhoneiros|Só ida com retorno resolvido|usada por viajantes do mundo todo/u);
  assert.doesNotMatch(content, /<div class="faq-question"/u);
});

test("mantém a experiência Madrid 3D como conteúdo secundário com imagens reais", async () => {
  const [home, experience, css, script] = await Promise.all([
    read("index.html"),
    read("madrid-3d.html"),
    read("madrid-3d.css"),
    read("madrid-3d.js"),
  ]);
  assert.match(home, /Viver Madrid em 3D/u);
  assert.match(home, /href="\/madrid-3d"/u);
  assert.doesNotMatch(home, /hero-particles|home-brasil-madrid-path/u);
  assert.doesNotMatch(home, /spain-puzzle|puzzle-monument/u);
  assert.match(experience, /Globo terrestre real com um avião percorrendo a rota do Brasil a Madrid/u);
  assert.match(experience, /NASA\/GSFC/u);
  assert.match(css, /earth-blue-marble-real\.webp/u);
  assert.match(script, /madrid-puerta-alcala-real\.webp/u);
  assert.match(script, /madrid-gran-via-real\.webp/u);
});

test("não publica seções de clientes ou depoimentos nas páginas reformuladas", async () => {
  const files = marketingFiles.filter(file => !["aviso-legal.html", "termos.html", "privacidade.html", "cookies.html", "atendimento.html"].includes(file));
  const content = (await Promise.all(files.map(read))).join("\n");
  assert.doesNotMatch(content, /testimonial|case-card|case-study|depoimento|Cenários ilustrativos/iu);
});

test("não antecipa objeções comerciais sobre aprovação nas páginas públicas", async () => {
  const content = (await Promise.all(marketingFiles.map(read))).join("\n");
  assert.doesNotMatch(
    content,
    /sem promessa de aprovação|garante que meu visto|garantem visto ou emprego|não garantimos vistos|não há garantia de aprovação|ausência de garantia|sem prometer resultado|promessas? de resultado|sem promessa de emprego|sem vender emprego nem aprovação/iu,
  );
});

test("carrega medição opcional somente pelo gerenciador de consentimento", async () => {
  const html = (await Promise.all(marketingFiles.map(read))).join("\n");
  const script = await read("script.js");
  assert.doesNotMatch(html, /googletagmanager\.com\/gtag\/js/u);
  assert.match(script, /de_cookie_consent_v1/u);
  assert.match(script, /AW-18239034284\/qeSeCJrL8r4cEKynhvlD/u);
});

test("explica que reserva temporária não é bilhete", async () => {
  const [flights, terms] = await Promise.all([
    read("passagens.html"),
    read("termos.html"),
  ]);
  for (const source of [flights, terms]) {
    assert.match(source, /não (?:equivale a|substitui uma|é )[^.]*(?:bilhete|passagem)/iu);
  }
});

test("mantém o convite da Rota CAP separado do Clube de Passagens e do atendimento", async () => {
  const home = await read("index.html");
  const group = (name) => {
    const card = home.match(new RegExp(`<article[^>]*id="${name}"[^>]*>([\\s\\S]*?)</article>`, "u"))?.[1];
    assert.ok(card);
    const attributes = card.match(/<a([^>]*data-wa-conversion="ignore"[^>]*)>/u)?.[1];
    assert.ok(attributes);
    assert.match(attributes, /target="_blank" rel="noopener noreferrer"/u);
    return new URL(attributes.match(/href="([^"]+)"/u)?.[1], "https://destinoespanhaassessoria.com");
  };
  assert.equal(group("grupo-cap").pathname, "/whatsapp/rota-cap");
  const flights = group("grupo-passagens");
  assert.equal(flights.pathname, "/whatsapp");
  assert.match(flights.searchParams.get("text"), /Clube de Passagens/u);
  assert.ok(home.includes("Solicitar horário no WhatsApp"));
});
