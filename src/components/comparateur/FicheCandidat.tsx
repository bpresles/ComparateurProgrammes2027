import { useEffect } from 'react'
import { ExternalLink, X } from 'lucide-react'
import { CANDIDATS } from '../../data/candidats'
import { SENS_CATEGORIE } from '../../data/parametresModele'
import { SOURCES } from '../../data/sources'
import { fmtMd } from '../../lib/format'
import type { CandidatId } from '../../model/types'

export function SectionComprendreProgrammes({
  onOuvrirFiche,
}: {
  onOuvrirFiche: (id: CandidatId) => void
}) {
  return (
    <section
      aria-label="Comprendre chaque programme"
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      <h2 className="text-base font-bold text-ink">Comprendre chaque programme</h2>
      <p className="mt-0.5 text-sm text-ink-soft">
        Cliquez sur un candidat pour lire ses 5 mesures phares en langage clair et accéder aux sources officielles.
      </p>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {CANDIDATS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onOuvrirFiche(c.id)}
            className="flex flex-col items-start rounded-lg border border-line bg-surface-alt/60 p-3 text-left transition-colors hover:border-brand hover:bg-brand-soft/40"
          >
            <div className="flex w-full items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: c.couleurVar }}
              />
              <span className="font-bold text-ink">{c.nom}</span>
            </div>
            <span className="mt-0.5 text-xs text-ink-soft">{c.parti}</span>
            <span className="mt-2 text-xs font-semibold text-brand">Lire les 5 points →</span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function FicheCandidat({
  candidatId,
  onFermer,
}: {
  candidatId: CandidatId | null
  onFermer: () => void
}) {
  const candidat = candidatId ? CANDIDATS.find((c) => c.id === candidatId) ?? null : null

  useEffect(() => {
    if (!candidat) return
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [candidat, onFermer])

  if (!candidat) return null

  const depenses = candidat.mesures.filter(
    (m) => !m.transfertInterneApu && SENS_CATEGORIE[m.categorie] === 'depense',
  )
  const recettes = candidat.mesures.filter(
    (m) => !m.transfertInterneApu && SENS_CATEGORIE[m.categorie] === 'recette',
  )
  const transfertsInternes = candidat.mesures.filter((m) => m.transfertInterneApu)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titre-fiche-candidat"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer()
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block h-4 w-4 shrink-0 rounded-full"
              style={{ backgroundColor: candidat.couleurVar }}
            />
            <div>
              <h2 id="titre-fiche-candidat" className="text-lg font-extrabold text-ink">
                {candidat.nom}
              </h2>
              <p className="text-xs text-ink-soft">{candidat.parti} — Chiffrage année pleine (euros 2026)</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onFermer}
            aria-label="Fermer la fiche du candidat"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft hover:bg-neutre-soft hover:text-ink"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          <h3 className="text-sm font-bold text-ink">En bref</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-ink">
            {candidat.resumePoints.map((pt, idx) => (
              <li key={idx}>{pt}</li>
            ))}
          </ul>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-bold text-ink">Dépenses et économies</h3>
            <ul className="mt-2 space-y-1.5 text-xs">
              {depenses.map((m) => (
                <li
                  key={m.id}
                  className="flex items-baseline justify-between gap-2 rounded-md border border-line/70 bg-surface-alt/60 px-2.5 py-1.5"
                >
                  <span className="text-ink">
                    {m.libelle}
                    {m.palierJuridique && m.palierJuridique !== 'A' && (
                      <span className="ml-1.5 inline-flex items-center rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
                        Palier {m.palierJuridique}
                      </span>
                    )}
                  </span>
                  <span className="nombre shrink-0 font-semibold text-ink">
                    {fmtMd(m.montantAnneePleine, { signe: true })}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink">Recettes, impôts et cotisations</h3>
            <ul className="mt-2 space-y-1.5 text-xs">
              {recettes.map((m) => (
                <li
                  key={m.id}
                  className="flex items-baseline justify-between gap-2 rounded-md border border-line/70 bg-surface-alt/60 px-2.5 py-1.5"
                >
                  <span className="text-ink">
                    {m.libelle}
                    {m.palierJuridique && m.palierJuridique !== 'A' && (
                      <span className="ml-1.5 inline-flex items-center rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
                        Palier {m.palierJuridique}
                      </span>
                    )}
                  </span>
                  <span className="nombre shrink-0 font-semibold text-ink">
                    {fmtMd(m.montantAnneePleine, { signe: true })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {(candidat.leviers.investissementHorsApu ||
          candidat.leviers.leviersMonetairesInterets ||
          candidat.leviers.achatsTitresDetteMd ||
          candidat.leviers.migrationPopulationActiveM ||
          transfertsInternes.length > 0) && (
          <div className="mt-4 rounded-lg border border-line bg-surface-alt p-3 text-xs">
            <h3 className="font-bold text-ink">
              Leviers hors budget direct, opérations financières et transferts internes (SEC 2010)
            </h3>
            <ul className="mt-1 space-y-1 text-ink-soft">
              {transfertsInternes.map((t) => (
                <li key={t.id} title={t.note}>
                  • {t.libelle} :{' '}
                  <strong className="nombre text-ink">0 Md€ en solde APU consolidé</strong>{' '}
                  (réallocation interne {t.perimetreInterne ?? 'entre administrations publiques'} :{' '}
                  {fmtMd(t.montantAnneePleine, { signe: true })}/an, neutre au sens de Maastricht dans tous les scénarios).
                  {t.note && (
                    <span className="mt-0.5 block pl-2.5 text-[11px] text-ink-soft/90">
                      {t.note}
                    </span>
                  )}
                </li>
              ))}
              {candidat.leviers.investissementHorsApu && (
                <li>
                  • {candidat.leviers.investissementHorsApu.description} :{' '}
                  <strong className="nombre text-ink">
                    {fmtMd(candidat.leviers.investissementHorsApu.montantAnneePleine, { signe: true })}/an
                  </strong>
                </li>
              )}
              {candidat.leviers.leviersMonetairesInterets && (
                <li>
                  • {candidat.leviers.leviersMonetairesInterets.description} : jusqu’à{' '}
                  <strong className="nombre text-ink">
                    {fmtMd(candidat.leviers.leviersMonetairesInterets.montantMaxAnneePleine)}/an
                  </strong>{' '}
                  (plafond initial, amorti avec le stock BCE).
                </li>
              )}
              {candidat.leviers.achatsTitresDetteMd &&
                Object.entries(candidat.leviers.achatsTitresDetteMd).map(([an, md]) => (
                  <li key={an}>
                    • Acquisition de titres publics en {an} (inscrite en dette hors déficit SEC 2010, portée en intérêts au taux OAT de marché) :{' '}
                    <strong className="nombre text-ink">{fmtMd(md, { signe: true })}</strong>
                  </li>
                ))}
              {candidat.leviers.migrationPopulationActiveM && (
                <li>
                  • {candidat.leviers.migrationPopulationActiveM.description} :{' '}
                  <strong className="nombre text-ink">
                    {candidat.leviers.migrationPopulationActiveM.actifsMillionsCible >= 0 ? '+' : '−'}
                    {Math.round(
                      Math.abs(candidat.leviers.migrationPopulationActiveM.actifsMillionsCible) *
                        1_000_000,
                    ).toLocaleString('fr-FR')}{' '}
                    actifs à horizon 2035
                  </strong>
                </li>
              )}
            </ul>
          </div>
        )}

        <div className="mt-5 border-t border-line pt-3">
          <h3 className="text-sm font-bold text-ink">Sources consultées</h3>
          <ul className="mt-2 space-y-1.5 text-xs">
            {candidat.refsPrincipales.map((refId) => {
              const s = SOURCES[refId]
              return (
                <li key={s.id} className="flex items-start justify-between gap-2">
                  <span className="text-ink-soft">
                    <strong className="text-ink">{s.auteur}</strong> — {s.titre} ({s.date})
                  </span>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand underline underline-offset-2 hover:opacity-80"
                  >
                    <span>Lien</span>
                    <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
