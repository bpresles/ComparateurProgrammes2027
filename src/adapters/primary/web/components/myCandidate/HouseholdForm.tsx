import { ChevronDown, ChevronUp, Info, Minus, Plus, RotateCcw } from 'lucide-react'
import { useId, useState } from 'react'
import type {
  HouseholdTaxDiagnosis,
  WealthExposure,
  HouseholdHousing,
  FamilyStatus,
  EmploymentStatus,
} from '../../../../../domain/myCandidate/householdTax'
import {
  buildHouseholdProfile,
  listMissingHouseholdFields,
  EMPTY_HOUSEHOLD_INPUT,
  type HouseholdInput,
} from '../../../../../domain/myCandidate/householdProfile'
import { useMyCandidateContainer } from '../../context/AppContainerContext'
import { formatNumber } from '../../formatting/format'

export { buildHouseholdProfile, listMissingHouseholdFields, EMPTY_HOUSEHOLD_INPUT }
export type { HouseholdInput }

interface Props {
  input: HouseholdInput
  diagnosis: HouseholdTaxDiagnosis | null
  resetKey?: number
  onChange: (saisie: HouseholdInput) => void
  onClear: () => void
}

const SITUATIONS: readonly { id: FamilyStatus; label: string }[] = [
  { id: 'celibataire', label: 'Célibataire' },
  { id: 'couple', label: 'Marié / Pacsé' },
  { id: 'parent_isole', label: 'Parent isolé' },
  { id: 'veuf', label: 'Veuf / Veuve' },
]

const STATUTS: readonly { id: EmploymentStatus; label: string }[] = [
  { id: 'salarie_prive', label: 'Salarié du privé' },
  { id: 'fonctionnaire', label: 'Fonctionnaire / agent public' },
  { id: 'independant', label: 'Indépendant' },
  { id: 'retraite', label: 'Retraité(e)' },
  { id: 'etudiant_jeune', label: 'Étudiant / jeune actif' },
  { id: 'sans_emploi', label: 'Sans emploi' },
]

const LOGEMENTS: readonly { id: HouseholdHousing; label: string }[] = [
  { id: 'non_precise', label: 'Non précisé' },
  { id: 'locataire_prive', label: 'Locataire du privé' },
  { id: 'locataire_hlm', label: 'Locataire HLM' },
  { id: 'proprietaire', label: 'Propriétaire' },
]

const PATRIMOINES: readonly { id: WealthExposure; label: string }[] = [
  { id: 'standard', label: 'Standard' },
  { id: 'patrimoine_sup_1_3m', label: 'Patrimoine > 1,3 M€' },
  { id: 'patrimoine_sup_100m', label: 'Patrimoine > 100 M€' },
  { id: 'succession_en_vue', label: 'Succession importante en vue' },
]

const CHOIX_ENFANTS = [0, 1, 2, 3, 4] as const

export function HouseholdForm({ input: saisie, diagnosis: diagnostic, resetKey = 0, onChange, onClear: onEffacer }: Props) {
  const { diagnoseHousehold: diagnostiquerFoyer } = useMyCandidateContainer()
  const INCOME_TAX_SCHEDULE_2026 = diagnostiquerFoyer.getIncomeTaxSchedule()
  const AGE_BRACKETS = diagnostiquerFoyer.listAgeBrackets()
  const baseId = useId()
  const [afficherConvertisseur, setAfficherConvertisseur] = useState(false)
  const [netMensuelSaisi, setNetMensuelSaisi] = useState('')
  const [prevResetKey, setPrevResetKey] = useState(resetKey)
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey)
    setNetMensuelSaisi('')
  }
  const [affinerOuvert, setAffinerOuvert] = useState(true)

  const caseLEligible =
    (saisie.familyStatus === 'celibataire' || saisie.familyStatus === 'veuf') &&
    saisie.childCount === 0

  const trancheActive = diagnostiquerFoyer.ageBracketFromAge(saisie.age)

  const afficherCaseTroisEnfants =
    saisie.employmentStatus === 'retraite' || (saisie.age !== null && saisie.age >= 50)

  const majSituation = (situationFamiliale: FamilyStatus) => {
    const nbEnfants =
      situationFamiliale === 'parent_isole' && (saisie.childCount === null || saisie.childCount === 0)
        ? 1
        : saisie.childCount
    const caseL =
      (situationFamiliale === 'celibataire' || situationFamiliale === 'veuf') && nbEnfants === 0
        ? Boolean(saisie.boxL)
        : false
    onChange({
      ...saisie,
      familyStatus: situationFamiliale,
      childCount: nbEnfants,
      boxL: caseL,
    })
  }

  const choisirNbEnfants = (n: number) => {
    const nbEnfants = Math.max(0, Math.min(8, n))
    const nbEnfants14Plus = Math.min(saisie.children14PlusCount ?? 0, nbEnfants)
    onChange({
      ...saisie,
      childCount: nbEnfants,
      children14PlusCount: nbEnfants14Plus,
      hasChildUnder3: nbEnfants === 0 ? false : saisie.hasChildUnder3,
      boxL: nbEnfants > 0 ? false : saisie.boxL,
    })
  }

  const appliquerConversionMensuelle = (valeurBrute: string) => {
    setNetMensuelSaisi(valeurBrute)
    if (valeurBrute.trim() === '') return
    const num = Number(valeurBrute.replace(/\s+/g, '').replace(',', '.'))
    if (Number.isFinite(num) && num >= 0) {
      const nbAdultes = saisie.familyStatus === 'couple' ? 2 : 1
      const brutAnnuel = num * 12
      const abattement = Math.min(
        INCOME_TAX_SCHEDULE_2026.allowance10Pct.maxPerAdult * nbAdultes,
        Math.max(
          INCOME_TAX_SCHEDULE_2026.allowance10Pct.minPerAdult * nbAdultes,
          brutAnnuel * INCOME_TAX_SCHEDULE_2026.allowance10Pct.rate,
        ),
      )
      const annuel = Math.round(Math.max(0, brutAnnuel - abattement) / 500) * 500
      onChange({ ...saisie, taxableNetIncome: Math.min(1_000_000, Math.max(0, annuel)) })
    }
  }

  const statutParDefaut: EmploymentStatus =
    saisie.employmentStatus ?? (saisie.age !== null && saisie.age >= 65 ? 'retraite' : 'salarie_prive')

  return (
    <section
      aria-labelledby={`${baseId}-titre-foyer`}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2
            id={`${baseId}-titre-foyer`}
            className="text-sm font-extrabold uppercase tracking-wide text-ink"
          >
            1. Votre foyer
          </h2>
          <p className="mt-0.5 text-[11px] text-ink-soft">
            Les champs marqués <span className="font-bold text-ink">*</span> sont obligatoires.
          </p>
        </div>
        <button
          type="button"
          onClick={onEffacer}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-ink-soft hover:bg-neutre-soft hover:text-ink"
        >
          <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Effacer</span>
        </button>
      </div>

      {/* Ligne 1 : Revenu net imposable | Situation familiale */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label htmlFor={`${baseId}-revenu-imposable`} className="block text-xs font-semibold text-ink">
            Revenu net imposable annuel du foyer (€) <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${baseId}-revenu-imposable`}
            type="number"
            min={0}
            max={1_000_000}
            step={500}
            required
            placeholder="Ex. 32 000"
            value={saisie.taxableNetIncome ?? ''}
            onChange={(e) => {
              const brut = e.target.value
              if (brut.trim() === '') {
                onChange({ ...saisie, taxableNetIncome: null })
                return
              }
              const v = Number(brut)
              if (Number.isFinite(v)) {
                onChange({ ...saisie, taxableNetIncome: Math.min(1_000_000, Math.max(0, v)) })
              }
            }}
            className="nombre mt-1.5 w-full rounded-lg border border-line bg-surface-alt px-3 py-2 text-sm font-semibold text-ink"
          />
          <input
            type="range"
            aria-label="Curseur du revenu net imposable annuel"
            min={0}
            max={250_000}
            step={500}
            value={Math.min(250_000, saisie.taxableNetIncome ?? 0)}
            onChange={(e) => onChange({ ...saisie, taxableNetIncome: Number(e.target.value) })}
            className="mt-2 w-full accent-brand"
          />
          <p className="mt-1 text-[11px] text-ink-soft">
            Montant « Revenu imposable » sur votre avis d’impôt (après abattement de 10 %). Saisissez{' '}
            <strong className="text-ink">0</strong> si vous n’avez aucun revenu imposable.
          </p>

          <button
            type="button"
            aria-expanded={afficherConvertisseur}
            onClick={() => setAfficherConvertisseur((v) => !v)}
            className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            <span>Convertisseur depuis mon revenu net mensuel</span>
            {afficherConvertisseur ? (
              <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
            )}
          </button>

          {afficherConvertisseur && (
            <div className="mt-2 rounded-lg border border-line bg-surface-alt p-2.5">
              <label htmlFor={`${baseId}-net-mensuel`} className="block text-[11px] font-semibold text-ink">
                Revenu net mensuel du foyer (€ / mois)
              </label>
              <input
                id={`${baseId}-net-mensuel`}
                type="number"
                min={0}
                max={100_000}
                step={100}
                placeholder="Ex. 3 200"
                value={netMensuelSaisi}
                onChange={(e) => appliquerConversionMensuelle(e.target.value)}
                className="nombre mt-1 w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs text-ink"
              />
            </div>
          )}
        </div>

        <div>
          <span className="block text-xs font-semibold text-ink">
            Situation familiale <span aria-hidden="true">*</span>
          </span>
          <div
            role="radiogroup"
            aria-label="Situation familiale"
            className="mt-1.5 grid grid-cols-2 gap-1.5"
          >
            {SITUATIONS.map((sit) => {
              const actif = saisie.familyStatus === sit.id
              return (
                <button
                  key={sit.id}
                  type="button"
                  role="radio"
                  aria-checked={actif}
                  onClick={() => majSituation(sit.id)}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    actif
                      ? 'border-brand bg-brand text-on-brand'
                      : 'border-line bg-surface-alt text-ink hover:border-brand/60'
                  }`}
                >
                  {sit.label}
                </button>
              )
            })}
          </div>
          {saisie.familyStatus === 'parent_isole' && (
            <p className="mt-1 text-[11px] text-ink-soft">
              Parent isolé (case T) : au moins 1 enfant à charge est retenu.
            </p>
          )}
        </div>
      </div>

      {/* Ligne 2 : Nombre d'enfants à charge | Âge */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <span className="block text-xs font-semibold text-ink">
            Enfants à charge <span aria-hidden="true">*</span>
          </span>
          <div
            role="radiogroup"
            aria-label="Nombre d’enfants à charge"
            className="mt-1.5 grid grid-cols-5 gap-1.5"
          >
            {CHOIX_ENFANTS.map((n) => {
              const est4Plus = n === 4
              const actif =
                saisie.childCount !== null &&
                (est4Plus ? saisie.childCount >= 4 : saisie.childCount === n)
              const desactive = n === 0 && saisie.familyStatus === 'parent_isole'
              return (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={actif}
                  disabled={desactive}
                  onClick={() => choisirNbEnfants(est4Plus ? Math.max(4, saisie.childCount ?? 4) : n)}
                  className={`nombre rounded-lg border py-2 text-xs font-bold transition-colors ${
                    actif
                      ? 'border-brand bg-brand text-on-brand'
                      : 'border-line bg-surface-alt text-ink hover:border-brand/60 disabled:opacity-40'
                  }`}
                >
                  {est4Plus ? '4+' : n}
                </button>
              )
            })}
          </div>

          {saisie.childCount !== null && saisie.childCount >= 4 && (
            <div className="mt-2 flex items-center justify-between rounded-lg border border-line bg-surface-alt p-1">
              <button
                type="button"
                aria-label="Retirer un enfant à charge"
                onClick={() => choisirNbEnfants(Math.max(4, (saisie.childCount ?? 4) - 1))}
                disabled={saisie.childCount <= 4}
                className="flex h-7 w-7 items-center justify-center rounded-md bg-surface text-ink hover:bg-neutre-soft disabled:opacity-40"
              >
                <Minus aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
              <span className="nombre text-xs font-bold text-ink">
                {saisie.childCount === 8 ? '8+' : saisie.childCount} enfants
              </span>
              <button
                type="button"
                aria-label="Ajouter un enfant à charge"
                onClick={() => choisirNbEnfants(Math.min(8, (saisie.childCount ?? 4) + 1))}
                disabled={saisie.childCount >= 8}
                className="flex h-7 w-7 items-center justify-center rounded-md bg-surface text-ink hover:bg-neutre-soft disabled:opacity-40"
              >
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div>
          <span className="block text-xs font-semibold text-ink">
            Tranche d’âge (déclarant principal) <span aria-hidden="true">*</span>
          </span>
          <div
            role="radiogroup"
            aria-label="Tranche d’âge (déclarant principal)"
            className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3"
          >
            {AGE_BRACKETS.map((tranche) => {
              const actif = trancheActive?.id === tranche.id
              return (
                <button
                  key={tranche.id}
                  type="button"
                  role="radio"
                  aria-checked={actif}
                  onClick={() => onChange({ ...saisie, age: tranche.representativeAge })}
                  className={`nombre rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                    actif
                      ? 'border-brand bg-brand text-on-brand'
                      : 'border-line bg-surface-alt text-ink hover:border-brand/60'
                  }`}
                >
                  {tranche.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Repère socio-fiscal en direct */}
      {diagnostic ? (
        <div
          aria-live="polite"
          className="mt-4 flex items-start gap-2 rounded-lg border border-info/30 bg-info-soft px-3 py-2 text-xs text-ink"
        >
          <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
          <div>
            <p className="font-semibold">
              Repère détecté : {diagnostic.decile}e décile (D{diagnostic.decile})
            </p>
            <p className="nombre mt-0.5 text-[11px] text-ink-soft">
              ≈ {formatNumber(diagnostic.livingStandardPerCu2026, 0)} €/UC ·{' '}
              {formatNumber(diagnostic.consumptionUnits, 1)} UC ·{' '}
              {formatNumber(diagnostic.taxShares, 1)} part{diagnostic.taxShares > 1 ? 's' : ''}
              {diagnostic.boxTActive ? ' (case T)' : ''}
              {diagnostic.boxLActive ? ' (case L)' : ''}
            </p>
          </div>
        </div>
      ) : (
        <div
          aria-live="polite"
          className="mt-4 flex items-start gap-2 rounded-lg border border-line bg-surface-alt px-3 py-2 text-xs text-ink-soft"
        >
          <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Renseignez les 4 champs ci-dessus pour calculer votre décile et vos parts fiscales.
          </span>
        </div>
      )}

      {/* Affiner mon profil (accordéon optionnel) */}
      <div className="mt-4 border-t border-line pt-3">
        <button
          type="button"
          aria-expanded={affinerOuvert}
          onClick={() => setAffinerOuvert((v) => !v)}
          className="flex w-full items-center justify-between text-xs font-bold text-brand hover:underline"
        >
          <span>Affiner mon profil (optionnel)</span>
          {affinerOuvert ? (
            <ChevronUp aria-hidden="true" className="h-4 w-4" />
          ) : (
            <ChevronDown aria-hidden="true" className="h-4 w-4" />
          )}
        </button>

        {affinerOuvert && (
          <div className="mt-3 grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
            <div>
              <label htmlFor={`${baseId}-statut-pro`} className="block font-semibold text-ink">
                Statut professionnel principal
              </label>
              <select
                id={`${baseId}-statut-pro`}
                value={statutParDefaut}
                onChange={(e) => onChange({ ...saisie, employmentStatus: e.target.value as EmploymentStatus })}
                className="mt-1 w-full rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-xs text-ink"
              >
                {STATUTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {saisie.childCount !== null && saisie.childCount >= 1 && (
              <>
                <label className="flex items-center gap-2 text-ink">
                  <input
                    type="checkbox"
                    checked={Boolean(saisie.hasChildUnder3)}
                    onChange={(e) => onChange({ ...saisie, hasChildUnder3: e.target.checked })}
                    className="h-4 w-4 accent-brand"
                  />
                  <span>Enfant(s) de moins de 3 ans ou naissance prévue</span>
                </label>

                <div>
                  <label htmlFor={`${baseId}-nb-enfants-14`} className="block font-semibold text-ink">
                    Dont enfant(s) de 14 ans ou plus
                  </label>
                  <input
                    id={`${baseId}-nb-enfants-14`}
                    type="number"
                    min={0}
                    max={saisie.childCount}
                    value={Math.min(saisie.children14PlusCount ?? 0, saisie.childCount)}
                    onChange={(e) => {
                      const val = Number(e.target.value)
                      if (Number.isFinite(val)) {
                        onChange({
                          ...saisie,
                          children14PlusCount: Math.max(
                            0,
                            Math.min(saisie.childCount ?? 0, Math.round(val)),
                          ),
                        })
                      }
                    }}
                    className="nombre mt-1 w-24 rounded-lg border border-line bg-surface-alt px-2.5 py-1 text-xs text-ink"
                  />
                </div>
              </>
            )}

            {caseLEligible && (
              <label className="flex items-start gap-2 rounded-lg border border-line bg-surface-alt p-2 text-ink">
                <input
                  type="checkbox"
                  checked={Boolean(saisie.boxL)}
                  onChange={(e) => onChange({ ...saisie, boxL: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-brand"
                />
                <span>
                  <span className="font-semibold">
                    Enfant(s) élevé(s) seul(e) pendant ≥ 5 ans (case L)
                  </span>
                  <span className="block text-[11px] text-ink-soft">
                    Attribue 1,5 part fiscale plafonnée à 1 079 € (CGI art. 195-1-a).
                  </span>
                </span>
              </label>
            )}

            {afficherCaseTroisEnfants && (
              <label className="flex items-start gap-2 text-ink">
                <input
                  type="checkbox"
                  checked={Boolean(saisie.hadThreeOrMoreChildren)}
                  onChange={(e) =>
                    onChange({ ...saisie, hadThreeOrMoreChildren: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 accent-brand"
                />
                <span>A eu 3 enfants ou plus (même adultes — repère majoration retraite)</span>
              </label>
            )}

            <div>
              <label htmlFor={`${baseId}-logement-foyer`} className="block font-semibold text-ink">
                Logement
              </label>
              <select
                id={`${baseId}-logement-foyer`}
                value={saisie.housing ?? 'non_precise'}
                onChange={(e) => onChange({ ...saisie, housing: e.target.value as HouseholdHousing })}
                className="mt-1 w-full rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-xs text-ink"
              >
                {LOGEMENTS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={`${baseId}-patrimoine-foyer`} className="block font-semibold text-ink">
                Exposition patrimoine / transmission
              </label>
              <select
                id={`${baseId}-patrimoine-foyer`}
                value={saisie.wealthExposure ?? 'standard'}
                onChange={(e) =>
                  onChange({
                    ...saisie,
                    wealthExposure: e.target.value as WealthExposure,
                  })
                }
                className="mt-1 w-full rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-xs text-ink"
              >
                {PATRIMOINES.map((pa) => (
                  <option key={pa.id} value={pa.id}>
                    {pa.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 text-ink">
              <input
                type="checkbox"
                checked={Boolean(saisie.highEnergySpending)}
                onChange={(e) => onChange({ ...saisie, highEnergySpending: e.target.checked })}
                className="h-4 w-4 accent-brand"
              />
              <span>Forte dépense énergie / carburant (+30 % sensibilité prix énergie)</span>
            </label>
          </div>
        )}
      </div>
    </section>
  )
}
