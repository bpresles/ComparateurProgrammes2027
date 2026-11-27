export const MENTION_NEUTRALITE =
  'Comparateur indépendant et neutre, sans affiliation partisane. Outil d’information et de simulation pédagogique, pas une prévision officielle.'

export function PiedDePage({
  onOuvrirMethode,
  onOuvrirMentionsLegales,
}: {
  onOuvrirMethode: () => void
  onOuvrirMentionsLegales: () => void
}) {
  return (
    <footer className="mt-10 border-t border-line bg-surface">
      <div className="mx-auto max-w-[1920px] space-y-2 px-4 py-6 text-sm text-ink-soft sm:px-6">
        <p className="font-semibold text-ink">{MENTION_NEUTRALITE}</p>
        <p>
          Toutes les trajectoires sont calculées dynamiquement dans votre navigateur sur la base de règles identiques pour les six programmes (ordre alphabétique strict). Aucune donnée personnelle n’est collectée et aucune ressource externe n’est chargée.{' '}
          <button
            type="button"
            onClick={onOuvrirMethode}
            className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
          >
            Consulter la méthode et les sources complètes
          </button>
          {' · '}
          <button
            type="button"
            onClick={onOuvrirMentionsLegales}
            className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
          >
            Mentions légales
          </button>
          .
        </p>
      </div>
    </footer>
  )
}
