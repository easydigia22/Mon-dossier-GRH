/**
 * SIMULRH
 * Simulateur RH & Paie — Formation OFPPT
 */

import React, { Suspense, lazy, useState } from 'react';
import { useAppData } from './hooks/useAppData';
import { Header } from './components/common/Header';
import { NavigationTabs, OngletNavigation } from './components/common/NavigationTabs';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Copyright, CopyrightImpression } from './components/common/Copyright';
import { CheckCircle2, AlertTriangle, Info, X, Loader2 } from 'lucide-react';
import type { UserRole } from './services/profile';
import { calculerAlertesRH } from './services/alertesRH';
import { construireEvenementsCalendrierRH } from './services/calendrierRH';

// Chargement différé des vues : seule la vue affichée est téléchargée, ce qui
// réduit fortement le poids du premier chargement (critique pour un partage WhatsApp).
const DashboardView = lazy(() => import('./components/dashboard/DashboardView').then((m) => ({ default: m.DashboardView })));
const CentrePilotageRH = lazy(() => import('./components/dashboard/CentrePilotageRH').then((m) => ({ default: m.CentrePilotageRH })));
const CalendrierRH = lazy(() => import('./components/dashboard/CalendrierRH').then((m) => ({ default: m.CalendrierRH })));
const RecruitmentView = lazy(() => import('./components/recruitment/RecruitmentView').then((m) => ({ default: m.RecruitmentView })));
const CompetencesFormationView = lazy(() => import('./components/competences/CompetencesFormationView').then((m) => ({ default: m.CompetencesFormationView })));
const RapportsAuditView = lazy(() => import('./components/reports/RapportsAuditView').then((m) => ({ default: m.RapportsAuditView })));
const FormateurDashboard = lazy(() => import('./components/dashboard/FormateurDashboard').then((m) => ({ default: m.FormateurDashboard })));
const CompanyView = lazy(() => import('./components/company/CompanyView').then((m) => ({ default: m.CompanyView })));
const EmployeesView = lazy(() => import('./components/employees/EmployeesView').then((m) => ({ default: m.EmployeesView })));
const ContractsView = lazy(() => import('./components/contracts/ContractsView').then((m) => ({ default: m.ContractsView })));
const PresenceView = lazy(() => import('./components/presence/PresenceView').then((m) => ({ default: m.PresenceView })));
const LeavesView = lazy(() => import('./components/leaves/LeavesView').then((m) => ({ default: m.LeavesView })));
const DisciplineView = lazy(() => import('./components/discipline/DisciplineView').then((m) => ({ default: m.DisciplineView })));
const AdminView = lazy(() => import('./components/admin/AdminView').then((m) => ({ default: m.AdminView })));
const SuperAdminView = lazy(() => import('./components/admin/SuperAdminView').then((m) => ({ default: m.SuperAdminView })));
const PayrollPreparationView = lazy(() => import('./components/payroll/PayrollPreparationView').then((m) => ({ default: m.PayrollPreparationView })));
const PayrollSlipsView = lazy(() => import('./components/payroll/PayrollSlipsView').then((m) => ({ default: m.PayrollSlipsView })));
const PayrollBookView = lazy(() => import('./components/payroll/PayrollBookView').then((m) => ({ default: m.PayrollBookView })));
const CnssView = lazy(() => import('./components/cnss/CnssView').then((m) => ({ default: m.CnssView })));
const DamancomView = lazy(() => import('./components/damancom/DamancomView').then((m) => ({ default: m.DamancomView })));
const DocumentsView = lazy(() => import('./components/documents/DocumentsView').then((m) => ({ default: m.DocumentsView })));
const MissionsView = lazy(() => import('./components/missions/MissionsView').then((m) => ({ default: m.MissionsView })));
const TrainerView = lazy(() => import('./components/trainer/TrainerView').then((m) => ({ default: m.TrainerView })));
const SettingsView = lazy(() => import('./components/settings/SettingsView').then((m) => ({ default: m.SettingsView })));

const ChargementVue: React.FC = () => (
  <div className="flex items-center justify-center py-24">
    <Loader2 className="w-6 h-6 animate-spin text-[#1C2459]" />
  </div>
);

interface AppProps {
  userEmail?: string;
  role?: UserRole;
  onSignOut?: () => void;
}

export default function App({ userEmail, role, onSignOut }: AppProps) {
  // mode local sans compte (role === undefined) : accès complet, comme avant.
  const estSuperAdmin = role === 'superadmin';
  // Le super-admin a les capacités d'un admin (plus l'espace Établissements).
  const estAdmin = role === 'admin' || estSuperAdmin;
  // L'admin reste « formateur » au sens des onglets : la spec lui garde l'Espace
  // Formateur, qui porte sa vue globale.
  const estFormateur = role === 'formateur' || estAdmin || role === undefined;
  // Compte formateur/admin « réel » (connecté) : son tableau de bord est le SUIVI
  // des stagiaires, pas le simulateur de paie de l'entreprise fictive. Le mode local
  // (role === undefined) et les stagiaires gardent le tableau de bord paie.
  const estFormateurReel = role === 'formateur' || estAdmin;

  const {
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
    upsertCandidatRecrutement,
    deleteCandidatRecrutement,
    restaurerCandidatsRecrutement,
    competencesReferentiel, entretiensEvaluation, actionsDeveloppement,
    journalAudit, ajouterEvenementAudit, viderJournalAudit, restaurerJournalAudit,
    upsertCompetence, deleteCompetence, upsertEntretien, deleteEntretien, upsertActionDeveloppement, deleteActionDeveloppement,
    upsertProcedure,
    deleteProcedure,
    upsertEvenementPresence,
    deleteEvenementPresence,
    upsertDemandeConge,
    soumettreTentative,
    getRubriquesSalarie,
    ajouterRubriqueSalarie,
    supprimerRubriqueSalarie,
    appliquerRubriqueCategorieSalaries
  } = useAppData();

  const [menuMobileOuvert, setMenuMobileOuvert] = useState(false);
  const [ongletActif, setOngletActifBrut] = useState<OngletNavigation>('dashboard');
  const setOngletActif = (onglet: OngletNavigation) => {
    // Un stagiaire ne doit jamais atterrir sur les espaces réservés au formateur
    const ongletsFormateur: OngletNavigation[] = ['formateur'];
    if (onglet === 'administration' && !estAdmin) return setOngletActifBrut('dashboard');
    if (onglet === 'etablissements' && !estSuperAdmin) return setOngletActifBrut('dashboard');
    setOngletActifBrut(ongletsFormateur.includes(onglet) && !estFormateur ? 'dashboard' : onglet);
  };
  const [selectedSalarieIdPourBulletin, setSelectedSalarieIdPourBulletin] = useState<string | undefined>(undefined);
  const alertesRH = calculerAlertesRH({ salaries, contrats, demandesConges, bulletins, periodeActive });
  const evenementsCalendrierRH = construireEvenementsCalendrierRH({ salaries, contrats, evenementsPresence, demandesConges, bulletins });

  const handleVoirBulletin = (salarieId: string) => {
    setSelectedSalarieIdPourBulletin(salarieId);
    setOngletActif('bulletins');
  };

  const handleToggleNiveau = () => {
    const nouveau = niveau === 'essentiel' ? 'avance' : 'essentiel';
    setNiveau(nouveau);
    const nbMissions = nouveau === 'avance' ? missions.length : missions.filter((m) => m.niveau === 'essentiel').length;
    showNotification(`Niveau ${nouveau} : ${nbMissions} mission(s) proposée(s) sur ${missions.length}.`, 'info');
  };

  const handleResetDemoConfirm = () => {
    if (confirm('Voulez-vous réinitialiser toutes les données de démonstration de la SARL Atlas ? Les modifications apportées seront effacées.')) {
      reinitialiserDonneesDemo();
    }
  };

  const handleViderEspaceConfirm = () => {
    if (
      confirm(
        "Vider l'espace de travail supprimera DÉFINITIVEMENT les données pédagogiques de ce compte (entreprise, salariés, contrats, présences, congés, bulletins, tentatives, procédures), en local comme dans le cloud. Vos CLASSES et stagiaires rattachés sont CONSERVÉS. Cette action est irréversible. Continuer ?"
      )
    ) {
      viderEspaceDeTravail();
    }
  };

  const fullAppState = {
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
    competencesReferentiel, entretiensEvaluation, actionsDeveloppement,
    journalAudit,
    parametresApp: {
      periodeActive,
      modePedagogique,
      niveau,
      nomStagiaireActif
    }
  };

  const handleRestoreState = (state: any) => {
    if (state.entreprise) setEntreprise(state.entreprise);
    if (state.salaries) salaries.splice(0, salaries.length, ...state.salaries);
    if (state.contrats) contrats.splice(0, contrats.length, ...state.contrats);
    if (state.evenementsPresence) evenementsPresence.splice(0, evenementsPresence.length, ...state.evenementsPresence);
    if (state.demandesConges) demandesConges.splice(0, demandesConges.length, ...state.demandesConges);
    if (state.classes) setClasses(state.classes);
    if (state.procedures) procedures.splice(0, procedures.length, ...state.procedures);
    if (state.candidatsRecrutement) restaurerCandidatsRecrutement(state.candidatsRecrutement);
    if (state.competencesReferentiel) competencesReferentiel.splice(0, competencesReferentiel.length, ...state.competencesReferentiel);
    if (state.entretiensEvaluation) entretiensEvaluation.splice(0, entretiensEvaluation.length, ...state.entretiensEvaluation);
    if (state.actionsDeveloppement) actionsDeveloppement.splice(0, actionsDeveloppement.length, ...state.actionsDeveloppement);
    if (state.journalAudit) restaurerJournalAudit(state.journalAudit);
    if (state.parametresApp) {
      if (state.parametresApp.periodeActive) setPeriodeActive(state.parametresApp.periodeActive);
      if (state.parametresApp.modePedagogique) setModePedagogique(state.parametresApp.modePedagogique);
      if (state.parametresApp.niveau) setNiveau(state.parametresApp.niveau);
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#FBF7F0] flex items-center justify-center relative">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-[#1C2459] border-t-[#149D92] rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold text-[#1C2459]">Chargement de SIMULRH...</p>
        </div>
        <Copyright className="absolute bottom-4 left-0 right-0 px-4" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#FBF7F0] text-[#172B4D]">
      {/* Barre de navigation verticale des onglets */}
      <NavigationTabs
        ongletActif={ongletActif}
        onSelectOnglet={setOngletActif}
        nombreSalaries={salaries.length}
        nombreMissions={missions.length}
        nombreAlertesRH={alertesRH.length}
        afficherEspaceFormateur={estFormateur}
        afficherAdministration={estAdmin}
        afficherSuperAdmin={estSuperAdmin}
        userEmail={userEmail}
        role={role}
        onSignOut={onSignOut}
        mobileOuvert={menuMobileOuvert}
        onFermerMobile={() => setMenuMobileOuvert(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`no-print fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg shadow-lg border text-xs font-semibold flex items-center gap-2 transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
              : notification.type === 'error'
              ? 'bg-red-50 text-red-900 border-red-300'
              : notification.type === 'warning'
              ? 'bg-amber-50 text-amber-900 border-amber-300'
              : 'bg-blue-50 text-[#1C2459] border-blue-300'
          }`}
        >
          {notification.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          {notification.type === 'error' && <AlertTriangle className="w-4 h-4 text-red-600" />}
          {notification.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-600" />}
          {notification.type === 'info' && <Info className="w-4 h-4 text-[#149D92]" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* En-tête global */}
      <Header
        periodeActive={periodeActive}
        onSelectPeriode={setPeriodeActive}
        modePedagogique={modePedagogique}
        onSelectMode={setModePedagogique}
        niveau={niveau}
        onToggleNiveau={handleToggleNiveau}
        onResetDemo={handleResetDemoConfirm}
        cloudStatus={!cloudEnabled ? 'off' : cloudOk ? 'ok' : 'error'}
        onOuvrirMenu={() => setMenuMobileOuvert(true)}
      />

      {/* Contenu principal de la vue active */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
       {/* Filet de sécurité : un plantage de vue n'affiche plus une page blanche.
           La `key` sur l'onglet réinitialise l'erreur quand on change de section. */}
       <ErrorBoundary key={ongletActif}>
       <Suspense fallback={<ChargementVue />}>
        {ongletActif === 'dashboard' && (
          estFormateurReel ? (
            <FormateurDashboard
              classes={classes}
              missions={missions}
              onNavigate={setOngletActif}
              showNotification={showNotification}
            />
          ) : (
            <DashboardView
              entreprise={entreprise}
              salaries={salaries}
              bulletins={bulletins}
              contrats={contrats}
              demandesConges={demandesConges}
              missions={missions}
              tentatives={tentatives}
              periodeActive={periodeActive}
              modePedagogique={modePedagogique}
              onNavigate={setOngletActif}
            />
          )
        )}

        {ongletActif === 'pilotage_rh' && <CentrePilotageRH alertes={alertesRH} onNavigate={setOngletActif} />}
        {ongletActif === 'calendrier_rh' && <CalendrierRH evenements={evenementsCalendrierRH} onNavigate={setOngletActif} />}

        {ongletActif === 'entreprise' && (
          <CompanyView
            entreprise={entreprise}
            onSaveEntreprise={setEntreprise}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'recrutement' && (
          <RecruitmentView
            candidats={candidatsRecrutement}
            onSaveCandidat={upsertCandidatRecrutement}
            onDeleteCandidat={deleteCandidatRecrutement}
            onNavigate={setOngletActif}
            showNotification={showNotification}
          />
        )}
        {ongletActif === 'competences_formation' && <CompetencesFormationView salaries={salaries} competences={competencesReferentiel} entretiens={entretiensEvaluation} actions={actionsDeveloppement} onSaveCompetence={upsertCompetence} onDeleteCompetence={deleteCompetence} onSaveEntretien={upsertEntretien} onDeleteEntretien={deleteEntretien} onSaveAction={upsertActionDeveloppement} onDeleteAction={deleteActionDeveloppement} />}
        {ongletActif === 'rapports_audit' && <RapportsAuditView salaries={salaries} contrats={contrats} evenementsPresence={evenementsPresence} bulletins={bulletins} periode={periodeActive} journal={journalAudit} onClearJournal={viderJournalAudit} />}

        {ongletActif === 'salaries' && (
          <EmployeesView
            salaries={salaries}
            periodeActive={periodeActive}
            contrats={contrats}
            evenementsPresence={evenementsPresence}
            demandesConges={demandesConges}
            bulletins={bulletins}
            procedures={procedures}
            onSaveSalarie={upsertSalarie}
            onDeleteSalarie={deleteSalarie}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'contrats' && (
          <ContractsView
            contrats={contrats}
            salaries={salaries}
            entreprise={entreprise}
            onSaveContrat={upsertContrat}
            onDeleteContrat={deleteContrat}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'presences' && (
          <PresenceView
            evenements={evenementsPresence}
            salaries={salaries}
            periodeActive={periodeActive}
            onSaveEvenement={upsertEvenementPresence}
            onDeleteEvenement={deleteEvenementPresence}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'conges' && (
          <LeavesView
            demandes={demandesConges}
            salaries={salaries}
            onSaveDemande={upsertDemandeConge}
            onDeleteDemande={deleteDemandeConge}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'discipline' && (
          <DisciplineView
            salaries={salaries}
            demandesConges={demandesConges}
            procedures={procedures}
            onSaveProcedure={upsertProcedure}
            onDeleteProcedure={deleteProcedure}
            entreprise={entreprise}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'preparation_paie' && (
          <PayrollPreparationView
            salaries={salaries}
            evenements={evenementsPresence}
            bulletins={bulletins}
            periodeActive={periodeActive}
            onCalculerTous={calculerTousLesBulletinsPeriode}
            onCloturerPeriode={cloturerPeriode}
            onVoirBulletin={handleVoirBulletin}
            getRubriquesSalarie={getRubriquesSalarie}
            onAjouterRubrique={ajouterRubriqueSalarie}
            onSupprimerRubrique={supprimerRubriqueSalarie}
            onAppliquerRubriqueCategorie={appliquerRubriqueCategorieSalaries}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'bulletins' && (
          <PayrollSlipsView
            entreprise={entreprise}
            salaries={salaries}
            bulletins={bulletins}
            periodeActive={periodeActive}
            selectedSalarieId={selectedSalarieIdPourBulletin}
            onSelectSalarie={setSelectedSalarieIdPourBulletin}
            onDeleteBulletin={deleteBulletin}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'livre_paie' && (
          <PayrollBookView
            entreprise={entreprise}
            salaries={salaries}
            bulletins={bulletins}
            periodeActive={periodeActive}
            onSelectPeriode={setPeriodeActive}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'cnss' && (
          <CnssView
            entreprise={entreprise}
            salaries={salaries}
            bulletins={bulletins}
            periodeActive={periodeActive}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'damancom' && (
          <DamancomView
            entreprise={entreprise}
            salaries={salaries}
            bulletins={bulletins}
            periodeActive={periodeActive}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'documents' && (
          <DocumentsView
            entreprise={entreprise}
            salaries={salaries}
            periodeActive={periodeActive}
            onSaveSalarie={upsertSalarie}
          />
        )}

        {ongletActif === 'missions' && (
          <MissionsView
            missions={missions}
            tentatives={tentatives}
            modePedagogique={modePedagogique}
            niveau={niveau}
            nomStagiaireActif={nomStagiaireActif}
            onSoumettreTentative={soumettreTentative}
            showNotification={showNotification}
          />
        )}

        {ongletActif === 'administration' && estAdmin && (
          <AdminView showNotification={showNotification} />
        )}

        {ongletActif === 'etablissements' && estSuperAdmin && (
          <SuperAdminView showNotification={showNotification} />
        )}

        {ongletActif === 'formateur' && estFormateur && (
          <TrainerView
            classes={classes}
            setClasses={setClasses}
            missions={missions}
            tentatives={tentatives}
            periodeActive={periodeActive}
            showNotification={showNotification}
            lectureSeule={estAdmin}
          />
        )}

        {ongletActif === 'parametres' && (
          <SettingsView
            regles={regles}
            onResetDemo={handleResetDemoConfirm}
            onViderEspace={handleViderEspaceConfirm}
            fullAppState={fullAppState}
            onRestoreState={handleRestoreState}
            showNotification={showNotification}
            peutGererDonnees={estFormateur}
          />
        )}
       </Suspense>
       </ErrorBoundary>
      </main>

      {/* Pied de page sobre */}
      <footer className="bg-white border-t border-[#ECE3D6] py-4 px-6 text-center text-[11px] text-slate-500 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <img
              src="/logo-ofppt.jpg"
              alt="Office de la Formation Professionnelle et de la Promotion du Travail"
              className="w-6 h-6 rounded-full object-cover shrink-0 border border-[#ECE3D6]"
            />
            SIMULRH — Simulateur RH &amp; Paie (Formation professionnelle OFPPT)
          </span>
          <span className="text-slate-400">
            Conforme Code du Travail (Loi 65-99), Dahir CNSS et CGI Article 73 · Sauvegarde locale sécurisée IndexedDB
          </span>
        </div>
        <Copyright className="max-w-7xl mx-auto mt-2 pt-2 border-t border-slate-100" />
      </footer>

      {/* Reprise de la mention sur les documents imprimés (contrats, bulletins,
          livre de paie, bordereaux CNSS, attestations, procédures) */}
      <CopyrightImpression />
      </div>
    </div>
  );
}
