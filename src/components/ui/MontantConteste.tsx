import { ExternalLink } from 'lucide-react'
import { CONTESTATIONS } from '../../data/contestations'
import { SOURCES } from '../../data/sources'
import { fmtMd } from '../../lib/format'
import type { MesureProgramme } from '../../model/types'

const TITRES = {
  'hors-fourchette': 'Montant contesté',
  conteste: 'Montant contesté',
  'annonce-confirmee': 'Montant confirmé par une évaluation',
} as const

/** Mention d’audit d’une mesure chiffrée : fourchette, montant retenu, explication et sources. */
export function MontantConteste({ mesure }: { mesure: MesureProgramme }) {
  const c = mesure.contestation
  if (!c) return null
  return (
    <span className="mt-1 block text-[11px] leading-snug text-ink-soft">
      <strong className="rounded bg-attention-soft px-1.5 py-0.5 font-bold text-attention">
        {TITRES[c.verdict]}
      </strong>{' '}
      Fourchette : {fmtMd(c.bas)} à {fmtMd(c.haut)} (confiance {c.confiance}).
      {c.montantCredible !== undefined &&
        ` En Médian et Rupture, montant effectif retenu : ${fmtMd(Math.abs(c.montantCredible))}.`}{' '}
      {c.explication}
      {c.refs.map((id) => (
        <a
          key={id}
          href={SOURCES[id].url}
          target="_blank"
          rel="noreferrer"
          className="ml-1.5 inline-flex items-center gap-0.5 font-semibold text-brand hover:underline"
        >
          {SOURCES[id].auteur}
          <ExternalLink aria-hidden="true" className="h-2.5 w-2.5" />
        </a>
      ))}
    </span>
  )
}

/** Mentions des mesures chiffrées citées par un des 15 axes. */
export function MontantsContestes({
  mesures,
  ids,
}: {
  mesures: readonly MesureProgramme[]
  ids: readonly string[] | undefined
}) {
  const citees = mesures.filter((m) => ids?.includes(m.id) && m.id in CONTESTATIONS)
  return citees.map((m) => (
    <span key={m.id} className="mt-1.5 block">
      <span className="block text-[11px] font-semibold text-ink">
        {m.libelle} : {fmtMd(Math.abs(m.montantAnneePleine))}
      </span>
      <MontantConteste mesure={m} />
    </span>
  ))
}
