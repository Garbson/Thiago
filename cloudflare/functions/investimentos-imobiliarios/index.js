import { page, grid, getProperties, ctaBlock, BRAND } from "../_lib/site.js";

const STATS = [
  ["Porto em expansão", "Meta 2030"],
  ["Porto Coamo", "R$ 100 milhões/ano em tributos (projeção)"],
  ["Ponte PR/SC", "Pronta"],
  ["Duplicações", "Na região"],
  ["Valorização média", "Em 24 meses: 40% a 45%"],
];

const FORMATS = [
  ["/assets/terreno.jpg", "Terrenos", "Para futura permuta (5 a 15 anos)."],
  ["/assets/container.svg", "Containers e lofts", "Renda mensal imediata."],
  ["/assets/predios.jpg", "Imóveis na planta", "Oportunidades abaixo do mercado."],
];

const STEPS = [
  ["/assets/terreno.jpg", "Aquisição da área", "Terrenos com potencial de crescimento em regiões estratégicas."],
  ["/assets/obra.jpg", "Preparação e licenciamento", "Liberação ambiental (quando necessário), terraplanagem e infraestrutura."],
  ["/assets/container.svg", "Construção de módulos", "Módulos em container para locação (Airbnb, temporada ou anual)."],
  ["/assets/sala.jpg", "Renda mensal durante a valorização", "Geração de renda enquanto a área valoriza."],
  ["/assets/predios.jpg", "Permuta futura com incorporadora", "Conversão em unidades com alto potencial de valor."],
];

const SERVICES = [
  ["Investimentos estratégicos", "Conectamos investidores a oportunidades de alta valorização no litoral catarinense, especialmente em Itapoá e região."],
  ["Terrenos para permuta", "Identificamos terrenos estratégicos com potencial construtivo e negociamos permutas vantajosas entre proprietários e construtoras."],
  ["Intermediação de negócios", "Facilitamos negociações entre construtoras, incorporadoras e proprietários de terrenos com segurança e agilidade."],
];

export async function onRequestGet({ env }) {
  let props = [];
  try {
    props = await getProperties(env);
  } catch {
    // A página continua útil sem a lista de imóveis.
  }
  const featured = props.filter((p) => p.property_type === "terreno").concat(props.filter((p) => p.property_type !== "terreno")).slice(0, 3);

  const body = `<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
  <p class="text-primary-dark text-sm font-semibold tracking-widest uppercase mb-3">Investimentos imobiliários</p>
  <h1 class="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-5 max-w-4xl">Investimentos imobiliários no litoral catarinense, com foco em <span class="gradient-text">Itapoá</span></h1>
  <p class="text-gray-500 text-lg max-w-3xl">Terrenos com potencial, renda no presente e patrimônio no futuro. Selecionamos oportunidades em Itapoá, Balneário Camboriú, Itajaí e região, e acompanhamos cada etapa da negociação.</p>
</section>

<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
  <h2 class="font-display text-2xl sm:text-3xl lg:text-4xl font-bold mb-8 text-center">Itapoá, a nova Pérola do <span class="gradient-text">Litoral Catarinense</span></h2>
  <div class="rounded-3xl overflow-hidden border border-primary/25 shadow-2xl bg-cream">
    <div class="px-6 lg:px-10 pt-8 pb-6">
      <h3 class="font-display font-extrabold uppercase text-2xl sm:text-3xl text-navy-dark">Resultados reais <span class="gradient-text">e grande potencial</span></h3>
      <p class="text-xs sm:text-sm uppercase tracking-[.16em] text-gray-600 mt-2">Região em plena expansão, com infraestrutura, porto, duplicações e novos lançamentos.</p>
    </div>
    <div class="relative">
      <img src="/assets/praia.jpg" alt="Praia de Itapoá, litoral norte de Santa Catarina" loading="lazy" class="absolute inset-0 w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-r from-navy-dark/85 via-navy-dark/45 to-transparent"></div>
      <div class="relative grid lg:grid-cols-12 gap-8 p-6 lg:p-10 items-center">
        <ul class="lg:col-span-5 space-y-4 text-white">
          ${STATS.map(([t, d]) => `<li><strong class="block text-sm font-bold uppercase tracking-wider">${t}</strong><span class="text-sm text-white/85">${d}</span></li>`).join("")}
        </ul>
        <div class="lg:col-span-4 lg:col-start-9 bg-cream/95 rounded-2xl p-5 shadow-xl">
          <h3 class="text-[11px] font-bold uppercase tracking-[.16em] text-navy-dark mb-4">Oportunidades em diversos formatos</h3>
          <div class="space-y-3">
            ${FORMATS.map(([img, t, d]) => `<div class="flex items-center gap-4"><img src="${img}" alt="${t}" loading="lazy" class="w-20 h-14 object-cover rounded-lg shrink-0" /><span><strong class="block text-sm font-bold uppercase text-navy-dark">${t}</strong><span class="text-sm text-gray-600">${d}</span></span></div>`).join("")}
          </div>
        </div>
      </div>
    </div>
    <p class="px-6 lg:px-10 py-4 text-xs font-semibold uppercase tracking-wider text-navy-dark">Itapoá · Bal. Camboriú · Camboriú · Itajaí · Barra Velha · Piçarras · Penha · Navegantes · Porto Belo</p>
  </div>
</section>

<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
  <h2 class="font-display text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 text-center">Estratégia que gera <span class="gradient-text">renda e valorização</span></h2>
  <p class="text-center text-gray-500 uppercase tracking-widest text-xs sm:text-sm mb-10">Terrenos com potencial, renda no presente, patrimônio no futuro.</p>
  <ol class="grid sm:grid-cols-3 lg:grid-cols-5 gap-4">
    ${STEPS.map(([img, t, d], i) => `<li class="relative rounded-2xl overflow-hidden min-h-[320px] flex flex-col text-white shadow-lg">
      <img src="${img}" alt="${t}" loading="lazy" class="absolute inset-0 w-full h-full object-cover" />
      <div class="relative bg-neutral-900/70 px-4 py-3"><span class="font-display text-3xl font-bold text-primary-light block leading-none">0${i + 1}</span><h3 class="text-sm font-bold uppercase tracking-wide mt-1">${t}</h3></div>
      <div class="flex-1"></div>
      <p class="relative bg-neutral-900/80 px-4 py-4 text-sm">${d}</p>
    </li>`).join("")}
  </ol>
  <p class="mt-8 text-center text-navy-dark text-xs sm:text-sm font-bold uppercase tracking-widest">Renda hoje → Valorização contínua → Patrimônio no futuro</p>
</section>

<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
  <h2 class="font-display text-2xl sm:text-3xl font-bold mb-8">Como ajudamos o investidor</h2>
  <div class="grid md:grid-cols-3 gap-6">
    ${SERVICES.map(([t, d]) => `<div class="bg-white border border-gray-200 rounded-2xl p-7"><h3 class="font-semibold text-xl mb-3">${t}</h3><p class="text-gray-500 text-sm leading-relaxed">${d}</p></div>`).join("")}
  </div>
  <div class="mt-10 bg-white border border-gray-200 rounded-2xl p-7 max-w-3xl">
    <h3 class="font-semibold text-lg mb-2">Por que investir em Itapoá?</h3>
    <p class="text-gray-600 text-sm leading-relaxed">Itapoá é uma das cidades que mais cresce no litoral de SC, com valorização expressiva, natureza preservada, infraestrutura em expansão e preços ainda acessíveis comparados a Balneário Camboriú e região.</p>
    <h3 class="font-semibold text-lg mt-6 mb-2">O que é permuta de terreno?</h3>
    <p class="text-gray-600 text-sm leading-relaxed">É quando o proprietário de um terreno negocia com uma construtora, cedendo o terreno em troca de unidades no futuro empreendimento. É uma forma de investir sem desembolso financeiro direto.</p>
  </div>
</section>

${
  featured.length
    ? `<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
  <h2 class="font-display text-2xl sm:text-3xl font-bold mb-8">Oportunidades disponíveis</h2>
  ${grid(featured)}
  <p class="mt-8"><a href="/imoveis/" class="text-primary-dark font-semibold hover:underline">Ver todos os imóveis →</a></p>
</section>`
    : ""
}
${ctaBlock("Olá! Quero conversar sobre investimentos imobiliários no litoral de SC.", "Vamos montar sua estratégia?")}`;

  return page(env, {
    path: "/investimentos-imobiliarios/",
    nav: "/investimentos-imobiliarios/",
    title: `Investimentos imobiliários em Itapoá e litoral de SC | ${BRAND.name}`,
    description: "Terrenos para permuta, imóveis na planta e módulos para renda em Itapoá e no litoral catarinense. Estratégia de renda hoje e valorização para o futuro.",
    image: "/assets/praia.jpg",
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Investimentos imobiliários", path: "/investimentos-imobiliarios/" },
    ],
    body,
  });
}
