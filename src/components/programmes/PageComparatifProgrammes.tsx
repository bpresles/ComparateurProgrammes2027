import { PRECEDENTS_SECTORIELS } from '../../data/precedentsSectoriels'
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react'
import {
  ArrowLeftRight,
  BookOpen,
  Briefcase,
  Factory,
  GraduationCap,
  HeartPulse,
  Hourglass,
  Info,
  Landmark,
  Leaf,
  LineChart,
  Palette,
  Plus,
  Scale,
  Search,
  Shield,
  Globe,
  Map,
  House,
  Users,
  Baby,
  Stamp,
  Gavel,
  ShieldAlert,
  Trophy,
  X,
} from 'lucide-react'
import { CANDIDATS, CANDIDATS_ECHIQUIER } from '../../data/candidats'
import { SCENARIOS_META } from '../../data/parametresModele'
import {
  CATEGORIES_PROGRAMMES,
  CATEGORIES_PROGRAMMES_PAR_ID,
  PROGRAMMES_THEMATIQUES,
  LIBELLE_AXES_PAR_RUBRIQUE,
  LIBELLE_DIMENSIONS_PAR_RUBRIQUE,
  NB_CATEGORIES,
} from '../../data/programmesThematiques'
import { SOURCES } from '../../data/sources'
import { fmtNombre, mentionBaccalaureat } from '../../lib/format'
import { calculerClassementDomaine } from '../../model/classementDomaines'
import type { ComparaisonComplete } from '../../model/comparateur'
import { calculerComparatifCategorie } from '../../model/evaluationProgrammes'
import { indexerParId } from '../../model/indexation'
import type {
  CategorieProgrammeId,
  IconeCategorieProgramme,
  MesureThematique,
  ModeEvaluation,
  NiveauPreuveFond,
  NiveauPrecision,
} from '../../model/programmesTypes'
import type { CandidatId, MesureProgramme } from '../../model/types'
import {
  urlCandidat,
  urlCategorieProgramme,
  urlClassement,
  urlComparateur,
  urlMethode,
} from '../../seo/routes'
import { MAX_CANDIDATS_COMPARES } from '../../state/useComparateurState'
import { LienInterne } from '../ui/LienInterne'
import { IconeLienExterne } from '../ui/IconeLienExterne'
import { MontantsContestes, SignalementMesure } from '../ui/MontantConteste'
import { MesuresRecensees } from '../registre/MesuresRecensees'
import { CarteNoteCategorie } from './CarteNoteCategorie'
import { BadgesPrecedents } from './BadgesPrecedents'

interface Props {
  comparaison: ComparaisonComplete
  categorie: CategorieProgrammeId
  modeEvaluation: ModeEvaluation
  onChangerModeEvaluation: (m: ModeEvaluation) => void
  candidatsCompares: readonly CandidatId[]
  onBasculerCandidat: (id: CandidatId) => void
  onRemplacerCandidat: (index: number, nouveauId: CandidatId) => void
  onAjouterCandidat: () => void
  onAfficherTousCandidats: () => void
  onRetirerCandidat: (index: number) => void
  onOuvrirFiche: (id: CandidatId) => void
  onNaviguer: (href: string) => void
}

type FiltreMesures = 'toutes' | 'chiffrees'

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
  Users,
  Baby,
  Stamp,
  Gavel,
  ShieldAlert,
}

const STATUT_BADGES: Record<
  NiveauPrecision,
  { label: string; classe: string }
> = {
  'chiffre-calendrier': {
    label: 'Mesure chiffrée',
    classe: 'bg-info-soft text-info',
  },
  'mesure-concrete': {
    label: 'Proposition précise',
    classe: 'bg-brand-soft text-brand',
  },
  orientation: {
    label: 'Orientation générale',
    classe: 'bg-neutre-soft text-ink-soft',
  },
  'non-precise': {
    label: 'Non précisé à ce stade',
    classe: 'border border-dashed border-line bg-surface-alt text-ink-soft',
  },
}

const BADGE_PREUVE_COURT: Record<NiveauPreuveFond, { label: string; classe: string }> = {
  'consensus-empirique': {
    label: 'Consensus empirique',
    classe: 'bg-info-soft text-info',
  },
  'evaluation-institutionnelle': {
    label: 'Éval. institutionnelle',
    classe: 'bg-brand-soft text-brand',
  },
  'debat-academique': {
    label: 'Débat académique',
    classe: 'bg-attention-soft text-attention',
  },
}

function formaterAmplitudePill(amplitude: number): string {
  if (amplitude === 0) return 'Neutre (0)'
  return `Fond ${amplitude > 0 ? '+' : '−'}${Math.abs(amplitude)}`
}

const CANDIDATS_PAR_ID = indexerParId(
  CANDIDATS,
  (c) => c.id,
  CANDIDATS.map((c) => c.id),
)

function CelluleMesure({
  mesure,
  mesuresModele,
  registre,
}: {
  mesure: MesureThematique
  mesuresModele: readonly MesureProgramme[]
  registre: ComponentProps<typeof MesuresRecensees>
}) {
  const estVide = mesure.niveauPrecision === 'non-precise'
  const statut = STATUT_BADGES[mesure.niveauPrecision]

  return (
    <div
      className={`flex h-full flex-col justify-between rounded-xl border p-3.5 ${
        estVide
          ? 'border-dashed border-line/80 bg-surface-alt/50'
          : 'border-line bg-surface shadow-2xs'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${statut.classe}`}
          >
            {statut.label}
          </span>
          {mesure.badgeChiffre && (
            <span className="nombre inline-flex items-center rounded-full border border-line bg-surface-alt px-2 py-0.5 text-[11px] font-bold text-ink">
              {mesure.badgeChiffre}
            </span>
          )}
        </div>

        <h3
          className={`mt-2 text-sm font-bold leading-snug ${
            estVide ? 'text-ink-soft' : 'text-ink'
          }`}
        >
          {mesure.titre}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">{mesure.resume}</p>
        <MontantsContestes mesures={mesuresModele} ids={mesure.mesuresModele} />
        <SignalementMesure signalement={mesure.signalement} />
        <MesuresRecensees {...registre} />

        {mesure.impactsFond && mesure.impactsFond.length > 0 && (
          <div className="mt-2 space-y-1.5 border-t border-line/60 pt-2">
            {mesure.impactsFond.map((imp, idx) => {
              const badge = BADGE_PREUVE_COURT[imp.niveauPreuve]
              return (
                <div
                  key={`${mesure.axeId}-imp-${idx}`}
                  className="rounded-lg border border-line/70 bg-surface-alt/70 p-2 text-[11px] leading-snug"
                >
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="nombre rounded bg-surface px-1.5 py-0.5 text-[10px] font-bold text-ink">
                      {formaterAmplitudePill(imp.amplitude)}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${badge.classe}`}
                    >
                      {badge.label}
                    </span>
                    <BadgesPrecedents ids={imp.precedentIds} className="bg-surface px-1 py-0.5" />
                  </div>
                  {imp.libelle && <p className="mt-1 font-semibold text-ink">{imp.libelle}</p>}
                  <p className="mt-1 text-ink-soft">{imp.justification}</p>
                  {imp.attenuePar && (
                    <p className="mt-1 text-ink-soft">
                      <strong className="text-ink">Atténué par :</strong> {imp.attenuePar}
                    </p>
                  )}
                  {imp.theses && (
                    <div className="mt-1 space-y-0.5 rounded bg-surface p-1.5 text-[10px] text-ink-soft">
                      <div>
                        <strong className="text-ink">Thèse favorable :</strong>{' '}
                        {imp.theses.theseFavorable}
                      </div>
                      <div>
                        <strong className="text-ink">Risque / critique :</strong>{' '}
                        {imp.theses.risqueOuCritique}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-line/60 pt-2">
        {mesure.refs.map((refId) => {
          const s = SOURCES[refId]
          return (
            <a
              key={refId}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`${s.auteur} — ${s.titre} (${s.date})`}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand underline underline-offset-2 hover:opacity-80"
            >
              <span>{s.auteur.split('/')[0].trim()}</span>
              <IconeLienExterne className="h-3 w-3" />
            </a>
          )
        })}
      </div>
    </div>
  )
}

export function PageComparatifProgrammes({
  comparaison,
  categorie,
  modeEvaluation,
  onChangerModeEvaluation,
  candidatsCompares,
  onBasculerCandidat,
  onRemplacerCandidat,
  onAjouterCandidat,
  onAfficherTousCandidats,
  onRetirerCandidat,
  onOuvrirFiche,
  onNaviguer,
}: Props) {
  const [filtreMesures, setFiltreMesures] = useState<FiltreMesures>('toutes')
  const [masquerSansMesure, setMasquerSansMesure] = useState(false)
  const [recherche, setRecherche] = useState('')
  const headerScrollRef = useRef<HTMLDivElement>(null)
  const bodyScrollRef = useRef<HTMLDivElement>(null)
  const syncingScrollRef = useRef<'header' | 'body' | null>(null)
  const [estDebordeHorizontalement, setEstDebordeHorizontalement] = useState(false)

  const nbColonnes = candidatsCompares.length

  const rubrique = CATEGORIES_PROGRAMMES_PAR_ID[categorie]
  const donneesCategorie = PROGRAMMES_THEMATIQUES[categorie]

  const evaluations = useMemo(
    () => calculerComparatifCategorie(categorie, candidatsCompares, comparaison),
    [categorie, candidatsCompares, comparaison],
  )

  const syntheseDomaine = useMemo(
    () => calculerClassementDomaine(comparaison, categorie, modeEvaluation),
    [comparaison, categorie, modeEvaluation],
  )

  const lignesFiltrees = useMemo(() => {
    const requete = recherche.trim().toLowerCase()

    return rubrique.axes
      .map((axe, idx) => {
        const mesures = candidatsCompares.map(
          (id) => donneesCategorie.mesuresParCandidat[id].find((m) => m.axeId === axe.id)!,
        )
        return { axe, numero: idx + 1, mesures }
      })
      .filter(({ axe, mesures }) => {
        if (masquerSansMesure && mesures.every((m) => m.niveauPrecision === 'non-precise')) {
          return false
        }
        if (
          filtreMesures === 'chiffrees' &&
          !mesures.some(
            (m) => m.niveauChiffrage === 'chiffre-finance' || m.niveauChiffrage === 'chiffre-partiel',
          )
        ) {
          return false
        }
        if (requete.length > 0) {
          const texteAxe = `${axe.libelle} ${axe.descriptionCourte}`.toLowerCase()
          const texteMesures = mesures
            .map((m) => `${m.titre} ${m.resume} ${m.badgeChiffre ?? ''}`.toLowerCase())
            .join(' ')
          if (!texteAxe.includes(requete) && !texteMesures.includes(requete)) {
            return false
          }
        }
        return true
      })
  }, [rubrique, candidatsCompares, donneesCategorie, masquerSansMesure, filtreMesures, recherche])

  useEffect(() => {
    const el = bodyScrollRef.current ?? headerScrollRef.current
    if (!el) return
    const mettreAJour = () => {
      setEstDebordeHorizontalement(el.scrollWidth > el.clientWidth + 2)
    }
    mettreAJour()
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(mettreAJour)
      obs.observe(el)
      return () => obs.disconnect()
    }
    window.addEventListener('resize', mettreAJour)
    return () => window.removeEventListener('resize', mettreAJour)
  }, [nbColonnes, lignesFiltrees.length])

  const synchroniserScroll = useCallback((source: 'header' | 'body') => {
    if (syncingScrollRef.current === (source === 'header' ? 'body' : 'header')) {
      return
    }
    const headerEl = headerScrollRef.current
    const bodyEl = bodyScrollRef.current
    if (!headerEl || !bodyEl) return

    const srcEl = source === 'header' ? headerEl : bodyEl
    const dstEl = source === 'header' ? bodyEl : headerEl
    if (Math.abs(dstEl.scrollLeft - srcEl.scrollLeft) < 1) return

    syncingScrollRef.current = source
    dstEl.scrollLeft = srcEl.scrollLeft
    window.requestAnimationFrame(() => {
      if (syncingScrollRef.current === source) {
        syncingScrollRef.current = null
      }
    })
  }, [])

  const gridTemplateColonnes =
    nbColonnes === 1
      ? 'grid-cols-[150px_minmax(240px,1fr)] md:grid-cols-[240px_minmax(0,1fr)]'
      : nbColonnes === 2
        ? 'grid-cols-[150px_repeat(2,minmax(240px,1fr))] md:grid-cols-[190px_repeat(2,minmax(240px,1fr))]'
        : nbColonnes === 3
          ? 'grid-cols-[150px_repeat(3,minmax(240px,1fr))] md:grid-cols-[190px_repeat(3,minmax(240px,1fr))]'
          : nbColonnes === 4
            ? 'grid-cols-[150px_repeat(4,minmax(240px,1fr))] md:grid-cols-[190px_repeat(4,minmax(240px,1fr))]'
            : nbColonnes === 5
              ? 'grid-cols-[150px_repeat(5,minmax(240px,1fr))] md:grid-cols-[190px_repeat(5,minmax(240px,1fr))]'
              : nbColonnes === 6
                ? 'grid-cols-[150px_repeat(6,minmax(240px,1fr))] md:grid-cols-[190px_repeat(6,minmax(240px,1fr))]'
                : 'grid-cols-[150px_repeat(7,minmax(240px,1fr))] md:grid-cols-[190px_repeat(7,minmax(240px,1fr))]'

  const titreH1 =
    categorie === 'economie'
      ? 'Comparateur de programmes — Présidentielle 2027 : Économie'
      : `Programmes Présidentielle 2027 : ${rubrique.label}`

  return (
    <div className="w-full max-w-full space-y-5 overflow-x-clip">
      {/* Sélection des catégories + des 1 à 7 candidats + filtres */}
      <section
        aria-label="Paramètres du comparatif des programmes"
        className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-extrabold text-ink sm:text-xl">{titreH1}</h1>
            <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">
              Comparez jusqu’à {MAX_CANDIDATS_COMPARES} candidats côte à côte sur {NB_CATEGORIES} rubriques et {LIBELLE_AXES_PAR_RUBRIQUE} axes concrets chacun, avec sources vérifiées et notation objective sur 100.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Indicateur mis en avant"
              className="inline-flex rounded-lg border border-line bg-surface-alt p-0.5"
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
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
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
            <span className="nombre inline-flex shrink-0 items-center rounded-full border border-line bg-surface-alt px-3 py-1 text-xs font-bold text-ink">
              {nbColonnes} / {MAX_CANDIDATS_COMPARES} colonne{nbColonnes > 1 ? 's' : ''} affichée
              {nbColonnes > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Barre des catégories */}
        <nav
          aria-label="Catégories thématiques des programmes"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {CATEGORIES_PROGRAMMES.map((cat) => {
            const actif = cat.id === categorie
            const Icone = ICONES_CATEGORIES[cat.icone]
            return (
              <LienInterne
                key={cat.id}
                href={urlCategorieProgramme(cat.id)}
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

        {/* Description et référentiels de la catégorie active */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-alt px-3.5 py-2.5 text-xs text-ink-soft sm:text-sm">
          <span>
            <strong className="text-ink">{rubrique.label} :</strong> {rubrique.description}
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-ink-soft">Référentiels :</span>
            {rubrique.referentielsInstitutionnels.map((refId) => {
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

        {/* Sélecteur rapide des 1 à 7 candidats (de gauche à droite) */}
        <div data-nosnippet className="mt-4 space-y-2 border-t border-line/70 pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-ink-soft">
              Candidats (de gauche à droite) :
            </span>
            {CANDIDATS_ECHIQUIER.map((cand) => {
              const selectionne = candidatsCompares.includes(cand.id)
              const desactive = selectionne && nbColonnes <= 1
              return (
                <button
                  key={cand.id}
                  type="button"
                  aria-pressed={selectionne}
                  disabled={desactive}
                  onClick={() => onBasculerCandidat(cand.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    selectionne
                      ? 'border-brand bg-brand-soft text-ink shadow-2xs'
                      : 'border-line bg-surface-alt text-ink-soft hover:border-brand/50 hover:text-ink disabled:opacity-45'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: cand.couleurVar }}
                  />
                  <span>{cand.nomCourt}</span>
                </button>
              )
            })}

            {nbColonnes < MAX_CANDIDATS_COMPARES && (
              <>
                <button
                  type="button"
                  onClick={() => onAjouterCandidat()}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-brand px-3 py-1 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                >
                  <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Ajouter</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAfficherTousCandidats()}
                  className="inline-flex items-center rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                >
                  Tout afficher ({MAX_CANDIDATS_COMPARES})
                </button>
              </>
            )}
          </div>
        </div>

        {/* Barre de filtres et recherche instantanée */}
        <div data-nosnippet className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filtrer par chiffrage"
              className="inline-flex rounded-lg border border-line bg-surface-alt p-0.5"
            >
              {(
                [
                  { id: 'toutes', label: `Toutes les mesures (${rubrique.axes.length})` },
                  { id: 'chiffrees', label: 'Mesures chiffrées' },
                ] as const
              ).map((opt) => {
                const actif = filtreMesures === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => setFiltreMesures(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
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

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={masquerSansMesure}
                onChange={(e) => setMasquerSansMesure(e.target.checked)}
                className="h-4 w-4 rounded border-line accent-brand"
              />
              <span>Masquer les axes sans mesure</span>
            </label>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
            />
            <input
              type="search"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              aria-label={`Rechercher dans la catégorie ${rubrique.label}`}
              placeholder="Rechercher (ex. nucléaire, Parcoursup)…"
              className="w-full rounded-lg border border-line bg-surface-alt py-1.5 pl-8 pr-8 text-xs text-ink placeholder:text-ink-soft focus:border-brand focus:bg-surface sm:text-sm"
            />
            {recherche && (
              <button
                type="button"
                onClick={() => setRecherche('')}
                aria-label="Effacer la recherche"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Synthèse tabulaire sémantique (accessible et lisible dès le début de <main>) */}
      <section
        aria-label={`Synthèse des notes — ${rubrique.label}`}
        className="rounded-xl border border-line bg-surface p-3.5 shadow-xs sm:p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-ink">
            Synthèse des notes — {rubrique.label} ({syntheseDomaine.lignes.length} candidats)
          </h2>
          <span className="text-[11px] text-ink-soft">
            Scénario actif :{' '}
            <strong className="text-ink">
              {SCENARIOS_META[comparaison.scenario].labelCourt}
            </strong>
          </span>
        </div>
        <div className="mt-2.5 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <caption className="sr-only">
              Classement et notes comparées des {syntheseDomaine.lignes.length} candidats sur le thème {rubrique.label} ({SCENARIOS_META[comparaison.scenario].label})
            </caption>
            <thead>
              <tr className="border-b border-line text-xs text-ink-soft">
                <th scope="col" className="py-1.5 pr-2 font-semibold whitespace-nowrap">
                  Rang
                </th>
                <th scope="col" className="px-2 py-1.5 font-semibold whitespace-nowrap">
                  Candidat
                </th>
                <th scope="col" className="px-2 py-1.5 font-semibold whitespace-nowrap">
                  Parti
                </th>
                <th scope="col" className="px-2 py-1.5 text-right font-semibold whitespace-nowrap">
                  Impact fond (/20)
                </th>
                <th scope="col" className="px-2 py-1.5 text-right font-semibold whitespace-nowrap">
                  Qualité formelle (/20)
                </th>
                <th scope="col" className="pl-2 py-1.5 font-semibold whitespace-nowrap">
                  Mention
                </th>
              </tr>
            </thead>
            <tbody>
              {syntheseDomaine.lignes.map((ligne) => {
                const mention = mentionBaccalaureat(ligne.scoreExact)
                return (
                  <tr key={ligne.id} className="border-b border-line/60 last:border-b-0">
                    <td className="nombre py-1.5 pr-2 font-bold text-ink whitespace-nowrap">
                      {ligne.rang}
                    </td>
                    <th scope="row" className="px-2 py-1.5 font-semibold text-ink whitespace-nowrap">
                      <LienInterne
                        href={urlCandidat(ligne.id)}
                        onNaviguer={onNaviguer}
                        className="inline-flex items-center gap-1.5 text-brand hover:underline"
                      >
                        <span
                          aria-hidden="true"
                          className="inline-block h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: ligne.couleurVar }}
                        />
                        <span>{ligne.nom}</span>
                      </LienInterne>
                    </th>
                    <td className="px-2 py-1.5 text-ink-soft whitespace-nowrap">{ligne.parti}</td>
                    <td className="nombre px-2 py-1.5 text-right font-semibold text-ink whitespace-nowrap">
                      {fmtNombre(ligne.evaluation.evaluationFond.sommeExacte / 5, 1)}/20
                    </td>
                    <td className="nombre px-2 py-1.5 text-right text-ink-soft whitespace-nowrap">
                      {fmtNombre(ligne.evaluation.evaluationFormelle.sommeExacte / 5, 1)}/20
                    </td>
                    <td className="pl-2 py-1.5 text-ink-soft whitespace-nowrap">
                      {mention.court}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {estDebordeHorizontalement && (
        <div className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
          <ArrowLeftRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-brand" />
          <span>
            Faites défiler horizontalement le tableau pour comparer les {nbColonnes} colonnes.
          </span>
        </div>
      )}

      {/* En-tête collant des 1 à 7 colonnes */}
      <section
        aria-label="Évaluation synthétique des candidats sélectionnés"
        className="w-full max-w-full min-w-0 md:sticky md:top-2 md:z-20"
      >
        <div
          ref={headerScrollRef}
          onScroll={() => synchroniserScroll('header')}
          className="w-full max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className={`grid w-fit min-w-full gap-3 ${gridTemplateColonnes}`}>
            <div className="flex flex-col justify-between rounded-xl border border-line bg-surface/95 p-3.5 shadow-xs backdrop-blur-xs">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wide text-brand">
                  {rubrique.estMacro ? 'Connecté au simulateur' : 'Référentiels sectoriels'}
                </span>
                <h2 className="mt-0.5 text-base font-extrabold text-ink">{rubrique.label}</h2>
                <p className="mt-1 text-xs text-ink-soft">
                  {lignesFiltrees.length} axe{lignesFiltrees.length > 1 ? 's' : ''} affiché
                  {lignesFiltrees.length > 1 ? 's' : ''} sur {rubrique.axes.length}
                </p>
              </div>
              <div
                className="mt-2 text-[11px] text-ink-soft"
                title={SCENARIOS_META[comparaison.scenario].legende}
              >
                Scénario actif :{' '}
                <strong className="text-ink">
                  {SCENARIOS_META[comparaison.scenario].labelCourt}
                </strong>
              </div>
            </div>

            {evaluations.map((evalCat, idx) => (
              <CarteNoteCategorie
                key={`${evalCat.candidatId}-${idx}`}
                evaluation={evalCat}
                modeEvaluation={modeEvaluation}
                indexColonne={idx}
                nbColonnes={nbColonnes}
                onRemplacerCandidat={onRemplacerCandidat}
                onRetirerColonne={onRetirerCandidat}
                onOuvrirFiche={onOuvrirFiche}
                onNaviguer={onNaviguer}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Grille comparative des axes */}
      <section
        aria-label={`Comparatif détaillé des axes — ${rubrique.label}`}
        className="w-full max-w-full min-w-0"
      >
        {lignesFiltrees.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-8 text-center">
            <p className="text-sm font-semibold text-ink">
              Aucun axe ne correspond aux filtres sélectionnés dans « {rubrique.label} ».
            </p>
            <button
              type="button"
              onClick={() => {
                setFiltreMesures('toutes')
                setMasquerSansMesure(false)
                setRecherche('')
              }}
              className="mt-3 rounded-lg border border-line bg-surface-alt px-3.5 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div
            ref={bodyScrollRef}
            onScroll={() => synchroniserScroll('body')}
            className="w-full max-w-full overflow-x-auto pb-2"
          >
            <div className="w-fit min-w-full space-y-3">
              {lignesFiltrees.map(({ axe, numero, mesures }) => (
                <article
                  key={axe.id}
                  className={`grid w-fit min-w-full gap-3 ${gridTemplateColonnes}`}
                >
                  {/* Colonne titre de l'axe */}
                  <div className="flex flex-col justify-center rounded-xl border border-line bg-surface p-3.5 shadow-2xs">
                    <span className="nombre text-[11px] font-bold uppercase tracking-wide text-brand">
                      Axe {numero} / {rubrique.axes.length}
                    </span>
                    <h2 className="mt-0.5 text-sm font-extrabold leading-snug text-ink">
                      {axe.libelle}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                      {axe.descriptionCourte}
                    </p>
                    {rubrique.axesChoixDeSociete?.includes(axe.id) && (
                      <p className="mt-1 text-[11px] italic text-ink-soft">
                        Choix de société ou preuves insuffisantes : seule la qualité formelle est notée
                      </p>
                    )}
                  </div>

                  {/* Colonnes candidats */}
                  {mesures.map((mesure, idx) => {
                    const cand = CANDIDATS_PAR_ID[candidatsCompares[idx]]
                    return (
                      <div key={`${axe.id}-${cand.id}-${idx}`} className="flex flex-col">
                        <div className="mb-1 flex items-center gap-1.5 px-1 md:hidden">
                          <span
                            aria-hidden="true"
                            className="inline-block h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: cand.couleurVar }}
                          />
                          <span className="text-xs font-bold text-ink">{cand.nom}</span>
                        </div>
                        <CelluleMesure
                          mesure={mesure}
                          mesuresModele={cand.mesures}
                          registre={{
                            candidatId: cand.id,
                            candidatNom: cand.nom,
                            categorieId: categorie,
                            axeId: axe.id,
                            axeLibelle: axe.libelle,
                          }}
                        />
                      </div>
                    )
                  })}
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Note méthodologique transparente */}
      <section
        aria-label="Comment sont calculées les notes des programmes"
        className="rounded-xl border border-line bg-surface p-4 text-xs leading-relaxed text-ink-soft shadow-xs sm:p-5 sm:text-sm"
      >
        <div className="flex items-start gap-2.5">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          <div className="space-y-2">
            <p>
              <strong className="text-ink">
                Dissociation étanche entre Impact sur le fond (/100) et Qualité formelle (/100) :
              </strong>{' '}
              l’indicateur principal (<strong className="text-ink">Impact sur le fond</strong>) évalue ce que produisent réellement les mesures sur {LIBELLE_DIMENSIONS_PAR_RUBRIQUE} dimensions empiriques par secteur : pour <strong className="text-ink">Économie</strong>, <strong className="text-ink">Emploi</strong>, <strong className="text-ink">Retraite</strong> et <strong className="text-ink">Finances publiques</strong>, la dimension macroéconomique (D1, et D2 en finances publiques) est directement issue des trajectoires simulées 2026–2035 (en Économie, le pouvoir d’achat simulé compte aussi pour la moitié de la dimension « Pouvoir d’achat ») ; pour les dimensions structurelles et les 6 secteurs non macroéconomiques, chaque dimension part d’un socle tendanciel de 50 % ajusté des impacts sourcés pondérés par la probabilité de réalisation et par saturation douce. Une <strong className="text-ink">inaction ou un statu quo assumé</strong> face à un problème structurel documenté applique la pénalité de −10 % (socle à 40 %) ; à l’inverse, un <strong className="text-ink">livret thématique ou un chiffrage non encore publié</strong> reste neutre sur le fond (socle conservé à 50 %) et n’est sanctionné que dans la <strong className="text-ink">Qualité formelle</strong> (F1 : précision sur 40 pts, F2 : chiffrage sur 30 pts, F3 : faisabilité sur 30 pts).
            </p>
            <p>
              <strong className="text-ink">Neutralité, précédents et controverses :</strong>{' '}
              les impacts positifs ou négatifs sont calibrés sur des études empiriques et {PRECEDENTS_SECTORIELS.length} précédents historiques sectoriels ; les sujets faisant l’objet d’un débat académique documenté restent bornés à ±0,5 et présentent explicitement les deux thèses en présence. Un programme intégralement non encore publié obtient 50/100 sur le fond (neutre) et 0/100 sur la qualité formelle, tandis qu’un statu quo assumé sur des dimensions critiques obtient 40/100 sur le fond.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <LienInterne
                href={urlComparateur()}
                onNaviguer={onNaviguer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <LineChart aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Comparateur macro-économique (2026–2035)</span>
              </LienInterne>
              <LienInterne
                href={urlClassement()}
                onNaviguer={onNaviguer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Voir le classement général</span>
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
