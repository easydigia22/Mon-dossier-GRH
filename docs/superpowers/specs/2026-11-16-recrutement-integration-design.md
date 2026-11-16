# Recrutement et intégration — Spécification (lot 5)

## Intention

Faire pratiquer le parcours RH amont sans mélanger candidats et salariés : un apprenant suit un candidat, prépare un entretien, émet une proposition puis suit une checklist d’intégration. La création d’un salarié reste volontaire et se fait dans le module existant des dossiers du personnel.

## Objectifs

- Ajouter un onglet **Recrutement & intégration** accessible au même titre que les modules RH existants.
- Gérer un candidat fictif avec : identité professionnelle minimale, poste ciblé, date de candidature, source et statut.
- Permettre les statuts : `candidature`, `entretien`, `proposition`, `integration`, `termine`, `refuse`.
- Enregistrer les notes d’entretien et les paramètres de proposition (poste, salaire proposé, date envisagée).
- Afficher une checklist d’intégration pédagogique : contrat, accueil, CNSS, matériel, formation sécurité et présentation d’équipe.
- Présenter une action claire vers **Dossiers du personnel** lorsqu’une intégration est terminée, sans créer ni modifier automatiquement un salarié.

## Hors périmètre

- Aucun CV réel, pièce d’identité réelle, pièce jointe, e-mail ou donnée personnelle sensible.
- Aucun calcul de paie ni rattachement automatique aux bulletins, contrats, congés ou présences.
- Aucun envoi d’e-mail ou calendrier externe.
- Pas de conversion automatique candidat → salarié.

## Approches considérées

1. **Parcours pédagogique séparé — retenu.** Les candidats résident dans leur propre collection, et le passage au dossier salarié est un geste explicite. Cela protège les données de paie et rend chaque étape évaluable.
2. Conversion automatique vers un salarié. Écartée : elle risquerait de créer un dossier de paie prématuré ou incomplet.
3. Suivi recrutement sans intégration. Écartée : ne couvre pas le besoin de préparer l’arrivée du candidat retenu.

## Expérience attendue

L’onglet affiche une liste de candidats avec leur étape et une action pour créer ou modifier une fiche. La fiche détaille l’entretien, la proposition et la checklist d’intégration. Une intégration achevée affiche le raccourci « Créer le dossier salarié » vers le module existant, accompagné d’un rappel : les informations devront être saisies et vérifiées dans le dossier salarié.

## Données et persistance

Une structure `CandidatRecrutement` est stockée dans le même état local/cloud pédagogique que les autres entités. Elle ne porte que des données fictives : nom, prénom, e-mail fictif optionnel, poste, source, dates, statut, notes, proposition et checklist. Les sauvegardes/exportations de l’état applicatif l’incluent.

## Contraintes

- Interface française, responsive et utilisable avec une liste vide.
- Mode local et synchronisation existante préservés.
- Toute donnée nouvelle est fictive et explicitement présentée comme pédagogique.
- Les mises à jour ne modifient jamais un salarié existant ni ses données de paie.
- Les contrôles TypeScript et le build doivent rester verts.

## Critères d’acceptation

- Un candidat peut progresser de la candidature à l’intégration sans créer de salarié.
- Un candidat refusé ne présente plus la checklist d’intégration comme action principale.
- La checklist calcule sa progression sans exception si elle est absente des données anciennes.
- Une intégration terminée oriente vers le module salarié, sans transfert automatique de données.
