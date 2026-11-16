# Recrutement et intégration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter un parcours candidat fictif, de la candidature à l’intégration, sans modifier automatiquement les salariés ni les données de paie.

**Architecture:** Une collection `candidatsRecrutement` est ajoutée à l’état pédagogique existant, puis synchronisée comme les autres données locales/cloud. Un service pur porte les valeurs par défaut et le calcul de progression de la checklist. Une vue dédiée expose la liste et la fiche détaillée ; `App.tsx` l’intègre à la navigation.

**Tech Stack:** React 19, TypeScript, Vite, IndexedDB/Supabase existants, Node test runner avec tsx.

**Spec:** `docs/superpowers/specs/2026-11-16-recrutement-integration-design.md`

## Global Constraints

- N’enregistrer que des données explicitement fictives et pédagogiques.
- Ne jamais créer, mettre à jour ou supprimer un salarié depuis ce lot.
- Ne pas modifier les calculs ou données de paie, contrat, congé, présence ou discipline.
- Tolérer une checklist absente dans les données déjà stockées.
- Préserver le mode local, la synchronisation existante et l’interface française responsive.

## Review Focus

- Un candidat `refuse` ne doit pas être présenté comme prêt à intégrer.
- Une checklist absente ou partielle ne doit pas empêcher l’ouverture d’une fiche.
- Le bouton final doit uniquement diriger vers `salaries`, sans transférer de données.
- Les sauvegardes/restaurations locales doivent conserver les candidats.
- Un compte sans candidat doit voir un état vide actionnable.

---

## File Structure

- Modify: `src/types/index.ts` — types candidat, proposition et étapes d’intégration.
- Create: `src/services/recrutement.ts` — checklist par défaut, normalisation et progression pure.
- Create: `src/services/recrutement.test.ts` — tests unitaires de progression et normalisation.
- Modify: `src/hooks/useAppData.ts` — état, persistance et opérations CRUD candidats.
- Create: `src/components/recruitment/RecruitmentView.tsx` — liste, formulaire et fiche candidat.
- Modify: `src/components/common/NavigationTabs.tsx` — nouvel onglet `recrutement`.
- Modify: `src/App.tsx` — chargement différé, routage et props.

### Task 1: Modèle et règles pures de recrutement

**Files:**
- Modify: `src/types/index.ts`
- Create: `src/services/recrutement.ts`
- Test: `src/services/recrutement.test.ts`

**Interfaces:**
- Produces `CandidatRecrutement`, `StatutCandidatRecrutement`, `EtapeIntegration` et `normaliserCandidat(candidat)`.
- Produces `progressionIntegration(candidat): { completees: number; total: number; terminee: boolean }`.

- [ ] **Step 1: Write failing tests**

Tester qu’une checklist absente reçoit les six étapes pédagogiques, qu’une checklist partielle est complétée, et qu’un statut `refuse` ne peut pas être déclaré prêt à intégrer.

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --import tsx --test src/services/recrutement.test.ts`

Expected: FAIL because the service does not exist.

- [ ] **Step 3: Implement types and pure helpers**

Créer les types dans `src/types/index.ts`; implémenter le service avec les étapes `contrat`, `accueil`, `cnss`, `materiel`, `securite`, `equipe`, sans donnée réelle.

- [ ] **Step 4: Run tests and static verification**

Run: `node --import tsx --test src/services/recrutement.test.ts; npm.cmd run lint`

Expected: tests and TypeScript pass.

- [ ] **Step 5: Commit**

`git commit -m "feat: add recruitment domain model"`

### Task 2: Persistance et opérations candidates

**Files:**
- Modify: `src/hooks/useAppData.ts`

**Interfaces:**
- Consumes `CandidatRecrutement` and `normaliserCandidat` from Task 1.
- Produces `candidatsRecrutement`, `upsertCandidatRecrutement`, `deleteCandidatRecrutement` in the hook result.

- [ ] **Step 1: Add failing tests or fixtures for state serialization**

Étendre le test de persistance disponible ou ajouter un test ciblé qui vérifie qu’un candidat est inclus dans l’état sauvegardé et restauré.

- [ ] **Step 2: Implement state integration**

Ajouter l’état à l’initialisation, au stockage local, au payload cloud, à l’export/restauration et au nettoyage de l’espace pédagogique; normaliser les enregistrements lus.

- [ ] **Step 3: Verify**

Run: `npm.cmd run lint; npm.cmd test`

Expected: TypeScript and test suite pass.

- [ ] **Step 4: Commit**

`git commit -m "feat: persist recruitment candidates"`

### Task 3: Vue recrutement et intégration

**Files:**
- Create: `src/components/recruitment/RecruitmentView.tsx`

**Interfaces:**
- Consumes `CandidatRecrutement[]`, CRUD callbacks and `onNavigate('salaries')`.
- Produces a responsive recruitment workspace with list, editable detail and integration checklist.

- [ ] **Step 1: Write the component behavior test where practical**

Tester au minimum la progression exposée par le service pour une intégration achevée et refusée; conserver les interactions de formulaire simples et accessibles.

- [ ] **Step 2: Implement the view**

Afficher l’état vide, la création d’un candidat fictif, le suivi des statuts, l’entretien, la proposition, la checklist et le raccourci final vers les dossiers salariés. Masquer le raccourci d’intégration pour un refus.

- [ ] **Step 3: Build verification**

Run: `npm.cmd run lint; npm.cmd run build`

Expected: production build passes and mobile classes are present.

- [ ] **Step 4: Commit**

`git commit -m "feat: add recruitment and onboarding workspace"`

### Task 4: Navigation, routage et régression

**Files:**
- Modify: `src/components/common/NavigationTabs.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Add the `recrutement` navigation type and entry**

Placer « Recrutement & intégration » avant « Dossiers du personnel » avec une icône `UserRoundPlus`.

- [ ] **Step 2: Add the lazy route and hook props**

Charger `RecruitmentView`, lui passer les données et relier le raccourci final à `setOngletActif('salaries')`.

- [ ] **Step 3: Run full verification**

Run: `npm.cmd test; npm.cmd run lint; npm.cmd run build`

Expected: all commands pass; if Node’s `uv_os_get_passwd` environment fault recurs, execute bundled tests as the documented fallback and record it.

- [ ] **Step 4: Manual workflow**

Créer un candidat, le faire passer par entretien, proposition et intégration, terminer la checklist et vérifier le lien vers les dossiers salariés; refuser un autre candidat et vérifier l’absence de raccourci d’intégration.

- [ ] **Step 5: Commit**

`git commit -m "feat: route recruitment workflow"`

## Self-Review

- Le plan couvre le modèle, la persistance, la vue et le routage.
- Aucun lot ne modifie un salarié automatiquement ou les données de paie.
- Les tests ciblent données anciennes, refus, checklist et persistance.
- Les données sensibles et fichiers réels restent hors périmètre.
