import { ExternalLink } from 'lucide-react'
import { BAREMES } from '../../data/baremes'
import { SOURCES } from '../../data/sources'
import { tranchesBareme, type BaremeProgressif, type TrancheBareme } from '../../model/bareme'
import type { CandidatId, SourceId } from '../../model/types'

const nombre = (v: number) => v.toLocaleString('fr-FR')

function libelleTranche({ de, a }: TrancheBareme): string {
  return a === null ? `Au-delà de ${nombre(de)} €` : `De ${nombre(de)} € à ${nombre(a)} €`
}

function TableBareme({ titre, assiette, bareme }: { titre: string; assiette: string; bareme: BaremeProgressif }) {
  return (
    <table className="w-full text-xs">
      <caption className="pb-1 text-left font-semibold text-ink">{titre}</caption>
      <thead>
        <tr className="border-b border-line text-ink-soft">
          <th scope="col" className="py-1 text-left font-medium">{assiette}</th>
          <th scope="col" className="py-1 text-right font-medium">Taux</th>
        </tr>
      </thead>
      <tbody>
        {tranchesBareme(bareme).map((t) => (
          <tr key={t.de} className="border-b border-line/60">
            <td className="py-1 text-ink">{libelleTranche(t)}</td>
            <td className="nombre py-1 text-right font-semibold text-ink">{nombre(t.taux)} %</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Tableau(props: { titre: string; assiette: string; bareme: BaremeProgressif }) {
  return (
    <div className="space-y-1.5">
      <TableBareme {...props} />
      <p className="text-xs text-ink-soft">{props.bareme.origine}</p>
      <LienSource sourceId={props.bareme.sourceId} />
    </div>
  )
}

function LienSource({ sourceId }: { sourceId: SourceId }) {
  const s = SOURCES[sourceId]
  return (
    <p className="text-xs text-ink-soft">
      Source : {s.auteur}, {s.titre} ({s.date}).{' '}
      <a
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-semibold text-brand underline underline-offset-2"
      >
        <span>Lien</span>
        <ExternalLink aria-hidden="true" className="h-3 w-3" />
      </a>
    </p>
  )
}

export function BaremeImpot({ candidatId, niveauTitre }: { candidatId: CandidatId; niveauTitre: 'h3' | 'h4' }) {
  const bareme = BAREMES[candidatId]
  if (!bareme) return null
  const Titre = niveauTitre
  return (
    <div className="space-y-3 border-t border-line pt-3">
      <Titre className="text-sm font-bold text-ink">Impôt sur le revenu et CSG à 14 tranches</Titre>
      <p className="rounded-md bg-attention-soft px-2.5 py-1.5 text-xs font-bold text-attention">{bareme.mention}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Tableau titre="Impôt sur le revenu" assiette="Revenu imposable annuel par part" bareme={bareme.impotRevenu} />
        <Tableau titre="CSG sur les salaires" assiette="Salaire brut annuel par personne" bareme={bareme.csg} />
      </div>
      {bareme.precisions.map((p) => (
        <p key={p} className="text-xs leading-relaxed text-ink-soft">{p}</p>
      ))}
      <p className="text-xs leading-relaxed text-ink-soft">{bareme.ancien}</p>
    </div>
  )
}
