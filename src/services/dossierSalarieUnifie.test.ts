import assert from 'node:assert/strict';
import test from 'node:test';
import type {
  BulletinPaie,
  Contrat,
  DemandeConge,
  EvenementPresence,
  ProcedureDisciplinaire,
  Salarie,
} from '../types';
import { construireChronologieSalarie } from './dossierSalarieUnifie';

const salarie = {
  id: 'sal-1',
  dateEmbauche: '2025-01-10',
  checklistDossier: [{ id: 'piece-1', nom: 'Contrat signé', categorie: 'legale', estObligatoire: true, estFournie: true, dateReception: '2025-01-12' }],
  historiqueEvenements: [],
} as unknown as Salarie;

test('construit une chronologie complète triée de la plus récente à la plus ancienne', () => {
  const chronologie = construireChronologieSalarie({
    salaries: [salarie],
    contrats: [{ id: 'contrat-1', salarieId: 'sal-1', type: 'CDI', numeroContrat: 'CDI-01', dateEffet: '2025-01-15' } as Contrat],
    evenementsPresence: [{ id: 'presence-1', salarieId: 'sal-1', type: 'absence_justifiee', dateDebut: '2025-03-03', dateFin: '2025-03-03', duree: 1, unite: 'jours', motif: 'Rendez-vous', statut: 'Approuvee' } as EvenementPresence],
    demandesConges: [{ id: 'conge-1', salarieId: 'sal-1', type: 'annuel', dateDepart: '2025-04-01', dateRetour: '2025-04-05', nombreJoursOuvrables: 5, soldeAvant: 18, soldeApres: 13, statut: 'Approuvee', motif: 'Repos', dateDemande: '2025-03-20' } as DemandeConge],
    bulletins: [{ id: 'bulletin-1', salarieId: 'sal-1', periodeMois: '2025-05', statut: 'Valide', salaireNetAPayer: 5100 } as BulletinPaie],
    procedures: [{ id: 'procedure-1', salarieId: 'sal-1', typeFaute: 'legere', motifFaute: 'Retard répété', dateConstatation: '2025-06-01', categorieSalarie: 'non_cadre', sanction: 'avertissement', statut: 'cloturee', creeLe: '2025-06-01', misAJourLe: '2025-06-02' } as ProcedureDisciplinaire],
  }, 'sal-1');

  assert.deepEqual(chronologie.map((event) => event.type), [
    'discipline', 'paie', 'conge', 'presence', 'contrat', 'piece', 'embauche',
  ]);
  assert.equal(chronologie[1].date, '2025-05-31');
  assert.equal(chronologie[1].description, 'Bulletin de paie de mai 2025 — Validé');
});

test('ignore les enregistrements incomplets et ceux d’un autre salarié', () => {
  const chronologie = construireChronologieSalarie({
    salaries: [salarie],
    contrats: [{ id: 'invalide', salarieId: 'sal-1', type: 'CDD', numeroContrat: 'CDD-01', dateEffet: 'date-invalide' } as Contrat],
    evenementsPresence: [
      { id: 'autre', salarieId: 'sal-2', type: 'presence', dateDebut: '2025-03-03', dateFin: '2025-03-03', duree: 1, unite: 'jours', motif: '', statut: 'Approuvee' } as EvenementPresence,
      { id: 'sans-fin', salarieId: 'sal-1', type: 'absence_justifiee', dateDebut: '2025-03-03', dateFin: 'invalide', duree: 1, unite: 'jours', motif: '', statut: 'Approuvee' } as EvenementPresence,
    ],
    demandesConges: [{ id: 'sans-retour', salarieId: 'sal-1', type: 'annuel', dateDepart: '2025-04-01', dateRetour: 'invalide', nombreJoursOuvrables: 1, soldeAvant: 18, soldeApres: 17, statut: 'Approuvee', motif: '', dateDemande: '2025-03-20' } as DemandeConge],
    bulletins: [],
    procedures: [],
  }, 'sal-1');

  assert.deepEqual(chronologie.map((event) => event.type), ['piece', 'embauche']);
});
