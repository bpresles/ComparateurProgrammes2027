import { ArrowLeft, ExternalLink } from 'lucide-react'
import { MENTION_NEUTRALITE } from '../layout/PiedDePage'

interface Props {
  onRetour: () => void
}

export function PageMentionsLegales({ onRetour }: Props) {
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">Mentions légales</h2>
          <p className="mt-1 text-xs text-ink-soft">
            Informations légales conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN)
          </p>
        </div>

        <button
          type="button"
          onClick={onRetour}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Retour au comparateur</span>
        </button>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-ink">
        <section className="space-y-2">
          <h3 className="text-base font-bold text-ink">Éditeur du site</h3>
          <p>
            Ce site est édité à titre individuel, personnel et non professionnel. S’agissant d’un projet non commercial, aucun numéro SIRET/RCS, capital social ou numéro de TVA ne s’applique.
          </p>
          <p>
            Conformément à l’article 1-1, II de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN), l’éditeur a choisi de conserver l’anonymat ; ses éléments d’identification personnelle (nom, prénom, adresse postale et téléphone) ont été communiqués à l’hébergeur.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-ink">Contact</h3>
          <p>
            Pour toute question relative à ce site, vous pouvez écrire à :{' '}
            <a
              href="mailto:contact@balivernologie.info"
              className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
            >
              contact@balivernologie.info
            </a>
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-ink">Hébergement</h3>
          <p>
            Ce site est hébergé exclusivement par Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, États-Unis — Tél. : +1 (559) 288-7060 —{' '}
            <a
              href="https://vercel.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-brand underline underline-offset-2 hover:opacity-80"
            >
              <span>https://vercel.com</span>
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-ink">Données personnelles et cookies</h3>
          <p>
            Ce site fonctionne intégralement dans votre navigateur : aucune donnée personnelle n’est collectée, aucun compte utilisateur n’est requis, aucun cookie traceur ou publicitaire n’est déposé et aucune ressource externe n’est chargée.
          </p>
        </section>

        <section className="space-y-2 rounded-xl border border-line bg-surface-alt/60 p-4 text-ink-soft">
          <h3 className="text-sm font-bold text-ink">Objet du site</h3>
          <p>{MENTION_NEUTRALITE}</p>
        </section>
      </div>
    </article>
  )
}
