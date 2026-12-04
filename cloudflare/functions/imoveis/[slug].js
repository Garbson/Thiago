// /imoveis/{categoria}/ (ex.: apartamentos-a-venda) ou /imoveis/{imovel}/ (ex.: apartamento-a-venda-centro-camboriu-9)
import {
  S, BRAND, page, grid, getProperties, inCategory, ctaBlock, notFound, apiDown,
  esc, price, summary, whatsappHref, siteUrl,
} from "../_lib/site.js";

const INTROS = {
  apartamento: "Apartamentos no litoral catarinense, do primeiro imóvel ao alto padrão perto do mar, incluindo oportunidades abaixo do valor de mercado.",
  casa: "Casas para morar com a família ou investir no litoral catarinense.",
  terreno: "Terrenos com potencial construtivo e de valorização, ideais para construir ou para futura permuta com incorporadoras.",
  comercial: "Salas, lojas e pontos comerciais em regiões de fluxo no litoral catarinense.",
  cobertura: "Coberturas com vista e espaço no litoral catarinense.",
  studio: "Studios compactos para morar ou gerar renda com locação.",
  rural: "Áreas e imóveis rurais com potencial de valorização em Santa Catarina.",
  galpao: "Galpões para logística e indústria perto dos portos e rodovias de SC.",
};

export async function onRequestGet({ env, params, request }) {
  const slug = String(params.slug || "").toLowerCase();
  let props;
  try {
    props = await getProperties(env);
  } catch {
    return apiDown(env);
  }

  const cat = S.parseCategory(slug);
  if (cat) return categoryPage(env, props, cat, slug);

  const id = S.idFromSlug(slug);
  const p = id && props.find((x) => Number(x.id) === id);
  if (!p) return notFound(env);
  // Bairro ou cidade mudaram no painel: o endereço antigo leva ao atual.
  if (p.slug !== slug) return Response.redirect(new URL(p.path, request.url).toString(), 301);
  return propertyPage(env, p, props);
}

function categoryPage(env, props, cat, slug) {
  const items = props.filter((p) => inCategory(p, cat.type, cat.deal));
  if (!items.length) return notFound(env, "No momento não há imóveis nesta categoria. Veja os outros imóveis disponíveis.");
  const label = S.categoryLabel(cat.type, cat.deal);
  const cities = [...new Set(items.map((p) => p.city).filter(Boolean))];
  const where = cities.length ? cities.join(", ") : "litoral catarinense";
  const path = `/imoveis/${slug}/`;

  const body = `<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
  <h1 class="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">${esc(label)} no <span class="gradient-text">litoral catarinense</span></h1>
  <p class="text-gray-500 max-w-3xl mb-10">${esc(INTROS[cat.type] || "")} ${items.length} ${items.length === 1 ? "opção disponível" : "opções disponíveis"} em ${esc(where)}.</p>
  ${grid(items)}
  <p class="mt-10"><a href="/imoveis/" class="text-primary-dark font-semibold hover:underline">Ver todos os imóveis →</a></p>
</section>
${ctaBlock(`Olá! Procuro ${label.toLowerCase()} no litoral de SC.`)}`;

  return page(env, {
    path,
    nav: "/imoveis/",
    title: `${label} em ${cities.length === 1 ? cities[0] : "SC"} | ${BRAND.name}`,
    description: summary(`${label} em ${where}. ${INTROS[cat.type] || ""} Fale com a Carneiro & Chiaradia.`),
    image: items[0].images[0],
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Imóveis", path: "/imoveis/" },
      { name: label, path },
    ],
    body,
  });
}

function propertyPage(env, p, all) {
  const base = siteUrl(env);
  const deal = S.deals(p)[0];
  const catSlug = S.categorySlug(p.property_type, deal);
  const catLabel = S.categoryLabel(p.property_type, deal) || "Imóveis";
  const images = p.images.length ? p.images : ["/assets/praia.jpg"];
  const place = p.location || "litoral catarinense";
  const n = (v) => Number(v) || 0;

  const facts = [
    ["Área", n(p.area) ? `${n(p.area).toLocaleString("pt-BR")} m²` : null],
    ["Quartos", n(p.bedrooms) || null],
    ["Suítes", n(p.suites) || null],
    ["Banheiros", n(p.bathrooms) || null],
    ["Vagas", n(p.parking) || null],
    ["Condomínio", n(p.condominium_fee) ? `${price(p.condominium_fee)}/mês` : null],
    ["IPTU", n(p.iptu) ? `${price(p.iptu)}/ano` : null],
    ["Mobiliado", Number(p.furnished) ? "Sim" : null],
  ].filter(([, v]) => v);

  const paragraphs = p.description
    ? p.description.split(/\n{2,}|\r\n\r\n/).map((t) => `<p>${esc(t).replace(/\n/g, "<br />")}</p>`).join("")
    : `<p>Fale conosco para receber todos os detalhes deste imóvel.</p>`;

  const related = all.filter((x) => x.id !== p.id && x.property_type === p.property_type).slice(0, 3);
  const others = related.length ? related : all.filter((x) => x.id !== p.id).slice(0, 3);
  const wa = whatsappHref(`Olá! Tenho interesse no imóvel "${p.title}" (código ${p.id}): ${base}${p.path}`);
  const altBase = `${p.typeLabel.replace(/s$/, "")} ${deal === "aluguel" ? "para alugar" : "à venda"}${p.location ? ` em ${p.location}` : ""}`;

  const body = `<article class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
  <div class="grid lg:grid-cols-5 gap-10">
    <div class="lg:col-span-3">
      <figure class="rounded-3xl overflow-hidden bg-gray-100 aspect-[4/3]">
        <img id="foto-principal" src="${esc(images[0])}" alt="${esc(`${p.title}: foto 1`)}" class="w-full h-full object-cover" fetchpriority="high" />
      </figure>
      ${
        images.length > 1
          ? `<div class="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-2">
        ${images.map((src, i) => `<button type="button" data-src="${esc(src)}" data-alt="${esc(`${p.title}: foto ${i + 1}`)}" class="foto rounded-xl overflow-hidden aspect-square border-2 ${i === 0 ? "border-primary" : "border-transparent"}" aria-label="Ver foto ${i + 1}"><img src="${esc(src)}" alt="${esc(`${altBase}, foto ${i + 1}`)}" loading="lazy" class="w-full h-full object-cover" /></button>`).join("")}
      </div>`
          : ""
      }
    </div>
    <div class="lg:col-span-2">
      <p class="text-xs uppercase tracking-widest text-primary-dark font-semibold mb-2">${esc(catLabel)} · Código ${esc(p.id)}</p>
      <h1 class="font-display text-3xl sm:text-4xl font-bold leading-tight mb-3">${esc(p.title)}</h1>
      <p class="text-gray-500 mb-6">${esc(place)}${p.state ? ` - ${esc(p.state)}` : ""}</p>
      <p class="text-3xl font-bold text-navy mb-6">${price(p.price)}</p>
      ${p.tag ? `<p class="inline-block mb-6 text-[11px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full bg-primary/15 text-primary-dark">${esc(p.tag)}</p>` : ""}
      ${
        facts.length
          ? `<dl class="grid grid-cols-2 gap-3 mb-8">${facts.map(([k, v]) => `<div class="bg-white border border-gray-200 rounded-2xl px-4 py-3"><dt class="text-xs text-gray-500">${k}</dt><dd class="font-semibold text-gray-900">${esc(v)}</dd></div>`).join("")}</dl>`
          : ""
      }
      <div class="flex flex-col gap-3">
        <a href="${wa}" target="_blank" rel="noopener" class="text-center bg-green-600 hover:bg-green-700 text-white rounded-xl px-6 py-4 font-bold">Quero saber mais pelo WhatsApp</a>
        <button type="button" id="copiar" class="border border-gray-300 rounded-xl px-6 py-3 font-semibold text-gray-700">Copiar link do imóvel</button>
      </div>
    </div>
  </div>

  <section class="mt-14 max-w-3xl">
    <h2 class="font-display text-2xl font-bold mb-4">Sobre este imóvel</h2>
    <div class="prose-cc text-gray-600 leading-relaxed">${paragraphs}</div>
    <p class="mt-6 text-sm text-gray-500">${esc(catLabel)} em ${esc(place)}. Veja também outras opções em <a href="/imoveis/${catSlug}/" class="text-primary-dark font-semibold hover:underline">${esc(catLabel.toLowerCase())}</a>.</p>
  </section>
</article>
${
  others.length
    ? `<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
  <h2 class="font-display text-2xl sm:text-3xl font-bold mb-8">Outros imóveis</h2>
  ${grid(others)}
</section>`
    : ""
}
${ctaBlock(`Olá! Tenho interesse no imóvel "${p.title}" (código ${p.id}).`, "Gostou deste imóvel?")}`;

  const script = `document.querySelectorAll('.foto').forEach(function(b){b.addEventListener('click',function(){var m=document.getElementById('foto-principal');m.src=b.dataset.src;m.alt=b.dataset.alt;document.querySelectorAll('.foto').forEach(function(x){x.classList.toggle('border-primary',x===b);x.classList.toggle('border-transparent',x!==b);});});});
document.getElementById('copiar').addEventListener('click',function(e){var t=e.currentTarget;var done=function(){t.textContent='Link copiado!';setTimeout(function(){t.textContent='Copiar link do imóvel';},2200);};if(navigator.clipboard){navigator.clipboard.writeText(location.href).then(done,function(){});}});`;

  const listing = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: summary(p.description || p.title, 500),
    url: `${base}${p.path}`,
    image: images.map((src) => (src.startsWith("http") ? src : `${base}${src}`)),
    datePosted: p.created_at ? new Date(p.created_at).toISOString().slice(0, 10) : undefined,
    dateModified: p.updated_at ? new Date(p.updated_at).toISOString() : undefined,
    provider: { "@id": `${base}/#empresa` },
    about: {
      "@type": p.property_type === "terreno" ? "Place" : "Accommodation",
      name: p.title,
      ...(n(p.area) ? { floorSize: { "@type": "QuantitativeValue", value: n(p.area), unitCode: "MTK" } } : {}),
      ...(n(p.bedrooms) ? { numberOfBedrooms: n(p.bedrooms) } : {}),
      ...(n(p.bathrooms) ? { numberOfBathroomsTotal: n(p.bathrooms) } : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: p.city || undefined,
        addressRegion: p.state || "SC",
        addressCountry: "BR",
        ...(p.zip_code ? { postalCode: p.zip_code } : {}),
      },
    },
    ...(n(p.price)
      ? {
          offers: {
            "@type": "Offer",
            price: n(p.price),
            priceCurrency: "BRL",
            availability: "https://schema.org/InStock",
            businessFunction: deal === "aluguel" ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
          },
        }
      : {}),
  };

  return page(env, {
    path: p.path,
    nav: "/imoveis/",
    ogType: "article",
    title: summary(`${p.title} | ${BRAND.name}`, 70),
    ogTitle: `${p.title} - ${price(p.price)}`,
    description: summary(`${altBase}. ${n(p.price) ? `${price(p.price)}. ` : ""}${p.description || ""}`),
    image: images[0],
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Imóveis", path: "/imoveis/" },
      { name: catLabel, path: `/imoveis/${catSlug}/` },
      { name: p.title, path: p.path },
    ],
    jsonLd: [listing],
    body,
    script,
  });
}
