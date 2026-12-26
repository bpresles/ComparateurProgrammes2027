import {
  decoderTokenPodium,
  LABELS_SCENARIO_PODIUM,
} from './_podiumCodec.js'

const DEFAULT_ORIGIN = 'https://comparateur-programmes-2027.balivernologie.info'
const SITE_NAME = 'Balivernologie'
const CHEMIN_SIMULATEUR = '/qui-veut-etre-mon-president'

function resoudreOrigine(url: URL): string {
  const envSite = typeof process !== 'undefined' ? process.env?.SITE_URL : undefined
  if (envSite && envSite.trim().length > 0) {
    return envSite.trim().replace(/\/+$/, '')
  }
  const host = url.hostname.toLowerCase()
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.vercel.app')
  ) {
    return url.origin.replace(/\/+$/, '')
  }
  return DEFAULT_ORIGIN
}

function echapperHtml(valeur: string): string {
  return valeur
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Fonction serverless Vercel servant une page HTML légère dédiée aux crawlers Open Graph
 * (X, Bluesky, LinkedIn, Discord, WhatsApp…) et affichant directement la carte image du podium
 * accompagnée d'un lien vers `/qui-veut-etre-mon-president`.
 */
export function GET(request: Request): Response {
  const url = new URL(request.url)
  const origine = resoudreOrigine(url)
  const tokenParam = url.searchParams.get('r')
  const decode = decoderTokenPodium(tokenParam)

  const titre = decode
    ? `Mon podium 2027 : ${decode.podium.map((p) => `#${p.rang} ${p.meta.nomFamille}`).join(' · ')}`
    : 'Qui veut être mon président ? — Simulation 2027'

  const description = decode
    ? `🥇 ${decode.podium[0].meta.nom} (${decode.podium[0].scoreTexte})` +
      (decode.podium[1] ? ` · 🥈 ${decode.podium[1].meta.nom} (${decode.podium[1].scoreTexte})` : '') +
      (decode.podium[2] ? ` · 🥉 ${decode.podium[2].meta.nom} (${decode.podium[2].scoreTexte})` : '') +
      ` — ${LABELS_SCENARIO_PODIUM[decode.scenario]}, horizon ${decode.horizon}. Simulation 100 % anonyme.`
    : 'Simulez gratuitement et anonymement quel programme de la présidentielle 2027 correspond le mieux à votre foyer et vos 18 priorités.'

  const pageUrl = decode ? `${origine}/p/${decode.token}` : `${origine}${CHEMIN_SIMULATEUR}`
  const imageUrl = decode
    ? `${origine}/og/podium/${decode.token}/card.png`
    : `${origine}/og-image.png`
  const imageAlt = decode
    ? `Podium présidentielle 2027 : ${decode.podium.map((p) => `${p.rang}. ${p.meta.nom} (${p.scoreTexte})`).join(', ')}`
    : 'Comparateur de programmes — Présidentielle 2027'

  const lignesFallback = decode
    ? decode.podium
        .map(
          (p) =>
            `<li style="margin:6px 0;font-size:16px;"><strong>#${p.rang} ${echapperHtml(p.meta.nom)}</strong> — ${echapperHtml(p.scoreTexte)}</li>`,
        )
        .join('')
    : ''

  const canonicalUrl = `${origine}${CHEMIN_SIMULATEUR}`

  const html = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${echapperHtml(titre)} | ${SITE_NAME}</title>
    <meta name="description" content="${echapperHtml(description)}" />
    <link rel="canonical" href="${echapperHtml(canonicalUrl)}" />
    <meta name="googlebot" content="noindex, follow" />
    <meta name="bingbot" content="noindex, follow" />
    <meta name="GPTBot" content="noindex, follow" />
    <meta name="OAI-SearchBot" content="noindex, follow" />
    <meta name="ClaudeBot" content="noindex, follow" />
    <meta name="PerplexityBot" content="noindex, follow" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:title" content="${echapperHtml(titre)}" />
    <meta property="og:description" content="${echapperHtml(description)}" />
    <meta property="og:url" content="${echapperHtml(pageUrl)}" />
    <meta property="og:image" content="${echapperHtml(imageUrl)}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${echapperHtml(imageAlt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${echapperHtml(titre)}" />
    <meta name="twitter:description" content="${echapperHtml(description)}" />
    <meta name="twitter:image" content="${echapperHtml(imageUrl)}" />
    <meta name="twitter:image:alt" content="${echapperHtml(imageAlt)}" />
  </head>
  <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#091326;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;padding:24px;">
    <main style="max-width:760px;width:100%;background:#0f172a;border:1px solid rgba(148,163,184,0.25);border-radius:16px;padding:28px;text-align:center;">
      <img src="${echapperHtml(imageUrl)}" alt="${echapperHtml(imageAlt)}" width="1200" height="630" style="width:100%;height:auto;border-radius:12px;border:1px solid rgba(148,163,184,0.25);margin:0 0 18px;display:block;" />
      <p style="margin:0 0 8px;color:#38bdf8;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">Présidentielle 2027 · Simulation anonyme</p>
      <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;">${echapperHtml(titre)}</h1>
      ${lignesFallback ? `<ul style="list-style:none;padding:0;margin:0 0 20px;color:#e2e8f0;">${lignesFallback}</ul>` : `<p style="margin:0 0 20px;color:#cbd5e1;font-size:15px;">${echapperHtml(description)}</p>`}
      <a href="${CHEMIN_SIMULATEUR}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 20px;border-radius:10px;">Faire ma simulation 2027 →</a>
    </main>
  </body>
</html>`

  const body = new TextEncoder().encode(html)

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': String(body.byteLength),
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  })
}

/**
 * Support explicite de HEAD pour les crawlers sociaux (ex. Twitterbot/X) qui testent
 * la page avant d'en extraire les balises Open Graph / Twitter Card.
 */
export function HEAD(request: Request): Response {
  const res = GET(request)
  return new Response(null, {
    status: res.status,
    headers: res.headers,
  })
}
