/** Construction pure du document HTML Open Graph de la page de partage `/p/<token>`. */
import { PODIUM_SCENARIO_LABELS } from './lightweightCatalog.js'
import type { DecodedPodium } from './podiumCodec.js'

const CHEMIN_SIMULATEUR = '/qui-veut-etre-mon-president'

function escapeHtml(valeur: string): string {
  return valeur
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function buildOgPodiumDocument({
  decoded,
  origin,
  siteName,
}: {
  decoded: DecodedPodium | null
  origin: string
  siteName: string
}): string {
  const titre = decoded
    ? `Mon podium 2027 : ${decoded.podium.map((p) => `#${p.rank} ${p.meta.lastName}`).join(' · ')}`
    : 'Qui veut être mon président ? — Simulation 2027'

  const [premier, deuxieme, troisieme] = decoded?.podium ?? []
  const description =
    decoded && premier
      ? `🥇 ${premier.meta.name} (${premier.scoreText})` +
        (deuxieme ? ` · 🥈 ${deuxieme.meta.name} (${deuxieme.scoreText})` : '') +
        (troisieme ? ` · 🥉 ${troisieme.meta.name} (${troisieme.scoreText})` : '') +
        ` — ${PODIUM_SCENARIO_LABELS[decoded.scenario]}, horizon ${decoded.horizon}. Simulation 100 % anonyme.`
      : 'Simulez gratuitement et anonymement quel programme de la présidentielle 2027 correspond le mieux à votre foyer et vos 18 priorités.'

  const pageUrl = decoded ? `${origin}/p/${decoded.token}` : `${origin}${CHEMIN_SIMULATEUR}`
  const imageUrl = decoded
    ? `${origin}/og/podium/${decoded.token}/card.png`
    : `${origin}/og-image.png`
  const imageAlt = decoded
    ? `Podium présidentielle 2027 : ${decoded.podium.map((p) => `${p.rank}. ${p.meta.name} (${p.scoreText})`).join(', ')}`
    : 'Comparateur de programmes — Présidentielle 2027'

  const lignesFallback = decoded
    ? decoded.podium
        .map(
          (p) =>
            `<li class="podium-item"><strong>#${p.rank} ${escapeHtml(p.meta.name)}</strong> — ${escapeHtml(p.scoreText)}</li>`,
        )
        .join('')
    : ''

  const canonicalUrl = `${origin}${CHEMIN_SIMULATEUR}`

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(titre)} | ${siteName}</title>
    <link rel="stylesheet" href="/podium.css" />
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta name="robots" content="noindex, follow" />
    <meta name="googlebot" content="noindex, follow" />
    <meta name="bingbot" content="noindex, follow" />
    <meta name="GPTBot" content="noindex, follow" />
    <meta name="OAI-SearchBot" content="noindex, follow" />
    <meta name="ClaudeBot" content="noindex, follow" />
    <meta name="PerplexityBot" content="noindex, follow" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${siteName}" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:title" content="${escapeHtml(titre)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(titre)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
    <meta name="twitter:image:alt" content="${escapeHtml(imageAlt)}" />
  </head>
  <body class="podium-body">
    <main class="podium-main">
      <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(imageAlt)}" width="1200" height="630" class="podium-image" />
      <p class="podium-kicker">Présidentielle 2027 · Simulation anonyme</p>
      <h1 class="podium-title">${escapeHtml(titre)}</h1>
      ${lignesFallback ? `<ul class="podium-list">${lignesFallback}</ul>` : `<p class="podium-description">${escapeHtml(description)}</p>`}
      <a class="podium-cta" href="${CHEMIN_SIMULATEUR}">Faire ma simulation 2027 →</a>
    </main>
  </body>
</html>`
}
