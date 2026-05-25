import React, { useState } from "react";
import { SavedPlan } from "../types";
import { Search, Calendar, Folder, Trash2, Edit3, ArrowRight, TrendingUp } from "lucide-react";

interface HistoryListProps {
  onSelectPlan: (plan: SavedPlan) => void;
  onDeletePlan: (id: string) => void;
}

export function HistoryList({ onSelectPlan, onDeletePlan }: HistoryListProps) {
  const [search, setSearch] = useState("");

  const getSavedPlans = (): SavedPlan[] => {
    try {
      const data = localStorage.getItem("uxr_saved_plans");
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.error("Error reading saved plans", e);
    }
    return [];
  };

  const plans = getSavedPlans();

  const filteredPlans = plans.filter((p) => {
    return (
      p.projectName.toLowerCase().includes(search.toLowerCase()) ||
      p.userStory.toLowerCase().includes(search.toLowerCase()) ||
      p.squad.toLowerCase().includes(search.toLowerCase())
    );
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="space-y-6" id="history-plans-view">
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-neutral-100 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Planes Guardados</p>
            <p className="text-2xl font-bold text-neutral-750 mt-1">{plans.length}</p>
          </div>
          <div className="p-2.5 bg-primary-subtle rounded-lg text-primary-default">
            <Folder className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-neutral-100 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Promedio de Esfuerzo</p>
            <p className="text-2xl font-bold text-neutral-750 mt-1">
              {plans.length > 0 ? "Lean & Balanced" : "N/A"}
            </p>
          </div>
          <div className="p-2.5 bg-amber-50 rounded-lg text-amber-600">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-neutral-100 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Última Planificación</p>
            <p className="text-xs text-neutral-600 font-medium mt-2">
              {plans.length > 0 
                ? new Date(plans[0].createdAt).toLocaleDateString("es-ES", { day: 'numeric', month: 'short' })
                : "No hay registros"}
            </p>
          </div>
          <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-600">
            <Calendar className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-neutral-150 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div>
            <h2 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
              Repositorio de Planes de Trabajo
            </h2>
            <p className="text-xs text-neutral-500 mt-1">Maneja y relanza planes de investigación guardados para tus sprints ágiles.</p>
          </div>
          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Buscar por proyecto, HU o squad..."
              value={search}
              onChange={(e) => setSearch}
              onInput={(e: React.FormEvent<HTMLInputElement>) => setSearch(e.currentTarget.value)}
              className="w-full text-xs pl-9 pr-4 py-2 bg-neutral-50 border border-neutral-300 rounded-lg focus:outline-hidden focus:border-2 focus:border-primary-default transition-all text-neutral-700"
            />
          </div>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 border border-dashed border-neutral-200 rounded-xl">
            <Folder className="h-10 w-10 mx-auto mb-3 opacity-30 text-primary-default" />
            <p className="text-sm font-medium text-neutral-700">Historial de guardado vacío</p>
            <p className="text-xs text-neutral-450 max-w-sm mx-auto mt-1 leading-relaxed">
              Las planificaciones de investigación que generas y guardas aparecerán aquí para que puedas modificarlas, reutilizarlas o exportarlas.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {filteredPlans.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center hover:bg-neutral-50/40 px-2 rounded-lg transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-neutral-905">{item.projectName}</span>
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 bg-primary-subtle text-primary-default rounded-md border border-neutral-200/50">
                      {item.squad}
                    </span>
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 bg-neutral-100 text-neutral-605 rounded-md">
                      {item.availableTime}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 font-medium truncate mb-1">
                    HU: {item.userStory}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-neutral-400">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(item.createdAt).toLocaleString("es-ES")}</span>
                    {item.context && (
                      <>
                        <span>&bull;</span>
                        <span className="truncate max-w-[250px]">{item.context}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto shrink-0 justify-end">
                  <button
                    onClick={() => onSelectPlan(item)}
                    className="flex-1 md:flex-initial text-xs h-8 flex items-center justify-center gap-1.5 bg-primary-subtle text-primary-default hover:bg-primary-default/15 transition-all py-1.5 px-4 rounded-full font-bold cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Editar Plan
                  </button>
                  <button
                    onClick={() => onDeletePlan(item.id)}
                    className="text-neutral-400 hover:text-status-error hover:bg-status-error/10 p-2 rounded-full transition-all cursor-pointer"
                    title="Eliminar de mi historial"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
