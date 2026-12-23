import { ExternalLink } from 'lucide-react'
import type { MesureRecensee } from '../../model/registre'
import type { Chargement } from './useChargement'

function LienSource({ url, libelle }: { url: string; libelle: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-semibold text-brand underline underline-offset-2 hover:opacity-80"
    >
      <span>{libelle}</span>
      <ExternalLink aria-hidden="true" className="h-3 w-3" />
    </a>
  )
}

function nomDuSite(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '')
}

function Mesure({ mesure }: { mesure: MesureRecensee }) {
  const reperes = [mesure.emplacement, mesure.date].filter(Boolean).join(' · ')
  return (
    <li className="rounded-lg border border-line/70 bg-surface-alt/60 p-3 text-xs">
      <p className="font-semibold text-ink">{mesure.mesure}</p>
      <blockquote className="mt-1 border-l-2 border-line pl-2 italic text-ink-soft">
        « {mesure.citation} »
      </blockquote>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-ink-soft">
        <LienSource url={mesure.source} libelle={`Source : ${nomDuSite(mesure.source)}`} />
        {mesure.autresSources.map((url) => (
          <LienSource key={url} url={url} libelle={`Aussi : ${nomDuSite(url)}`} />
        ))}
        {reperes && <span>{reperes}</span>}
      </p>
    </li>
  )
}

export function ListeMesures({ etat }: { etat: Chargement<readonly MesureRecensee[]> }) {
  if (etat.statut === 'chargement') return <p className="text-xs text-ink-soft">Chargement des mesures…</p>
  if (etat.statut === 'erreur') {
    return <p className="text-xs text-ink-soft">Les mesures n’ont pas pu être chargées.</p>
  }
  return (
    <ul className="space-y-2">
      {etat.valeur.map((mesure, idx) => (
        <Mesure key={idx} mesure={mesure} />
      ))}
    </ul>
  )
}
