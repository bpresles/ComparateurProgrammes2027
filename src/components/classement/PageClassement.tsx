import { useMemo } from 'react'
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Columns3,
  ExternalLink,
  Factory,
  GraduationCap,
  HeartPulse,
  Hourglass,
  Info,
  Landmark,
  Leaf,
  LineChart,
  Palette,
  Scale,
  Shield,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { CATEGORIES_PROGRAMMES } from '../../data/programmesThematiques'
import { SOURCES } from '../../data/sources'
import { fmtNombre, fmtPts } from '../../lib/format'
import { MentionPastille, TamponMention } from './TamponMention'
import {
  calculerClassement,
  CRITERES_CLASSEMENT,
  HORIZONS_CLASSEMENT,
  type CritereClassement,
  type CritereElementaire,
  type HorizonClassement,
  type LigneClassement,
} from '../../model/classement'
import {
  calculerClassementDomaine,
  calculerClassementGlobalDomaines,
  type DomaineClassement,
  type SousVueEconomieClassement,
} from '../../model/classementDomaines'
import type { ComparaisonComplete } from '../../model/comparateur'
import type { CategorieProgrammeId, IconeCategorieProgramme, ModeEvaluation } from '../../model/programmesTypes'
import type { CandidatId } from '../../model/types'

interface Props {
  comparaison: ComparaisonComplete
  domaine: DomaineClassement
  onChangerDomaine: (d: DomaineClassement) => void
  critere: SousVueEconomieClassement
  onChangerCritere: (c: SousVueEconomieClassement) => void
  horizon: HorizonClassement
  onChangerHorizon: (h: HorizonClassement) => void
  modeEvaluation: ModeEvaluation
  onChangerModeEvaluation: (m: ModeEvaluation) => void
  onOuvrirFiche: (id: CandidatId) => void
  onOuvrirAppreciation: (id: CandidatId) => void
  onVoirComparateur: () => void
  onVoirDomaineProgrammes: (categorieId: CategorieProgrammeId) => void
  onOuvrirMethode: () => void
}

const ICONES_CATEGORIES: Record<IconeCategorieProgramme, typeof Factory> = {
  Factory,
  Briefcase,
  Leaf,
  GraduationCap,
  HeartPulse,
  Hourglass,
  Scale,
  Landmark,
  Palette,
  Shield,
}

const ICONES_CRITERES_MACRO = {
  global: Award,
  croissance: TrendingUp,
  chomage: Users,
  deficit: Wallet,
  dette: Landmark,
} as const

const CRITERES_MACRO_DETAIL: readonly {
  id: CritereElementaire
  label: string
  format: (v: number) => string
}[] = [
  { id: 'croissance', label: 'Croissance', format: (v) => `${fmtNombre(v, 2, true)}\u00A0%/an` },
  { id: 'chomage', label: 'Chômage BIT', format: (v) => `${fmtNombre(v, 1)}\u00A0%` },
  { id: 'deficit', label: 'Déficit public', format: (v) => `${fmtNombre(v, 1)}\u00A0%` },
  { id: 'dette', label: 'Dette publique', format: (v) => `${fmtNombre(v, 1)}\u00A0%` },
]

function formaterRang(rang: number): string {
  return rang === 1 ? '1er' : `${rang}e`
}

function formaterValeurMacro(critere: CritereClassement, valeur: number): string {
  switch (critere) {
    case 'global':
      return `${fmtNombre(valeur, 0)}\u00A0/\u00A0100`
    case 'croissance':
      return `${fmtNombre(valeur, 2, true)}\u00A0%/an`
    case 'chomage':
    case 'deficit':
    case 'dette':
      return `${fmtNombre(valeur, 1)}\u00A0%`
  }
}

function formaterEcartMacro(critere: CritereClassement, ecart: number): string {
  if (critere === 'global') {
    return `${fmtPts(ecart, 0, true)} vs sans réforme`
  }
  if (critere === 'croissance') {
    return `${fmtPts(ecart, 2, true)}/an vs sans réforme`
  }
  return `${fmtPts(ecart, 1, true)} vs sans réforme`
}

function BadgeRang({ rang }: { rang: number }) {
  return (
    <span
      className={`nombre mt-0.5 inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-lg text-base font-extrabold ${
        rang === 1 ? 'bg-brand text-on-brand' : 'border border-line bg-surface-alt text-ink'
      }`}
      aria-label={`Rang ${formaterRang(rang)}`}
    >
      {formaterRang(rang)}
    </span>
  )
}

function CarteLigneMacro({
  ligne,
  critere,
  detailMetriques,
  onOuvrirFiche,
  onOuvrirAppreciation,
}: {
  ligne: LigneClassement
  critere: CritereClassement
  detailMetriques: Record<CritereElementaire, string>
  onOuvrirFiche: (id: CandidatId) => void
  onOuvrirAppreciation: (id: CandidatId) => void
}) {
  const estRef = ligne.estReference
  const largeurBarre = Math.max(4, Math.min(100, ligne.scoreVisuel))

  return (
    <li
      className={`rounded-xl border p-4 transition-colors sm:p-5 ${
        estRef
          ? 'border-dashed border-line bg-surface-alt/75'
          : 'border-line bg-surface shadow-xs'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          {estRef ? (
            <span className="mt-0.5 inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-line bg-surface px-2.5 text-xs font-bold uppercase tracking-wide text-ink-soft">
              Repère
            </span>
          ) : (
            <BadgeRang rang={ligne.rang!} />
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: ligne.couleurVar }}
              />
              <h3 className="text-base font-extrabold text-ink sm:text-lg">{ligne.nom}</h3>
              {!estRef && (
                <>
                <button
                  type="button"
                  onClick={() => onOuvrirFiche(ligne.id as CandidatId)}
                  className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                >
                  <span>Fiche chiffrée</span>
                  <ArrowRight aria-hidden="true" className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onOuvrirAppreciation(ligne.id as CandidatId)}
                  className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                >
                  <span>Appréciation</span>
                  <ArrowRight aria-hidden="true" className="h-3 w-3" />
                </button>
                </>
              )}
            </div>
            <p className="mt-0.5 text-xs text-ink-soft">{ligne.parti}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 text-right">
          {critere === 'global' && <TamponMention noteSur100={ligne.valeurPrincipale} />}
          <div>
            {critere === 'global' ? (
              <>
                <div className="nombre text-xl font-extrabold text-ink sm:text-2xl">
                  {fmtNombre(ligne.valeurPrincipale / 5, 1)}&nbsp;/&nbsp;20
                </div>
                <div className="nombre mt-0.5 text-xs font-semibold text-ink-soft">
                  {fmtNombre(ligne.valeurPrincipale, 1)}&nbsp;/&nbsp;100
                </div>
              </>
            ) : (
              <div className="nombre text-xl font-extrabold text-ink sm:text-2xl">
                {formaterValeurMacro(critere, ligne.valeurPrincipale)}
              </div>
            )}
            <div className="mt-1 text-xs font-medium text-ink-soft">
              {estRef ? (
                <span>Trajectoire de référence</span>
              ) : (
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 font-semibold ${
                    ligne.meilleurQueBaseline === true
                      ? 'bg-info-soft text-info'
                      : ligne.meilleurQueBaseline === false
                        ? 'bg-attention-soft text-attention'
                        : 'bg-neutre-soft text-ink-soft'
                  }`}
                >
                  {formaterEcartMacro(critere, ligne.ecartBaseline)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3.5" aria-hidden="true">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${largeurBarre}%`,
              backgroundColor: ligne.couleurVar,
              opacity: estRef ? 0.65 : 1,
            }}
          />
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CRITERES_MACRO_DETAIL.map((item) => {
          const actif = critere === item.id
          const valeur = ligne.metriques[item.id]
          const sousScore = ligne.sousScores[item.id]
          return (
            <div
              key={item.id}
              className={`rounded-lg border px-2.5 py-2 ${
                actif ? 'border-brand bg-brand-soft/60' : 'border-line/70 bg-surface-alt/60'
              }`}
            >
              <div className="text-[11px] font-semibold text-ink-soft">
                {detailMetriques[item.id]}
              </div>
              <div className="mt-0.5 flex items-baseline justify-between gap-1">
                <span className="nombre text-sm font-bold text-ink">{item.format(valeur)}</span>
                {critere === 'global' && (
                  <span className="nombre text-[11px] font-semibold text-ink-soft">
                    {fmtNombre(sousScore, 0)}/100
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </li>
  )
}

export function PageClassement({
  comparaison,
  domaine,
  onChangerDomaine,
  critere,
  onChangerCritere,
  horizon,
  onChangerHorizon,
  modeEvaluation,
  onChangerModeEvaluation,
  onOuvrirFiche,
  onOuvrirAppreciation,
  onVoirComparateur,
  onVoirDomaineProgrammes,
  onOuvrirMethode,
}: Props) {
  const estVueMacro = domaine === 'economie' && critere !== 'programme'
  const critereMacroActif: CritereClassement | null =
    domaine === 'economie' && critere !== 'programme' ? critere : null

  const classementGlobal = useMemo(
    () =>
      domaine === 'global-domaines'
        ? calculerClassementGlobalDomaines(comparaison, modeEvaluation)
        : null,
    [comparaison, domaine, modeEvaluation],
  )

  const classementDomaine = useMemo(
    () =>
      domaine !== 'global-domaines' && !estVueMacro
        ? calculerClassementDomaine(comparaison, domaine, modeEvaluation)
        : null,
    [comparaison, domaine, estVueMacro, modeEvaluation],
  )

  const classementMacro = useMemo(
    () => (critereMacroActif ? calculerClassement(comparaison, critereMacroActif, horizon) : null),
    [comparaison, critereMacroActif, horizon],
  )

  return (
    <div className="space-y-5">
      {/* Barre de sélection du domaine (identique au comparateur de programmes + Global) */}
      <section
        aria-label="Choix du domaine de classement"
        className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-ink sm:text-xl">
              Classement des programmes
            </h2>
            <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">
              Classement par défaut selon l’<strong className="text-ink">impact sur le fond (/100)</strong>, avec la <strong className="text-ink">qualité formelle (/100)</strong> affichée en parallèle et bascule dédiée. L’onglet « Économie » intègre les indicateurs macro-économiques 2026–2035.
            </p>
          </div>

          {!estVueMacro ? (
            <div
              role="group"
              aria-label="Mode de classement : Impact sur le fond ou Qualité formelle"
              className="inline-flex flex-wrap rounded-lg border border-line bg-surface-alt p-0.5"
            >
              {(
                [
                  { id: 'fond', label: 'Impact sur le fond' },
                  { id: 'forme', label: 'Qualité formelle' },
                ] as const
              ).map((opt) => {
                const actif = modeEvaluation === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => onChangerModeEvaluation(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors sm:px-3 sm:text-sm ${
                      actif
                        ? 'bg-brand text-on-brand'
                        : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          ) : (
            <div
              role="group"
              aria-label="Choisir la période de classement macro-économique"
              className="inline-flex flex-wrap rounded-lg border border-line bg-surface-alt p-0.5"
            >
              {HORIZONS_CLASSEMENT.map((h) => {
                const actif = h.id === horizon
                return (
                  <button
                    key={String(h.id)}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => onChangerHorizon(h.id)}
                    className={`nombre rounded-md px-2.5 py-1 text-xs font-semibold transition-colors sm:px-3 sm:text-sm ${
                      actif
                        ? 'bg-brand text-on-brand'
                        : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
                    }`}
                  >
                    {h.labelCourt}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Sélecteur de domaine (ligne 1) */}
        <div
          role="radiogroup"
          aria-label="Domaine de classement"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={domaine === 'global-domaines'}
            onClick={() => onChangerDomaine('global-domaines')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
              domaine === 'global-domaines'
                ? 'border-brand bg-brand text-on-brand shadow-xs'
                : 'border-line bg-surface-alt text-ink hover:border-brand/50 hover:bg-brand-soft hover:text-brand'
            }`}
          >
            <Award aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Global</span>
          </button>

          {CATEGORIES_PROGRAMMES.map((cat) => {
            const actif = domaine === cat.id
            const Icone = ICONES_CATEGORIES[cat.icone]
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={actif}
                onClick={() => onChangerDomaine(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                  actif
                    ? 'border-brand bg-brand text-on-brand shadow-xs'
                    : 'border-line bg-surface-alt text-ink hover:border-brand/50 hover:bg-brand-soft hover:text-brand'
                }`}
              >
                <Icone aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{cat.label}</span>
              </button>
            )
          })}
        </div>

        {/* Deuxième ligne quand Économie est sélectionnée : Note programme + indicateurs macro-économiques */}
        {domaine === 'economie' && (
          <div
            role="radiogroup"
            aria-label="Sous-critères Économie et macro-économie"
            className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3"
          >
            <button
              type="button"
              role="radio"
              aria-checked={critere === 'programme'}
              onClick={() => onChangerCritere('programme')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                critere === 'programme'
                  ? 'border-brand bg-brand-soft text-brand shadow-2xs'
                  : 'border-line bg-surface-alt text-ink-soft hover:border-brand/50 hover:text-ink'
              }`}
            >
              <Columns3 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Note programme (15 axes)</span>
            </button>

            <span
              aria-hidden="true"
              className="hidden h-5 w-px bg-line sm:inline-block"
            />
            <span className="text-xs font-semibold text-ink-soft">
              Indicateurs macro-économiques :
            </span>

            {CRITERES_CLASSEMENT.map((c) => {
              const actif = c.id === critere
              const Icone = ICONES_CRITERES_MACRO[c.id]
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={actif}
                  onClick={() => onChangerCritere(c.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    actif
                      ? 'border-brand bg-brand-soft text-brand shadow-2xs'
                      : 'border-line bg-surface-alt text-ink-soft hover:border-brand/50 hover:text-ink'
                  }`}
                >
                  <Icone aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{c.label}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* Bandeau descriptif + référentiels */}
        {domaine === 'global-domaines' && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-alt px-3.5 py-2.5 text-xs text-ink-soft sm:text-sm">
            <span>
              <strong className="text-ink">Global (10 domaines) :</strong> moyenne exacte à parts
              égales (10&nbsp;% chacun) des notes objectives obtenues dans les 10 catégories du
              comparateur de programmes.
            </span>
            <span className="shrink-0 font-semibold text-brand">
              Moyenne la plus élevée en premier
            </span>
          </div>
        )}

        {classementDomaine && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-alt px-3.5 py-2.5 text-xs text-ink-soft sm:text-sm">
            <span>
              <strong className="text-ink">{classementDomaine.rubrique.label} :</strong>{' '}
              {classementDomaine.rubrique.description}
            </span>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold text-ink-soft">Référentiels :</span>
              {classementDomaine.rubrique.referentielsInstitutionnels.map((refId) => {
                const s = SOURCES[refId]
                return (
                  <a
                    key={refId}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${s.auteur} — ${s.titre}`}
                    className="inline-flex items-center gap-0.5 rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold text-brand hover:bg-brand-soft"
                  >
                    <span>{s.auteur.split('(')[0].split('/')[0].trim()}</span>
                    <ExternalLink aria-hidden="true" className="h-2.5 w-2.5" />
                  </a>
                )
              })}
            </div>
          </div>
        )}

        {classementMacro && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-alt px-3.5 py-2.5 text-xs text-ink-soft sm:text-sm">
            <span>
              <strong className="text-ink">{classementMacro.metaCritere.label}</strong> (
              {classementMacro.metaHorizon.label}) : {classementMacro.metaCritere.description}
            </span>
            <span className="shrink-0 font-semibold text-brand">
              {classementMacro.metaCritere.directionTexte}
            </span>
          </div>
        )}
      </section>

      {/* Liste classée — Mode Global (moyenne des 10 domaines) */}
      {classementGlobal && (
        <section aria-label="Classement global sur les 10 domaines">
          <ol className="space-y-3">
            {classementGlobal.lignes.map((ligne) => (
              <li
                key={ligne.id}
                className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <BadgeRang rang={ligne.rang} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="inline-block h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: ligne.couleurVar }}
                        />
                        <h3 className="text-base font-extrabold text-ink sm:text-lg">
                          {ligne.nom}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onOuvrirFiche(ligne.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <span>Fiche chiffrée</span>
                          <ArrowRight aria-hidden="true" className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOuvrirAppreciation(ligne.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <span>Appréciation</span>
                          <ArrowRight aria-hidden="true" className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-soft">{ligne.parti}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 text-right">
                    <div className="flex items-center gap-3">
                      <TamponMention noteSur100={ligne.scoreExact} />
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                          {modeEvaluation === 'fond' ? 'Impact fond (principal)' : 'Qualité formelle (principal)'}
                        </div>
                        <div className="nombre text-xl font-extrabold text-ink sm:text-2xl">
                          {fmtNombre(ligne.scoreExact / 5, 1)}&nbsp;/&nbsp;20
                        </div>
                        <div className="nombre mt-0.5 text-[11px] font-semibold text-ink-soft">
                          {fmtNombre(ligne.scoreExact, 1)}&nbsp;/&nbsp;100
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg border border-line bg-surface-alt px-2.5 py-1">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
                        {modeEvaluation === 'fond' ? 'Qualité formelle' : 'Impact fond'}
                      </div>
                      <div className="nombre text-sm font-bold text-ink-soft">
                        {fmtNombre(
                          (modeEvaluation === 'fond' ? ligne.scoreFormeExact : ligne.scoreFondExact) / 5,
                          1,
                        )}
                        &nbsp;/&nbsp;20
                      </div>
                      <div className="nombre text-[10px] font-medium text-ink-soft">
                        {fmtNombre(
                          modeEvaluation === 'fond' ? ligne.scoreFormeExact : ligne.scoreFondExact,
                          1,
                        )}
                        &nbsp;/&nbsp;100
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5" aria-hidden="true">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(4, Math.min(100, ligne.scoreExact))}%`,
                        backgroundColor: ligne.couleurVar,
                      }}
                    />
                  </div>
                </div>

                {/* Détail cliquable des 10 domaines */}
                <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {CATEGORIES_PROGRAMMES.map((cat) => {
                    const ev = ligne.parCategorie[cat.id]
                    const notePrimaire =
                      modeEvaluation === 'fond'
                        ? ev.evaluationFond.noteFinale
                        : ev.evaluationFormelle.noteFinale
                    const noteSecondaire =
                      modeEvaluation === 'fond'
                        ? ev.evaluationFormelle.noteFinale
                        : ev.evaluationFond.noteFinale
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          if (cat.id === 'economie') {
                            onChangerCritere('programme')
                          }
                          onChangerDomaine(cat.id)
                        }}
                        className="@container flex items-baseline justify-between gap-1.5 rounded-lg border border-line/70 bg-surface-alt/60 px-2.5 py-1.5 text-left transition-colors hover:border-brand/60 hover:bg-brand-soft/40"
                      >
                        <span className="truncate text-[11px] font-semibold text-ink-soft">
                          {cat.labelCourt}
                        </span>
                        <MentionPastille noteSur100={notePrimaire} />
                        <span className="nombre shrink-0 text-xs font-bold text-ink">
                          {notePrimaire}
                          <span className="ml-1 text-[10px] font-normal text-ink-soft">
                            ({noteSecondaire})
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Liste classée — Mode Domaine thématique (1 des 10 catégories) */}
      {classementDomaine && (
        <section aria-label={`Classement pour le domaine ${classementDomaine.rubrique.label}`}>
          <ol className="space-y-3">
            {classementDomaine.lignes.map((ligne) => (
              <li
                key={ligne.id}
                className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <BadgeRang rang={ligne.rang} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="inline-block h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: ligne.couleurVar }}
                        />
                        <h3 className="text-base font-extrabold text-ink sm:text-lg">
                          {ligne.nom}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onVoirDomaineProgrammes(classementDomaine.domaine)}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <Columns3 aria-hidden="true" className="h-3 w-3" />
                          <span>Voir les 15 mesures</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOuvrirFiche(ligne.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-brand-soft hover:text-brand"
                        >
                          <span>Fiche chiffrée</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOuvrirAppreciation(ligne.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <span>Appréciation</span>
                          <ArrowRight aria-hidden="true" className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {ligne.parti} · {ligne.evaluation.ratios.axesDocumentes}/15 axes documentés
                        · {ligne.evaluation.ratios.axesChiffres} chiffrés
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 text-right">
                    <div className="flex items-center gap-3">
                      <TamponMention noteSur100={ligne.scoreExact} />
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                          {modeEvaluation === 'fond' ? 'Impact fond' : 'Qualité formelle'}
                        </div>
                        <div className="nombre text-xl font-extrabold text-ink sm:text-2xl">
                          {fmtNombre(ligne.scoreExact / 5, 1)}&nbsp;/&nbsp;20
                        </div>
                        <div className="nombre mt-0.5 text-[11px] font-semibold text-ink-soft">
                          {fmtNombre(ligne.scoreExact, 1)}&nbsp;/&nbsp;100
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg border border-line bg-surface-alt px-2.5 py-1">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
                        {modeEvaluation === 'fond' ? 'Qualité formelle' : 'Impact fond'}
                      </div>
                      <div className="nombre text-sm font-bold text-ink-soft">
                        {fmtNombre(
                          (modeEvaluation === 'fond'
                            ? ligne.evaluation.evaluationFormelle.sommeExacte
                            : ligne.evaluation.evaluationFond.sommeExacte) / 5,
                          1,
                        )}
                        &nbsp;/&nbsp;20
                      </div>
                      <div className="nombre text-[10px] font-medium text-ink-soft">
                        {fmtNombre(
                          modeEvaluation === 'fond'
                            ? ligne.evaluation.evaluationFormelle.sommeExacte
                            : ligne.evaluation.evaluationFond.sommeExacte,
                          1,
                        )}
                        &nbsp;/&nbsp;100
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5" aria-hidden="true">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(4, Math.min(100, ligne.scoreExact))}%`,
                        backgroundColor: ligne.couleurVar,
                      }}
                    />
                  </div>
                </div>

                {/* Détail des 4 dimensions de fond ou des 3 piliers formels */}
                {modeEvaluation === 'fond' ? (
                  <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {ligne.evaluation.evaluationFond.dimensions.map((dim) => (
                      <div
                        key={dim.dimensionId}
                        className="rounded-lg border border-line/70 bg-surface-alt/60 px-2.5 py-2"
                      >
                        <div className="flex items-baseline justify-between gap-1.5">
                          <span className="text-[11px] font-semibold text-ink-soft">
                            {dim.code} — {dim.libelle}
                          </span>
                          <span className="nombre shrink-0 text-xs font-bold text-ink">
                            {fmtNombre(dim.score, 1)}/{dim.max}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-soft">
                          {dim.penaliteInactionAppliquee
                            ? 'Légère pénalité d’inaction (−10 %) : aucun axe documenté.'
                            : dim.ancrageEmpirique}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {ligne.evaluation.evaluationFormelle.piliers.map((pilier) => (
                      <div
                        key={pilier.id}
                        className="rounded-lg border border-line/70 bg-surface-alt/60 px-2.5 py-2"
                      >
                        <div className="flex items-baseline justify-between gap-1.5">
                          <span className="text-[11px] font-semibold text-ink-soft">
                            {pilier.id} — {pilier.titre}
                          </span>
                          <span className="nombre shrink-0 text-xs font-bold text-ink">
                            {fmtNombre(pilier.score, 1)}/{pilier.max}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-soft">
                          {pilier.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Liste classée — Mode Macro-économie (sous Économie, trajectoires 2026–2035) */}
      {classementMacro && critereMacroActif && (
        <section aria-label={`Résultats du classement par ${classementMacro.metaCritere.label}`}>
          <ol className="space-y-3">
            {classementMacro.lignes.map((ligne) => (
              <CarteLigneMacro
                key={ligne.id}
                ligne={ligne}
                critere={critereMacroActif}
                detailMetriques={classementMacro.metaHorizon.detailMetriques}
                onOuvrirFiche={onOuvrirFiche}
                onOuvrirAppreciation={onOuvrirAppreciation}
              />
            ))}
          </ol>
        </section>
      )}

      {/* Note de transparence et raccourcis */}
      <section
        aria-label="Comment lire ce classement"
        className="rounded-xl border border-line bg-surface p-4 text-xs leading-relaxed text-ink-soft shadow-xs sm:p-5 sm:text-sm"
      >
        <div className="flex items-start gap-2.5">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          <div className="space-y-2">
            <p>
              <strong className="text-ink">
                Un classement dissociant Impact sur le fond (/100) et Qualité formelle (/100) :
              </strong>{' '}
              l’onglet « Global » calcule la moyenne exacte à parts égales (10&nbsp;% chacun) des notes obtenues dans les 10 domaines. Par défaut, le classement reflète l’<strong className="text-ink">Impact sur le fond</strong> (cohérence macroéconomique simulée 2026–2035 pour Économie, Emploi, Retraite et Finances publiques, et bilan empirique pondéré des mesures et de l’inaction sur les 4 dimensions de chaque secteur). La bascule <strong className="text-ink">Qualité formelle</strong> permet à tout moment de reclasser les programmes selon leur degré de précision, chiffrage et faisabilité (F1/F2/F3), tout en conservant les deux notes visibles côte à côte.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  onVoirDomaineProgrammes(
                    classementDomaine ? classementDomaine.domaine : 'economie',
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <Columns3 aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Comparer les mesures en colonnes</span>
              </button>
              <button
                type="button"
                onClick={onVoirComparateur}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <LineChart aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Explorer les courbes 2026–2035</span>
              </button>
              <button
                type="button"
                onClick={onOuvrirMethode}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Consulter la méthode et les sources</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
