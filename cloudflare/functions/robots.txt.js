import { siteUrl } from "./_lib/site.js";

export function onRequestGet({ env, request }) {
  const host = new URL(request.url).hostname;
  const official = new URL(siteUrl(env)).hostname;
  // Endereços de prévia (<hash>.carneiro-chiaradia.pages.dev) e o pages.dev depois do domínio próprio não devem ser indexados.
  const body =
    host === official
      ? `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${siteUrl(env)}/sitemap.xml\n`
      : "User-agent: *\nDisallow: /\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
