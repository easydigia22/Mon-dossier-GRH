import assert from 'node:assert/strict';
import test from 'node:test';
import type { CandidatRecrutement } from '../types';
import { normaliserCandidat, normaliserCandidatsRecrutement, progressionIntegration } from './recrutement';

const candidat = (overrides: Partial<CandidatRecrutement> = {}): CandidatRecrutement => ({
  id: 'cand-1',
  nom: 'Benali',
  prenom: 'Sara',
  poste: 'Assistante RH',
  source: 'Exercice OFPPT',
  dateCandidature: '2026-11-17',
  statut: 'integration',
  creeLe: '2026-11-17T08:00:00.000Z',
  misAJourLe: '2026-11-17T08:00:00.000Z',
  ...overrides,
});

test('normalise une checklist absente avec les six étapes pédagogiques', () => {
  const normalise = normaliserCandidat(candidat({ checklistIntegration: undefined }));

  assert.equal(normalise.checklistIntegration?.length, 6);
  assert.ok(normalise.checklistIntegration?.every((etape) => !etape.terminee));
});

test('complète une checklist partielle sans perdre les étapes terminées', () => {
  const normalise = normaliserCandidat(candidat({ checklistIntegration: [{ etape: 'contrat', terminee: true }] }));

  assert.equal(normalise.checklistIntegration?.find((etape) => etape.etape === 'contrat')?.terminee, true);
  assert.equal(normalise.checklistIntegration?.length, 6);
});

test('un candidat refusé ne peut pas être déclaré prêt à intégrer', () => {
  const progression = progressionIntegration(candidat({
    statut: 'refuse',
    checklistIntegration: ['contrat', 'accueil', 'cnss', 'materiel', 'securite', 'equipe'].map((etape) => ({ etape, terminee: true })) as CandidatRecrutement['checklistIntegration'],
  }));

  assert.deepEqual(progression, { completees: 6, total: 6, terminee: false });
});

test('déclare l’intégration terminée quand les six étapes sont achevées', () => {
  const progression = progressionIntegration(candidat({
    checklistIntegration: ['contrat', 'accueil', 'cnss', 'materiel', 'securite', 'equipe'].map((etape) => ({ etape, terminee: true })) as CandidatRecrutement['checklistIntegration'],
  }));

  assert.deepEqual(progression, { completees: 6, total: 6, terminee: true });
});

test('normalise tous les candidats restaurés sans modifier le tableau source', () => {
  const stockes = [candidat({ checklistIntegration: undefined })];
  const restaures = normaliserCandidatsRecrutement(stockes);

  assert.notEqual(restaures, stockes);
  assert.equal(stockes[0].checklistIntegration, undefined);
  assert.equal(restaures[0].checklistIntegration?.length, 6);
});
