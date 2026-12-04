// Base das páginas geradas no servidor (SEO): dados, layout, metadados e dados estruturados.
import slugLib from "../../../assets/slug.js";

export const S = slugLib;

export const BRAND = {
  name: "Carneiro & Chiaradia",
  legalName: "Carneiro & Chiaradia Investimentos e Negócios Imobiliários",
  whatsapp: "5547996634090",
  whatsappLabel: "(47) 99663-4090",
  email: "contato@chiaradiaecarneiro.com.br",
  instagram: "https://instagram.com/othiagocarneiro",
  logo: "/assets/carneiro-chiaradia-logo-transparent.png",
  cities: ["Itapoá", "Balneário Camboriú", "Camboriú", "Itajaí", "Barra Velha", "Piçarras", "Penha", "Navegantes"],
};

export function siteUrl(env) {
  return String(env.SITE_URL || "https://carneiro-chiaradia.pages.dev").replace(/\/+$/, "");
}

export function esc(v) {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const clean = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();

// ---------- Dados ----------

export async function getProperties(env) {
  const res = await fetch(`${env.ORIGIN}/api/properties/public`, {
    headers: { "X-Origin-Key": env.ORIGIN_KEY || "", Accept: "application/json" },
    cf: { cacheTtl: 60, cacheEverything: true },
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const rows = await res.json();
  return rows.map(normalize);
}

function normalize(p) {
  const city = clean(p.city);
  const neighborhood = clean(p.neighborhood);
  const out = {
    ...p,
    city,
    neighborhood,
    title: clean(p.title),
    description: String(p.description || "").trim(),
    images: Array.isArray(p.images) ? p.images : [],
  };
  out.path = S.propertyPath(out);
  out.slug = S.propertySlug(out);
  out.location = [neighborhood, city].filter(Boolean).join(", ");
  out.typeLabel = (S.TYPES[p.property_type] || { label: "Imóvel" }).label;
  return out;
}

export function categoriesWithStock(props) {
  const map = new Map();
  for (const p of props) {
    for (const deal of S.deals(p)) {
      const slug = S.categorySlug(p.property_type, deal);
      if (!slug) continue;
      if (!map.has(slug))
        map.set(slug, { slug, type: p.property_type, deal, label: S.categoryLabel(p.property_type, deal), items: [] });
      map.get(slug).items.push(p);
    }
  }
  return [...map.values()].sort((a, b) => b.items.length - a.items.length || a.label.localeCompare(b.label));
}

export function inCategory(p, type, deal) {
  return p.property_type === type && S.deals(p).includes(deal);
}

export function price(v) {
  const n = Number(v);
  if (!n) return "Consulte";
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export function summary(text, max = 155) {
  const t = clean(text);
  if (t.length <= max) return t;
  return t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

export function whatsappHref(message) {
  return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(message)}`;
}

// ---------- Dados estruturados ----------

export function orgJsonLd(base) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": `${base}/#empresa`,
    name: BRAND.name,
    legalName: BRAND.legalName,
    url: `${base}/`,
    logo: `${base}${BRAND.logo}`,
    image: `${base}${BRAND.logo}`,
    telephone: `+${BRAND.whatsapp}`,
    email: BRAND.email,
    sameAs: [BRAND.instagram],
    address: { "@type": "PostalAddress", addressRegion: "SC", addressCountry: "BR" },
    areaServed: BRAND.cities.map((name) => ({ "@type": "City", name })),
  };
}

export function breadcrumbJsonLd(base, items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${base}${it.path}`,
    })),
  };
}

// ---------- Layout ----------

const NAV = [
  { label: "Início", path: "/" },
  { label: "Imóveis", path: "/imoveis/" },
  { label: "Investimentos", path: "/investimentos-imobiliarios/" },
  { label: "Sobre", path: "/sobre/" },
  { label: "Contato", path: "/contato/" },
];

export function page(env, o) {
  const base = siteUrl(env);
  const url = `${base}${o.path}`;
  const image = o.image ? (o.image.startsWith("http") ? o.image : `${base}${o.image}`) : `${base}/assets/praia.jpg`;
  const ld = [orgJsonLd(base), ...(o.jsonLd || [])];
  const crumbs = o.breadcrumbs || [];
  if (crumbs.length) ld.push(breadcrumbJsonLd(base, crumbs));

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}" />
<link rel="canonical" href="${esc(url)}" />
${o.noindex ? '<meta name="robots" content="noindex, follow" />' : ""}
<meta property="og:type" content="${o.ogType || "website"}" />
<meta property="og:site_name" content="${esc(BRAND.name)}" />
<meta property="og:locale" content="pt_BR" />
<meta property="og:title" content="${esc(o.ogTitle || o.title)}" />
<meta property="og:description" content="${esc(o.description)}" />
<meta property="og:url" content="${esc(url)}" />
<meta property="og:image" content="${esc(image)}" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" type="image/png" href="${BRAND.logo}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet" />
<script src="https://cdn.tailwindcss.com"></script>
<script>
tailwind.config = { theme: { extend: {
  colors: { primary: "#C9972E", "primary-light": "#E5BC57", "primary-dark": "#9A6B0D", navy: "#0B2F5B", "navy-light": "#174B82", "navy-dark": "#061E3C", cream: "#FAF7F4" },
  fontFamily: { sans: ["Inter", "system-ui", "sans-serif"], display: ["Playfair Display", "serif"] } } } };
</script>
<style>
.gradient-text{background:linear-gradient(135deg,#9A6B0D,#C9972E 45%,#E5BC57);-webkit-background-clip:text;background-clip:text;color:transparent}
.prose-cc p{margin:0 0 1rem}
</style>
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body class="bg-cream text-gray-800 antialiased font-sans">
<header class="sticky top-0 z-40 bg-cream/90 backdrop-blur border-b border-gray-200">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
    <a href="/" class="flex items-center gap-3 shrink-0">
      <img src="${BRAND.logo}" alt="${esc(BRAND.name)}" class="h-11 w-auto" width="44" height="44" />
      <span class="hidden sm:block leading-tight"><strong class="block text-gray-900">${esc(BRAND.name)}</strong><span class="text-[11px] tracking-widest uppercase text-primary-dark">Investimentos Imobiliários</span></span>
    </a>
    <nav class="hidden md:flex items-center gap-6 text-sm text-gray-600" aria-label="Menu principal">
      ${NAV.map((n) => `<a href="${n.path}" class="hover:text-primary-dark${o.nav === n.path ? " text-primary-dark font-semibold" : ""}">${n.label}</a>`).join("")}
    </nav>
    <a href="${whatsappHref("Olá! Vim pelo site da Carneiro & Chiaradia.")}" target="_blank" rel="noopener" class="bg-green-600 hover:bg-green-700 text-white rounded-full px-4 py-2 text-sm font-semibold">WhatsApp</a>
  </div>
  <nav class="md:hidden border-t border-gray-200 overflow-x-auto" aria-label="Menu">
    <div class="flex gap-5 px-4 py-2 text-sm text-gray-600 whitespace-nowrap">
      ${NAV.map((n) => `<a href="${n.path}" class="${o.nav === n.path ? "text-primary-dark font-semibold" : ""}">${n.label}</a>`).join("")}
    </div>
  </nav>
</header>
${crumbs.length > 1 ? breadcrumbHtml(crumbs) : ""}
<main>
${o.body}
</main>
${footerHtml()}
${o.script ? `<script>${o.script}</script>` : ""}
</body>
</html>`;

  return new Response(html, {
    status: o.status || 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=120",
    },
  });
}

function breadcrumbHtml(items) {
  return `<nav aria-label="Você está em" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 text-sm text-gray-500">
  <ol class="flex flex-wrap items-center gap-2">
    ${items
      .map((it, i) =>
        i === items.length - 1
          ? `<li class="text-gray-700" aria-current="page">${esc(it.name)}</li>`
          : `<li><a href="${it.path}" class="hover:text-primary-dark">${esc(it.name)}</a></li><li aria-hidden="true">›</li>`,
      )
      .join("")}
  </ol>
</nav>`;
}

function footerHtml() {
  return `<footer class="mt-24 border-t border-gray-200 bg-white/60">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid gap-10 md:grid-cols-3">
    <div>
      <div class="flex items-center gap-3 mb-4">
        <img src="${BRAND.logo}" alt="${esc(BRAND.name)}" class="h-12 w-auto" width="48" height="48" loading="lazy" />
        <strong class="text-gray-900">${esc(BRAND.name)}</strong>
      </div>
      <p class="text-sm text-gray-500 leading-relaxed">Investimentos e negócios imobiliários no litoral catarinense. Terrenos, permutas, imóveis na planta e oportunidades abaixo do mercado.</p>
    </div>
    <div>
      <h2 class="font-semibold text-gray-900 mb-3">Páginas</h2>
      <ul class="space-y-2 text-sm text-gray-500">
        ${NAV.map((n) => `<li><a href="${n.path}" class="hover:text-primary-dark">${n.label}</a></li>`).join("")}
        <li><a href="/imoveis/terrenos-a-venda/" class="hover:text-primary-dark">Terrenos à venda</a></li>
        <li><a href="/imoveis/apartamentos-a-venda/" class="hover:text-primary-dark">Apartamentos à venda</a></li>
      </ul>
    </div>
    <div>
      <h2 class="font-semibold text-gray-900 mb-3">Contato</h2>
      <ul class="space-y-2 text-sm text-gray-500">
        <li>WhatsApp: <a href="https://wa.me/${BRAND.whatsapp}" class="hover:text-primary-dark">${BRAND.whatsappLabel}</a></li>
        <li>E-mail: <a href="mailto:${BRAND.email}" class="hover:text-primary-dark">${BRAND.email}</a></li>
        <li>Instagram: <a href="${BRAND.instagram}" target="_blank" rel="noopener" class="hover:text-primary-dark">@othiagocarneiro</a></li>
        <li>Litoral Catarinense: ${BRAND.cities.join(", ")}.</li>
      </ul>
    </div>
  </div>
  <p class="text-center text-xs text-gray-400 pb-8">© ${new Date().getFullYear()} ${esc(BRAND.legalName)}. Todos os direitos reservados.</p>
</footer>`;
}

// ---------- Blocos reutilizados ----------

export function card(p) {
  const img = p.images[0] || "/assets/praia.jpg";
  const facts = [
    p.area ? `${Number(p.area).toLocaleString("pt-BR")} m²` : null,
    p.bedrooms ? `${p.bedrooms} ${p.bedrooms > 1 ? "quartos" : "quarto"}` : null,
    p.parking ? `${p.parking} ${p.parking > 1 ? "vagas" : "vaga"}` : null,
  ].filter(Boolean);
  return `<a href="${p.path}" class="group bg-white border border-gray-200 rounded-3xl overflow-hidden hover:border-primary/40 transition flex flex-col shadow-sm">
  <div class="relative h-56 overflow-hidden">
    <img src="${esc(img)}" alt="${esc(`${p.title}${p.location ? ` em ${p.location}` : ""}`)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
    ${p.tag ? `<span class="absolute top-4 left-4 text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full bg-primary/90 text-white">${esc(p.tag)}</span>` : ""}
  </div>
  <div class="p-6 flex flex-col gap-2 flex-1">
    <span class="text-xs uppercase tracking-widest text-primary-dark font-semibold">${esc(p.typeLabel)}${p.location ? ` · ${esc(p.location)}` : ""}</span>
    <h3 class="text-lg font-semibold text-gray-900 leading-snug">${esc(p.title)}</h3>
    ${facts.length ? `<p class="text-sm text-gray-500">${facts.join(" · ")}</p>` : ""}
    <p class="mt-auto pt-3 text-xl font-bold text-navy">${price(p.price)}</p>
  </div>
</a>`;
}

export function grid(props) {
  return `<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">${props.map(card).join("")}</div>`;
}

export function ctaBlock(message, title = "Quer saber mais?") {
  return `<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
  <div class="rounded-3xl bg-navy text-white p-8 sm:p-12 flex flex-col md:flex-row md:items-center gap-6 justify-between">
    <div>
      <h2 class="font-display text-2xl sm:text-3xl font-bold mb-2">${esc(title)}</h2>
      <p class="text-white/75">Fale com o Thiago ou o Giordano pelo WhatsApp. Respondemos rápido e sem burocracia.</p>
    </div>
    <a href="${whatsappHref(message)}" target="_blank" rel="noopener" class="inline-flex justify-center bg-primary hover:bg-primary-light text-white rounded-xl px-6 py-4 font-bold whitespace-nowrap">Falar pelo WhatsApp</a>
  </div>
</section>`;
}

export function notFound(env, message = "Esta página não existe ou o imóvel não está mais disponível.") {
  return page(env, {
    status: 404,
    noindex: true,
    path: "/404/",
    title: `Página não encontrada | ${BRAND.name}`,
    description: message,
    body: `<section class="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center">
  <p class="text-primary-dark text-sm font-semibold tracking-widest uppercase mb-3">Erro 404</p>
  <h1 class="font-display text-3xl sm:text-4xl font-bold mb-4">Página não encontrada</h1>
  <p class="text-gray-500 mb-8">${esc(message)}</p>
  <div class="flex flex-wrap justify-center gap-3">
    <a href="/imoveis/" class="bg-primary hover:bg-primary-dark text-white rounded-xl px-6 py-3 font-semibold">Ver imóveis disponíveis</a>
    <a href="/" class="border border-gray-300 rounded-xl px-6 py-3 font-semibold text-gray-700">Ir para o início</a>
  </div>
</section>`,
  });
}

export function apiDown(env) {
  return page(env, {
    status: 503,
    noindex: true,
    path: "/",
    title: `Voltamos em instantes | ${BRAND.name}`,
    description: "Os imóveis estão temporariamente indisponíveis.",
    body: `<section class="max-w-3xl mx-auto px-4 py-24 text-center"><h1 class="font-display text-3xl font-bold mb-4">Voltamos em instantes</h1><p class="text-gray-500">Não conseguimos carregar os imóveis agora. Tente de novo em alguns minutos ou fale conosco pelo WhatsApp ${BRAND.whatsappLabel}.</p></section>`,
  });
}
