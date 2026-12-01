import { useEffect, useState } from 'react';
import { CONTRATS_DEMO, DEMANDES_CONGES_DEMO, ENTREPRISE_DEMO, ENTREPRISE_VIDE, EVENEMENTS_PRESENCE_DEMO, RUBRIQUES_SAISIES_DEMO, SALARIES_DEMO } from '../data/initialDemoData';
import { MISSIONS_PEDAGOGIQUES } from '../data/missionsData';
import { cloudEnabled, loadCloudState, saveCloudState } from '../services/cloudSync';
import { AppDatabaseState, clearAllLocalData, loadAppState, saveAppState } from '../services/db';
import { calculerBulletinPaie } from '../services/payrollEngine';
import {
  ajouterRubrique as ajouterRubriqueStore,
  appliquerRubriqueCategorie as appliquerRubriqueCategorieStore,
  getRubriques,
  repartirRubriques,
  supprimerRubrique as supprimerRubriqueStore
} from '../services/rubriques';
import { REGLES_JURIDIQUES_MAROC } from '../services/rulesData';
import { normaliserCandidat, normaliserCandidatsRecrutement } from '../services/recrutement';
import {
  BulletinPaie,
  CandidatRecrutement,
  CompetenceReferentiel,
  EntretienEvaluation,
  ActionDeveloppement,
  EvenementAudit,
  ClassePedagogique,
  Contrat,
  DemandeConge,
  Entreprise,
  EvenementPresence,
  MissionExercice,
  ModePedagogique,
  NiveauPedagogique,
  ProcedureDisciplinaire,
  RegleParametreJuridique,
  RubriquePersonnalisee,
  RubriquesSalariePeriode,
  Salarie,
  TentativeExercice
} from '../types';

export function useAppData() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [cloudOk, setCloudOk] = useState(true);
  // Un nouvel espace de travail démarre VIDE : aucune donnée fictive n'est injectée.
  // Le jeu de démonstration (SARL Atlas) reste disponible à la demande via
  // reinitialiserDonneesDemo(). Le vrai travail saisi par les stagiaires/formateurs
  // est ainsi le seul contenu visible.
  const [entreprise, setEntreprise] = useState<Entreprise>(ENTREPRISE_VIDE);
  const [salaries, setSalaries] = useState<Salarie[]>([]);
  const [contrats, setContrats] = useState<Contrat[]>([]);
  const [evenementsPresence, setEvenementsPresence] = useState<EvenementPresence[]>([]);
  const [demandesConges, setDemandesConges] = useState<DemandeConge[]>([]);
  const [bulletins, setBulletins] = useState<BulletinPaie[]>([]);
  const [rubriquesSaisies, setRubriquesSaisies] = useState<RubriquesSalariePeriode[]>([]);
  const [regles, setRegles] = useState<RegleParametreJuridique[]>(REGLES_JURIDIQUES_MAROC);
  const [missions] = useState<MissionExercice[]>(MISSIONS_PEDAGOGIQUES);
  const [tentatives, setTentatives] = useState<TentativeExercice[]>([]);
  const [classes, setClasses] = useState<ClassePedagogique[]>([]);
  const [procedures, setProcedures] = useState<ProcedureDisciplinaire[]>([]);
  const [candidatsRecrutement, setCandidatsRecrutement] = useState<CandidatRecrutement[]>([]);
  const [competencesReferentiel, setCompetencesReferentiel] = useState<CompetenceReferentiel[]>([]);
  const [entretiensEvaluation, setEntretiensEvaluation] = useState<EntretienEvaluation[]>([]);
  const [actionsDeveloppement, setActionsDeveloppement] = useState<ActionDeveloppement[]>([]);
  const [journalAudit, setJournalAudit] = useState<EvenementAudit[]>([]);

  // Paramètres d'exécution
  const [periodeActive, setPeriodeActive] = useState<string>('2025-01');
  const [modePedagogique, setModePedagogique] = useState<ModePedagogique>('demonstration');
  const [niveau, setNiveau] = useState<NiveauPedagogique>('essentiel');
  const [nomStagiaireActif, setNomStagiaireActif] = useState<string>('Stagiaire OFPPT');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'warning' | 'error' } | null>(null);

  // Charger l'état au démarrage
  useEffect(() => {
    async function init() {
      try {
        // Priorité au cloud (compte connecté) ; à défaut, reprise des données locales
        // (ce qui migre automatiquement un ancien espace IndexedDB vers Supabase à la 1re sauvegarde).
        // La copie locale est toujours lue : elle sert de source pour les données
        // non encore synchronisées dans le cloud (ex. rubriques saisies).
        const local = await loadAppState();
        let stored: AppDatabaseState | null = null;
        if (cloudEnabled) {
          try {
            stored = await loadCloudState();
          } catch (e) {
            console.error('Chargement Supabase impossible, repli sur les données locales:', e);
            setCloudOk(false);
          }
        }
        if (!stored) stored = local;
        // Rubriques saisies : non portées par l'état cloud → repli sur la copie locale.
        const rubriquesStockees = stored?.rubriquesSaisies ?? local?.rubriquesSaisies;
        if (rubriquesStockees) setRubriquesSaisies(rubriquesStockees);
        if (stored) {
          if (stored.entreprise) setEntreprise(stored.entreprise);
          if (stored.salaries && stored.salaries.length > 0) setSalaries(stored.salaries);
          if (stored.contrats) setContrats(stored.contrats);
          if (stored.evenementsPresence) setEvenementsPresence(stored.evenementsPresence);
          if (stored.demandesConges) setDemandesConges(stored.demandesConges);
          if (stored.bulletins) setBulletins(stored.bulletins);
          if (stored.regles) setRegles(stored.regles);
          if (stored.tentatives) setTentatives(stored.tentatives);
          if (stored.classes) setClasses(stored.classes);
          if (stored.procedures) setProcedures(stored.procedures);
          if (stored.candidatsRecrutement) setCandidatsRecrutement(normaliserCandidatsRecrutement(stored.candidatsRecrutement));
          if (stored.competencesReferentiel) setCompetencesReferentiel(stored.competencesReferentiel);
          if (stored.entretiensEvaluation) setEntretiensEvaluation(stored.entretiensEvaluation);
          if (stored.actionsDeveloppement) setActionsDeveloppement(stored.actionsDeveloppement);
          if (stored.journalAudit) setJournalAudit(stored.journalAudit);
          if (stored.parametresApp) {
            setPeriodeActive(stored.parametresApp.periodeActive || '2025-01');
            setModePedagogique(stored.parametresApp.modePedagogique || 'demonstration');
            setNiveau(stored.parametresApp.niveau || 'essentiel');
            setNomStagiaireActif(stored.parametresApp.nomStagiaireActif || 'Stagiaire OFPPT');
          }
        }
        // Aucun état stocké : l'espace reste vide (pas de bulletins de démonstration).
      } catch (e) {
        console.error('Erreur chargement initial:', e);
      } finally {
        setIsLoaded(true);
      }
    }
    init();
  }, []);

  // Sauvegarde automatique lorsque les données changent
  useEffect(() => {
    if (!isLoaded) return;
    const saveTimeout = setTimeout(() => {
      const snapshot: AppDatabaseState = {
        version: 1,
        derniereSauvegarde: new Date().toISOString(),
        entreprise,
        salaries,
        contrats,
        evenementsPresence,
        demandesConges,
        bulletins,
        regles,
        missions,
        tentatives,
        classes,
        procedures,
        candidatsRecrutement,
        competencesReferentiel,
        entretiensEvaluation,
        actionsDeveloppement,
        journalAudit,
        rubriquesSaisies,
        parametresApp: {
          periodeActive,
          modePedagogique,
          niveau,
          nomStagiaireActif
        }
      };

      // Copie locale systématique (hors-ligne), puis synchronisation Supabase
      saveAppState(snapshot);
      if (cloudEnabled) {
        saveCloudState(snapshot)
          .then(() => setCloudOk(true))
          .catch((e) => {
            console.error('Synchronisation Supabase échouée:', e);
            setCloudOk(false);
          });
      }
    }, 400);

    return () => clearTimeout(saveTimeout);
  }, [
    isLoaded,
    entreprise,
    salaries,
    contrats,
    evenementsPresence,
    demandesConges,
    bulletins,
    regles,
    tentatives,
    classes,
    procedures,
    candidatsRecrutement,
    competencesReferentiel,
    entretiensEvaluation,
    actionsDeveloppement,
    journalAudit,
    rubriquesSaisies,
    periodeActive,
    modePedagogique,
    niveau,
    nomStagiaireActif
  ]);

  const showNotification = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  /**
   * Calcul déterministe de tous les bulletins pour une période donnée
   */
  const calculerTousLesBulletinsPeriode = (
    periode: string,
    listeSalaries: Salarie[] = salaries,
    listeEvts: EvenementPresence[] = evenementsPresence,
    listeRubriques: RubriquesSalariePeriode[] = rubriquesSaisies
  ) => {
    const nouveauxBulletins: BulletinPaie[] = [];

    listeSalaries.forEach((sal) => {
      // Filtrer les événements de présence du salarié pour ce mois
      const evtsMois = listeEvts.filter(
        (e) => e.salarieId === sal.id && e.dateDebut.startsWith(periode) && e.statut === 'Approuvee'
      );

      let h25 = 0;
      let h50 = 0;
      let h100 = 0;
      let hAbsence = 0;

      evtsMois.forEach((e) => {
        if (e.type === 'heures_sup_jour_25') h25 += e.duree;
        if (e.type === 'heures_sup_nuit_50' || e.type === 'heures_sup_repos_jour_50') h50 += e.duree;
        if (e.type === 'heures_sup_repos_nuit_100') h100 += e.duree;
        if (e.type === 'absence_injustifiee' || e.type === 'arret_maladie') {
          hAbsence += e.unite === 'jours' ? e.duree * 8 : e.duree;
        }
      });

      // Rubriques saisies par l'utilisateur pour ce salarié et ce mois, réparties
      // vers les familles attendues par le moteur selon leur traitement fiscal/social.
      const { primesDiverses: primes, indemnitesNonImposables: indemnitesExonerees, avantagesEnNature: avantages } =
        repartirRubriques(getRubriques(listeRubriques, sal.id, periode));

      let acomptes = 0;
      if (sal.matricule === 'M002' && periode === '2025-01') {
        acomptes = 1000;
      }

      const bulletin = calculerBulletinPaie({
        salarie: sal,
        periodeMois: periode,
        heuresSup25: h25,
        heuresSup50: h50,
        heuresSup100: h100,
        heuresAbsence: hAbsence,
        primesDiverses: primes,
        indemnitesNonImposables: indemnitesExonerees,
        avantagesEnNature: avantages,
        acomptesAvances: acomptes
      });

      nouveauxBulletins.push(bulletin);
    });

    setBulletins((prev) => {
      // Conserver les bulletins d'autres périodes, remplacer ceux de la période en cours non scellés
      const autres = prev.filter((b) => b.periodeMois !== periode || b.estSnapshotScelle);
      return [...autres, ...nouveauxBulletins];
    });

    showNotification(`Bulletins de la période ${periode} calculés avec succès (${nouveauxBulletins.length} salariés)`, 'success');
  };

  /**
   * Clôturer la paie d'une période pour sceller l'historique
   */
  const cloturerPeriode = (periode: string) => {
    setBulletins((prev) =>
      prev.map((b) => {
        if (b.periodeMois === periode) {
          return {
            ...b,
            statut: 'Cloture',
            estSnapshotScelle: true,
            dateCloture: new Date().toISOString()
          };
        }
        return b;
      })
    );
    showNotification(`La période ${periode} a été clôturée. Les bulletins sont scellés.`, 'success');
  };

  /**
   * Réinitialisation de la copie de démonstration
   */
  const reinitialiserDonneesDemo = async () => {
    await clearAllLocalData();
    setEntreprise(ENTREPRISE_DEMO);
    setSalaries(SALARIES_DEMO);
    setContrats(CONTRATS_DEMO);
    setEvenementsPresence(EVENEMENTS_PRESENCE_DEMO);
    setDemandesConges(DEMANDES_CONGES_DEMO);
    setRegles(REGLES_JURIDIQUES_MAROC);
    setTentatives([]);
    setProcedures([]);
    setCandidatsRecrutement([]);
    setCompetencesReferentiel([]); setEntretiensEvaluation([]); setActionsDeveloppement([]);
    setJournalAudit([]);
    setRubriquesSaisies(RUBRIQUES_SAISIES_DEMO);
    calculerTousLesBulletinsPeriode('2025-01', SALARIES_DEMO, EVENEMENTS_PRESENCE_DEMO, RUBRIQUES_SAISIES_DEMO);
    showNotification('Jeu de données de démonstration réinitialisé avec succès.', 'info');
  };

  /**
   * Vider les DONNÉES PÉDAGOGIQUES de l'espace de travail (démo ET vrai travail).
   *
   * Efface entreprise, salariés, contrats, présences, congés, bulletins, tentatives
   * et procédures. La sauvegarde automatique propage la suppression en local et dans
   * le cloud (pushDiff supprime les lignes correspondantes du compte courant).
   *
   * IMPORTANT : les CLASSES et leurs rattachements stagiaires (classe_stagiaires)
   * sont VOLONTAIREMENT conservés — vider son espace ne doit pas faire perdre au
   * formateur ses groupes ni déconnecter les stagiaires rattachés. Le référentiel
   * juridique (règles) est également conservé (base légale, pas une donnée fictive).
   */
  const viderEspaceDeTravail = async () => {
    await clearAllLocalData();
    setEntreprise(ENTREPRISE_VIDE);
    setSalaries([]);
    setContrats([]);
    setEvenementsPresence([]);
    setDemandesConges([]);
    setBulletins([]);
    setTentatives([]);
    setProcedures([]);
    setCandidatsRecrutement([]);
    setCompetencesReferentiel([]); setEntretiensEvaluation([]); setActionsDeveloppement([]);
    setJournalAudit([]);
    setRubriquesSaisies([]);
    // Classes et règles conservées intentionnellement.
    showNotification('Données pédagogiques vidées. Vos classes et stagiaires rattachés sont conservés.', 'success');
  };

  /**
   * Ajouter ou modifier un salarié
   */
  const upsertSalarie = (salarie: Salarie) => {
    ajouterEvenementAudit('salarie', salaries.some((s) => s.id === salarie.id) ? 'modification' : 'creation', salarie.matricule, `Fiche salarié ${salarie.prenom} ${salarie.nom}`);
    setSalaries((prev) => {
      const exists = prev.some((s) => s.id === salarie.id);
      if (exists) {
        return prev.map((s) => (s.id === salarie.id ? salarie : s));
      }
      return [...prev, salarie];
    });
    showNotification(`Salarié ${salarie.nom} ${salarie.prenom} (${salarie.matricule}) enregistré.`, 'success');
  };

  /**
   * Supprimer un salarié ET tout ce qui lui est rattaché (contrats, présences, congés,
   * bulletins, rubriques saisies, procédures disciplinaires) : sans cette cascade,
   * des enregistrements orphelins resteraient dans le livre de paie, la CNSS, etc.
   * La sauvegarde automatique propage les suppressions en local et dans le cloud.
   */
  const deleteSalarie = (salarieId: string) => {
    ajouterEvenementAudit('salarie', 'suppression', salarieId, 'Suppression d’une fiche salarié');
    const sal = salaries.find((s) => s.id === salarieId);
    setSalaries((prev) => prev.filter((s) => s.id !== salarieId));
    setContrats((prev) => prev.filter((c) => c.salarieId !== salarieId));
    setEvenementsPresence((prev) => prev.filter((e) => e.salarieId !== salarieId));
    setDemandesConges((prev) => prev.filter((d) => d.salarieId !== salarieId));
    setBulletins((prev) => prev.filter((b) => b.salarieId !== salarieId));
    setRubriquesSaisies((prev) => prev.filter((r) => r.salarieId !== salarieId));
    setProcedures((prev) => prev.filter((p) => p.salarieId !== salarieId));
    showNotification(
      sal
        ? `Salarié ${sal.nom} ${sal.prenom} (${sal.matricule}) supprimé avec ses données rattachées.`
        : 'Salarié supprimé.',
      'info'
    );
  };

  /**
   * Supprimer un bulletin de paie (y compris scellé : l'utilisateur confirme côté écran).
   * Un bulletin supprimé peut être régénéré via « Préparation paie » > Calculer.
   */
  const deleteBulletin = (bulletinId: string) => {
    setBulletins((prev) => prev.filter((b) => b.id !== bulletinId));
    showNotification('Bulletin de paie supprimé. Relancez le calcul de la période pour le régénérer.', 'info');
  };

  /**
   * Supprimer une demande de congé
   */
  const deleteDemandeConge = (demandeId: string) => {
    setDemandesConges((prev) => prev.filter((d) => d.id !== demandeId));
    showNotification('Demande de congé supprimée.', 'info');
  };

  /**
   * Ajouter ou modifier un contrat et synchroniser le profil salarié
   */
  const upsertContrat = (contrat: Contrat) => {
    ajouterEvenementAudit('contrat', contrats.some((c) => c.id === contrat.id) ? 'modification' : 'creation', contrat.numeroContrat, 'Fiche contrat enregistrée');
    setContrats((prev) => {
      const exists = prev.some((c) => c.id === contrat.id);
      if (exists) {
        return prev.map((c) => (c.id === contrat.id ? contrat : c));
      }
      return [...prev, contrat];
    });

    // Synchronisation automatique avec le profil du salarié
    setSalaries((prev) =>
      prev.map((sal) => {
        if (sal.id === contrat.salarieId) {
          const updatedHistory = [
            ...(sal.historiqueEvenements || []),
            {
              date: new Date().toISOString().split('T')[0],
              description: `Mise à jour contrat ${contrat.type} N° ${contrat.numeroContrat} - Poste: ${contrat.poste} (${contrat.salaireBaseMensuel} MAD)`,
              auteur: 'Gestionnaire RH'
            }
          ];

          return {
            ...sal,
            poste: contrat.statut === 'en_cours' ? contrat.poste : sal.poste,
            salaireBaseMensuel: contrat.statut === 'en_cours' ? contrat.salaireBaseMensuel : sal.salaireBaseMensuel,
            contratActuelId: contrat.statut === 'en_cours' ? contrat.id : sal.contratActuelId,
            historiqueEvenements: updatedHistory
          };
        }
        return sal;
      })
    );

    showNotification(`Contrat ${contrat.numeroContrat} enregistré et profil salarié synchronisé.`, 'success');
  };

  /**
   * Supprimer un contrat
   */
  const deleteContrat = (contratId: string) => {
    ajouterEvenementAudit('contrat', 'suppression', contratId, 'Suppression d’un contrat');
    setContrats((prev) => prev.filter((c) => c.id !== contratId));
    showNotification('Contrat supprimé avec succès.', 'info');
  };

  /**
   * Ajouter, modifier ou clôturer une procédure disciplinaire
   */
  const upsertProcedure = (procedure: ProcedureDisciplinaire) => {
    const avecHorodatage = { ...procedure, misAJourLe: new Date().toISOString() };
    setProcedures((prev) => {
      const exists = prev.some((p) => p.id === procedure.id);
      if (exists) {
        return prev.map((p) => (p.id === procedure.id ? avecHorodatage : p));
      }
      return [...prev, avecHorodatage];
    });
    showNotification(
      procedure.statut === 'cloturee' ? 'Procédure disciplinaire clôturée.' : 'Procédure disciplinaire enregistrée.',
      'success'
    );
  };

  /**
   * Supprimer une procédure disciplinaire (ex: ouverte par erreur)
   */
  const deleteProcedure = (procedureId: string) => {
    setProcedures((prev) => prev.filter((p) => p.id !== procedureId));
    showNotification('Procédure disciplinaire supprimée.', 'info');
  };

  const upsertCandidatRecrutement = (candidat: CandidatRecrutement) => {
    ajouterEvenementAudit('recrutement', candidatsRecrutement.some((x) => x.id === candidat.id) ? 'modification' : 'creation', candidat.id, 'Fiche candidat mise à jour');
    const value = normaliserCandidat({ ...candidat, misAJourLe: new Date().toISOString() });
    setCandidatsRecrutement((prev) => prev.some((item) => item.id === value.id) ? prev.map((item) => item.id === value.id ? value : item) : [...prev, value]);
    showNotification('Candidat enregistré.', 'success');
  };
  const deleteCandidatRecrutement = (id: string) => setCandidatsRecrutement((prev) => prev.filter((item) => item.id !== id));
  const upsertCompetence = (item: CompetenceReferentiel) => { ajouterEvenementAudit('competence', competencesReferentiel.some((x) => x.id === item.id) ? 'modification' : 'creation', item.id, 'Compétence du référentiel enregistrée'); setCompetencesReferentiel((prev) => prev.some((x) => x.id === item.id) ? prev.map((x) => x.id === item.id ? item : x) : [...prev, item]); };
  const deleteCompetence = (id: string) => setCompetencesReferentiel((prev) => prev.filter((x) => x.id !== id));
  const upsertEntretien = (item: EntretienEvaluation) => { ajouterEvenementAudit('entretien', 'creation', item.id, 'Entretien d’évaluation enregistré'); setEntretiensEvaluation((prev) => prev.some((x) => x.id === item.id) ? prev.map((x) => x.id === item.id ? item : x) : [...prev, item]); };
  const deleteEntretien = (id: string) => setEntretiensEvaluation((prev) => prev.filter((x) => x.id !== id));
  const upsertActionDeveloppement = (item: ActionDeveloppement) => { ajouterEvenementAudit('formation', 'modification', item.id, 'Action de développement mise à jour'); setActionsDeveloppement((prev) => prev.some((x) => x.id === item.id) ? prev.map((x) => x.id === item.id ? item : x) : [...prev, item]); };
  const deleteActionDeveloppement = (id: string) => setActionsDeveloppement((prev) => prev.filter((x) => x.id !== id));
  const ajouterEvenementAudit = (categorie: EvenementAudit['categorie'], action: EvenementAudit['action'], cible: string, resume: string) => setJournalAudit((prev) => [{ id: crypto.randomUUID(), date: new Date().toISOString(), categorie, action, cible, resume }, ...prev].slice(0, 2000));
  const viderJournalAudit = () => setJournalAudit([]);
  const restaurerJournalAudit = (items: EvenementAudit[]) => setJournalAudit(items.slice(0, 2000));
  const restaurerCandidatsRecrutement = (candidats: CandidatRecrutement[]) => {
    setCandidatsRecrutement(normaliserCandidatsRecrutement(candidats));
  };

  /**
   * Ajouter ou modifier un événement de présence (avec période de paie liée)
   */
  const upsertEvenementPresence = (evt: EvenementPresence) => {
    const periode = evt.periodeMois || evt.dateDebut.substring(0, 7);
    const evtAvecPeriode: EvenementPresence = {
      ...evt,
      periodeMois: periode
    };

    setEvenementsPresence((prev) => {
      const exists = prev.some((e) => e.id === evt.id);
      if (exists) {
        return prev.map((e) => (e.id === evt.id ? evtAvecPeriode : e));
      }
      return [...prev, evtAvecPeriode];
    });
    showNotification(`Événement de pointage enregistré pour la période ${periode}.`, 'success');
  };

  /**
   * Supprimer un événement de présence
   */
  const deleteEvenementPresence = (evtId: string) => {
    setEvenementsPresence((prev) => prev.filter((e) => e.id !== evtId));
    showNotification('Événement de présence supprimé.', 'info');
  };

  /**
   * Ajouter ou approuver une demande de congé
   */
  const upsertDemandeConge = (demande: DemandeConge) => {
    setDemandesConges((prev) => {
      const exists = prev.some((d) => d.id === demande.id);
      if (exists) {
        return prev.map((d) => (d.id === demande.id ? demande : d));
      }
      return [...prev, demande];
    });
    showNotification(`Demande de congé mise à jour (${demande.statut}).`, 'info');
  };

  /**
   * Enregistrer une tentative de mission par le stagiaire
   */
  const soumettreTentative = (tentative: TentativeExercice) => {
    setTentatives((prev) => {
      const filtered = prev.filter((t) => t.id !== tentative.id);
      return [...filtered, tentative];
    });
    showNotification('Votre mission a été enregistrée et soumise avec succès.', 'success');
  };

  /**
   * Ajouter une rubrique de paie (prime, indemnité ou avantage) à un salarié
   * pour une période donnée.
   */
  const ajouterRubriqueSalarie = (salarieId: string, periode: string, rubrique: RubriquePersonnalisee) => {
    setRubriquesSaisies((prev) => ajouterRubriqueStore(prev, salarieId, periode, rubrique));
    showNotification(`Rubrique « ${rubrique.libelle} » ajoutée. Relancez le calcul pour l'appliquer.`, 'success');
  };

  /** Supprimer la rubrique à l'index donné pour un salarié/période. */
  const supprimerRubriqueSalarie = (salarieId: string, periode: string, index: number) => {
    setRubriquesSaisies((prev) => supprimerRubriqueStore(prev, salarieId, periode, index));
    showNotification('Rubrique supprimée. Relancez le calcul pour mettre à jour le bulletin.', 'info');
  };

  /**
   * Appliquer une rubrique à tous les salariés d'une catégorie (qualification),
   * ou à tous si aucune catégorie n'est précisée, pour la période indiquée.
   */
  const appliquerRubriqueCategorieSalaries = (
    categorie: string | null,
    periode: string,
    rubrique: RubriquePersonnalisee
  ) => {
    const cibles = salaries.filter((s) => categorie === null || s.qualification === categorie);
    const ids = cibles.map((s) => s.id);
    setRubriquesSaisies((prev) => appliquerRubriqueCategorieStore(prev, ids, periode, rubrique));
    showNotification(
      `Rubrique « ${rubrique.libelle} » appliquée à ${ids.length} salarié(s). Relancez le calcul.`,
      'success'
    );
  };

  /** Rubriques saisies pour un salarié et une période (lecture pour l'UI). */
  const getRubriquesSalarie = (salarieId: string, periode: string): RubriquePersonnalisee[] =>
    getRubriques(rubriquesSaisies, salarieId, periode);

  return {
    isLoaded,
    cloudEnabled,
    cloudOk,
    entreprise,
    setEntreprise,
    salaries,
    contrats,
    evenementsPresence,
    demandesConges,
    bulletins,
    regles,
    missions,
    tentatives,
    classes,
    setClasses,
    periodeActive,
    setPeriodeActive,
    modePedagogique,
    setModePedagogique,
    niveau,
    setNiveau,
    nomStagiaireActif,
    setNomStagiaireActif,
    notification,
    showNotification,
    calculerTousLesBulletinsPeriode,
    cloturerPeriode,
    reinitialiserDonneesDemo,
    viderEspaceDeTravail,
    upsertSalarie,
    deleteSalarie,
    deleteBulletin,
    deleteDemandeConge,
    upsertContrat,
    deleteContrat,
    procedures,
    candidatsRecrutement,
    competencesReferentiel,
    entretiensEvaluation,
    actionsDeveloppement,
    journalAudit, ajouterEvenementAudit, viderJournalAudit, restaurerJournalAudit,
    upsertCompetence, deleteCompetence, upsertEntretien, deleteEntretien, upsertActionDeveloppement, deleteActionDeveloppement,
    upsertCandidatRecrutement,
    deleteCandidatRecrutement,
    restaurerCandidatsRecrutement,
    upsertProcedure,
    deleteProcedure,
    upsertEvenementPresence,
    deleteEvenementPresence,
    upsertDemandeConge,
    soumettreTentative,
    rubriquesSaisies,
    getRubriquesSalarie,
    ajouterRubriqueSalarie,
    supprimerRubriqueSalarie,
    appliquerRubriqueCategorieSalaries
  };
}
