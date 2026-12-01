# Compétences et formation Implementation Plan

> **For agentic workers:** Execute inline task by task. Steps use checkbox syntax.

**Goal:** Ajouter la gestion du référentiel de compétences, des entretiens individuels et du plan de développement/formation d’entreprise.

**Architecture:** Ajouter trois collections au modèle pédagogique existant, avec opérations CRUD dans `useAppData`, persistance IndexedDB et Supabase, et export/restauration. Une vue React à onglets consomme ces collections sans modifier les salariés ni la paie.

**Tech Stack:** React, TypeScript, Vite, Supabase existant.

**Spec:** `docs/superpowers/specs/2026-11-17-competences-formation-design.md`

## Global Constraints
- Données fictives, pédagogiques et persistées dans l’espace existant.
- Aucun effet sur rémunération, paie, promotion ou discipline.
- Respecter la synchronisation cloud/local et le français responsive.

## Tasks

### Task 1: Modèle et opérations
- Ajouter types `CompetenceReferentiel`, `EntretienEvaluation`, `ActionDeveloppement`, niveaux d’évaluation et statuts.
- Ajouter collections et opérations CRUD dans `useAppData`.
- Ajouter une migration RLS propriétaire et les trois tables à `cloudSync`.
- Inclure les collections dans export/restauration et vidage de l’espace.

### Task 2: Interface Compétences & formation
- Créer `CompetencesFormationView.tsx` à trois vues : référentiel, entretiens, plan de formation.
- Permettre édition des compétences, entretiens multi-compétences, objectifs et actions de développement.
- Ajouter filtres/synthèse d’actions, liens vers les fiches salariés et états vides accessibles.
- Ajouter onglet et routage dans `NavigationTabs.tsx` et `App.tsx`.

### Task 3: Vérification et livraison
- Vérifier TypeScript, tests ciblés (via fallback esbuild si `tsx` échoue avec uv_os_get_passwd) et build production.
- Relire les changements pour confirmer l’absence de mutation des données de paie.
- Déployer en production sur le projet Vercel `mon-dossier-grh` dans l’équipe `easydigia`.
