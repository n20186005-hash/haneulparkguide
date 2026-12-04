import type { APIRoute } from 'astro';
import { languagesList } from '../i18n/ui';
import { attraction } from '../config/attraction';

import { guides } from '../config/nearby';

const base = attraction.siteUrl;
const ROUTES = ['', 'seoul-silver-grass-festival-2026', 'nearby',
  ...guides.map(({ slug }) => `nearby/${slug}`)];
// Functional pages (privacy/terms/cookie) are noindex and excluded from the sitemap.
// The festival page exists only for en/ko, so its hreflang set is limited accordingly.
const ROUTE_LANGS: Record<string, readonly string[]> = {
  '': languagesList,
  'seoul-silver-grass-festival-2026': ['en', 'ko'],
};
// x-default target per route (homepage → ko, event page → en).
const ROUTE_XDEFAULT: Record<string, string> = {
  '': 'ko',
  'seoul-silver-grass-festival-2026': 'en',
};

export const GET: APIRoute = () => {
  const urls: string[] = [];

  for (const route of ROUTES) {
    const langs = ROUTE_LANGS[route] ?? languagesList;
    const xDefaultLang = ROUTE_XDEFAULT[route] ?? 'ko';
    for (const lang of langs) {
      const loc = route ? `${base}/${lang}/${route}` : `${base}/${lang}`;
      const priority = route === '' ? '1.0' : '0.7';
      const changefreq = route === '' ? 'weekly' : 'monthly';

      const alternates = langs
        .map((alt) => {
          const href = route ? `${base}/${alt}/${route}` : `${base}/${alt}`;
          return `    <xhtml:link rel="alternate" hreflang="${alt}" href="${href}" />`;
        })
        .join('\n');

      const xDefaultHref = route ? `${base}/${xDefaultLang}/${route}` : `${base}/${xDefaultLang}`;

      urls.push(
        [
          '  <url>',
          `    <loc>${loc}</loc>`,
          alternates,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${xDefaultHref}" />`,
          `    <changefreq>${changefreq}</changefreq>`,
          `    <priority>${priority}</priority>`,
          '  </url>',
        ].join('\n')
      );
    }
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};