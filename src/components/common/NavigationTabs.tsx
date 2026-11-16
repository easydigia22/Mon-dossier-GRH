import React, { useState } from 'react';
import type { UserRole } from '../../services/profile';
import {
  LayoutDashboard,
  Building2,
  Users,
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
  Award,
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

  const items: { id: OngletNavigation; label: string; icon: any; badge?: number }[] = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'pilotage_rh', label: 'Centre de pilotage RH', icon: BellRing, badge: nombreAlertesRH },
    { id: 'calendrier_rh', label: 'Calendrier RH', icon: CalendarDays },
    { id: 'entreprise', label: 'Mon entreprise', icon: Building2 },
    { id: 'salaries', label: 'Dossiers du personnel', icon: Users, badge: nombreSalaries },
    { id: 'contrats', label: 'Contrats', icon: FileSignature },
    { id: 'presences', label: 'Présences & Absences', icon: Clock },
    { id: 'conges', label: 'Congés & Maladies', icon: CalendarDays },
    { id: 'discipline', label: 'Discipline & Licenciement', icon: Gavel },
    { id: 'preparation_paie', label: 'Préparation paie', icon: Calculator },
    { id: 'bulletins', label: 'Bulletins de paie', icon: Receipt },
    { id: 'livre_paie', label: 'Livre de paie', icon: BookOpenText },
    { id: 'cnss', label: 'CNSS & AMO', icon: ShieldCheck },
    { id: 'damancom', label: 'Télédéclaration DAMANCOM', icon: Send },
    { id: 'documents', label: 'Documents RH', icon: FileText },
    { id: 'missions', label: 'Exercices & Missions', icon: GraduationCap, badge: nombreMissions },
    ...(afficherEspaceFormateur ? [{ id: 'formateur' as const, label: 'Espace Formateur', icon: Award }] : []),
    ...(afficherSuperAdmin ? [{ id: 'etablissements' as const, label: 'Établissements', icon: Building }] : []),
    ...(afficherAdministration ? [{ id: 'administration' as const, label: 'Administration', icon: ShieldAlert }] : []),
    { id: 'parametres', label: 'Paramètres & Lois', icon: Sliders }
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

      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const estActif = ongletActif === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              title={reduit ? item.label : undefined}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                reduit ? 'justify-center' : ''
              } ${
                estActif
                  ? 'bg-[#1C2459] text-white'
                  : 'text-slate-600 hover:text-[#1C2459] hover:bg-[#F3ECE1]'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${estActif ? 'text-[#149D92]' : 'text-slate-400'}`} />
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
          );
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
