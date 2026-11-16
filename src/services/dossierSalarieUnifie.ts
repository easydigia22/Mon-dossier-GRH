import type {
  BulletinPaie,
  Contrat,
  DemandeConge,
  EvenementPresence,
  ProcedureDisciplinaire,
  Salarie,
} from '../types';

export type TypeEvenementDossier = 'embauche' | 'contrat' | 'presence' | 'conge' | 'paie' | 'discipline' | 'piece';

export interface EvenementDossierSalarie {
  id: string;
  date: string;
  type: TypeEvenementDossier;
  titre: string;
  description: string;
  statut?: string;
}

export interface DossierSalarieUnifieInput {
  salaries: Salarie[];
  contrats: Contrat[];
  evenementsPresence: EvenementPresence[];
  demandesConges: DemandeConge[];
  bulletins: BulletinPaie[];
  procedures: ProcedureDisciplinaire[];
}

const libellesPresence: Partial<Record<EvenementPresence['type'], string>> = {
  presence: 'Présence enregistrée',
  retard: 'Retard enregistré',
  absence_justifiee: 'Absence justifiée',
  absence_injustifiee: 'Absence injustifiée',
  conge_annuel: 'Congé annuel',
  conge_exceptionnel: 'Congé exceptionnel',
  arret_maladie: 'Arrêt maladie',
  maternite: 'Congé maternité',
};

const libellesConge: Record<DemandeConge['type'], string> = {
  annuel: 'Congé annuel',
  mariage: 'Congé pour mariage',
  naissance: 'Congé de naissance',
  deces: 'Congé pour décès',
  maternite: 'Congé maternité',
  circoncision: 'Congé de circoncision',
  maladie: 'Congé maladie',
};

const libellesStatutBulletin: Record<BulletinPaie['statut'], string> = {
  Brouillon: 'Brouillon',
  Controle: 'Contrôlé',
  Valide: 'Validé',
  Cloture: 'Clôturé',
};

function estDateIsoValide(date?: string): date is string {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function dernierJourMois(periode?: string): string | null {
  if (!periode || !/^\d{4}-\d{2}$/.test(periode)) return null;
  const [annee, mois] = periode.split('-').map(Number);
  if (mois < 1 || mois > 12) return null;
  return new Date(Date.UTC(annee, mois, 0)).toISOString().slice(0, 10);
}

/** Construit la chronologie de consultation d'un seul dossier salarié. */
export function construireChronologieSalarie(
  input: DossierSalarieUnifieInput,
  salarieId: string,
): EvenementDossierSalarie[] {
  const salarie = input.salaries.find((item) => item.id === salarieId);
  if (!salarie) return [];

  const evenements: EvenementDossierSalarie[] = [];

  if (estDateIsoValide(salarie.dateEmbauche)) {
    evenements.push({
      id: `embauche-${salarie.id}`,
      date: salarie.dateEmbauche,
      type: 'embauche',
      titre: 'Embauche',
      description: `Entrée de ${salarie.prenom} ${salarie.nom} dans l'entreprise.`,
    });
  }

  salarie.checklistDossier.forEach((piece) => {
    if (piece.estFournie && estDateIsoValide(piece.dateReception)) {
      evenements.push({
        id: `piece-${piece.id}`,
        date: piece.dateReception,
        type: 'piece',
        titre: 'Pièce administrative reçue',
        description: piece.nom,
      });
    }
  });

  input.contrats
    .filter((contrat) => contrat.salarieId === salarieId && estDateIsoValide(contrat.dateEffet))
    .forEach((contrat) => evenements.push({
      id: `contrat-${contrat.id}`,
      date: contrat.dateEffet,
      type: 'contrat',
      titre: `${contrat.type} — ${contrat.numeroContrat}`,
      description: `Contrat ${contrat.statut ?? 'en cours'} à effet du ${contrat.dateEffet}.`,
      statut: contrat.statut,
    }));

  input.evenementsPresence
    .filter((evenement) => (
      evenement.salarieId === salarieId
      && estDateIsoValide(evenement.dateDebut)
      && estDateIsoValide(evenement.dateFin)
    ))
    .forEach((evenement) => evenements.push({
      id: `presence-${evenement.id}`,
      date: evenement.dateDebut,
      type: 'presence',
      titre: libellesPresence[evenement.type] ?? 'Événement de présence',
      description: evenement.motif || `Du ${evenement.dateDebut} au ${evenement.dateFin}.`,
      statut: evenement.statut,
    }));

  input.demandesConges
    .filter((demande) => (
      demande.salarieId === salarieId
      && estDateIsoValide(demande.dateDepart)
      && estDateIsoValide(demande.dateRetour)
    ))
    .forEach((demande) => evenements.push({
      id: `conge-${demande.id}`,
      date: demande.dateDepart,
      type: 'conge',
      titre: libellesConge[demande.type],
      description: `Du ${demande.dateDepart} au ${demande.dateRetour} — ${demande.nombreJoursOuvrables} jour(s) ouvrable(s).`,
      statut: demande.statut,
    }));

  input.bulletins
    .filter((bulletin) => bulletin.salarieId === salarieId)
    .forEach((bulletin) => {
      const date = dernierJourMois(bulletin.periodeMois);
      if (!date) return;
      const [annee, mois] = bulletin.periodeMois.split('-').map(Number);
      const libelleMois = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
        .format(new Date(Date.UTC(annee, mois - 1, 1)));
      evenements.push({
        id: `paie-${bulletin.id}`,
        date,
        type: 'paie',
        titre: 'Bulletin de paie',
        description: `Bulletin de paie de ${libelleMois} — ${libellesStatutBulletin[bulletin.statut]}`,
        statut: libellesStatutBulletin[bulletin.statut],
      });
    });

  input.procedures
    .filter((procedure) => procedure.salarieId === salarieId && estDateIsoValide(procedure.dateNotificationSanction ?? procedure.dateConstatation))
    .forEach((procedure) => {
      const date = procedure.dateNotificationSanction ?? procedure.dateConstatation;
      const sanction = procedure.sanction ? ` — ${procedure.sanction.replaceAll('_', ' ')}` : '';
      evenements.push({
        id: `discipline-${procedure.id}`,
        date,
        type: 'discipline',
        titre: `Procédure disciplinaire${sanction}`,
        description: procedure.motifFaute,
        statut: procedure.statut,
      });
    });

  return evenements.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}
