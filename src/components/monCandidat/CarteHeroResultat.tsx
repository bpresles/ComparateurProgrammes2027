import { AlertTriangle, ArrowRight } from 'lucide-react'
import { useId, useState } from 'react'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques/categories'
import { fmtNombre } from '../../lib/format'
import type { ResultatMonCandidat } from '../../model/monCandidat'
import type { CandidatId } from '../../model/types'
import { urlCandidat, urlCategorieProgramme } from '../../seo/routes'
import { LienInterne } from '../ui/LienInterne'
import { BoutonPartageAnonyme } from './BoutonPartageAnonyme'

/**
 * Permet de basculer la sélection de 2 candidats parmi les 3 du podium :
 * #1+#2 -> clic #3 -> #1+#3 ; décocher #1 puis cliquer #3 -> #2+#3.
 */
export function basculerSelectionPodium(
  selection: readonly CandidatId[],
  id: CandidatId,
): CandidatId[] {
  if (selection.includes(id)) return selection.filter((x) => x !== id)
  if (selection.length < 2) return [...selection, id]
  return [selection[0], id]
}

interface Props {
  resultat: ResultatMonCandidat
  onNaviguer: (href: string) => void
}

function fmtEuroFourchette(bas: number, haut: number): string {
  const f = (v: number) => `${v >= 0 ? '+' : ''}${fmtNombre(v, 0)} €`
  return `${f(bas)} à ${f(haut)} / an`
}

export function CarteHeroResultat({ resultat, onNaviguer }: Props) {
  const titreId = useId()
  const top3 = resultat.classement.slice(0, 3)
  const cleTop3 = top3.map((c) => c.candidatId).join(',')
  const [selectionCompare, setSelectionCompare] = useState<CandidatId[]>(() =>
    top3.slice(0, 2).map((c) => c.candidatId),
  )
  const [prevCleTop3, setPrevCleTop3] = useState(cleTop3)
  if (prevCleTop3 !== cleTop3) {
    setPrevCleTop3(cleTop3)
    setSelectionCompare(top3.slice(0, 2).map((c) => c.candidatId))
  }

  const leader = resultat.classement[0]
  if (!leader) return null

  const badgeEcart =
    resultat.sensibilite.niveauEcart === 'tres-serre'
      ? { label: `Très serré (+${fmtNombre(resultat.sensibilite.ecartTop2, 1)} pt)`, cls: 'bg-attention-soft text-attention' }
      : resultat.sensibilite.niveauEcart === 'serre'
        ? { label: `Serré (+${fmtNombre(resultat.sensibilite.ecartTop2, 1)} pt)`, cls: 'bg-info-soft text-info' }
        : { label: `Avance nette (+${fmtNombre(resultat.sensibilite.ecartTop2, 1)} pt)`, cls: 'bg-brand-soft text-brand' }

  const topPrio = [...leader.detailsPriorites.slice(0, 5)]
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
  const mesurePhare = leader.impactFoyer.detailsMicro[0]
  const hrefCompare =
    selectionCompare.length === 2
      ? `${urlCategorieProgramme('economie')}?compare=${selectionCompare[0]},${selectionCompare[1]}${
          resultat.scenario !== 'median' ? `&scenario=${resultat.scenario}` : ''
        }`
      : urlCategorieProgramme('economie')
  const nomSel0 =
    top3.find((c) => c.candidatId === selectionCompare[0])?.nomFamille ?? ''
  const nomSel1 =
    top3.find((c) => c.candidatId === selectionCompare[1])?.nomFamille ?? ''

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-brand/30 bg-surface p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wide text-brand">
          Candidat le plus favorable à votre profil et vos priorités
        </p>
        <span className={`nombre rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeEcart.cls}`}>
          {badgeEcart.label}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-4 w-4 shrink-0 rounded-full"
              style={{ backgroundColor: leader.couleurVar }}
            />
            <h2 id={titreId} className="text-xl font-extrabold text-ink sm:text-2xl">
              {leader.nom}
            </h2>
            <span className="text-sm font-medium text-ink-soft">({leader.parti})</span>
          </div>

          <p className="nombre mt-1.5 text-xs text-ink-soft sm:text-sm">
            Impact foyer : <strong className="text-ink">{fmtNombre(leader.scoreFoyer, 1)}/100</strong>
            {' · '}Priorités (18 domaines) : <strong className="text-ink">{fmtNombre(leader.scorePriorites, 1)}/100</strong>
            {leader.scoreSociete !== null && (
              <>
                {' · '}Choix de société :{' '}
                <strong className="text-ink">{fmtNombre(leader.scoreSociete, 1)}/100</strong>
              </>
            )}
          </p>

          {leader.perimetrePartiel && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-attention-soft px-2.5 py-1 text-xs font-semibold text-attention">
              <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>Périmètre partiel (financement non publié)</span>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-brand/20 bg-brand-soft/60 px-4 py-2 text-right">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
            Score global
          </span>
          <span className="nombre text-2xl font-extrabold text-brand sm:text-3xl">
            {fmtNombre(leader.scoreGlobal, 1)}
          </span>
          <span className="nombre text-xs font-semibold text-ink-soft"> / 100</span>
        </div>
      </div>

      {/* 3 raisons sourcées */}
      <ul className="mt-4 space-y-1.5 rounded-lg bg-surface-alt p-3 text-xs text-ink sm:text-sm">
        <li>
          • <strong className="nombre">{fmtEuroFourchette(leader.impactFoyer.borneBasse, leader.impactFoyer.borneHaute)}</strong>{' '}
          estimés en {resultat.horizon} (
          <span className="nombre">
            {leader.impactFoyer.deltaPct >= 0 ? '+' : ''}
            {fmtNombre(leader.impactFoyer.deltaPct, 1)} %
          </span>
          )
        </li>
        {topPrio.length > 0 && (
          <li>
            • Meilleures notes sur vos priorités :{' '}
            {topPrio
              .map((d) => {
                const label = CATEGORIES_PROGRAMMES_PAR_ID[d.categorieId]?.label ?? d.categorieId
                return `${label} (${fmtNombre(d.score, 0)}/100)`
              })
              .join(' et ')}
          </li>
        )}
        {mesurePhare ? (
          <li>
            • Mesure directe ciblée : <strong>{mesurePhare.libelle}</strong>
          </li>
        ) : (
          <li>
            • Effet principal via les canaux macroéconomiques, prix et transferts du programme.
          </li>
        )}
      </ul>

      {/* Podium visuel olympique en 3 marches : 2e | 1er | 3e */}
      <div
        aria-label="Podium des trois premiers candidats"
        className="mt-5 grid grid-cols-3 items-end gap-2 sm:gap-4"
      >
        {/* 2e marche (gauche) */}
        <div className="flex flex-col">
          {top3[1] && (
            <>
              <div className="rounded-t-xl border border-b-0 border-line bg-surface-alt p-2.5 text-center sm:p-3.5">
                <div className="flex items-center justify-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: top3[1].couleurVar }}
                  />
                  <span className="truncate text-xs font-bold text-ink sm:text-base">
                    {top3[1].nom}
                  </span>
                </div>
                <p className="mt-0.5 hidden truncate text-[11px] text-ink-soft sm:block">
                  {top3[1].parti}
                </p>
                <p className="nombre mt-1 text-base font-bold text-ink sm:text-xl">
                  {fmtNombre(top3[1].scoreGlobal, 1)}
                  <span className="text-[11px] font-medium text-ink-soft"> / 100</span>
                </p>
                {top3[1].perimetrePartiel && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
                    Périmètre partiel
                  </span>
                )}
              </div>
              <div className="flex h-11 items-center justify-center rounded-b-lg border border-line bg-neutre-soft sm:h-14">
                <span className="nombre text-lg font-extrabold text-ink-soft sm:text-2xl">2</span>
              </div>
            </>
          )}
        </div>

        {/* 1re marche (centre, la plus haute) */}
        <div className="flex flex-col">
          <div className="rounded-t-xl border-2 border-b-0 border-brand/50 bg-brand-soft/40 p-3 text-center sm:p-4">
            <div className="flex items-center justify-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: leader.couleurVar }}
              />
              <span className="truncate text-sm font-extrabold text-ink sm:text-lg">
                {leader.nom}
              </span>
            </div>
            <p className="mt-0.5 hidden truncate text-xs text-ink-soft sm:block">
              {leader.parti}
            </p>
            <p className="nombre mt-1 text-xl font-extrabold text-brand sm:text-3xl">
              {fmtNombre(leader.scoreGlobal, 1)}
              <span className="text-xs font-semibold text-ink-soft"> / 100</span>
            </p>
            {leader.perimetrePartiel && (
              <span className="mt-1 inline-flex items-center gap-1 rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
                Périmètre partiel
              </span>
            )}
          </div>
          <div className="flex h-16 items-center justify-center rounded-b-lg bg-brand text-on-brand sm:h-20">
            <span className="nombre text-2xl font-extrabold sm:text-3xl">1</span>
          </div>
        </div>

        {/* 3e marche (droite, la plus basse) */}
        <div className="flex flex-col">
          {top3[2] && (
            <>
              <div className="rounded-t-xl border border-b-0 border-line bg-surface-alt p-2 text-center sm:p-3">
                <div className="flex items-center justify-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: top3[2].couleurVar }}
                  />
                  <span className="truncate text-xs font-bold text-ink sm:text-sm">
                    {top3[2].nom}
                  </span>
                </div>
                <p className="mt-0.5 hidden truncate text-[11px] text-ink-soft sm:block">
                  {top3[2].parti}
                </p>
                <p className="nombre mt-1 text-sm font-bold text-ink sm:text-lg">
                  {fmtNombre(top3[2].scoreGlobal, 1)}
                  <span className="text-[11px] font-medium text-ink-soft"> / 100</span>
                </p>
                {top3[2].perimetrePartiel && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
                    Périmètre partiel
                  </span>
                )}
              </div>
              <div className="flex h-7 items-center justify-center rounded-b-lg border border-line bg-neutre-soft sm:h-9">
                <span className="nombre text-sm font-extrabold text-ink-soft sm:text-lg">3</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* CTAs : sélecteur 2 candidats du podium + Bulletin + Partage anonyme */}
      <div className="mt-4 space-y-3 border-t border-line pt-4">
        {top3.length >= 2 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-ink-soft">
              Comparer 2 candidats du podium :
            </span>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Choisir 2 candidats du podium à comparer">
              {top3.map((cand) => {
                const estSelectionne = selectionCompare.includes(cand.candidatId)
                return (
                  <button
                    key={cand.candidatId}
                    type="button"
                    aria-pressed={estSelectionne}
                    onClick={() =>
                      setSelectionCompare((prev) => basculerSelectionPodium(prev, cand.candidatId))
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      estSelectionne
                        ? 'border-brand bg-brand text-on-brand'
                        : 'border-line bg-surface-alt text-ink hover:border-brand/60'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/50"
                      style={{ backgroundColor: cand.couleurVar }}
                    />
                    <span className="nombre">#{cand.rang}</span>
                    <span>{cand.nomFamille}</span>
                  </button>
                )
              })}
            </div>

            {selectionCompare.length === 2 ? (
              <LienInterne
                href={hrefCompare}
                onNaviguer={onNaviguer}
                aria-label={`Comparer ${nomSel0} et ${nomSel1} sur Économie`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-1.5 text-xs font-bold text-on-brand transition-opacity hover:opacity-90"
              >
                <span>Comparer</span>
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </LienInterne>
            ) : (
              <span className="inline-flex items-center gap-2">
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-1.5 text-xs font-bold text-on-brand opacity-45"
                >
                  <span>Comparer</span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
                <span className="text-[11px] text-ink-soft">Sélectionnez 2 candidats</span>
              </span>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <LienInterne
            href={urlCandidat(leader.candidatId)}
            onNaviguer={onNaviguer}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-bold text-ink hover:border-brand/60 hover:bg-brand-soft/60"
          >
            <span>Bulletin de {leader.nomFamille}</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </LienInterne>
        </div>
      </div>

      <div className="mt-3">
        <BoutonPartageAnonyme resultat={resultat} />
      </div>
    </section>
  )
}
