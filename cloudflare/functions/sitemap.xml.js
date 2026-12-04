import { getProperties, categoriesWithStock, siteUrl, esc } from "./_lib/site.js";

const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null);

export async function onRequestGet({ env }) {
  const base = siteUrl(env);
  let props = [];
  try {
    props = await getProperties(env);
  } catch {
    return new Response("Sitemap indisponível no momento", { status: 503, headers: { "Retry-After": "300" } });
  }
  const newest = props.map((p) => day(p.updated_at || p.created_at)).filter(Boolean).sort().pop() || null;
  const urls = [
    { loc: "/", lastmod: newest },
    { loc: "/imoveis/", lastmod: newest },
    ...categoriesWithStock(props).map((c) => ({
      loc: `/imoveis/${c.slug}/`,
      lastmod: c.items.map((p) => day(p.updated_at || p.created_at)).filter(Boolean).sort().pop(),
    })),
    ...props.map((p) => ({ loc: p.path, lastmod: day(p.updated_at || p.created_at) })),
    { loc: "/investimentos-imobiliarios/" },
    { loc: "/sobre/" },
    { loc: "/contato/" },
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(base + u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=300" },
  });
}
