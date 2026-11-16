import type { BulletinPaie, Contrat, DemandeConge, Salarie } from '../types';
import type { OngletNavigation } from '../components/common/NavigationTabs';

export type NiveauAlerteRH = 'risque' | 'attention';
export interface AlerteRH { id: string; titre: string; detail: string; niveau: NiveauAlerteRH; onglet: OngletNavigation; dateEcheance?: string }
export interface AlertesRHInput { salaries: Salarie[]; contrats: Contrat[]; demandesConges: DemandeConge[]; bulletins: BulletinPaie[]; periodeActive: string }
const valide = (date?: string) => Boolean(date && /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(new Date(`${date}T00:00:00Z`).getTime()));
const priorite: Record<NiveauAlerteRH, number> = { risque: 0, attention: 1 };

export function calculerAlertesRH({ salaries, contrats, demandesConges, bulletins, periodeActive }: AlertesRHInput, aujourdHui = new Date()): AlerteRH[] {
  const maintenant = new Date(aujourdHui); maintenant.setHours(0, 0, 0, 0);
  const nom = (id: string) => { const s = salaries.find((item) => item.id === id); return s ? `${s.prenom} ${s.nom}` : 'Salarié concerné'; };
  const alertes: AlerteRH[] = [];
  const joursAvant = (date: string) => Math.ceil((new Date(`${date}T00:00:00`).getTime() - maintenant.getTime()) / 86400000);
  contrats.filter((c) => c.statut === 'en_cours' && valide(c.dateFinPrevue)).forEach((c) => {
    const jours = joursAvant(c.dateFinPrevue!); if (jours > 30) return;
    alertes.push({ id: `contrat-${c.id}`, titre: jours < 0 ? 'Contrat arrivé à échéance' : 'Fin de contrat à anticiper', detail: `${nom(c.salarieId)} · ${jours < 0 ? `échu depuis ${Math.abs(jours)} j` : `dans ${jours} j`}.`, niveau: jours <= 7 ? 'risque' : 'attention', onglet: 'contrats', dateEcheance: c.dateFinPrevue });
  });
  contrats.filter((c) => c.statut === 'en_cours' && c.dureeEssaiMois > 0 && valide(c.dateEffet)).forEach((c) => {
    const fin = new Date(`${c.dateEffet}T00:00:00`); fin.setMonth(fin.getMonth() + c.dureeEssaiMois); const jours = Math.ceil((fin.getTime() - maintenant.getTime()) / 86400000);
    if (jours >= 0 && jours <= 14) alertes.push({ id: `essai-${c.id}`, titre: 'Fin de période d’essai proche', detail: `${nom(c.salarieId)} · décision à préparer dans ${jours} j.`, niveau: jours <= 3 ? 'risque' : 'attention', onglet: 'contrats', dateEcheance: fin.toISOString().slice(0, 10) });
  });
  const enAttente = demandesConges.filter((d) => d.statut === 'Soumise');
  if (enAttente.length) alertes.push({ id: 'conges-en-attente', titre: 'Demandes de congés à traiter', detail: `${enAttente.length} demande(s) en attente de décision.`, niveau: 'attention', onglet: 'conges' });
  const actifs = salaries.filter((s) => s.statut === 'actif'); const avecBulletin = new Set(bulletins.filter((b) => b.periodeMois === periodeActive).map((b) => b.salarieId));
  const manquants = actifs.filter((s) => !avecBulletin.has(s.id));
  if (manquants.length) alertes.push({ id: 'paie-incomplete', titre: 'Paie du mois incomplète', detail: `${manquants.length} bulletin(s) reste(nt) à préparer pour ${periodeActive}.`, niveau: 'attention', onglet: 'preparation_paie' });
  return alertes.sort((a, b) => priorite[a.niveau] - priorite[b.niveau] || (a.dateEcheance ?? '9999').localeCompare(b.dateEcheance ?? '9999'));
}
