import { page, BRAND, whatsappHref } from "../_lib/site.js";

export async function onRequestGet({ env }) {
  const body = `<section class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
  <p class="text-primary-dark text-sm font-semibold tracking-widest uppercase mb-3">Contato</p>
  <h1 class="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-5">Fale com a <span class="gradient-text">Carneiro &amp; Chiaradia</span></h1>
  <p class="text-gray-500 text-lg max-w-3xl mb-10">Pelo WhatsApp é o jeito mais rápido. Conte o que procura (investir, morar, sair do aluguel ou negociar um terreno) e retornamos com opções.</p>
  <div class="grid md:grid-cols-3 gap-6">
    <a href="${whatsappHref("Olá! Vim pela página de contato do site.")}" target="_blank" rel="noopener" class="bg-green-600 hover:bg-green-700 text-white rounded-2xl p-7">
      <h2 class="font-semibold text-xl mb-1">WhatsApp</h2>
      <p class="text-white/90">${BRAND.whatsappLabel}</p>
    </a>
    <div class="bg-white border border-gray-200 rounded-2xl p-7">
      <h2 class="font-semibold text-xl mb-1">E-mail</h2>
      <p><a href="mailto:${BRAND.email}" class="text-primary-dark break-all">${BRAND.email}</a></p>
    </div>
    <div class="bg-white border border-gray-200 rounded-2xl p-7">
      <h2 class="font-semibold text-xl mb-1">Instagram</h2>
      <p><a href="${BRAND.instagram}" target="_blank" rel="noopener" class="text-primary-dark">@othiagocarneiro</a></p>
    </div>
  </div>
  <div class="mt-10 bg-white border border-gray-200 rounded-2xl p-7">
    <h2 class="font-semibold text-xl mb-2">Região atendida</h2>
    <p class="text-gray-600">Litoral de Santa Catarina: ${BRAND.cities.join(", ")}. Muitas etapas podem ser feitas a distância, e atendemos investidores de todo o Brasil.</p>
  </div>
</section>`;

  return page(env, {
    path: "/contato/",
    nav: "/contato/",
    title: `Contato | ${BRAND.name}`,
    description: `Fale com a Carneiro & Chiaradia pelo WhatsApp ${BRAND.whatsappLabel}, e-mail ou Instagram. Imóveis e investimentos no litoral catarinense.`,
    breadcrumbs: [
      { name: "Início", path: "/" },
      { name: "Contato", path: "/contato/" },
    ],
    jsonLd: [{ "@context": "https://schema.org", "@type": "ContactPage", name: "Contato Carneiro & Chiaradia" }],
    body,
  });
}
