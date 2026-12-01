# Rapports RH et traçabilité — Lot 7

## Intention

Fournir une synthèse exploitable des données pédagogiques RH et un historique chronologique des opérations de l’espace de travail.

## Objectifs

- Présenter les indicateurs d’effectif, de contrats, d’absentéisme et de masse salariale à partir des données déjà enregistrées.
- Permettre l’export CSV des rapports visibles.
- Enregistrer un journal des opérations RH applicatives, conservé en mode local et synchronisé selon la persistance existante.
- Afficher date, catégorie, action et cible; ne jamais enregistrer de secret, jeton, mot de passe ou donnée d’authentification.
- Rendre le journal filtrable et permettre la purge explicite de son contenu depuis les paramètres.

## Approches

1. Écran unique avec rapports calculés et journal persistant — retenu pour réunir synthèse et traçabilité dans un espace cohérent.
2. Rapports seulement calculés — écarté car ne répond pas à la traçabilité demandée.
3. Audit serveur uniquement — écarté car ne couvre pas le mode local pédagogique.

## Contraintes et exclusions

- Interface française, responsive, fonctionnelle avec données vides ou incomplètes.
- Les rapports ne modifient aucune donnée métier.
- Le journal ne contient que des métadonnées d’opération et des identifiants/labels de cible; aucune valeur de paie détaillée ni donnée d’authentification.
- Les données suivent l’espace utilisateur et les règles RLS existantes.
- Les exports sont clairement marqués pédagogiques.

## Indicateurs

- Effectif actif, sorti et suspendu.
- Contrats par type et échéances CDD.
- Jours d’absence approuvés sur la période sélectionnée.
- Masse salariale brute et nette issue des bulletins de la période sélectionnée.

## Critères d’acceptation

- Changer de période recalcule les indicateurs depuis les collections présentes.
- Exporter les indicateurs et répartitions en CSV UTF-8 lisible dans les tableurs.
- Consulter et filtrer le journal par catégorie; les événements les plus récents apparaissent en premier.
- Les opérations principales (salarié, contrat, présence, congé, bulletin, procédure, candidat, compétence, entretien, action de formation) laissent une trace sans enregistrer leur payload complet.
- Le journal est inclus dans sauvegarde/restauration locale et synchronisation cloud.
- Le journal peut être vidé explicitement.
