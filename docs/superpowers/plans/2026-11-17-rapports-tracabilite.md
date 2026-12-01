# Rapports RH et traçabilité Implementation Plan

> **For agentic workers:** Execute inline task by task. Steps use checkbox syntax.

**Goal:** Ajouter les rapports pédagogiques exportables et un journal chronologique des opérations RH.

**Architecture:** Les rapports sont calculés dans un service pur depuis l’état existant. Le journal conserve uniquement des métadonnées minimales d’événements dans l’état local/cloud; les CRUD de `useAppData` alimentent le journal. Une vue dédiée expose indicateurs, exports CSV et historique filtrable.

**Tech Stack:** React, TypeScript, Vite, Supabase existant.

**Spec:** `docs/superpowers/specs/2026-11-17-rapports-tracabilite-design.md`

## Global Constraints
- Ne jamais enregistrer les secrets, identifiants de connexion ou payloads complets.
- Les rapports restent calculés et ne modifient pas les données RH.
- Fonctionnement local/cloud, français et responsive.

## Tasks

### Task 1: Calculs et export
- Créer `src/services/rapportsRH.ts` et tests purs pour effectif, contrats, absences et masses brutes/nettes.
- Ajouter export CSV pédagogique réutilisable dans `exportService.ts`.

### Task 2: Journal d’audit et persistance
- Ajouter le type `EvenementAudit`, la collection au state IndexedDB, cloudSync et migration Supabase avec RLS propriétaire.
- Ajouter `ajouterEvenementAudit` et intégrer les opérations CRUD sans payload sensible; limiter l’historique à 2000 entrées.
- Inclure export/restauration, nettoyage du journal et affichage paramètres.

### Task 3: Interface et livraison
- Créer `RapportsAuditView.tsx` avec période, cartes et répartitions, bouton CSV, filtre catégories et liste chronologique.
- Ajouter navigation et routage.
- Vérifier TypeScript, tests métier, build et déployer en production sur `simulrh.one`.
