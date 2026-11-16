import React from 'react';
import { Briefcase, CalendarDays, CreditCard, FileCheck2, Scale, Users } from 'lucide-react';
import type { EvenementDossierSalarie, TypeEvenementDossier } from '../../services/dossierSalarieUnifie';
import { formatDateJJMMAAAA } from '../../services/exportService';

interface ChronologieSalarieProps {
  evenements: EvenementDossierSalarie[];
}

const configuration: Record<TypeEvenementDossier, { icone: React.ElementType; classe: string }> = {
  embauche: { icone: Users, classe: 'bg-emerald-100 text-emerald-700' },
  contrat: { icone: Briefcase, classe: 'bg-indigo-100 text-indigo-700' },
  presence: { icone: CalendarDays, classe: 'bg-amber-100 text-amber-700' },
  conge: { icone: CalendarDays, classe: 'bg-cyan-100 text-cyan-700' },
  paie: { icone: CreditCard, classe: 'bg-violet-100 text-violet-700' },
  discipline: { icone: Scale, classe: 'bg-rose-100 text-rose-700' },
  piece: { icone: FileCheck2, classe: 'bg-teal-100 text-teal-700' },
};

export const ChronologieSalarie: React.FC<ChronologieSalarieProps> = ({ evenements }) => {
  return (
    <section>
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <div>
          <h4 className="text-xs font-bold text-[#1C2459] uppercase tracking-wider">Chronologie RH</h4>
          <p className="text-[11px] text-slate-500 mt-0.5">Consultation consolidée — les modifications se font dans les modules concernés.</p>
        </div>
        <span className="shrink-0 text-[11px] font-semibold text-slate-500">{evenements.length} événement(s)</span>
      </div>

      {evenements.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D9DDEA] bg-slate-50 px-4 py-6 text-center text-xs text-slate-500">
          Aucun événement RH exploitable n’est encore associé à ce dossier.
        </div>
      ) : (
        <ol className="space-y-3 border-l-2 border-[#ECE3D6] ml-3 pl-5">
          {evenements.map((evenement) => {
            const { icone: Icone, classe } = configuration[evenement.type];
            return (
              <li key={evenement.id} className="relative rounded-lg border border-[#ECE3D6] bg-white p-3 text-xs">
                <span className={`absolute -left-[2.05rem] top-3 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white ${classe}`}>
                  <Icone className="h-3.5 w-3.5" />
                </span>
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                  <p className="font-semibold text-slate-800">{evenement.titre}</p>
                  <time className="text-[11px] font-medium text-slate-500">{formatDateJJMMAAAA(evenement.date)}</time>
                </div>
                <p className="mt-1 text-slate-600">{evenement.description}</p>
                {evenement.statut && <span className="mt-2 inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">{evenement.statut}</span>}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};
