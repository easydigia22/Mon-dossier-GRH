import type { CandidatRecrutement, ChecklistIntegration, EtapeIntegration } from '../types';
export const ETAPES_INTEGRATION: { etape: EtapeIntegration; libelle: string }[] = [
  { etape: 'contrat', libelle: 'Préparer le contrat' }, { etape: 'accueil', libelle: 'Organiser l’accueil' },
  { etape: 'cnss', libelle: 'Préparer l’immatriculation CNSS' }, { etape: 'materiel', libelle: 'Préparer le matériel' },
  { etape: 'securite', libelle: 'Planifier la formation sécurité' }, { etape: 'equipe', libelle: 'Présenter l’équipe' },
];
export function normaliserChecklist(checklist: ChecklistIntegration[] = []): ChecklistIntegration[] {
  return ETAPES_INTEGRATION.map(({ etape }) => ({ etape, terminee: checklist.find((item) => item.etape === etape)?.terminee ?? false }));
}

export function normaliserCandidat(candidat: CandidatRecrutement): CandidatRecrutement {
  return { ...candidat, checklistIntegration: normaliserChecklist(candidat.checklistIntegration) };
}

export function normaliserCandidatsRecrutement(candidats: CandidatRecrutement[]): CandidatRecrutement[] {
  return candidats.map(normaliserCandidat);
}

export function progressionIntegration(candidat: CandidatRecrutement) {
  const checklist = normaliserChecklist(candidat.checklistIntegration); const completees = checklist.filter((item) => item.terminee).length;
  return { completees, total: checklist.length, terminee: candidat.statut !== 'refuse' && completees === checklist.length };
}
