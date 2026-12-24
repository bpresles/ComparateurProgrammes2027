import { describe, expect, it } from 'bun:test'
import { formaterResumeAnonyme, genererPngCartePartage } from './cartePartage'
import { calculerMonCandidat, construireOrdrePriorites } from '../model/monCandidat'

describe('cartePartage', () => {
  it('exclut strictement toute donnée personnelle ou fiscale du résumé texte', () => {
    const resultat = calculerMonCandidat({
      profil: {
        revenuNetImposable: 73_420,
        situationFamiliale: 'parent_isole',
        nbEnfants: 3,
        age: 47,
        expositionPatrimoine: 'patrimoine_sup_1_3m',
      },
      priorites: construireOrdrePriorites(['education', 'sante', 'economie', 'famille', 'ecologie']),
      scenario: 'median',
      horizon: 2032,
    })

    const resume = formaterResumeAnonyme(resultat)
    expect(resume).toContain('Podium :')
    expect(resume).toContain('Horizon 2032')
    expect(resume).toContain('#1 Éducation')

    // Aucune donnée personnelle ni fiscale
    expect(resume).not.toContain('73420')
    expect(resume).not.toContain('73 420')
    expect(resume).not.toContain('47')
    expect(resume).not.toContain('parent')
    expect(resume).not.toContain('enfant')
    expect(resume).not.toContain('patrimoine')
  })

  it('retourne null proprement en environnement SSR sans document', async () => {
    const resultat = calculerMonCandidat({
      profil: {
        revenuNetImposable: 30_000,
        situationFamiliale: 'celibataire',
        nbEnfants: 0,
        age: 29,
      },
      priorites: construireOrdrePriorites(['emploi', 'logement', 'ecologie', 'economie', 'education']),
      scenario: 'median',
    })
    const blob = await genererPngCartePartage(resultat)
    expect(blob).toBeNull()
  })
})
