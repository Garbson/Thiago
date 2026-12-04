// URLs amigáveis dos imóveis. Arquivo único usado pelo site (index.html), pelo painel (admin.html),
// pelo backend (feed dos portais) e pelas páginas geradas no Cloudflare. Mudou aqui, muda em todo lugar.
(function (root) {
  var TYPES = {
    apartamento: { one: "apartamento", many: "apartamentos", label: "Apartamentos" },
    casa: { one: "casa", many: "casas", label: "Casas" },
    terreno: { one: "terreno", many: "terrenos", label: "Terrenos" },
    comercial: { one: "imovel-comercial", many: "imoveis-comerciais", label: "Imóveis comerciais" },
    cobertura: { one: "cobertura", many: "coberturas", label: "Coberturas" },
    studio: { one: "studio", many: "studios", label: "Studios" },
    rural: { one: "imovel-rural", many: "imoveis-rurais", label: "Imóveis rurais" },
    galpao: { one: "galpao", many: "galpoes", label: "Galpões" },
  };
  var DEALS = {
    venda: { slug: "a-venda", label: "à venda" },
    aluguel: { slug: "para-alugar", label: "para alugar" },
  };

  function slugify(text) {
    return String(text == null ? "" : text)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/&/g, " e ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // "venda_aluguel" aparece nas duas listas; a URL do imóvel usa "a-venda".
  function deals(p) {
    var t = p && p.transaction_type;
    if (t === "aluguel") return ["aluguel"];
    if (t === "venda_aluguel") return ["venda", "aluguel"];
    return ["venda"];
  }

  function propertySlug(p) {
    var type = TYPES[p.property_type] || { one: "imovel" };
    var parts = [type.one, DEALS[deals(p)[0]].slug, p.neighborhood, p.city, p.id];
    return parts.map(slugify).filter(Boolean).join("-");
  }

  function propertyPath(p) {
    return "/imoveis/" + propertySlug(p) + "/";
  }

  function categorySlug(type, deal) {
    var t = TYPES[type];
    return t && DEALS[deal] ? t.many + "-" + DEALS[deal].slug : null;
  }

  function categoryLabel(type, deal) {
    var t = TYPES[type];
    return t && DEALS[deal] ? t.label + " " + DEALS[deal].label : null;
  }

  // Lê "apartamentos-a-venda" de volta para { type, deal }.
  function parseCategory(slug) {
    for (var type in TYPES) {
      for (var deal in DEALS) {
        if (categorySlug(type, deal) === slug) return { type: type, deal: deal };
      }
    }
    return null;
  }

  // O código do imóvel é o número no final do endereço.
  function idFromSlug(slug) {
    var m = /-(\d+)$/.exec(String(slug || ""));
    return m ? Number(m[1]) : null;
  }

  var api = {
    TYPES: TYPES,
    DEALS: DEALS,
    slugify: slugify,
    deals: deals,
    propertySlug: propertySlug,
    propertyPath: propertyPath,
    categorySlug: categorySlug,
    categoryLabel: categoryLabel,
    parseCategory: parseCategory,
    idFromSlug: idFromSlug,
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ccSlug = api;
})(typeof self !== "undefined" ? self : this);
