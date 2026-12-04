import { page, ctaBlock, BRAND } from "../_lib/site.js";

const TESTIMONIALS = [
  {
    name: "Marcondes",
    role: "Cliente Carneiro & Chiaradia",
    title: "Uma oportunidade que fez sentido para minha família.",
    text: "O Thiago encontrou um excelente apartamento em Barra Velha para presentear minha filha. Além de estar próximo à praia, conseguimos uma oportunidade com valor abaixo do mercado. Foi uma negociação segura, com uma excelente oportunidade para nossa família.",
  },
  {
    name: "Dona Odete",
    role: "Cliente Carneiro & Chiaradia",
    title: "Em menos de uma semana, a oportunidade virou negócio.",
    text: "O Thiago chegou até mim buscando uma possível permuta pelos meus dois lotes. No começo, confesso que fiquei desconfiada, porque muitos corretores já haviam passado por aqui dizendo representar construtoras e nunca mais voltavam. Com ele foi diferente. Em menos de uma semana, recebi uma proposta de uma construtora e fechamos uma excelente permuta, com aporte em dinheiro. O que parecia improvável se tornou um ótimo negócio.",
  },
  {
    name: "Giordano Chiaradia",
    role: "Sócio Carneiro & Chiaradia",
    title: "Uma oportunidade de investimento se transformou em uma sociedade.",
    text: "O Thiago já era um amigo de longa data quando me apresentou uma excelente oportunidade de investimento em Itapoá, envolvendo um terreno com potencial para futura permuta. Gostei tanto da cidade e enxerguei tanto potencial naquele mercado que propus uma sociedade ao Thiago. Foi assim que nasceu a Carneiro & Chiaradia Investimentos e Negócios Imobiliários.",
  },
];

export async function onRequestGet({ env }) {
  const body = `<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
  <p class="text-primary-dark text-sm font-semibold tracking-widest uppercase mb-3">Quem somos</p>
  <h1 class="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-10 max-w-4xl">Trazemos oportunidades, fazemos negócios <span class="gradient-text">e formamos amizades</span></h1>
  <div class="grid md:grid-cols-2 gap-6">
    <div class="bg-white border border-gray-200 rounded-2xl p-7">
      <h2 class="font-display text-2xl font-bold mb-1">Thiago Carneiro</h2>
      <p class="text-primary-dark text-sm font-semibold mb-4">O corretor das oportunidades</p>
      <ul class="text-gray-600 text-sm space-y-1 mb-4">
        <li>Casado, pai de 6 filhos</li>
        <li>Em Balneário Camboriú desde 1988</li>
        <li>Primeiro imóvel de leilão vendido em 2013</li>
      </ul>
      <p class="text-gray-600 text-sm leading-relaxed">Especialista em oportunidades: áreas para permuta, imóveis na planta e imóveis abaixo do mercado. Foco estratégico em Itapoá, a próxima grande oportunidade do litoral catarinense.</p>
    </div>
    <div class="bg-white border border-gray-200 rounded-2xl p-7">
      <h2 class="font-display text-2xl font-bold mb-1">Giordano Chiaradia</h2>
      <p class="text-primary-dark text-sm font-semibold mb-4">No mercado desde 2010</p>
      <p class="text-gray-600 text-sm leading-relaxed">Morador de Florianópolis desde 1984, atuou como piloto de helicóptero em uma das maiores loteadoras de Santa Catarina, com contato direto com grandes empreendimentos.</p>
    </div>
  </div>
  <p class="text-gray-600 mt-8 max-w-3xl">Juntos, atendem quem quer comprar para investir, morar ou sair do aluguel em Itapoá, Camboriú, Balneário Camboriú, Itajaí, Barra Velha, Piçarras, Penha e Navegantes.</p>
</section>

<section id="depoimentos" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
  <h2 class="font-display text-2xl sm:text-3xl lg:text-4xl font-bold mb-8">O que nossos clientes <span class="gradient-text">dizem</span></h2>
  <div class="grid lg:grid-cols-3 gap-6">
    ${TESTIMONIALS.map((t) => `<figure class="bg-white border border-gray-200 rounded-2xl p-7 flex flex-col">
      <h3 class="font-semibold text-gray-900 mb-3">${t.title}</h3>
      <blockquote class="text-gray-600 text-sm leading-relaxed flex-1">“${t.text}”</blockquote>
      <figcaption class="mt-5 text-sm"><strong class="text-gray-900">${t.name}</strong><span class="block text-gray-500">${t.role}</span></figcaption>
    </figure>`).join("")}
  </div>
</section>
${ctaBlock("Olá! Quero conversar com o Thiago ou o Giordano.", "Vamos conversar?")}`;

  return page(env, {
    path: "/sobre/",
    nav: "/sobre/",
    title: `Sobre Thiago Carneiro e Giordano Chiaradia | ${BRAND.name}`,
    description: "Conheça Thiago Carneiro e Giordano Chiaradia, corretores especializados em oportunidades, permutas e investimentos imobiliários no litoral catarinense.",
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Sobre", path: "/sobre/" },
    ],
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "Sobre a Carneiro & Chiaradia",
        about: { "@id": `${String(env.SITE_URL || "https://carneiro-chiaradia.pages.dev").replace(/\/+$/, "")}/#empresa` },
      },
    ],
    body,
  });
}
