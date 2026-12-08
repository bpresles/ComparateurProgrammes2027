import { Info } from 'lucide-react'
import { ANNEES } from '../../data/baseline'
import { TOUTES_SERIES } from '../../data/candidats'
import { SCENARIOS_META } from '../../data/parametresModele'
import type { ComparaisonComplete } from '../../model/comparateur'
import type { IndicateurCle, SerieId } from '../../model/types'
import type { SerieGraphique } from '../charts/CourbesComparees'
import { CarteIndicateur } from './CarteIndicateur'

interface ConfigIndicateur {
  cle: IndicateurCle
  titre: string
  sousTitre: string
  unite: string
  repere?: { valeur: number; label: string }
  ligneZero?: boolean
}

const INDICATEURS: readonly ConfigIndicateur[] = [
  {
    cle: 'croissanceReelle',
    titre: '1. Croissance économique',
    sousTitre: 'Évolution annuelle de la richesse produite en France.',
    unite: '%/an',
    ligneZero: true,
  },
  {
    cle: 'chomageBit',
    titre: '2. Taux de chômage BIT',
    sousTitre: 'Part de la population active sans emploi.',
    unite: '%',
  },
  {
    cle: 'recettesPct',
    titre: '3. Recettes publiques',
    sousTitre: 'Impôts, taxes et cotisations perçus par les administrations.',
    unite: '% du PIB',
  },
  {
    cle: 'depensesPct',
    titre: '4. Dépenses publiques',
    sousTitre: 'Ensemble des dépenses de l’État, de la Sécurité sociale et des collectivités.',
    unite: '% du PIB',
  },
  {
    cle: 'deficitPct',
    titre: '5. Déficit public',
    sousTitre: 'Écart entre dépenses et recettes publiques (repère européen : 3 %).',
    unite: '% du PIB',
    repere: { valeur: 3, label: 'Repère européen 3 %' },
    ligneZero: true,
  },
  {
    cle: 'dettePct',
    titre: '6. Dette publique',
    sousTitre: 'Total des emprunts publics cumulés.',
    unite: '% du PIB',
  },
]

interface Props {
  comparaison: ComparaisonComplete
  seriesActives: readonly SerieId[]
  anneeSurvolee: number | null
  onSurvolAnnee: (annee: number | null) => void
}

export function GrilleIndicateurs({
  comparaison,
  seriesActives,
  anneeSurvolee,
  onSurvolAnnee,
}: Props) {
  const metasActives = TOUTES_SERIES.filter((m) => seriesActives.includes(m.id))
  const metaScenario = SCENARIOS_META[comparaison.scenario]

  return (
    <section aria-label="Trajectoires des six indicateurs économiques de 2026 à 2035" className="space-y-3">
      <h2 className="sr-only">Trajectoires des six indicateurs économiques de 2026 à 2035</h2>
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs shadow-2xs sm:text-sm"
        title={metaScenario.infobulle}
      >
        <div className="flex items-center gap-2 text-ink">
          <Info aria-hidden="true" className="h-4 w-4 shrink-0 text-brand" />
          <span>
            <strong className="font-bold text-brand">{metaScenario.label} :</strong>{' '}
            <span className="text-ink-soft">{metaScenario.legende}.</span>
          </span>
        </div>
        <span className="text-[11px] font-medium text-ink-soft">
          Périmètre APU consolidé (SEC 2010 / Maastricht) · Transferts internes neutres
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {INDICATEURS.map((ind) => {
          const series: SerieGraphique[] = metasActives.map((meta) => ({
            id: meta.id,
            nom: meta.nom,
            nomCourt: meta.nomCourt,
            couleur: meta.couleurVar,
            pointille: meta.pointille,
            valeurs: comparaison.parId[meta.id].points.map((p) => p[ind.cle]),
          }))

          const ptsBase = comparaison.baseline.points
          return (
            <CarteIndicateur
              key={ind.cle}
              titre={ind.titre}
              sousTitre={ind.sousTitre}
              unite={ind.unite}
              annees={ANNEES}
              series={series}
              valeur2026={ptsBase[0][ind.cle]}
              valeurBase2035={ptsBase[ptsBase.length - 1][ind.cle]}
              repere={ind.repere}
              ligneZero={ind.ligneZero}
              anneeSurvolee={anneeSurvolee}
              onSurvolAnnee={onSurvolAnnee}
            />
          )
        })}
      </div>
    </section>
  )
}
