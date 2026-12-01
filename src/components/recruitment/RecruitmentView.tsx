import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, ClipboardCheck, Plus, Trash2, UserRoundPlus } from 'lucide-react';
import type { CandidatRecrutement, StatutCandidatRecrutement } from '../../types';
import { ETAPES_INTEGRATION, normaliserCandidat, progressionIntegration } from '../../services/recrutement';
import type { OngletNavigation } from '../common/NavigationTabs';

interface RecruitmentViewProps {
  candidats: CandidatRecrutement[];
  onSaveCandidat: (candidat: CandidatRecrutement) => void;
  onDeleteCandidat: (id: string) => void;
  onNavigate: (onglet: OngletNavigation) => void;
  showNotification: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

const statuts: { value: StatutCandidatRecrutement; label: string }[] = [
  { value: 'candidature', label: 'Candidature' }, { value: 'entretien', label: 'Entretien' },
  { value: 'proposition', label: 'Proposition' }, { value: 'integration', label: 'Intégration' },
  { value: 'termine', label: 'Terminé' }, { value: 'refuse', label: 'Refusé' },
];

const aujourdhui = () => new Date().toISOString().slice(0, 10);
const nouveauCandidat = (): CandidatRecrutement => {
  const maintenant = new Date().toISOString();
  return normaliserCandidat({
    id: `candidat-${crypto.randomUUID()}`,
    nom: '', prenom: '', poste: '', source: 'Exercice pédagogique OFPPT',
    dateCandidature: aujourdhui(), statut: 'candidature', creeLe: maintenant, misAJourLe: maintenant,
  });
};

export function RecruitmentView({ candidats, onSaveCandidat, onDeleteCandidat, onNavigate, showNotification }: RecruitmentViewProps) {
  const [selectionId, setSelectionId] = useState<string | null>(candidats[0]?.id ?? null);
  const selection = useMemo(() => candidats.find((candidat) => candidat.id === selectionId), [candidats, selectionId]);
  const candidat = selection ? normaliserCandidat(selection) : null;

  const creer = () => {
    const value = nouveauCandidat();
    onSaveCandidat(value);
    setSelectionId(value.id);
  };
  const modifier = (changes: Partial<CandidatRecrutement>) => {
    if (!candidat) return;
    onSaveCandidat({ ...candidat, ...changes });
  };
  const supprimer = () => {
    if (!candidat || !confirm(`Supprimer la fiche pédagogique de ${candidat.prenom} ${candidat.nom} ?`)) return;
    onDeleteCandidat(candidat.id);
    setSelectionId(candidats.find((item) => item.id !== candidat.id)?.id ?? null);
    showNotification('Candidat supprimé.', 'info');
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl bg-[#1C2459] p-6 text-white">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-3"><UserRoundPlus className="mt-0.5 h-6 w-6 shrink-0 text-[#5ED4C7]" /><div><h1 className="font-display text-xl font-semibold">Recrutement & intégration</h1><p className="mt-1 text-sm text-white/75">Parcours fictif et pédagogique, distinct des dossiers salariés et de la paie.</p></div></div>
          <button onClick={creer} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#149D92] px-4 py-2 text-xs font-semibold text-white hover:bg-[#11857c]"><Plus className="h-4 w-4" />Nouveau candidat</button>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.8fr)]">
        <aside className="rounded-2xl border border-[#ECE3D6] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#ECE3D6] p-4"><h2 className="text-sm font-bold text-[#1C2459]">Candidats</h2><span className="rounded-full bg-[#F3ECE1] px-2 py-0.5 text-xs font-semibold text-[#1C2459]">{candidats.length}</span></div>
          {candidats.length === 0 ? <div className="p-6 text-center text-sm text-slate-500"><UserRoundPlus className="mx-auto mb-2 h-7 w-7 text-slate-400" />Aucun candidat. Créez une première fiche fictive.</div> : <ul className="divide-y divide-slate-100">{candidats.map((item) => <li key={item.id}><button onClick={() => setSelectionId(item.id)} className={`w-full px-4 py-3 text-left hover:bg-[#FBF7F0] ${selectionId === item.id ? 'border-l-4 border-[#149D92] bg-[#F0FAF8]' : ''}`}><div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-semibold text-[#1C2459]">{item.prenom || 'Prénom'} {item.nom || 'Nom'}</span><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{statuts.find((statut) => statut.value === item.statut)?.label}</span></div><p className="mt-1 truncate text-xs text-slate-500">{item.poste || 'Poste à préciser'}</p></button></li>)}</ul>}
        </aside>

        {!candidat ? <section className="rounded-2xl border border-dashed border-[#D9DDEA] bg-white p-10 text-center"><ClipboardCheck className="mx-auto mb-3 h-9 w-9 text-[#149D92]" /><h2 className="font-display text-lg font-semibold text-[#1C2459]">Préparez votre premier parcours</h2><p className="mx-auto mt-2 max-w-md text-sm text-slate-600">Ajoutez un candidat fictif pour suivre la candidature, l’entretien, la proposition puis l’intégration.</p><button onClick={creer} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#1C2459] px-4 py-2 text-xs font-semibold text-white"><Plus className="h-4 w-4" />Créer un candidat fictif</button></section> : <FicheCandidat candidat={candidat} modifier={modifier} supprimer={supprimer} onNavigate={onNavigate} />}
      </div>
    </div>
  );
}

function FicheCandidat({ candidat, modifier, supprimer, onNavigate }: { candidat: CandidatRecrutement; modifier: (changes: Partial<CandidatRecrutement>) => void; supprimer: () => void; onNavigate: (onglet: OngletNavigation) => void }) {
  const progression = progressionIntegration(candidat);
  const integrationVisible = candidat.statut !== 'refuse';
  const champ = (key: keyof CandidatRecrutement, label: string, type = 'text') => <label className="block text-xs font-medium text-slate-700"><span>{label}</span><input type={type} value={(candidat[key] as string | number | undefined) ?? ''} onChange={(event) => modifier({ [key]: type === 'number' ? (event.target.value === '' ? undefined : Number(event.target.value)) : event.target.value })} className="mt-1 w-full rounded-lg border border-[#ECE3D6] px-3 py-2 text-sm text-slate-800" /></label>;
  return <section className="space-y-5">
    <div className="rounded-2xl border border-[#ECE3D6] bg-white p-5 shadow-sm"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-lg font-semibold text-[#1C2459]">Fiche candidat</h2><p className="text-xs text-slate-500">Données fictives réservées à l’exercice.</p></div><button onClick={supprimer} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" />Supprimer</button></div><div className="grid gap-3 sm:grid-cols-2">{champ('prenom', 'Prénom')} {champ('nom', 'Nom')} {champ('poste', 'Poste ciblé')} {champ('source', 'Source')} {champ('emailFictif', 'E-mail fictif')} {champ('dateCandidature', 'Date de candidature', 'date')}<label className="block text-xs font-medium text-slate-700"><span>Étape du parcours</span><select value={candidat.statut} onChange={(event) => modifier({ statut: event.target.value as StatutCandidatRecrutement })} className="mt-1 w-full rounded-lg border border-[#ECE3D6] px-3 py-2 text-sm text-slate-800">{statuts.map((statut) => <option key={statut.value} value={statut.value}>{statut.label}</option>)}</select></label></div></div>
    <div className="rounded-2xl border border-[#ECE3D6] bg-white p-5 shadow-sm"><h2 className="font-display text-base font-semibold text-[#1C2459]">Entretien & proposition</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{champ('dateEntretien', 'Date d’entretien', 'date')} {champ('datePrisePoste', 'Date de prise de poste envisagée', 'date')} {champ('salairePropose', 'Salaire proposé (MAD)', 'number')}<label className="block text-xs font-medium text-slate-700 sm:col-span-2"><span>Notes d’entretien</span><textarea value={candidat.notesEntretien ?? ''} onChange={(event) => modifier({ notesEntretien: event.target.value })} rows={4} className="mt-1 w-full rounded-lg border border-[#ECE3D6] px-3 py-2 text-sm text-slate-800" /></label></div></div>
    {integrationVisible && <div className="rounded-2xl border border-[#ECE3D6] bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-display text-base font-semibold text-[#1C2459]">Checklist d’intégration</h2><p className="mt-1 text-xs text-slate-500">{progression.completees}/{progression.total} étape(s) pédagogique(s) terminée(s).</p></div>{progression.terminee && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"><CheckCircle2 className="h-4 w-4" />Prête</span>}</div><div className="mt-4 grid gap-2 sm:grid-cols-2">{ETAPES_INTEGRATION.map(({ etape, libelle }) => { const item = candidat.checklistIntegration?.find((check) => check.etape === etape); return <label key={etape} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-100 p-3 text-sm text-slate-700 hover:bg-[#FBF7F0]"><input type="checkbox" checked={item?.terminee ?? false} onChange={(event) => modifier({ checklistIntegration: (candidat.checklistIntegration ?? []).map((check) => check.etape === etape ? { ...check, terminee: event.target.checked } : check) })} /><span>{libelle}</span></label>; })}</div>{progression.terminee && <div className="mt-5 rounded-xl bg-[#F0FAF8] p-4"><p className="text-sm font-semibold text-[#1C2459]">L’intégration pédagogique est terminée.</p><p className="mt-1 text-xs text-slate-600">Créez ensuite le dossier salarié dans le module dédié : aucune information n’est transférée automatiquement.</p><button onClick={() => onNavigate('salaries')} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#149D92] hover:underline">Créer le dossier salarié <ChevronRight className="h-4 w-4" /></button></div>}</div>}
    {candidat.statut === 'refuse' && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Candidat refusé : aucune action d’intégration ni création de dossier salarié n’est proposée.</div>}
  </section>;
}
