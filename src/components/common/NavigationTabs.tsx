import React, { useState } from 'react';
import type { UserRole } from '../../services/profile';
import {
  LayoutDashboard,
  CalendarClock,
  ClipboardList,
  ChartNoAxesCombined,
  BriefcaseBusiness,
  WalletCards,
  HeartPulse,
  FolderOpen,
  Settings2,
  BookOpenCheck,
  Gauge,
  CalendarRange,
  Building2 as CompanyIcon,
  UserRoundSearch,
  ContactRound,
  FileClock,
  CalendarCheck2,
  Scale,
  GraduationCap as SkillIcon,
  Files,
  Calculator as PayrollIcon,
  FileCheck2,
  ChartNoAxesColumn,
  Landmark,
  SendHorizontal,
  LibraryBig,
  School,
  Network,
  Building as EstablishmentIcon,
  ShieldCheck as AdminShieldIcon,
  SlidersHorizontal,
  Building2,
  Users,
  UserRoundPlus,
  Award,
  FileSignature,
  Clock,
  CalendarDays,
  BellRing,
  Gavel,
  Calculator,
  Receipt,
  BookOpenText,
  ShieldAlert,
  ShieldCheck,
  Send,
  FileText,
  GraduationCap,
  Sliders,
  Building,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  X
} from 'lucide-react';

export type OngletNavigation =
  | 'dashboard'
  | 'pilotage_rh'
  | 'calendrier_rh'
  | 'entreprise'
  | 'recrutement'
  | 'competences_formation'
  | 'rapports_audit'
  | 'salaries'
  | 'contrats'
  | 'presences'
  | 'conges'
  | 'discipline'
  | 'preparation_paie'
  | 'bulletins'
  | 'livre_paie'
  | 'cnss'
  | 'damancom'
  | 'documents'
  | 'missions'
  | 'formateur'
  | 'administration'
  | 'etablissements'
  | 'parametres';

interface NavigationTabsProps {
  ongletActif: OngletNavigation;
  onSelectOnglet: (onglet: OngletNavigation) => void;
  nombreSalaries: number;
  nombreMissions: number;
  nombreAlertesRH?: number;
  /** Masque l'onglet « Espace Formateur » pour les comptes stagiaire */
  afficherEspaceFormateur?: boolean;
  afficherAdministration?: boolean;
  /** Onglet « Établissements » réservé au super-admin. */
  afficherSuperAdmin?: boolean;
  userEmail?: string;
  role?: UserRole;
  onSignOut?: () => void;
  /** Contrôle l'ouverture du tiroir de navigation sur mobile (< lg) */
  mobileOuvert?: boolean;
  onFermerMobile?: () => void;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  ongletActif,
  onSelectOnglet,
  nombreSalaries,
  nombreMissions,
  nombreAlertesRH = 0,
  afficherEspaceFormateur = true,
  afficherAdministration = false,
  afficherSuperAdmin = false,
  userEmail,
  role,
  onSignOut,
  mobileOuvert = false,
  onFermerMobile
}) => {
  const [reduit, setReduit] = useState(false);

  const handleSelect = (onglet: OngletNavigation) => {
    onSelectOnglet(onglet);
    onFermerMobile?.();
  };

  const items: { id: OngletNavigation; label: string; icon: any; badge?: number; color: string; tile: string; section: string }[] = [
    { id: 'dashboard', label: 'Tableau de bord', icon: Gauge, color: 'text-sky-700', tile: 'bg-sky-50', section: 'VUE D’ENSEMBLE' },
    { id: 'pilotage_rh', label: 'Centre de pilotage RH', icon: BellRing, badge: nombreAlertesRH, color: 'text-amber-700', tile: 'bg-amber-50', section: 'VUE D’ENSEMBLE' },
    { id: 'calendrier_rh', label: 'Calendrier RH', icon: CalendarRange, color: 'text-violet-700', tile: 'bg-violet-50', section: 'VUE D’ENSEMBLE' },
    { id: 'rapports_audit', label: 'Rapports & traçabilité', icon: ChartNoAxesColumn, color: 'text-cyan-800', tile: 'bg-cyan-50', section: 'VUE D’ENSEMBLE' },
    { id: 'entreprise', label: 'Mon entreprise', icon: CompanyIcon, color: 'text-indigo-700', tile: 'bg-indigo-50', section: 'GESTION RH' },
    { id: 'recrutement', label: 'Recrutement & intégration', icon: UserRoundSearch, color: 'text-fuchsia-700', tile: 'bg-fuchsia-50', section: 'GESTION RH' },
    { id: 'salaries', label: 'Dossiers du personnel', icon: ContactRound, badge: nombreSalaries, color: 'text-blue-700', tile: 'bg-blue-50', section: 'GESTION RH' },
    { id: 'contrats', label: 'Contrats', icon: FileSignature, color: 'text-orange-700', tile: 'bg-orange-50', section: 'GESTION RH' },
    { id: 'presences', label: 'Présences & Absences', icon: FileClock, color: 'text-teal-700', tile: 'bg-teal-50', section: 'GESTION RH' },
    { id: 'conges', label: 'Congés & Maladies', icon: CalendarCheck2, color: 'text-rose-700', tile: 'bg-rose-50', section: 'GESTION RH' },
    { id: 'discipline', label: 'Discipline & Licenciement', icon: Scale, color: 'text-red-700', tile: 'bg-red-50', section: 'GESTION RH' },
    { id: 'competences_formation', label: 'Compétences & formation', icon: SkillIcon, color: 'text-amber-700', tile: 'bg-amber-50', section: 'GESTION RH' },
    { id: 'documents', label: 'Documents RH', icon: Files, color: 'text-blue-700', tile: 'bg-blue-50', section: 'GESTION RH' },
    { id: 'preparation_paie', label: 'Préparation paie', icon: PayrollIcon, color: 'text-emerald-800', tile: 'bg-emerald-50', section: 'PAIE & DÉCLARATIONS' },
    { id: 'bulletins', label: 'Bulletins de paie', icon: FileCheck2, color: 'text-green-800', tile: 'bg-green-50', section: 'PAIE & DÉCLARATIONS' },
    { id: 'livre_paie', label: 'Livre de paie', icon: LibraryBig, color: 'text-lime-800', tile: 'bg-lime-50', section: 'PAIE & DÉCLARATIONS' },
    { id: 'cnss', label: 'CNSS & AMO', icon: Landmark, color: 'text-cyan-800', tile: 'bg-cyan-50', section: 'PAIE & DÉCLARATIONS' },
    { id: 'damancom', label: 'Télédéclaration DAMANCOM', icon: SendHorizontal, color: 'text-blue-800', tile: 'bg-blue-50', section: 'PAIE & DÉCLARATIONS' },
    { id: 'missions', label: 'Exercices & Missions', icon: BookOpenCheck, badge: nombreMissions, color: 'text-purple-800', tile: 'bg-purple-50', section: 'ESPACE PÉDAGOGIQUE' },
    ...(afficherEspaceFormateur ? [{ id: 'formateur' as const, label: 'Espace Formateur', icon: School, color: 'text-indigo-800', tile: 'bg-indigo-50', section: 'ESPACE PÉDAGOGIQUE' }] : []),
    ...(afficherSuperAdmin ? [{ id: 'etablissements' as const, label: 'Établissements', icon: EstablishmentIcon, color: 'text-violet-800', tile: 'bg-violet-50', section: 'ADMINISTRATION' }] : []),
    ...(afficherAdministration ? [{ id: 'administration' as const, label: 'Administration', icon: AdminShieldIcon, color: 'text-red-800', tile: 'bg-red-50', section: 'ADMINISTRATION' }] : []),
    { id: 'parametres', label: 'Paramètres & Lois', icon: SlidersHorizontal, color: 'text-slate-600', tile: 'bg-slate-100', section: 'ADMINISTRATION' }
  ];

  return (
    <>
      {/* Fond assombri derrière le tiroir mobile */}
      {mobileOuvert && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden no-print"
          onClick={onFermerMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`no-print bg-white border-r border-[#ECE3D6] h-screen flex flex-col shrink-0 z-50 transition-transform duration-200 fixed top-0 left-0 lg:sticky lg:translate-x-0 w-72 ${
          reduit ? 'lg:w-16' : 'lg:w-64'
        } ${mobileOuvert ? 'translate-x-0' : '-translate-x-full'}`}
      >
      <div
        className={`relative flex shrink-0 border-b border-[#ECE3D6] ${
          reduit ? 'h-16 items-center justify-center' : 'flex-col items-center text-center px-4 py-4'
        }`}
      >
        <button
          onClick={() => setReduit((v) => !v)}
          className={`hidden lg:flex items-center justify-center w-8 h-8 rounded-md text-slate-500 hover:text-[#1C2459] hover:bg-[#F3ECE1] transition-colors ${
            reduit ? '' : 'absolute top-2 right-2'
          }`}
          title={reduit ? 'Agrandir le menu' : 'Réduire le menu'}
          aria-label={reduit ? 'Agrandir le menu' : 'Réduire le menu'}
        >
          {reduit ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
        <button
          onClick={onFermerMobile}
          className="lg:hidden flex items-center justify-center w-8 h-8 rounded-md text-slate-500 hover:text-[#1C2459] hover:bg-[#F3ECE1] transition-colors absolute top-2 right-2"
          title="Fermer le menu"
          aria-label="Fermer le menu"
        >
          <X className="w-4 h-4" />
        </button>

        {!reduit && (
          <img
            src="/logo-ofppt.jpg"
            alt="Office de la Formation Professionnelle et de la Promotion du Travail"
            className="w-14 h-14 rounded-full object-cover border border-slate-200"
          />
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {items.map((item, index) => {
          const Icon = item.icon;
          const estActif = ongletActif === item.id;
          return <React.Fragment key={item.id}>
            {!reduit && (index === 0 || items[index - 1].section !== item.section) && <p className="px-3 pt-4 pb-1 text-[9px] font-bold tracking-[0.14em] text-slate-400">{item.section}</p>}
            <button
              onClick={() => handleSelect(item.id)}
              title={reduit ? item.label : undefined}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                reduit ? 'justify-center' : ''
              } ${
                estActif
                  ? 'bg-[#1C2459] text-white'
                  : 'text-slate-600 hover:text-[#1C2459] hover:bg-[#F3ECE1]'
              }`}
            >
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] shadow-sm ring-1 ring-black/[0.035] transition-transform ${item.tile} ${estActif ? 'scale-105' : 'group-hover:scale-105'}`}><Icon strokeWidth={2.1} className={`w-[18px] h-[18px] shrink-0 ${item.color}`} /></span>
              {!reduit && <span className="flex-1 text-left truncate">{item.label}</span>}
              {item.badge !== undefined && !reduit && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    estActif
                      ? 'bg-[#149D92] text-white font-bold'
                      : 'bg-[#F3ECE1] text-[#1C2459]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          </React.Fragment>;
        })}
      </nav>

      {onSignOut && (
        <div className="shrink-0 border-t border-[#ECE3D6] p-2">
          <div className={`flex items-center gap-2 ${reduit ? 'flex-col' : ''}`}>
            {!reduit && (
              <div className="flex-1 min-w-0">
                {role && (
                  <span
                    className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      role === 'formateur' || role === 'admin' || role === 'superadmin' ? 'bg-[#1C2459] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {role}
                  </span>
                )}
                {userEmail && (
                  <div className="text-[11px] text-slate-500 truncate mt-0.5" title={userEmail}>
                    {userEmail}
                  </div>
                )}
              </div>
            )}
            <button
              onClick={onSignOut}
              className="shrink-0 flex items-center justify-center w-8 h-8 rounded-full text-slate-500 bg-slate-100 hover:bg-[#D64545] hover:text-white transition-colors"
              title="Se déconnecter"
              aria-label="Se déconnecter"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      </aside>
    </>
  );
};
