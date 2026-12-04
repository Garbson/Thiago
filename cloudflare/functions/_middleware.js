// Roda antes de todas as rotas: domínio oficial, redirecionamentos 301 e cabeçalhos de indexação.
import { getProperties, siteUrl, orgJsonLd, BRAND } from "./_lib/site.js";

const SECTION = /^\/(imoveis(\/[^/.]+)?|sobre|contato|investimentos-imobiliarios)$/;

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const official = new URL(siteUrl(env));
  const isPreview = url.hostname.endsWith(".carneiro-chiaradia.pages.dev");

  // Quando houver domínio próprio (SITE_URL), o pages.dev principal passa a redirecionar para ele.
  if (url.hostname === "carneiro-chiaradia.pages.dev" && official.hostname !== url.hostname) {
    return Response.redirect(`${official.origin}${url.pathname}${url.search}`, 301);
  }

  // Endereço antigo do imóvel: /?imovel=10
  if (url.pathname === "/" && url.searchParams.has("imovel")) {
    const id = Number(url.searchParams.get("imovel"));
    let target = "/imoveis/";
    try {
      const p = (await getProperties(env)).find((x) => Number(x.id) === id);
      if (p) target = p.path;
    } catch {}
    return Response.redirect(new URL(target, url.origin).toString(), 301);
  }

  if (url.pathname === "/index.html") return Response.redirect(new URL("/", url.origin).toString(), 301);
  if (SECTION.test(url.pathname)) return Response.redirect(new URL(url.pathname + "/" + url.search, url.origin).toString(), 301);

  const res = await next();

  const noindex = isPreview || url.pathname.startsWith("/admin") || url.pathname.startsWith("/api/");
  if (url.pathname === "/" && (res.headers.get("Content-Type") || "").includes("text/html")) {
    const base = siteUrl(env);
    const head = `
<link rel="canonical" href="${base}/" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="${BRAND.name}" />
<meta property="og:locale" content="pt_BR" />
<meta property="og:title" content="Carneiro &amp; Chiaradia | Investimentos e Negócios Imobiliários" />
<meta property="og:description" content="Imóveis para investir, morar ou sair do aluguel em Itapoá, Balneário Camboriú, Itajaí e todo o litoral catarinense." />
<meta property="og:url" content="${base}/" />
<meta property="og:image" content="${base}/assets/praia.jpg" />
<meta name="twitter:card" content="summary_large_image" />
<script type="application/ld+json">${JSON.stringify(orgJsonLd(base)).replace(/</g, "\\u003c")}</script>
${noindex ? '<meta name="robots" content="noindex" />' : ""}`;
    return new HTMLRewriter().on("head", { element: (el) => el.append(head, { html: true }) }).transform(res);
  }
  if (noindex) {
    const out = new Response(res.body, res);
    out.headers.set("X-Robots-Tag", "noindex");
    return out;
  }
  return res;
}
