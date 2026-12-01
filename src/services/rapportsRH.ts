import type { BulletinPaie, Contrat, EvenementPresence, Salarie } from '../types';

export function calculerRapportRH(input: { salaries: Salarie[]; contrats: Contrat[]; evenementsPresence: EvenementPresence[]; bulletins: BulletinPaie[]; periode: string }) {
  const { salaries, contrats, evenementsPresence, bulletins, periode } = input;
  const paie = bulletins.filter((b) => b.periodeMois === periode);
  const absences = evenementsPresence.filter((e) => e.dateDebut?.startsWith(periode) && e.statut === 'Approuvee' && ['absence_justifiee','absence_injustifiee','arret_maladie'].includes(e.type));
  return {
    effectifActif: salaries.filter((s) => s.statut === 'actif').length,
    effectifSorti: salaries.filter((s) => s.statut === 'sorti').length,
    effectifSuspendu: salaries.filter((s) => s.statut === 'suspendu').length,
    contratsEnCours: contrats.filter((c) => c.statut === 'en_cours').length,
    contratsCDD: contrats.filter((c) => c.type === 'CDD').length,
    finsCDD: contrats.filter((c) => c.type === 'CDD' && c.dateFinPrevue?.startsWith(periode)).length,
    nombreAbsences: absences.length,
    joursAbsence: absences.reduce((n,e) => n + (e.unite === 'jours' ? e.duree : e.duree / 8), 0),
    masseBrute: paie.reduce((n,b) => n + (b.salaireBrutGlobal ?? 0), 0),
    masseNette: paie.reduce((n,b) => n + (b.salaireNetAPayer ?? 0), 0),
    detailContrats: Object.entries(contrats.reduce<Record<string, number>>((acc,c) => { acc[c.type] = (acc[c.type] ?? 0) + 1; return acc; }, {})).map(([type,nombre]) => ({ type, nombre })),
  };
}
