import { page, grid, getProperties, categoriesWithStock, ctaBlock, apiDown, esc, BRAND, siteUrl } from "../_lib/site.js";

export async function onRequestGet({ env }) {
  let props;
  try {
    props = await getProperties(env);
  } catch {
    return apiDown(env);
  }
  const cats = categoriesWithStock(props);
  const total = props.length;

  const body = `<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
  <h1 class="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">Imóveis à venda no <span class="gradient-text">litoral catarinense</span></h1>
  <p class="text-gray-500 max-w-3xl mb-8">${total} ${total === 1 ? "imóvel disponível" : "imóveis disponíveis"} em ${esc(BRAND.cities.slice(0, 4).join(", "))} e região. Apartamentos, terrenos para permuta, imóveis na planta e oportunidades abaixo do valor de mercado, selecionados pela Carneiro &amp; Chiaradia.</p>
  ${
    cats.length
      ? `<nav aria-label="Categorias" class="flex flex-wrap gap-3 mb-12">
    ${cats.map((c) => `<a href="/imoveis/${c.slug}/" class="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:border-primary hover:text-primary-dark">${esc(c.label)} <span class="text-gray-400">(${c.items.length})</span></a>`).join("")}
  </nav>`
      : ""
  }
  ${total ? grid(props) : `<p class="text-gray-500">Nenhum imóvel publicado no momento. Fale conosco: temos oportunidades que ainda não estão no site.</p>`}
</section>
${ctaBlock("Olá! Vi os imóveis no site e quero conhecer outras oportunidades.", "Não achou o que procura?")}`;

  return page(env, {
    path: "/imoveis/",
    nav: "/imoveis/",
    title: `Imóveis à venda no litoral de SC | ${BRAND.name}`,
    description: `Veja ${total} imóveis à venda em Itapoá, Balneário Camboriú, Camboriú, Itajaí, Barra Velha e região: apartamentos, terrenos e oportunidades abaixo do mercado.`,
    image: props[0]?.images[0],
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Imóveis", path: "/imoveis/" },
    ],
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: props.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl(env)}${p.path}`, name: p.title })),
      },
    ],
    body,
  });
}
