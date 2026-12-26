import { useMemo } from 'react'
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Columns3,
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
  Globe,
  Map,
  House,
  Baby,
  Stamp,
  Gavel,
  ShieldAlert,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import {
  CATEGORIES_PROGRAMMES,
  LIBELLE_AXES_PAR_RUBRIQUE,
  LIBELLE_POIDS_DOMAINE,
  NB_CATEGORIES,
  CATEGORIES_PROGRAMMES_PAR_ID,
} from '../../data/programmesThematiques'
import { SOURCES } from '../../data/sources'
import { fmtNombre, fmtPts, largeurBarreNote } from '../../lib/format'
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
import type { IconeCategorieProgramme, ModeEvaluation } from '../../model/programmesTypes'
import type { CandidatId } from '../../model/types'
import {
  urlCandidat,
  urlCategorieProgramme,
  urlClassement,
  urlClassementDomaine,
  urlClassementMacro,
  urlComparateur,
  urlMethode,
} from '../../seo/routes'
import { LienInterne } from '../ui/LienInterne'
import { IconeLienExterne } from '../ui/IconeLienExterne'
import { MentionHorsRepere } from '../ui/MentionHorsRepere'
import { MentionPastille, TamponMention } from './TamponMention'

interface Props {
  comparaison: ComparaisonComplete
  domaine: DomaineClassement
  critere: SousVueEconomieClassement
  horizon: HorizonClassement
  onChangerHorizon: (h: HorizonClassement) => void
  modeEvaluation: ModeEvaluation
  onChangerModeEvaluation: (m: ModeEvaluation) => void
  onOuvrirFiche: (id: CandidatId) => void
  onNaviguer: (href: string) => void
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
  Globe,
  Map,
  House,
  Baby,
  Stamp,
  Gavel,
  ShieldAlert,
  Users,
}

const ICONES_CRITERES_MACRO = {
  global: Award,
  croissance: TrendingUp,
  chomage: Users,
  deficit: Wallet,
  dette: Landmark,
  gini: Scale,
  pauvrete: HeartPulse,
  pouvoirAchat: TrendingUp,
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
  { id: 'gini', label: 'Gini', format: (v) => fmtNombre(v, 3) },
  { id: 'pauvrete', label: 'Pauvreté relative', format: (v) => `${fmtNombre(v, 1)}\u00A0%` },
  { id: 'pouvoirAchat', label: 'Pouvoir d’achat', format: (v) => `${fmtNombre(v, 1)}\u00A0base 100` },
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
    case 'pauvrete':
      return `${fmtNombre(valeur, 1)}\u00A0%`
    case 'gini':
      return fmtNombre(valeur, 3)
    case 'pouvoirAchat':
      return `${fmtNombre(valeur, 1)}\u00A0base 100`
  }
}

function formaterEcartMacro(critere: CritereClassement, ecart: number): string {
  if (critere === 'global') {
    return `${fmtPts(ecart, 0, true)} vs sans réforme`
  }
  if (critere === 'croissance') {
    return `${fmtPts(ecart, 2, true)}/an vs sans réforme`
  }
  if (critere === 'gini') {
    return `${fmtNombre(ecart, 3, true)} vs sans réforme`
  }
  if (critere === 'pouvoirAchat') {
    return `${fmtPts(ecart, 1, true)} d’indice vs sans réforme`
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

/** Valeur d’un critère et, au classement global, sa sous-note. */
function TuileCritere({
  libelle,
  valeur,
  sousScore,
  actif,
}: {
  libelle: string
  valeur: string
  sousScore: number | null
  actif: boolean
}) {
  return (
    <div
      className={`rounded-lg border px-2.5 py-2 ${
        actif ? 'border-brand bg-brand-soft/60' : 'border-line/70 bg-surface-alt/60'
      }`}
    >
      <div className="text-[11px] font-semibold text-ink-soft">{libelle}</div>
      <div className="mt-0.5 flex items-baseline justify-between gap-1">
        <span className="nombre text-sm font-bold text-ink">{valeur}</span>
        {sousScore !== null && (
          <span className="nombre text-[11px] font-semibold text-ink-soft">
            {fmtNombre(sousScore, 0)}/100
          </span>
        )}
      </div>
      {sousScore !== null && <MentionHorsRepere note={sousScore} />}
    </div>
  )
}

function CarteLigneMacro({
  ligne,
  critere,
  detailMetriques,
  onOuvrirFiche,
  onNaviguer,
}: {
  ligne: LigneClassement
  critere: CritereClassement
  detailMetriques: Record<CritereElementaire, string>
  onOuvrirFiche: (id: CandidatId) => void
  onNaviguer: (href: string) => void
}) {
  const estRef = ligne.estReference
  const largeurBarre = largeurBarreNote(ligne.scoreVisuel)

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
                  <LienInterne
                    href={urlCandidat(ligne.id as CandidatId)}
                    onNaviguer={onNaviguer}
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                  >
                    <span>Appréciation</span>
                    <ArrowRight aria-hidden="true" className="h-3 w-3" />
                  </LienInterne>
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

      <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7">
        {CRITERES_MACRO_DETAIL.map((item) => (
          <TuileCritere
            key={item.id}
            libelle={detailMetriques[item.id]}
            valeur={item.format(ligne.metriques[item.id])}
            sousScore={critere === 'global' ? ligne.sousScores[item.id] : null}
            actif={critere === item.id}
          />
        ))}
      </div>
    </li>
  )
}

export function PageClassement({
  comparaison,
  domaine,
  critere,
  horizon,
  onChangerHorizon,
  modeEvaluation,
  onChangerModeEvaluation,
  onOuvrirFiche,
  onNaviguer,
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

  const titreH1 = classementMacro
    ? `Classement macro-économique 2027 : ${classementMacro.metaCritere.label}`
    : classementDomaine
      ? `Classement des programmes 2027 : ${classementDomaine.rubrique.label}`
      : 'Classement des programmes — Présidentielle 2027'

  return (
    <div className="space-y-5">
      {/* Barre de sélection du domaine (identique au comparateur de programmes + Global) */}
      <section
        aria-label="Choix du domaine de classement"
        className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-extrabold text-ink sm:text-xl">{titreH1}</h1>
            <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">
              Classement par défaut selon l’<strong className="text-ink">impact sur le fond (/100)</strong>, avec la <strong className="text-ink">qualité formelle (/100)</strong> affichée en parallèle et bascule dédiée. L’onglet « Économie » intègre les sept indicateurs macro-économiques et distributionnels 2026–2035, y compris dans le score Global et l’Impact sur le fond.
            </p>
          </div>

        {domaine === 'economie' && (
          <p className="mt-2 rounded-lg bg-surface-alt px-3 py-2 text-xs leading-relaxed text-ink-soft">
            Gini, pauvreté relative et pouvoir d’achat médian sont des estimations conditionnelles du module distributionnel simplifié (nowcast ERFS 2024 pour 2026), pas des mesures officielles. Leurs échelles de notation sont des conventions affichées dans le détail.
          </p>
        )}

        {estVueMacro && (
          <p className="mt-2 rounded-lg bg-surface-alt px-3 py-2 text-xs leading-relaxed text-ink-soft">
            Les notes 0 et 100 sont des repères, pas des limites : au-delà, une note peut être négative. Une aide ciblée sur les ménages modestes peut relever la note globale même financée par la dette.{' '}
            <LienInterne href={urlMethode()} onNaviguer={onNaviguer} className="font-semibold text-brand underline">
              Voir la méthode
            </LienInterne>
          </p>
        )}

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
        <nav
          aria-label="Domaine de classement"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          <LienInterne
            href={urlClassement()}
            aria-current={domaine === 'global-domaines' ? 'page' : undefined}
            onNaviguer={onNaviguer}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
              domaine === 'global-domaines'
                ? 'border-brand bg-brand text-on-brand shadow-xs'
                : 'border-line bg-surface-alt text-ink hover:border-brand/50 hover:bg-brand-soft hover:text-brand'
            }`}
          >
            <Award aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Global</span>
          </LienInterne>

          {CATEGORIES_PROGRAMMES.map((cat) => {
            const actif = domaine === cat.id
            const Icone = ICONES_CATEGORIES[cat.icone]
            return (
              <LienInterne
                key={cat.id}
                href={urlClassementDomaine(cat.id)}
                aria-current={actif ? 'page' : undefined}
                onNaviguer={onNaviguer}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                  actif
                    ? 'border-brand bg-brand text-on-brand shadow-xs'
                    : 'border-line bg-surface-alt text-ink hover:border-brand/50 hover:bg-brand-soft hover:text-brand'
                }`}
              >
                <Icone aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{cat.label}</span>
              </LienInterne>
            )
          })}
        </nav>

        {/* Deuxième ligne quand Économie est sélectionnée : Note programme + indicateurs macro-économiques */}
        {domaine === 'economie' && (
          <nav
            aria-label="Sous-critères Économie et macro-économie"
            className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3"
          >
            <LienInterne
              href={urlClassementDomaine('economie')}
              aria-current={critere === 'programme' ? 'page' : undefined}
              onNaviguer={onNaviguer}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                critere === 'programme'
                  ? 'border-brand bg-brand-soft text-brand shadow-2xs'
                  : 'border-line bg-surface-alt text-ink-soft hover:border-brand/50 hover:text-ink'
              }`}
            >
              <Columns3 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Note programme ({LIBELLE_AXES_PAR_RUBRIQUE} axes)</span>
            </LienInterne>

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
                <LienInterne
                  key={c.id}
                  href={urlClassementMacro(c.id)}
                  aria-current={actif ? 'page' : undefined}
                  onNaviguer={onNaviguer}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    actif
                      ? 'border-brand bg-brand-soft text-brand shadow-2xs'
                      : 'border-line bg-surface-alt text-ink-soft hover:border-brand/50 hover:text-ink'
                  }`}
                >
                  <Icone aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{c.label}</span>
                </LienInterne>
              )
            })}
          </nav>
        )}

        {/* Bandeau descriptif + référentiels */}
        {domaine === 'global-domaines' && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-alt px-3.5 py-2.5 text-xs text-ink-soft sm:text-sm">
            <span>
              <strong className="text-ink">Global ({NB_CATEGORIES} domaines) :</strong> moyenne exacte à parts
              égales ({LIBELLE_POIDS_DOMAINE}&nbsp;% chacun) des notes objectives obtenues dans les {NB_CATEGORIES} catégories du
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
                    <IconeLienExterne className="h-2.5 w-2.5" />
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
            <span className="min-w-0 font-semibold text-brand sm:shrink-0">
              {classementMacro.metaCritere.directionTexte}
            </span>
          </div>
        )}
      </section>

      {/* Liste classée — Mode Global (moyenne des domaines) */}
      {classementGlobal && (
        <section aria-label={`Classement global sur les ${NB_CATEGORIES} domaines`}>
          <h2 className="sr-only">Classement global sur les {NB_CATEGORIES} domaines</h2>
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
                        <LienInterne
                          href={urlCandidat(ligne.id)}
                          onNaviguer={onNaviguer}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <span>Appréciation</span>
                          <ArrowRight aria-hidden="true" className="h-3 w-3" />
                        </LienInterne>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-soft">{ligne.parti}</p>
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
                  </div>
                </div>

                <div className="mt-3.5" aria-hidden="true">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${largeurBarreNote(ligne.scoreExact)}%`,
                        backgroundColor: ligne.couleurVar,
                      }}
                    />
                  </div>
                </div>

                {/* Détail cliquable des domaines */}
                <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {CATEGORIES_PROGRAMMES.map((cat) => {
                    const ev = ligne.parCategorie[cat.id]
                    const notePrimaire =
                      modeEvaluation === 'fond'
                        ? ev.evaluationFond.sommeExacte
                        : ev.evaluationFormelle.sommeExacte
                    return (
                      <LienInterne
                        key={cat.id}
                        href={urlClassementDomaine(cat.id)}
                        onNaviguer={onNaviguer}
                        className="@container flex items-baseline justify-between gap-1.5 rounded-lg border border-line/70 bg-surface-alt/60 px-2.5 py-1.5 text-left transition-colors hover:border-brand/60 hover:bg-brand-soft/40"
                      >
                        <span className="truncate text-[11px] font-semibold text-ink-soft">
                          {cat.labelCourt}
                        </span>
                        <MentionPastille noteSur100={notePrimaire} />
                        <span className="nombre shrink-0 text-xs font-bold text-ink">
                          {fmtNombre(notePrimaire, 1)}
                        </span>
                      </LienInterne>
                    )
                  })}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Liste classée — Mode Domaine thématique (une catégorie) */}
      {classementDomaine && (
        <section aria-label={`Classement pour le domaine ${classementDomaine.rubrique.label}`}>
          <h2 className="sr-only">
            Classement pour le domaine {classementDomaine.rubrique.label}
          </h2>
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
                        <LienInterne
                          href={urlCategorieProgramme(classementDomaine.domaine)}
                          onNaviguer={onNaviguer}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <Columns3 aria-hidden="true" className="h-3 w-3" />
                          <span>Voir les {CATEGORIES_PROGRAMMES_PAR_ID[classementDomaine.domaine].axes.length} mesures</span>
                        </LienInterne>
                        <button
                          type="button"
                          onClick={() => onOuvrirFiche(ligne.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-brand-soft hover:text-brand"
                        >
                          <span>Fiche chiffrée</span>
                        </button>
                        <LienInterne
                          href={urlCandidat(ligne.id)}
                          onNaviguer={onNaviguer}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <span>Appréciation</span>
                          <ArrowRight aria-hidden="true" className="h-3 w-3" />
                        </LienInterne>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {ligne.parti} · {ligne.evaluation.ratios.axesDocumentes}/{CATEGORIES_PROGRAMMES_PAR_ID[ligne.evaluation.categorieId].axes.length} axes documentés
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
                  </div>
                </div>

                <div className="mt-3.5" aria-hidden="true">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${largeurBarreNote(ligne.scoreExact)}%`,
                        backgroundColor: ligne.couleurVar,
                      }}
                    />
                  </div>
                </div>

                {/* Détail des dimensions de fond ou des 3 piliers formels */}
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
                        <MentionHorsRepere note={dim.score} max={dim.max} />
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-soft">
                          {dim.penaliteInactionAppliquee
                            ? 'Pénalité d’inaction (−10 %) : statu quo assumé.'
                            : dim.statutCouverture === 'non-publie' && !dim.detailMacro
                              ? 'Volet non encore publié : neutre sur le fond (50 %), sanctionné en Qualité formelle.'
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
          <h2 className="sr-only">
            Résultats du classement par {classementMacro.metaCritere.label}
          </h2>
          <ol className="space-y-3">
            {classementMacro.lignes.map((ligne) => (
              <CarteLigneMacro
                key={ligne.id}
                ligne={ligne}
                critere={critereMacroActif}
                detailMetriques={classementMacro.metaHorizon.detailMetriques}
                onOuvrirFiche={onOuvrirFiche}
                onNaviguer={onNaviguer}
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
              l’onglet « Global » calcule la moyenne exacte à parts égales ({LIBELLE_POIDS_DOMAINE}&nbsp;% chacun) des notes obtenues dans les {NB_CATEGORIES} domaines. Par défaut, le classement reflète l’<strong className="text-ink">Impact sur le fond</strong> (cohérence macroéconomique simulée 2026–2035 pour Économie, Emploi, Retraite et Finances publiques, et bilan empirique pondéré des mesures et de l’inaction sur les 4 dimensions de chaque secteur). La bascule <strong className="text-ink">Qualité formelle</strong> permet à tout moment de reclasser les programmes selon leur degré de précision, chiffrage et faisabilité (F1/F2/F3), tout en conservant les deux notes visibles côte à côte.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <LienInterne
                href={urlCategorieProgramme(classementDomaine ? classementDomaine.domaine : 'economie')}
                onNaviguer={onNaviguer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <Columns3 aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Comparer les mesures en colonnes</span>
              </LienInterne>
              <LienInterne
                href={urlComparateur()}
                onNaviguer={onNaviguer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <LineChart aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Explorer les courbes 2026–2035</span>
              </LienInterne>
              <LienInterne
                href={urlMethode()}
                onNaviguer={onNaviguer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Consulter la méthode et les sources</span>
              </LienInterne>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
