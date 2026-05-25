import React, { useState } from "react";
import { UXR_ARTIFACTS, UXRArtifact } from "../data/uxrModel";
import { Search, Info, HelpCircle, Layers, CheckCircle, ArrowRight, Star } from "lucide-react";

export function FrameworkExplorer() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [selectedMomento, setSelectedMomento] = useState<string>("All");
  const [selectedNature, setSelectedNature] = useState<string>("All");
  const [activeArtifact, setActiveArtifact] = useState<UXRArtifact | null>(UXR_ARTIFACTS[0]);

  // Filter logic
  const filteredArtifacts = UXR_ARTIFACTS.filter((art) => {
    const matchesSearch = art.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          art.objective.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          art.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedType === "All" || art.type === selectedType;
    const matchesMomento = selectedMomento === "All" || art.momento === selectedMomento;
    const matchesNature = selectedNature === "All" || art.nature === selectedNature;

    return matchesSearch && matchesType && matchesMomento && matchesNature;
  });

  const getNatureColor = (nature: string) => {
    switch (nature) {
      case "Cualitativo":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "Cuantitativo":
        return "bg-teal-50 text-teal-700 border-teal-100";
      default:
        return "bg-blue-50 text-blue-700 border-blue-100";
    }
  };

  const getMomentoColor = (momento: string) => {
    switch (momento) {
      case "Descubrimiento":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "Optimización":
        return "bg-sky-50 text-sky-800 border-sky-200";
      case "Validación":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "Ideación":
        return "bg-pink-50 text-pink-800 border-pink-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="framework-explorer-view">
      {/* Sidebar Filters & List */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="bg-white rounded-xl border border-neutral-150 p-5 shadow-xs">
          <h2 className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-2">
            Explorador del Repositorio UXR
          </h2>
          <p className="text-xs text-neutral-500 mb-4 leading-relaxed">
            Busca y filtra el catálogo estandarizado del Chapter para consultar el propósito de cada entregable de UX Research.
          </p>

          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Buscar por método, objetivo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 bg-neutral-50 hover:bg-neutral-100/50 border border-neutral-300 rounded-lg focus:border-2 focus:border-primary-default focus:outline-hidden transition-all text-neutral-700 font-medium animate-fade-in"
            />
          </div>

          {/* Filter Pills */}
          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                Momento Estratégico
              </label>
              <div className="flex flex-wrap gap-1.5">
                {["All", "Descubrimiento", "Ideación", "Optimización", "Validación", "Todas las fases"].map((m) => (
                  <button
                    key={m}
                    onClick={() => setSelectedMomento(m)}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-full transition-all border cursor-pointer ${
                      selectedMomento === m
                        ? "bg-primary-default border-primary-default text-white"
                        : "bg-neutral-50 border-neutral-300 text-neutral-500 hover:bg-neutral-100"
                    }`}
                  >
                    {m === "All" ? "Todos" : m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                  Naturaleza
                </label>
                <select
                  value={selectedNature}
                  onChange={(e) => setSelectedNature(e.target.value)}
                  className="w-full text-xs bg-neutral-50 border border-neutral-300 rounded-lg p-2 focus:border-2 focus:border-primary-default focus:outline-hidden text-neutral-750 transition-all font-medium"
                >
                  <option value="All">Cualquiera</option>
                  <option value="Cualitativo">Cualitativo</option>
                  <option value="Cuantitativo">Cuantitativo</option>
                  <option value="Mixto">Mixto</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                  Tipo de Método
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full text-xs bg-neutral-50 border border-neutral-300 rounded-lg p-2 focus:border-2 focus:border-primary-default focus:outline-hidden text-neutral-750 transition-all font-medium"
                >
                  <option value="All">Cualquiera</option>
                  <option value="Exploratoria">Exploratoria</option>
                  <option value="Evaluativa">Evaluativa</option>
                  <option value="Generativa">Generativa</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Artifact List */}
        <div className="bg-white rounded-xl border border-neutral-150 p-2 shadow-xs max-h-[500px] overflow-y-auto">
          {filteredArtifacts.length === 0 ? (
            <div className="py-8 px-4 text-center text-slate-400">
              <HelpCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-xs">No se encontraron artefactos con los filtros activos.</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredArtifacts.map((art) => (
                <button
                  key={art.id}
                  onClick={() => setActiveArtifact(art)}
                  className={`w-full text-left p-3 rounded-lg transition-all flex items-start gap-3 border cursor-pointer ${
                    activeArtifact?.id === art.id
                      ? "bg-primary-subtle border-primary-subtle text-primary-default"
                      : "bg-transparent border-transparent hover:bg-neutral-50 text-neutral-700"
                  }`}
                >
                  <div className={`mt-0.5 p-1 rounded-md transition-all ${activeArtifact?.id === art.id ? "bg-white text-primary-default shadow-xs" : "bg-neutral-50 text-neutral-400"}`}>
                    <Layers className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <p className="text-xs font-semibold truncate text-neutral-750">{art.name}</p>
                      <span className="text-[8px] uppercase tracking-wider font-bold px-1.5 py-0.5 bg-neutral-100 rounded-sm text-neutral-500">
                        {art.nature}
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-500 truncate leading-relaxed">{art.objective}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Details View */}
      <div className="lg:col-span-7">
        {activeArtifact ? (
          <div className="bg-white rounded-xl border border-neutral-150 p-6 shadow-xs flex flex-col h-full justify-between">
            <div>
              <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-100 mb-6">
                <div>
                  <h1 className="text-xl font-bold text-neutral-750 tracking-tight flex items-center gap-2">
                    {activeArtifact.name}
                  </h1>
                  <p className="text-xs text-neutral-450 mt-1 leading-relaxed">
                    Framework de Métodos UXR &bull; Chapter Área Experiencia Digital & CRO
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full border ${getNatureColor(activeArtifact.nature)}`}>
                    {activeArtifact.nature}
                  </span>
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full border ${getMomentoColor(activeArtifact.momento)}`}>
                    {activeArtifact.momento}
                  </span>
                </div>
              </div>

              {/* Information Blocks */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2 flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 text-primary-default" />
                    Propósito Objetivo
                  </h3>
                  <p className="text-xs text-neutral-700 leading-relaxed bg-neutral-50 p-3.5 rounded-lg border border-neutral-100 font-medium">
                    {activeArtifact.objective}
                  </p>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                    ¿Qué resuelve o mapea?
                  </h3>
                  <p className="text-xs text-neutral-600 leading-relaxed pl-3 border-l-2 border-primary-default font-medium">
                    {activeArtifact.description}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Foco principal de medición
                  </h3>
                  <div className="text-xs text-primary-default font-mono bg-primary-subtle/50 p-3 rounded-lg border border-primary-subtle font-bold animate-pulse">
                    {activeArtifact.measuredOrFocus}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Entregables y Outputs Comunes
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {activeArtifact.outputs.map((out, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-neutral-650 bg-neutral-50 p-2.5 rounded-lg border border-neutral-100 font-medium">
                        <CheckCircle className="h-4 w-4 text-status-success shrink-0" />
                        <span>{out}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-100 mt-8 flex items-center justify-between text-xs text-neutral-400 font-medium">
              <span className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                Validado por el Chapter Lead UXR
              </span>
              <span className="font-mono">Método {activeArtifact.type}</span>
            </div>
          </div>
        ) : (
          <div className="bg-neutral-50 rounded-xl border border-dashed border-neutral-250 p-12 text-center h-full flex flex-col justify-center items-center">
            <Layers className="h-12 w-12 text-neutral-300 mb-4 opacity-50 animate-pulse" />
            <h3 className="text-sm font-semibold text-neutral-700">Ningún Artefacto Seleccionado</h3>
            <p className="text-xs text-neutral-400 mt-1">Elige un elemento de la lista para ver el desglose estratégico corporativo.</p>
          </div>
        )}
      </div>
    </div>
  );
}
