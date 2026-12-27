import type { TaxSchedulesByCandidate } from '../../../../domain/macroeconomics/taxBrackets'

/**
 * Barèmes détaillés publiés par un candidat ou son camp. Affichage seul : ils n’entrent ni dans les
 * montants retenus ni dans les notes. Zéro logique ici.
 */
export const TAX_SCHEDULES: TaxSchedulesByCandidate = {
  melenchon: {
    notice: 'Impôt sur le revenu : dernier amendement déposé (n° 141, 10/12/2026). CSG : barème NFP de 2024',
    incomeTax: {
      thresholds: [0, 10653, 15967, 21294, 28743, 32968, 36159, 39652, 45791, 63893, 104291, 146015, 261173, 400000],
      rate: [0, 5, 10, 15, 20, 25, 27.5, 32.5, 40, 45, 50, 55, 65, 70],
      origin:
        'Amendement n° 141 du groupe La France insoumise au projet de loi de finances pour 2027, déposé le 10/12/2026.',
      sourceId: 'LFI_AMDT_IR14_141_2026',
    },
    csg: {
      thresholds: [0, 6000, 12000, 16800, 21600, 26400, 32400, 40800, 50400, 59880, 72000, 96000, 180000, 396000],
      rate: [6, 6.5, 6.75, 7.5, 8, 8.5, 9.2, 12.5, 13.64, 15, 16, 17, 18, 19],
      origin:
        'Simulateur du Nouveau Front Populaire (législatives 2024). L’amendement évoque une CSG progressive sans en donner les taux.',
      sourceId: 'LFI_SIMU_NFP_2024',
    },
    details: [
      'L’amendement laisse à 0 % la première tranche, jusqu’à 10 653 €. Il prévoit aussi que, jusqu’à 4 000 € de salaire net par mois, l’impôt ne peut pas dépasser celui du barème qu’il remplace.',
      'Les deux tableaux n’ont pas la même origine : leur effet combiné n’est pas publié. La CSG de 2024 accompagnait un autre barème d’impôt.',
      'Chaque taux s’applique à la seule fraction du revenu comprise dans la tranche. La CSG se calcule sur le salaire brut d’une personne après un abattement de 1,75 % ; la CRDS (0,5 %) s’y ajoute. La CSG sur les salaires est aujourd’hui de 9,2 %.',
      'Ces barèmes sont donnés pour information : ils n’entrent ni dans les montants retenus ni dans les notes.',
    ],
    previous:
      'Ancien barème d’impôt du Nouveau Front Populaire (2024), remplacé ci-dessus : de 3 % dès le premier euro à 70 % au-delà de 396 000 €.',
  },
}
