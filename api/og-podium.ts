import { ImageResponse } from '@vercel/og'
import { createElement as h, type ReactElement, type ReactNode } from 'react'
import {
  decoderTokenPodium,
  LABELS_SCENARIO_PODIUM,
  type EntreePodiumDecodee,
  type PodiumDecode,
} from './_podiumCodec.js'

const URL_AFFICHAGE = 'comparateur-programmes-2027.balivernologie.info/qui-veut-etre-mon-president'

function iconeEtoile(): ReactElement {
  return h(
    'svg',
    { width: 13, height: 13, viewBox: '0 0 24 24', fill: '#fde047' },
    h('path', {
      d: 'M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l7.1-1.01L12 2z',
    }),
  )
}

function iconeCoche(): ReactElement {
  return h(
    'svg',
    { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none' },
    h('circle', { cx: 12, cy: 12, r: 10, fill: '#4ade80', fillOpacity: 0.2 }),
    h('path', {
      d: 'M7.5 12.5l3 3 6-6',
      stroke: '#4ade80',
      strokeWidth: 2.4,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    }),
  )
}

function raccourcirParti(parti: string): string {
  return parti.length > 34 ? `${parti.slice(0, 32).trimEnd()}…` : parti
}

interface ConfigMarche {
  readonly index: number
  readonly largeur: number
  readonly carteH: number
  readonly socleH: number
  readonly estPremier: boolean
  readonly labelBadge: string
  readonly badgeBg: string
  readonly badgeColor: string
  readonly badgeBorder: string
  readonly socleBg: string
  readonly socleTopBorder: string
  readonly chiffreColor: string
  readonly chiffreSize: number
  readonly nomSize: number
  readonly scoreSize: number
}

function rendreMarche(entree: EntreePodiumDecodee, cfg: ConfigMarche): ReactElement {
  const { meta } = entree

  const contenuCarte: ReactNode[] = [
    // Filet de couleur candidat en haut
    h('div', {
      key: 'bar',
      style: {
        width: '100%',
        height: cfg.estPremier ? 7 : 5,
        backgroundColor: meta.couleurAccent,
        display: 'flex',
      },
    }),
    // Corps centré
    h(
      'div',
      {
        key: 'body',
        style: {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          padding: cfg.estPremier ? '14px 16px 12px' : '12px 14px 10px',
          width: '100%',
        },
      },
      // Badge de place
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: '4px 12px',
            borderRadius: 999,
            backgroundColor: cfg.badgeBg,
            border: `1px solid ${cfg.badgeBorder}`,
            color: cfg.badgeColor,
            fontSize: cfg.estPremier ? 12 : 11,
            fontWeight: 700,
            letterSpacing: '0.04em',
            marginBottom: cfg.estPremier ? 14 : 10,
          },
        },
        cfg.estPremier ? iconeEtoile() : null,
        h('span', null, cfg.labelBadge),
      ),
      // Pastille + nom
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 9,
            marginBottom: 4,
            maxWidth: '100%',
          },
        },
        h('div', {
          style: {
            width: cfg.estPremier ? 13 : 11,
            height: cfg.estPremier ? 13 : 11,
            borderRadius: 999,
            backgroundColor: meta.couleurAccent,
            border: '1.5px solid rgba(255,255,255,0.6)',
            flexShrink: 0,
            display: 'flex',
          },
        }),
        h(
          'span',
          {
            style: {
              color: '#f8fafc',
              fontSize: cfg.nomSize,
              fontWeight: 700,
              textAlign: 'center',
              lineHeight: 1.15,
            },
          },
          meta.nom,
        ),
      ),
      // Parti
      h(
        'span',
        {
          style: {
            color: '#94a3b8',
            fontSize: cfg.estPremier ? 13 : 12,
            textAlign: 'center',
            marginBottom: cfg.estPremier ? 12 : 8,
          },
        },
        raccourcirParti(meta.parti),
      ),
      // Score global
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'center',
            gap: 5,
          },
        },
        h(
          'span',
          {
            style: {
              color: cfg.estPremier ? '#38bdf8' : '#f1f5f9',
              fontSize: cfg.scoreSize,
              fontWeight: 700,
              lineHeight: 1,
            },
          },
          entree.scoreValeur,
        ),
        h(
          'span',
          {
            style: {
              color: cfg.estPremier ? '#38bdf8' : '#f1f5f9',
              fontSize: cfg.scoreSize,
              fontWeight: 700,
              lineHeight: 1,
            },
          },
          '%',
        ),
      ),
      // Badge périmètre partiel
      meta.perimetrePartiel
        ? h(
            'div',
            {
              style: {
                display: 'flex',
                marginTop: 8,
                padding: '3px 10px',
                borderRadius: 999,
                backgroundColor: 'rgba(245,158,11,0.18)',
                border: '1px solid rgba(251,191,36,0.5)',
                color: '#fcd34d',
                fontSize: 11,
                fontWeight: 700,
              },
            },
            'Périmètre partiel',
          )
        : null,
    ),
  ]

  return h(
    'div',
    {
      key: meta.id,
      style: {
        display: 'flex',
        flexDirection: 'column',
        width: cfg.largeur,
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: cfg.estPremier
          ? '0 12px 32px rgba(56,189,248,0.22)'
          : '0 8px 20px rgba(2,6,23,0.45)',
      },
    },
    // Carte candidat
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          height: cfg.carteH,
          backgroundImage: cfg.estPremier
            ? 'linear-gradient(180deg, rgba(30,58,138,0.62) 0%, rgba(15,23,42,0.96) 100%)'
            : 'linear-gradient(180deg, rgba(30,41,59,0.82) 0%, rgba(15,23,42,0.96) 100%)',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          borderLeft: cfg.estPremier
            ? '2px solid rgba(56,189,248,0.65)'
            : '1px solid rgba(148,163,184,0.28)',
          borderRight: cfg.estPremier
            ? '2px solid rgba(56,189,248,0.65)'
            : '1px solid rgba(148,163,184,0.28)',
          overflow: 'hidden',
        },
      },
      ...contenuCarte,
    ),
    // Socle de la marche olympique
    h(
      'div',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: cfg.socleH,
          backgroundImage: cfg.socleBg,
          borderTop: cfg.socleTopBorder,
          borderBottomLeftRadius: 12,
          borderBottomRightRadius: 12,
          color: cfg.chiffreColor,
          fontSize: cfg.chiffreSize,
          fontWeight: 700,
        },
      },
      String(entree.rang),
    ),
  )
}

function rendreCartePodium(decode: PodiumDecode): ReactElement {
  const badgeScenario = `${LABELS_SCENARIO_PODIUM[decode.scenario]} · Horizon ${decode.horizon}`
  const configs: readonly ConfigMarche[] = [
    {
      index: 1,
      largeur: 318,
      carteH: 164,
      socleH: 72,
      estPremier: false,
      labelBadge: '2E PLACE',
      badgeBg: 'rgba(203,213,225,0.14)',
      badgeColor: '#e2e8f0',
      badgeBorder: 'rgba(203,213,225,0.38)',
      socleBg: 'linear-gradient(180deg, #475569 0%, #1e293b 100%)',
      socleTopBorder: '3px solid #cbd5e1',
      chiffreColor: '#e2e8f0',
      chiffreSize: 42,
      nomSize: 20,
      scoreSize: 30,
    },
    {
      index: 0,
      largeur: 368,
      carteH: 194,
      socleH: 102,
      estPremier: true,
      labelBadge: 'N° 1 DE VOTRE PROFIL',
      badgeBg: 'rgba(250,204,21,0.18)',
      badgeColor: '#fde047',
      badgeBorder: 'rgba(250,204,21,0.55)',
      socleBg: 'linear-gradient(180deg, #2563eb 0%, #0284c7 100%)',
      socleTopBorder: '4px solid #7dd3fc',
      chiffreColor: '#ffffff',
      chiffreSize: 56,
      nomSize: 24,
      scoreSize: 40,
    },
    {
      index: 2,
      largeur: 318,
      carteH: 164,
      socleH: 50,
      estPremier: false,
      labelBadge: '3E PLACE',
      badgeBg: 'rgba(245,158,11,0.16)',
      badgeColor: '#fcd34d',
      badgeBorder: 'rgba(245,158,11,0.45)',
      socleBg: 'linear-gradient(180deg, #57534e 0%, #1c1917 100%)',
      socleTopBorder: '3px solid #f59e0b',
      chiffreColor: '#fcd34d',
      chiffreSize: 34,
      nomSize: 20,
      scoreSize: 30,
    },
  ]

  const marches = configs
    .map((cfg) => {
      const entree = decode.podium[cfg.index]
      return entree ? rendreMarche(entree, cfg) : null
    })
    .filter((m): m is ReactElement => m !== null)

  return h(
    'div',
    {
      style: {
        width: 1200,
        height: 630,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        backgroundImage: 'linear-gradient(135deg, #091326 0%, #0f1f3d 55%, #111827 100%)',
        padding: '0 0 22px 0',
      },
    },
    // Liseré tricolore supérieur
    h(
      'div',
      { style: { display: 'flex', width: '100%', height: 6 } },
      h('div', { style: { flex: 1, backgroundColor: '#2563eb', display: 'flex' } }),
      h('div', { style: { flex: 1, backgroundColor: '#f8fafc', display: 'flex' } }),
      h('div', { style: { flex: 1, backgroundColor: '#ef4444', display: 'flex' } }),
    ),
    // Carte flottante
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          margin: '20px 32px 0',
          padding: '20px 34px 18px',
          borderRadius: 22,
          backgroundColor: 'rgba(15,23,42,0.78)',
          border: '1.5px solid rgba(148,163,184,0.22)',
          justifyContent: 'space-between',
        },
      },
      // En-tête
      h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
        h(
          'div',
          {
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            },
          },
          h(
            'div',
            {
              style: {
                display: 'flex',
                padding: '5px 14px',
                borderRadius: 999,
                backgroundColor: 'rgba(56,189,248,0.14)',
                border: '1px solid rgba(56,189,248,0.42)',
                color: '#38bdf8',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.06em',
              },
            },
            'PRÉSIDENTIELLE 2027 · MON PODIUM',
          ),
          h(
            'div',
            {
              style: {
                display: 'flex',
                padding: '5px 14px',
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(148,163,184,0.28)',
                color: '#cbd5e1',
                fontSize: 12,
                fontWeight: 700,
              },
            },
            badgeScenario,
          ),
        ),
        h(
          'div',
          {
            style: {
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              width: '100%',
            },
          },
          h(
            'span',
            { style: { color: '#ffffff', fontSize: 34, fontWeight: 700, lineHeight: 1.1 } },
            'Qui veut être mon président ?',
          ),
          h(
            'span',
            { style: { color: '#94a3b8', fontSize: 14, fontWeight: 400 } },
            'Simulation 100 % anonyme',
          ),
        ),
      ),
      // Podium olympique 3 marches
      h(
        'div',
        {
          style: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
          },
        },
        h(
          'div',
          {
            style: {
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              gap: 20,
              width: '100%',
            },
          },
          ...marches,
        ),
        h('div', {
          style: {
            width: '100%',
            height: 2,
            backgroundImage:
              'linear-gradient(90deg, rgba(148,163,184,0) 0%, rgba(148,163,184,0.4) 15%, rgba(56,189,248,0.7) 50%, rgba(148,163,184,0.4) 85%, rgba(148,163,184,0) 100%)',
            display: 'flex',
          },
        }),
      ),
      // Priorités Top 5 (si fournies)
      decode.prioritesTop5.length > 0
        ? h(
            'div',
            {
              style: {
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'nowrap',
                width: '100%',
              },
            },
            h(
              'span',
              {
                style: {
                  color: '#94a3b8',
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  marginRight: 4,
                  flexShrink: 0,
                },
              },
              'TOP 5 :',
            ),
            ...decode.prioritesTop5.map((cat, idx) =>
              h(
                'div',
                {
                  key: cat.id,
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 12px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(30,41,59,0.92)',
                    border:
                      idx === 0
                        ? '1px solid rgba(56,189,248,0.55)'
                        : '1px solid rgba(148,163,184,0.28)',
                    fontSize: 13,
                    fontWeight: 700,
                  },
                },
                h('span', { style: { color: '#38bdf8' } }, `#${idx + 1}`),
                h('span', { style: { color: '#f1f5f9' } }, cat.labelCourt),
              ),
            ),
          )
        : null,
      // Pied de carte
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            paddingTop: 10,
            borderTop: '1px solid rgba(148,163,184,0.2)',
          },
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 7 } },
          iconeCoche(),
          h(
            'span',
            { style: { color: '#94a3b8', fontSize: 13 } },
            '100 % anonyme — aucune donnée personnelle ni fiscale',
          ),
        ),
        h(
          'span',
          { style: { color: '#38bdf8', fontSize: 13, fontWeight: 700 } },
          URL_AFFICHAGE,
        ),
      ),
    ),
  )
}

function rendreCarteGenerique(): ReactElement {
  return h(
    'div',
    {
      style: {
        width: 1200,
        height: 630,
        display: 'flex',
        flexDirection: 'column',
        backgroundImage: 'linear-gradient(135deg, #091326 0%, #0f1f3d 55%, #111827 100%)',
      },
    },
    h(
      'div',
      { style: { display: 'flex', width: '100%', height: 6 } },
      h('div', { style: { flex: 1, backgroundColor: '#2563eb', display: 'flex' } }),
      h('div', { style: { flex: 1, backgroundColor: '#f8fafc', display: 'flex' } }),
      h('div', { style: { flex: 1, backgroundColor: '#ef4444', display: 'flex' } }),
    ),
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          margin: '32px 48px',
          padding: 48,
          borderRadius: 24,
          backgroundColor: 'rgba(15,23,42,0.78)',
          border: '1.5px solid rgba(148,163,184,0.22)',
          gap: 18,
        },
      },
      h(
        'div',
        {
          style: {
            display: 'flex',
            padding: '6px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(56,189,248,0.14)',
            border: '1px solid rgba(56,189,248,0.42)',
            color: '#38bdf8',
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: '0.06em',
          },
        },
        'PRÉSIDENTIELLE 2027 · COMPARATEUR INDÉPENDANT',
      ),
      h(
        'span',
        { style: { color: '#ffffff', fontSize: 52, fontWeight: 700, textAlign: 'center' } },
        'Qui veut être mon président ?',
      ),
      h(
        'span',
        { style: { color: '#cbd5e1', fontSize: 22, textAlign: 'center', maxWidth: 860 } },
        'Simulez votre podium parmi 7 programmes sur 18 domaines, l’impact estimé sur votre foyer et vos choix de société.',
      ),
      h(
        'span',
        { style: { color: '#38bdf8', fontSize: 18, fontWeight: 700, marginTop: 12 } },
        URL_AFFICHAGE,
      ),
    ),
  )
}

const CACHE_CONTROL_OG =
  'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000'

async function genererReponsePng(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const decode = decoderTokenPodium(url.searchParams.get('r'))
  const arbre = decode ? rendreCartePodium(decode) : rendreCarteGenerique()

  const imageResponse = new ImageResponse(arbre, {
    width: 1200,
    height: 630,
  })
  const png = await imageResponse.arrayBuffer()

  return new Response(png, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Content-Length': String(png.byteLength),
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': CACHE_CONTROL_OG,
    },
  })
}

/**
 * Fonction serverless Vercel générant dynamiquement l'image PNG Open Graph (1200 × 630)
 * d'un podium 2027 via `@vercel/og` (Satori + resvg).
 */
export async function GET(request: Request): Promise<Response> {
  return genererReponsePng(request)
}

/**
 * Support explicite et instantané de HEAD (sans rendu Satori/WASM) pour les crawlers sociaux
 * (ex. Twitterbot/X) qui vérifient l'URL de l'image avant de la télécharger.
 */
export function HEAD(): Response {
  return new Response(null, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': CACHE_CONTROL_OG,
    },
  })
}
