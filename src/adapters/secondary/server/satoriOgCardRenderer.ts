/** Adaptateur secondaire `@vercel/og` (Satori + resvg) pour générer le PNG Open Graph 1200×630. */
import { ImageResponse } from '@vercel/og'
import { createElement as h, type ReactElement, type ReactNode } from 'react'
import type { ServerPodiumImageRendererPort } from '../../../application/ports/serverSharing.js'
import { DEFAULT_SITE_URL } from '../../../domain/publication/siteConstants.js'
import { PODIUM_SCENARIO_LABELS } from '../../../domain/sharing/lightweightCatalog.js'
import type { DecodedPodiumEntry, DecodedPodium } from '../../../domain/sharing/podiumCodec.js'

const DISPLAY_URL = `${DEFAULT_SITE_URL.replace(/^https?:\/\//, '')}/qui-veut-etre-mon-president`

function starIcon(): ReactElement {
  return h(
    'svg',
    { width: 13, height: 13, viewBox: '0 0 24 24', fill: '#fde047' },
    h('path', {
      d: 'M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l7.1-1.01L12 2z',
    }),
  )
}

function checkIcon(): ReactElement {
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

function shortenParty(parti: string): string {
  return parti.length > 34 ? `${parti.slice(0, 32).trimEnd()}…` : parti
}

interface StepConfig {
  readonly index: number
  readonly barWidth: number
  readonly cardH: number
  readonly pedestalH: number
  readonly isFirst: boolean
  readonly badgeLabel: string
  readonly badgeBg: string
  readonly badgeColor: string
  readonly badgeBorder: string
  readonly pedestalBg: string
  readonly pedestalTopBorder: string
  readonly numeralColor: string
  readonly numeralSize: number
  readonly nameSize: number
  readonly scoreSize: number
}

function renderStep(entree: DecodedPodiumEntry, cfg: StepConfig): ReactElement {
  const { meta } = entree

  const contenuCarte: ReactNode[] = [
    // Filet de couleur candidat en haut
    h('div', {
      key: 'bar',
      style: {
        width: '100%',
        height: cfg.isFirst ? 7 : 5,
        backgroundColor: meta.accentColor,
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
          padding: cfg.isFirst ? '14px 16px 12px' : '12px 14px 10px',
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
            fontSize: cfg.isFirst ? 12 : 11,
            fontWeight: 700,
            letterSpacing: '0.04em',
            marginBottom: cfg.isFirst ? 14 : 10,
          },
        },
        cfg.isFirst ? starIcon() : null,
        h('span', null, cfg.badgeLabel),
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
            width: cfg.isFirst ? 13 : 11,
            height: cfg.isFirst ? 13 : 11,
            borderRadius: 999,
            backgroundColor: meta.accentColor,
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
              fontSize: cfg.nameSize,
              fontWeight: 700,
              textAlign: 'center',
              lineHeight: 1.15,
            },
          },
          meta.name,
        ),
      ),
      // Parti
      h(
        'span',
        {
          style: {
            color: '#94a3b8',
            fontSize: cfg.isFirst ? 13 : 12,
            textAlign: 'center',
            marginBottom: cfg.isFirst ? 12 : 8,
          },
        },
        shortenParty(meta.party),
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
              color: cfg.isFirst ? '#38bdf8' : '#f1f5f9',
              fontSize: cfg.scoreSize,
              fontWeight: 700,
              lineHeight: 1,
            },
          },
          entree.scoreValue,
        ),
        h(
          'span',
          {
            style: {
              color: cfg.isFirst ? '#38bdf8' : '#f1f5f9',
              fontSize: cfg.scoreSize,
              fontWeight: 700,
              lineHeight: 1,
            },
          },
          '%',
        ),
      ),
      // Badge périmètre partiel
      meta.partialScope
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
        width: cfg.barWidth,
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: cfg.isFirst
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
          height: cfg.cardH,
          backgroundImage: cfg.isFirst
            ? 'linear-gradient(180deg, rgba(30,58,138,0.62) 0%, rgba(15,23,42,0.96) 100%)'
            : 'linear-gradient(180deg, rgba(30,41,59,0.82) 0%, rgba(15,23,42,0.96) 100%)',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          borderLeft: cfg.isFirst
            ? '2px solid rgba(56,189,248,0.65)'
            : '1px solid rgba(148,163,184,0.28)',
          borderRight: cfg.isFirst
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
          height: cfg.pedestalH,
          backgroundImage: cfg.pedestalBg,
          borderTop: cfg.pedestalTopBorder,
          borderBottomLeftRadius: 12,
          borderBottomRightRadius: 12,
          color: cfg.numeralColor,
          fontSize: cfg.numeralSize,
          fontWeight: 700,
        },
      },
      String(entree.rank),
    ),
  )
}

function renderPodiumCard(decoded: DecodedPodium): ReactElement {
  const badgeScenario = `${PODIUM_SCENARIO_LABELS[decoded.scenario]} · Horizon ${decoded.horizon}`
  const configs: readonly StepConfig[] = [
    {
      index: 1,
      barWidth: 318,
      cardH: 164,
      pedestalH: 72,
      isFirst: false,
      badgeLabel: '2E PLACE',
      badgeBg: 'rgba(203,213,225,0.14)',
      badgeColor: '#e2e8f0',
      badgeBorder: 'rgba(203,213,225,0.38)',
      pedestalBg: 'linear-gradient(180deg, #475569 0%, #1e293b 100%)',
      pedestalTopBorder: '3px solid #cbd5e1',
      numeralColor: '#e2e8f0',
      numeralSize: 42,
      nameSize: 20,
      scoreSize: 30,
    },
    {
      index: 0,
      barWidth: 368,
      cardH: 194,
      pedestalH: 102,
      isFirst: true,
      badgeLabel: 'N° 1 DE VOTRE PROFIL',
      badgeBg: 'rgba(250,204,21,0.18)',
      badgeColor: '#fde047',
      badgeBorder: 'rgba(250,204,21,0.55)',
      pedestalBg: 'linear-gradient(180deg, #2563eb 0%, #0284c7 100%)',
      pedestalTopBorder: '4px solid #7dd3fc',
      numeralColor: '#ffffff',
      numeralSize: 56,
      nameSize: 24,
      scoreSize: 40,
    },
    {
      index: 2,
      barWidth: 318,
      cardH: 164,
      pedestalH: 50,
      isFirst: false,
      badgeLabel: '3E PLACE',
      badgeBg: 'rgba(245,158,11,0.16)',
      badgeColor: '#fcd34d',
      badgeBorder: 'rgba(245,158,11,0.45)',
      pedestalBg: 'linear-gradient(180deg, #57534e 0%, #1c1917 100%)',
      pedestalTopBorder: '3px solid #f59e0b',
      numeralColor: '#fcd34d',
      numeralSize: 34,
      nameSize: 20,
      scoreSize: 30,
    },
  ]

  const marches = configs
    .map((cfg) => {
      const entree = decoded.podium[cfg.index]
      return entree ? renderStep(entree, cfg) : null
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
      decoded.top5Priorities.length > 0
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
            ...decoded.top5Priorities.map((cat, idx) =>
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
                h('span', { style: { color: '#f1f5f9' } }, cat.shortLabel),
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
          checkIcon(),
          h(
            'span',
            { style: { color: '#94a3b8', fontSize: 13 } },
            '100 % anonyme — aucune donnée personnelle ni fiscale',
          ),
        ),
        h(
          'span',
          { style: { color: '#38bdf8', fontSize: 13, fontWeight: 700 } },
          DISPLAY_URL,
        ),
      ),
    ),
  )
}

function renderGenericCard(): ReactElement {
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
        DISPLAY_URL,
      ),
    ),
  )
}

export function createSatoriOgCardRenderer(): ServerPodiumImageRendererPort {
  return {
    generatePng: async (decoded) => {
      const arbre = decoded ? renderPodiumCard(decoded) : renderGenericCard()
      const imageResponse = new ImageResponse(arbre, { width: 1200, height: 630 })
      return imageResponse.arrayBuffer()
    },
  }
}
