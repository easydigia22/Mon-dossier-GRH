import type { BulletinPaie, Contrat, DemandeConge, EvenementPresence, Salarie } from '../types';
import type { OngletNavigation } from '../components/common/NavigationTabs';
export type TypeEvenementCalendrierRH = 'conge' | 'absence' | 'contrat' | 'essai' | 'paie';
export interface EvenementCalendrierRH { id: string; date: string; type: TypeEvenementCalendrierRH; titre: string; detail: string; onglet: OngletNavigation }
export interface CalendrierRHInput { salaries: Salarie[]; contrats: Contrat[]; evenementsPresence: EvenementPresence[]; demandesConges: DemandeConge[]; bulletins: BulletinPaie[] }
const valide = (date?: string) => Boolean(date && /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(new Date(`${date}T00:00:00Z`).getTime()));
const jours = (debut: string, fin: string) => { const result: string[] = []; for (let d = new Date(`${debut}T00:00:00Z`), last = new Date(`${fin}T00:00:00Z`); d <= last; d.setUTCDate(d.getUTCDate() + 1)) result.push(d.toISOString().slice(0, 10)); return result; };
export function construireEvenementsCalendrierRH({ salaries, contrats, evenementsPresence, demandesConges, bulletins }: CalendrierRHInput): EvenementCalendrierRH[] {
  const nom = (id: string) => { const s = salaries.find((x) => x.id === id); return s ? `${s.prenom} ${s.nom}` : 'Salarié concerné'; };
  const out: EvenementCalendrierRH[] = [];
  demandesConges.filter((d) => valide(d.dateDepart) && valide(d.dateRetour)).forEach((d) => jours(d.dateDepart, d.dateRetour).forEach((date) => out.push({ id: `conge-${d.id}-${date}`, date, type: 'conge', titre: `Congé ${d.type}`, detail: nom(d.salarieId), onglet: 'conges' })));
  evenementsPresence.filter((e) => e.type.includes('absence') && valide(e.dateDebut) && valide(e.dateFin)).forEach((e) => jours(e.dateDebut, e.dateFin).forEach((date) => out.push({ id: `absence-${e.id}-${date}`, date, type: 'absence', titre: 'Absence', detail: nom(e.salarieId), onglet: 'presences' })));
  contrats.filter((c) => valide(c.dateFinPrevue)).forEach((c) => out.push({ id: `contrat-${c.id}`, date: c.dateFinPrevue!, type: 'contrat', titre: 'Fin de contrat', detail: nom(c.salarieId), onglet: 'contrats' }));
  contrats.filter((c) => c.dureeEssaiMois > 0 && valide(c.dateEffet)).forEach((c) => { const d = new Date(`${c.dateEffet}T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + c.dureeEssaiMois); out.push({ id: `essai-${c.id}`, date: d.toISOString().slice(0, 10), type: 'essai', titre: 'Fin de période d’essai', detail: nom(c.salarieId), onglet: 'contrats' }); });
  bulletins.filter((b) => /^\d{4}-\d{2}$/.test(b.periodeMois)).forEach((b) => out.push({ id: `paie-${b.id}`, date: `${b.periodeMois}-01`, type: 'paie', titre: 'Bulletin de paie', detail: nom(b.salarieId), onglet: 'bulletins' }));
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}
