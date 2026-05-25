import React, { useState, useEffect } from "react";
import { UXRPlanResponse, UXR_ARTIFACTS, UXRArtifact, RecommendedPlanArtifact, TimelineUnit } from "./data/uxrModel";
import { SavedPlan, AppTab } from "./types";
import { FrameworkExplorer } from "./components/FrameworkExplorer";
import { HistoryList } from "./components/HistoryList";
import {
  Sparkles,
  Clock,
  Briefcase,
  Layers,
  AlertTriangle,
  CheckCircle,
  Copy,
  Download,
  Plus,
  Trash2,
  Save,
  Check,
  RotateCcw,
  BookOpen,
  History,
  FileText,
  UploadCloud,
  ChevronRight,
  TrendingUp,
  User,
  ArrowRight,
  Lightbulb,
  Edit,
  Sliders,
  Calendar,
  X
} from "lucide-react";

// Pre-made template options to ease testing
const TEMPLATE_SAMPLES = [
  {
    name: "Onboarding Checkout (Mucha Incertidumbre)",
    userStory: "Como usuario registrado, quiero pagar mis productos mediante un solo clic en el checkout para finalizar mi compra rápidamente sin tener que rellenar mis datos de facturación cada vez.",
    availableTime: "3 días",
    squad: "Convesión",
    context: "El checkout actual tiene una fuga del 42% en la pasarela de pago. Es una iniciativa clave de conversión para el Q2, pero existe mucha incertidumbre sobre la confianza de los usuarios al almacenar su tarjeta de crédito.",
  },
  {
    name: "Flujo de Siniestros (Seguros - Alta Complejidad)",
    userStory: "Como cliente asegurado, quiero declarar un siniestro de hogar desde la app adjuntando fotos para recibir respuesta en menos de 24 horas y agilizar el trámite.",
    availableTime: "2 semanas",
    squad: "Seguros",
    context: "Discovery estratégico de un producto core completamente nuevo. Queremos entender el viaje emocional del usuario al momento de un siniestro de hogar y qué evidencia necesitan subir.",
  },
  {
    name: "Fidelización de Puntos (Mejora Incremental)",
    userStory: "Como usuario corporativo del programa de fidelización, quiero ver mi equivalencia de puntos en pesos de forma visible en el home para canjear mis premios fácilmente.",
    availableTime: "8 horas",
    squad: "Fidelización",
    context: "Optimizacion menor sobre un programa ya validado. El tiempo operacional es muy acotado y requiere validaciones rápidas basadas en consistenciaheurística o feedback previo.",
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("planner");

  // Input states
  const [userStory, setUserStory] = useState("");
  const [availableTime, setAvailableTime] = useState("3 días");
  const [squad, setSquad] = useState("Conversión");
  const [context, setContext] = useState("");
  const [projectName, setProjectName] = useState("Sprint Plan Alpha");

  // File Upload state
  const [dragActive, setDragActive] = useState(false);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);

  // Core generated plan state
  const [generatedPlan, setGeneratedPlan] = useState<UXRPlanResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Editing state variables for active plan
  const [editedSummary, setEditedSummary] = useState("");
  const [editedRisks, setEditedRisks] = useState<string[]>([]);
  const [editedComplexity, setEditedComplexity] = useState<"Baja" | "Media" | "Alta">("Media");
  const [editedApproach, setEditedApproach] = useState("");
  const [editedArtifacts, setEditedArtifacts] = useState<RecommendedPlanArtifact[]>([]);
  const [editedTimelineDistribution, setEditedTimelineDistribution] = useState<any[]>([]);

  // UI control states
  const [showAddArtifactModal, setShowAddArtifactModal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Loading steps presentation
  const loadingMessages = [
    "Leyendo los inputs y comprendiendo la meta de negocio de la HU...",
    "Buscando riesgos de comportamiento, experiencia y adopción de usuarios...",
    "Consultando el catálogo oficial de 16 artefactos del Chapter UXR...",
    "Ajustando el plan de investigación y optimizando restricciones de tiempo...",
    "Generando escenarios alternativos (Lean, Recomendado, Robusto)...",
    "Finalizando propuesta estratégica accionable..."
  ];

  // Auto-step effect when loading
  useEffect(() => {
    let timer: any;
    if (isLoading) {
      timer = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev < loadingMessages.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 2500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(timer);
  }, [isLoading]);

  // Load sample template onto the form
  const handleLoadTemplate = (sample: typeof TEMPLATE_SAMPLES[0]) => {
    setUserStory(sample.userStory);
    setAvailableTime(sample.availableTime);
    setSquad(sample.squad);
    setContext(sample.context);
    setAttachedFileName(null);
    setErrorMsg(null);
  };

  // Handle Drag & Drop events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFileContent = (file: File) => {
    setAttachedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        setUserStory((prev) => {
          const prefix = prev ? prev + "\n\n" : "";
          return `${prefix}[Contenido de archivo "${file.name}"]: ${text.substring(0, 1500)}`;
        });
      }
    };
    // Only parse text or md for preview, but accept all as metadata reference
    if (file.name.endsWith(".txt") || file.name.endsWith(".md")) {
      reader.readAsText(file);
    } else {
      setUserStory((prev) => {
        const prefix = prev ? prev + "\n\n" : "";
        return `${prefix}[Archivo adjunto: ${file.name} - ${Math.round(file.size / 1024)} KB]`;
      });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFileContent(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFileContent(e.target.files[0]);
    }
  };

  // Submit form data to backend API to run Gemini analysis
  const handleGeneratePlan = async () => {
    if (!userStory.trim()) {
      setErrorMsg("Por favor, ingresa una Historia de Usuario o adjunta un archivo válido.");
      return;
    }
    if (!availableTime.trim()) {
      setErrorMsg("El tiempo de restricción disponible es un campo obligatorio.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setGeneratedPlan(null);

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userStory,
          availableTime,
          context,
          squad
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Ocurrió un error al procesar el plan con el modelo AI.");
      }

      const planData: UXRPlanResponse = await response.json();
      setGeneratedPlan(planData);
      
      // Initialize edit states
      setEditedSummary(planData.strategicSummary.interpretedProblem);
      setEditedRisks(planData.strategicSummary.detectedRisks || []);
      setEditedComplexity(planData.strategicSummary.complexityLevel || "Media");
      setEditedApproach(planData.strategicSummary.researchApproach);
      setEditedArtifacts(planData.recommendedPlan);
      setEditedTimelineDistribution(planData.consolidatedTimeline.distribution);

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Error con la conexión al motor de análisis UXR.");
    } finally {
      setIsLoading(false);
    }
  };

  // Scenario quick-swappers
  const handleApplyScenario = (scenarioType: "lean" | "recommended" | "robust") => {
    if (!generatedPlan) return;
    const scen = generatedPlan.scenarios[scenarioType];
    
    // Map scenario artifacts list (array of strings) back to fully-detailed artifacts
    const scenarioArtifacts: RecommendedPlanArtifact[] = scen.artifacts.map((artName) => {
      // Find default details in standard array
      const matches = UXR_ARTIFACTS.find(u => u.name.toLowerCase() === artName.toLowerCase());
      return {
        name: artName,
        justification: `Seleccionado automáticamente basado bajo el escenario estratégico ${scenarioType.toUpperCase()} para responder rápidamente en ${availableTime}.`,
        description: matches ? matches.description : `Metodología de análisis del Chapter UXR.`,
        estimatedDuration: scenarioType === "lean" ? "1-3 horas" : "1-2 días",
        priority: scenarioType === "lean" ? "Crítico" : (scenarioType === "recommended" ? "Recomendado" : "Opcional"),
        riskOfOmission: `Comprometería el nivel de profundización idóneo para mitigar la incertidumbre residual.`
      };
    });

    setEditedArtifacts(scenarioArtifacts);

    // Create a logical distribution of time
    const updatedDistribution: any[] = [{
      timeUnit: `${availableTime.includes("días") || availableTime.includes("semanas") ? "Fase Final" : "Bloque 1"}`,
      activitiesSummary: scenarioArtifacts.map(a => a.name)
    }];
    setEditedTimelineDistribution(updatedDistribution);
  };

  // Add custom artifact helper
  const handleAddArtifact = (art: UXRArtifact) => {
    const isAlreadyAdded = editedArtifacts.some(item => item.name.toLowerCase() === art.name.toLowerCase());
    if (isAlreadyAdded) {
      alert("Este artefacto ya está presente en el listado de planificación recomendada.");
      return;
    }

    const newRecItem: RecommendedPlanArtifact = {
      name: art.name,
      justification: "Añadido manualmente para complementar la validación del problema de negocio.",
      description: art.objective,
      estimatedDuration: "2 horas",
      priority: "Recomendado",
      riskOfOmission: "Pérdida de rigor consultivo con stakeholders principales."
    };

    setEditedArtifacts([...editedArtifacts, newRecItem]);
    setShowAddArtifactModal(false);

    // Append to timeline
    if (editedTimelineDistribution.length > 0) {
      const updated = [...editedTimelineDistribution];
      updated[updated.length - 1].activitiesSummary.push(art.name);
      setEditedTimelineDistribution(updated);
    } else {
      setEditedTimelineDistribution([{
        timeUnit: "Fase de Ajuste",
        activitiesSummary: [art.name]
      }]);
    }
  };

  // Remove artifact
  const handleRemoveArtifact = (index: number, artName: string) => {
    const updated = [...editedArtifacts];
    updated.splice(index, 1);
    setEditedArtifacts(updated);

    // Remove from timeline distribution representation too
    const updatedTimeline = editedTimelineDistribution.map(t => ({
      ...t,
      activitiesSummary: t.activitiesSummary.filter((a: string) => a.toLowerCase() !== artName.toLowerCase())
    })).filter(t => t.activitiesSummary.length > 0);
    setEditedTimelineDistribution(updatedTimeline);
  };

  // Edit in-place fields helpers
  const handleUpdateArtifactField = (index: number, field: keyof RecommendedPlanArtifact, value: any) => {
    const updated = [...editedArtifacts];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setEditedArtifacts(updated);
  };

  // Save the current plan to history (localStorage)
  const handleSavePlan = () => {
    if (!generatedPlan) return;

    const consolidatedPlan: UXRPlanResponse = {
      strategicSummary: {
        interpretedProblem: editedSummary,
        detectedRisks: editedRisks,
        complexityLevel: editedComplexity,
        researchApproach: editedApproach
      },
      recommendedPlan: editedArtifacts,
      consolidatedTimeline: {
        totalDuration: availableTime,
        distribution: editedTimelineDistribution
      },
      scenarios: generatedPlan.scenarios
    };

    const newSavedPlan: SavedPlan = {
      id: Math.random().toString(36).substring(2, 9),
      projectName: projectName || `Planificación ${squad}`,
      createdAt: new Date().toISOString(),
      userStory,
      availableTime,
      context,
      squad,
      plan: consolidatedPlan
    };

    try {
      const existing = localStorage.getItem("uxr_saved_plans");
      const currentList: SavedPlan[] = existing ? JSON.parse(existing) : [];
      currentList.push(newSavedPlan);
      localStorage.setItem("uxr_saved_plans", JSON.stringify(currentList));
      
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e) {
      console.error("Error al guardar planificación", e);
    }
  };

  // Retrieve a saved plan back into the main workspace
  const handleLoadSavedPlan = (saved: SavedPlan) => {
    setProjectName(saved.projectName);
    setUserStory(saved.userStory);
    setAvailableTime(saved.availableTime);
    setSquad(saved.squad);
    setContext(saved.context);
    
    // Set response blueprints
    setGeneratedPlan(saved.plan);
    setEditedSummary(saved.plan.strategicSummary.interpretedProblem);
    setEditedRisks(saved.plan.strategicSummary.detectedRisks);
    setEditedComplexity(saved.plan.strategicSummary.complexityLevel);
    setEditedApproach(saved.plan.strategicSummary.researchApproach);
    setEditedArtifacts(saved.plan.recommendedPlan);
    setEditedTimelineDistribution(saved.plan.consolidatedTimeline.distribution);

    setActiveTab("planner");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Clear or reset workspace form
  const handleResetForm = () => {
    setUserStory("");
    setAvailableTime("3 días");
    setSquad("App");
    setContext("");
    setAttachedFileName(null);
    setGeneratedPlan(null);
    setErrorMsg(null);
  };

  // Copy Markdown of the plan to Clipboard
  const handleCopyMarkdown = () => {
    if (!generatedPlan) return;
    
    let md = `# Planificación Estratégica UXR - ${projectName}\n`;
    md += `**Célula:** ${squad} | **Tiempo disponible:** ${availableTime}\n\n`;
    md += `## 1. Resumen Estratégico\n`;
    md += `- **Interpretación del problema:** ${editedSummary}\n`;
    md += `- **Nivel de complejidad:** ${editedComplexity}\n`;
    md += `- **Enfoque recomendado:** ${editedApproach}\n\n`;
    
    md += `### Riesgos Identificados de Omisión:\n`;
    editedRisks.forEach(r => {
      md += `- ${r}\n`;
    });
    md += `\n`;

    md += `## 2. Propuesta de Plan de Trabajo (Artefactos Seleccionados)\n\n`;
    editedArtifacts.forEach((art) => {
      md += `### 🛠️ Archivo/Método: ${art.name} (${art.priority})\n`;
      md += `- **¿Qué es?:** ${art.description}\n`;
      md += `- **Justificación UXR:** ${art.justification}\n`;
      md += `- **Tiempo Estimado:** ${art.estimatedDuration}\n`;
      md += `- **Riesgo de Omisión:** ${art.riskOfOmission}\n\n`;
    });

    md += `## 3. Cronograma sugerido de Ejecución\n`;
    editedTimelineDistribution.forEach((t) => {
      md += `- **${t.timeUnit || t.phase}:** ${t.activitiesSummary ? t.activitiesSummary.join(", ") : t.activities ? t.activities.join(", ") : ""}\n`;
    });

    navigator.clipboard.writeText(md).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    });
  };

  // Download files MD format
  const handleDownloadMarkdown = () => {
    if (!generatedPlan) return;
    
    let md = `# Planificación Estratégica UXR - ${projectName}\n`;
    md += `**Célula:** ${squad} | **Tiempo disponible:** ${availableTime}\n\n`;
    md += `## 1. Resumen Estratégico\n`;
    md += `- **Interpretación del problema:** ${editedSummary}\n`;
    md += `- **Nivel de complejidad:** ${editedComplexity}\n`;
    md += `- **Enfoque recomendado:** ${editedApproach}\n\n`;
    
    md += `### Riesgos Identificados de Omisión:\n`;
    editedRisks.forEach(r => {
      md += `- ${r}\n`;
    });
    md += `\n`;

    md += `## 2. Propuesta de Plan de Trabajo\n\n`;
    editedArtifacts.forEach((art) => {
      md += `### 🛠️ Método: ${art.name} (${art.priority})\n`;
      md += `- **Descripción:** ${art.description}\n`;
      md += `- **Justificación:** ${art.justification}\n`;
      md += `- **Esfuerzo:** ${art.estimatedDuration}\n`;
      md += `- **Riesgo por Omisión:** ${art.riskOfOmission}\n\n`;
    });

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Plan_UXR_${squad}_${availableTime.replace(" ", "_")}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Delete plan from List
  const handleDeletePlan = (id: string) => {
    try {
      const existing = localStorage.getItem("uxr_saved_plans");
      if (existing) {
        const plans: SavedPlan[] = JSON.parse(existing);
        const filtered = plans.filter((p) => p.id !== id);
        localStorage.setItem("uxr_saved_plans", JSON.stringify(filtered));
        // Force state refresh
        setActiveTab("planner");
        setTimeout(() => {
          setActiveTab("history");
        }, 50);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-700 font-sans selection:bg-primary-default selection:text-white antialiased">
      {/* Top Banner / Corporate Header */}
      <header className="bg-neutral-900 text-white sticky top-0 z-40 border-b border-neutral-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-primary-default p-2 rounded-lg text-white" id="app-logo">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold tracking-wider font-mono text-primary-subtle">CHAPTER UXR</span>
                  <span className="text-[10px] bg-neutral-700 text-white px-2 py-0.5 rounded-full font-medium uppercase">
                    Área Experiencia Digital & CRO
                  </span>
                </div>
                <h1 className="text-base font-bold tracking-tight text-neutral-0">
                  Planificador & Repositorio Inteligente
                </h1>
              </div>
            </div>

            {/* Session Metadata Indicator if necessary */}
            <div className="hidden md:flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2 px-3 py-1 bg-neutral-700/60 rounded-lg border border-neutral-600 text-neutral-50">
                <User className="h-3.5 w-3.5 text-primary-subtle" />
                <span className="truncate max-w-[180px]">Marcela.Fpaz.S@gmail.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Navigation Tabs (Clean light tabs bar below the main header) */}
        <div className="bg-white border-t border-b border-neutral-100 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab("planner")}
                className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium transition-all border-b-2 ${
                  activeTab === "planner"
                    ? "text-primary-default border-primary-default font-semibold"
                    : "text-neutral-500 border-transparent hover:text-neutral-700 hover:border-neutral-300"
                }`}
                id="tab-planner"
              >
                <Sliders className="h-4 w-4" />
                Planificar Sprint (Workspace)
              </button>
              <button
                onClick={() => setActiveTab("explorer")}
                className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium transition-all border-b-2 ${
                  activeTab === "explorer"
                    ? "text-primary-default border-primary-default font-semibold"
                    : "text-neutral-500 border-transparent hover:text-neutral-700 hover:border-neutral-300"
                }`}
                id="tab-explorer"
              >
                <BookOpen className="h-4 w-4" />
                Catálogo de Artefactos UXR [{UXR_ARTIFACTS.length}]
              </button>
              <button
                onClick={() => setActiveTab("history")}
                className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium transition-all border-b-2 ${
                  activeTab === "history"
                    ? "text-primary-default border-primary-default font-semibold"
                    : "text-neutral-500 border-transparent hover:text-neutral-700 hover:border-neutral-300"
                }`}
                id="tab-history"
              >
                <History className="h-4 w-4" />
                Planes de Celda Guardados
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* TAB 1: WORKSPACE INTERACTIVE PLANNER */}
        {activeTab === "planner" && (
          <div className="space-y-8" id="uxr-workspace">
            {/* Lead Section */}
            <div className="bg-gradient-to-r from-neutral-900 to-primary-hover rounded-2xl p-6 sm:p-8 text-neutral-0 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold tracking-widest text-[#FFFFFF] bg-primary-default/50 border border-primary-subtle/30 px-3 py-1 rounded-full uppercase">
                  Workspace de Simulación Inteligente
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Diseño de Plan de Investigación UXR
                </h2>
                <p className="text-xs sm:text-sm text-neutral-100 max-w-2xl leading-relaxed">
                  Ingresa tu Historia de Usuario ágil para mapear de manera óptima las necesidades cualitativas y cuantitativas utilizando el framework estratégico corporativo sin inventar metodologías cosméticas de UI.
                </p>
              </div>
              <div className="flex gap-2">
                {/* Simple guide counter */}
                <span className="p-3 bg-white/10 rounded-xl border border-white/25 text-center block">
                  <span className="block text-xl font-bold tracking-tight text-primary-subtle">16</span>
                  <span className="block text-[9px] text-neutral-100 uppercase tracking-widest font-mono">Artefactos</span>
                </span>
                <span className="p-3 bg-white/10 rounded-xl border border-white/25 text-center block">
                  <span className="block text-xl font-bold tracking-tight text-primary-subtle">3</span>
                  <span className="block text-[9px] text-neutral-100 uppercase tracking-widest font-mono">Ciclos UXR</span>
                </span>
              </div>
            </div>

            {/* Error alerts */}
            {errorMsg && (
              <div className="bg-status-error-bg border-l-[3px] border-l-status-error p-4 rounded-lg flex items-start gap-3 shadow-xs">
                <AlertTriangle className="h-5 w-5 text-status-error shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-neutral-700">Validación Incompleta</h4>
                  <p className="text-xs text-neutral-500 mt-0.5">{errorMsg}</p>
                </div>
              </div>
            )}

            {/* Two Column Planner Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Form & Parameter Settings */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Sample Templates Switcher */}
                <div className="bg-white rounded-xl border border-neutral-100 p-5 shadow-xs">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="h-4 w-4 text-primary-default" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                      Cargar Ejemplo / Plantilla Directa
                    </h3>
                  </div>
                  <p className="text-[11px] text-neutral-500 mb-3 leading-relaxed">
                    Visualiza el rigor del planificador para diferentes sprints alternando entre estos escenarios predefinidos:
                  </p>
                  <div className="space-y-2">
                    {TEMPLATE_SAMPLES.map((sample, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleLoadTemplate(sample)}
                        className="w-full text-left text-xs p-2.5 rounded-lg border border-neutral-100 bg-neutral-50 text-neutral-700 hover:bg-primary-subtle hover:border-primary-default hover:text-primary-default transition-all font-medium flex items-center justify-between"
                      >
                        <span className="truncate pr-2">{sample.name}</span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-neutral-300" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Main Form Fields */}
                <div className="bg-white rounded-xl border border-neutral-100 p-6 shadow-xs space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-primary-default">
                      Parámetros de Investigación
                    </h3>
                    <button
                      onClick={handleResetForm}
                      className="text-[10px] text-neutral-500 hover:text-neutral-700 flex items-center gap-1 transition-colors font-medium cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" /> Limpiar
                    </button>
                  </div>

                  {/* Project Name (Only metadata) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700 block">
                      Nombre del Proyecto / Planificación
                    </label>
                    <input
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      className="w-full h-12 text-sm py-3 px-4 bg-neutral-0 border border-neutral-300 rounded-lg focus:outline-hidden focus:border-2 focus:border-primary-default text-neutral-700 transition-all placeholder-neutral-300"
                      placeholder="e.g. Plan de Trabajo Sprint 12"
                    />
                  </div>

                  {/* Mandatories Input 1: User Story with file drop */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700 flex items-center justify-between">
                      <span>Historia de Usuario (HU) <span className="text-status-error">*</span></span>
                      <span className="text-[10px] font-mono text-neutral-300 bg-neutral-50 px-1.5 py-0.5 rounded">Requerido</span>
                    </label>
                    
                    {/* File Drop Area */}
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`relative border-2 border-dashed rounded-lg p-4 text-center transition-all ${
                        dragActive 
                          ? "border-primary-default bg-primary-subtle" 
                          : "border-neutral-300 bg-neutral-50 hover:bg-neutral-100/50"
                      }`}
                    >
                      <textarea
                        value={userStory}
                        onChange={(e) => {
                          setUserStory(e.target.value);
                          if (attachedFileName) setAttachedFileName(null);
                        }}
                        rows={4}
                        placeholder="Como [rol], quiero [funcionalidad] para [beneficio]..."
                        className="w-full text-sm bg-transparent border-0 focus:outline-hidden resize-none text-neutral-700 mb-2 focus:ring-0"
                      />
                      
                      <div className="flex flex-col items-center justify-center pt-2 border-t border-neutral-100">
                        <UploadCloud className="h-5 w-5 text-primary-default mb-1" />
                        <p className="text-[10px] text-neutral-500">
                          {attachedFileName 
                            ? `Archivo adjunto de referencia: ${attachedFileName}` 
                            : "Arrastra y suelta un archivo (.txt, .md, .pdf, .docx)"}
                        </p>
                        <label className="mt-1.5 inline-block text-[10px] bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50 px-2.5 py-1 rounded-full font-medium cursor-pointer transition-all">
                          Examinar Archivo
                          <input
                            type="file"
                            accept=".txt,.md,.pdf,.docx"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Mandatories Input 2: Time Available */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700 flex justify-between items-center">
                      <span>Tiempo Máximo de Entrega disponible <span className="text-status-error">*</span></span>
                      <span className="text-[10px] font-mono text-neutral-300 bg-neutral-50 px-1.5 py-0.5 rounded">Restricción</span>
                    </label>
                    <div className="grid grid-cols-1 gap-2.5">
                      <input
                        type="text"
                        value={availableTime}
                        onChange={(e) => setAvailableTime(e.target.value)}
                        placeholder="e.g. 3 días, 8 horas"
                        className="w-full h-12 text-sm py-3 px-4 bg-neutral-0 border border-neutral-300 rounded-lg focus:outline-hidden focus:border-2 focus:border-primary-default text-neutral-700 placeholder-neutral-300"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {["8 horas", "3 días", "1 semana", "2 semanas"].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setAvailableTime(preset)}
                            className={`h-8 px-3 text-xs font-medium rounded-full border transition-all cursor-pointer ${
                              availableTime.toLowerCase() === preset.toLowerCase()
                                ? "bg-primary-default border-primary-default text-white"
                                : "bg-neutral-0 border-neutral-300 text-neutral-500 hover:bg-primary-subtle hover:text-primary-default hover:border-primary-default"
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-[10px] text-neutral-300">
                      Gemini ajustará automáticamente los entregables sugeridos para que sean plenamente ejecutables en este intervalo.
                    </p>
                  </div>

                  {/* Mandatories Input 3: Cell / Squad Selector */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700 block">
                      Célula ágil o Squad asignada
                    </label>
                    <select
                      value={squad}
                      onChange={(e) => setSquad(e.target.value)}
                      className="w-full h-12 text-sm py-3 px-4 bg-neutral-0 border border-neutral-300 rounded-lg focus:outline-hidden focus:border-2 focus:border-primary-default text-neutral-700"
                    >
                      {["Growth", "E-commerce", "Seguros", "App", "Onboarding", "Conversión", "Fidelización", "Core Product"].map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>

                  {/* Context Text Box */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-neutral-700 block">
                      Contexto de la Célula o Proyecto
                    </label>
                    <textarea
                      value={context}
                      onChange={(e) => setContext(e.target.value)}
                      rows={3}
                      placeholder="e.g. Es un producto completamente nuevo en discovery, el equipo no posee datos anteriores..."
                      className="w-full text-sm p-3 bg-neutral-0 border border-neutral-300 rounded-lg focus:outline-hidden focus:border-2 focus:border-primary-default text-neutral-700 placeholder-neutral-300"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {[
                        { label: "⚡ Alta Incertidumbre", txt: "[Incertidumbre Extrema] No existen datos de usuario previos ni encuestas sobre esta HU. Priorizar discovery exploratorio." },
                        { label: "📐 Ajuste Incremental", txt: "[Optimización Continua] Es una mejora sobre un flujo maduro de producción. Evitar exploratorios largos y focalizar validaciones." },
                        { label: "🎯 KPI Comercial", txt: "[Meta Crítica] Alto riesgo comercial y presión de stakeholders para acelerar tasas de conversión." }
                      ].map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setContext(prev => prev + (prev ? " " : "") + item.txt)}
                          className="h-8 px-3 text-[10px] font-medium bg-neutral-0 hover:bg-primary-subtle hover:text-primary-default hover:border-primary-default rounded-full text-neutral-500 transition-all border border-neutral-300 cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Submit Action */}
                  <button
                    onClick={handleGeneratePlan}
                    disabled={isLoading}
                    className="w-full h-12 bg-primary-default hover:bg-primary-hover active:bg-primary-pressed disabled:bg-primary-disabled text-neutral-0 rounded-full text-xs font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 rounded-full border-2 border-neutral-100 border-t-white animate-spin shrink-0" />
                        Procesando Semántica...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Generar Plan de Investigación
                      </>
                    )}
                  </button>
                </div>

              </div>

              {/* Right Column: Dynamic Workspace Results View */}
              <div className="lg:col-span-7">
                
                {/* 1. Loading State Screen */}
                {isLoading && (
                  <div className="bg-white rounded-xl border border-neutral-100 p-8 shadow-sm text-center flex flex-col justify-center items-center min-h-[400px]">
                    <div className="mb-6 relative">
                      {/* Accurate Spinner MD size with primary color defaults */}
                      <div className="relative w-12 h-12">
                        <div className="absolute inset-0 rounded-full border-4 border-neutral-100"></div>
                        <div className="absolute inset-0 rounded-full border-4 border-primary-default border-t-transparent animate-spin"></div>
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-neutral-900">Analizando el Caso UXR</h3>
                    <p className="text-xs text-neutral-500 mt-1 max-w-sm">
                      Un UX Research Lead virtual está correlacionando tu HU y restricciones de tiempo con las heurísticas del equipo...
                    </p>

                    {/* Sequential Progress List */}
                    <div className="mt-8 space-y-3 w-full max-w-md text-left">
                      {loadingMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex items-start gap-2 text-xs transition-opacity duration-300 ${
                            loadingStep === idx 
                              ? "text-primary-default font-semibold opacity-100" 
                              : loadingStep > idx 
                                ? "text-status-success opacity-80" 
                                : "text-neutral-300 opacity-40"
                          }`}
                        >
                          <div className={`mt-0.5 rounded-full p-0.5 ${loadingStep > idx ? "bg-status-success-bg" : "bg-neutral-50"}`}>
                            {loadingStep > idx ? (
                              <Check className="h-3 w-3 text-status-success" />
                            ) : (
                              <div className={`h-2 w-2 rounded-full ${loadingStep === idx ? "bg-primary-default animate-pulse" : "bg-neutral-300"}`} />
                            )}
                          </div>
                          <span>{msg}</span>
                        </div>
                      ))}
                    </div>

                    {/* Progress slider bar */}
                    <div className="w-full bg-neutral-50 h-1.5 rounded-full mt-8 overflow-hidden border border-neutral-100">
                      <div 
                        className="bg-primary-default h-full transition-all duration-1000 ease-out" 
                        style={{ width: `${((loadingStep + 1) / loadingMessages.length) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* 2. Blank State Screen */}
                {!isLoading && !generatedPlan && (
                  <div className="bg-white rounded-xl border border-neutral-100 p-12 text-center h-full flex flex-col justify-center items-center min-h-[450px]">
                    <div className="h-16 w-16 bg-neutral-50 rounded-2xl flex items-center justify-center text-neutral-300 mb-4 border border-neutral-100">
                      <Briefcase className="h-8 w-8 text-primary-default" />
                    </div>
                    <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest font-mono">
                      Planificador Desconectado
                    </span>
                    <h3 className="text-base font-bold text-neutral-700 mt-2">Configura un Caso de Planificación</h3>
                    <p className="text-xs text-neutral-500 mt-2 max-w-sm leading-relaxed">
                      Escribe o selecciona una Historia de Usuario a la izquierda. Al enviar, Gemini generará un mapa detallado del proyecto, priorizando entregables tácticos reales.
                    </p>
                    <div className="mt-8 flex gap-3 text-xs justify-center flex-wrap">
                      <div className="p-3 bg-neutral-50 border border-neutral-100 rounded-lg max-w-[200px]">
                        <span className="block font-semibold text-primary-default text-[11px] mb-1">Rigor del Chapter</span>
                        <span className="text-[10px] text-neutral-500">Usa exclusivamente los 16 artefactos de nuestro Framework oficial.</span>
                      </div>
                      <div className="p-3 bg-neutral-50 border border-neutral-100 rounded-lg max-w-[200px]">
                        <span className="block font-semibold text-primary-default text-[11px] mb-1">Alineado al Tiempo</span>
                        <span className="text-[10px] text-neutral-500">Adapta el alcance Lean o Robusto de manera automática.</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Operational Active Workspace with results */}
                {!isLoading && generatedPlan && (
                  <div className="space-y-6">
                    
                    {/* Workspace Top Toolbar */}
                    <div className="bg-white rounded-xl border border-neutral-100 p-4 shadow-xs flex flex-wrap justify-between items-center gap-3">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-bold font-mono">Editando Plan Operativo</span>
                        <h3 className="text-sm font-semibold text-neutral-900">{projectName}</h3>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={handleCopyMarkdown}
                          className="h-8 px-3 rounded-full border border-primary-default bg-white text-primary-default hover:bg-primary-subtle active:bg-primary-subtle text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                          title="Copiar estructurado Markdown al portapapeles"
                        >
                          {copySuccess ? <Check className="h-3.5 w-3.5 text-status-success" /> : <Copy className="h-3.5 w-3.5" />}
                          {copySuccess ? "Copiado" : "Copiar MD"}
                        </button>
                        <button
                          onClick={handleDownloadMarkdown}
                          className="h-8 px-3 rounded-full border border-primary-default bg-white text-primary-default hover:bg-primary-subtle active:bg-primary-subtle text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Descargar MD
                        </button>
                        <button
                          onClick={handleSavePlan}
                          className="h-8 px-4 rounded-full bg-primary-default hover:bg-primary-hover active:bg-primary-pressed text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                        >
                          {saveSuccess ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Save className="h-3.5 w-3.5" />}
                          {saveSuccess ? "Guardado" : "Guardar Plan"}
                        </button>
                      </div>
                    </div>

                    {/* Summary Card with direct text editing */}
                    <div className="bg-white rounded-xl border border-neutral-150 p-6 shadow-xs space-y-4">
                      <div className="flex flex-wrap justify-between items-start gap-2 border-b border-neutral-100 pb-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-primary-default" />
                          Resumen Estratégico (Editable)
                        </h4>
                        
                        {/* Interactive Complexity Badge Picker */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-neutral-500 font-medium">Complejidad:</span>
                          {(["Baja", "Media", "Alta"] as const).map((level) => (
                            <button
                              key={level}
                              onClick={() => setEditedComplexity(level)}
                              className={`h-5 px-2.5 rounded-full flex items-center text-[10px] font-bold border transition-all cursor-pointer ${
                                editedComplexity === level
                                  ? level === "Alta"
                                    ? "bg-pill-red border-pill-red text-white"
                                    : level === "Media"
                                      ? "bg-pill-orange border-pill-orange text-white"
                                      : "bg-pill-green border-pill-green text-white"
                                  : "bg-neutral-50 border-neutral-300 text-neutral-500 hover:bg-neutral-100"
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Strategic Textareas */}
                      <div className="space-y-3">
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-1">
                            Interpretación Automática del Problema
                          </label>
                          <textarea
                            value={editedSummary}
                            onChange={(e) => setEditedSummary(e.target.value)}
                            rows={2}
                            className="w-full text-xs p-2.5 bg-neutral-0 hover:bg-neutral-50/50 border border-neutral-300 rounded-lg focus:outline-hidden focus:border-2 focus:border-primary-default font-medium text-neutral-700 transition-all placeholder-neutral-300"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-1">
                            Enfoque Recomendado de Investigación
                          </label>
                          <input
                            type="text"
                            value={editedApproach}
                            onChange={(e) => setEditedApproach(e.target.value)}
                            className="w-full h-10 text-xs px-3 bg-neutral-0 hover:bg-neutral-50/50 border border-neutral-300 rounded-lg focus:outline-hidden focus:border-2 focus:border-primary-default text-neutral-700 transition-all placeholder-neutral-300"
                          />
                        </div>

                        {/* List of Detected Risks which allows quick add/remove */}
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-1">
                            Riesgos Detectados de Omisión
                          </label>
                          <div className="space-y-1.5">
                            {editedRisks.map((risk, idx) => (
                              <div key={idx} className="flex gap-2 items-center bg-neutral-50 border border-neutral-100 rounded-lg p-2 group">
                                <AlertTriangle className="h-3.5 w-3.5 text-status-warning shrink-0" />
                                <input
                                  type="text"
                                  value={risk}
                                  onChange={(e) => {
                                    const copy = [...editedRisks];
                                    copy[idx] = e.target.value;
                                    setEditedRisks(copy);
                                  }}
                                  className="w-full text-xs bg-transparent border-0 focus:outline-hidden text-neutral-700 focus:ring-0 p-0"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const copy = [...editedRisks];
                                    copy.splice(idx, 1);
                                    setEditedRisks(copy);
                                  }}
                                  className="text-neutral-400 hover:text-status-error cursor-pointer"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => setEditedRisks([...editedRisks, "Nuevo riesgo corporativo detectado por el evaluador"])}
                              className="text-[10px] text-primary-default hover:text-primary-hover flex items-center gap-1 font-semibold pt-1 cursor-pointer"
                            >
                              <Plus className="h-3 w-3" /> Añadir Riesgo Adicional
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Blueprints / Tradeoff Scenarios switcher */}
                    <div className="bg-neutral-900 text-neutral-0 rounded-xl border border-neutral-850 p-5 shadow-md">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="h-4 w-4 text-primary-subtle animate-bounce" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-100">
                          Escenarios Alternativos de Planificación
                        </h4>
                      </div>
                      <p className="text-[11px] text-neutral-300 mb-4 leading-relaxed">
                        Modifica de inmediato el plan de trabajo cargando plantillas con diferentes compensaciones estratégico/temporales.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {/* Lean Version */}
                        <div className="bg-neutral-800 p-3.5 rounded-lg border border-neutral-700 flex flex-col justify-between hover:border-neutral-500 transition-all">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-[10px] font-bold uppercase text-neutral-200">Lean Táctico</span>
                              <span className="text-[8px] bg-neutral-750 px-1.5 py-0.5 rounded text-neutral-300 font-mono font-bold">MIN</span>
                            </div>
                            <p className="text-[10px] text-neutral-300 italic mb-3 leading-tight">
                              &ldquo;{generatedPlan.scenarios.lean.brief}&rdquo;
                            </p>
                            <div className="text-[9px] text-neutral-400 mt-2">
                              <strong className="text-neutral-300">Métodos:</strong> {generatedPlan.scenarios.lean.artifacts.join(", ")}
                            </div>
                          </div>
                          <button
                            onClick={() => handleApplyScenario("lean")}
                            className="w-full mt-3 h-8 bg-neutral-700 hover:bg-neutral-650 text-white rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                          >
                            Cargar Plan Lean
                          </button>
                        </div>

                        {/* Recommended Balance */}
                        <div className="bg-neutral-800 p-3.5 rounded-lg border border-neutral-700 border-l-4 border-l-primary-default flex flex-col justify-between hover:border-neutral-500 transition-all">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-[10px] font-bold uppercase text-neutral-200">Recomendado</span>
                              <span className="text-[8px] bg-primary-default text-white px-1.5 py-0.5 rounded font-mono font-bold">IDEAL</span>
                            </div>
                            <p className="text-[10px] text-neutral-300 italic mb-3 leading-tight">
                              &ldquo;{generatedPlan.scenarios.recommended.brief}&rdquo;
                            </p>
                            <div className="text-[9px] text-neutral-400 mt-2">
                              <strong className="text-neutral-300">Métodos:</strong> {generatedPlan.scenarios.recommended.artifacts.join(", ")}
                            </div>
                          </div>
                          <button
                            onClick={() => handleApplyScenario("recommended")}
                            className="w-full mt-3 h-8 bg-primary-default hover:bg-primary-hover text-white rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                          >
                            Cargar Recomendado
                          </button>
                        </div>

                        {/* Robust Version */}
                        <div className="bg-neutral-800 p-3.5 rounded-lg border border-neutral-700 flex flex-col justify-between hover:border-neutral-500 transition-all">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-[10px] font-bold uppercase text-neutral-200">Robusto</span>
                              <span className="text-[8px] bg-neutral-750 px-1.5 py-0.5 rounded text-neutral-300 font-mono font-bold">MAX</span>
                            </div>
                            <p className="text-[10px] text-neutral-300 italic mb-3 leading-tight">
                              &ldquo;{generatedPlan.scenarios.robust.brief}&rdquo;
                            </p>
                            <div className="text-[9px] text-neutral-400 mt-2">
                              <strong className="text-neutral-300">Métodos:</strong> {generatedPlan.scenarios.robust.artifacts.join(", ")}
                            </div>
                          </div>
                          <button
                            onClick={() => handleApplyScenario("robust")}
                            className="w-full mt-3 h-8 bg-neutral-700 hover:bg-neutral-650 text-white rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                          >
                            Cargar Robust
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Plan Recommendations Table / Card Container */}
                    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
                            <Layers className="h-4 w-4 text-primary-default" />
                            Propuesta de Planificación Recomendada
                          </h4>
                          <p className="text-[10px] text-neutral-400">Sumatoria y Justificación metodológica.</p>
                        </div>

                        {/* Add Artifact action button */}
                        <button
                          onClick={() => setShowAddArtifactModal(true)}
                          className="h-8 px-3 rounded-full border border-primary-default bg-white text-primary-default hover:bg-primary-subtle active:bg-primary-subtle text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <Plus className="h-3 w-3" /> Añadir Actividad
                        </button>
                      </div>

                      {editedArtifacts.length === 0 ? (
                        <div className="py-8 text-center text-neutral-400 italic text-xs">
                          No tienes actividades en este plan. Añade un artefacto con el botón superior.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {editedArtifacts.map((art, idx) => (
                            <div
                              key={idx}
                              className="bg-neutral-50 rounded-xl p-4 border border-neutral-250 transition-all hover:bg-neutral-100/30 flex flex-col justify-between"
                            >
                              <div className="flex justify-between items-start gap-4 pb-2 border-b border-neutral-100 mb-3">
                                <div className="flex-1">
                                  <input
                                    type="text"
                                    value={art.name}
                                    onChange={(e) => handleUpdateArtifactField(idx, "name", e.target.value)}
                                    className="font-bold text-xs text-neutral-900 bg-transparent border-b border-dashed border-transparent hover:border-neutral-300 focus:border-primary-default focus:outline-hidden p-0 pb-0.5"
                                  />
                                  <textarea
                                    value={art.description}
                                    onChange={(e) => handleUpdateArtifactField(idx, "description", e.target.value)}
                                    rows={1}
                                    className="text-[10px] text-neutral-500 w-full mt-1 bg-transparent border-0 focus:outline-hidden focus:ring-0 p-0 resize-none leading-tight"
                                    placeholder="Ingrese definición del artefacto..."
                                  />
                                </div>

                                <div className="flex items-center gap-2">
                                  {/* Selectable priority with proper theme classes mapping */}
                                  <select
                                    value={art.priority}
                                    onChange={(e) => handleUpdateArtifactField(idx, "priority", e.target.value)}
                                    className={`text-[9px] uppercase font-bold p-1 rounded-md border text-xs focus:outline-hidden ${
                                      art.priority === "Crítico"
                                        ? "bg-status-error-bg border-status-error text-status-error"
                                        : art.priority === "Recomendado"
                                          ? "bg-status-warning-bg border-status-warning text-status-warning"
                                          : "bg-neutral-50 border-neutral-300 text-neutral-500"
                                    }`}
                                  >
                                    <option value="Crítico">Crítico</option>
                                    <option value="Recomendado">Recomendado</option>
                                    <option value="Opcional">Opcional</option>
                                  </select>

                                  {/* Duration editor with pill border */}
                                  <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-750 bg-neutral-100 px-2.5 py-1 rounded-full border border-neutral-300">
                                    <Clock className="h-3 w-3 text-neutral-400" />
                                    <input
                                      type="text"
                                      value={art.estimatedDuration}
                                      onChange={(e) => handleUpdateArtifactField(idx, "estimatedDuration", e.target.value)}
                                      className="w-16 bg-transparent border-0 focus:outline-hidden p-0 text-center font-mono focus:ring-0"
                                    />
                                  </div>

                                  {/* Delete helper styled cleanly */}
                                  <button
                                    onClick={() => handleRemoveArtifact(idx, art.name)}
                                    className="p-1 hover:bg-status-error-bg rounded text-neutral-400 hover:text-status-error transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Structured inputs for Justification & Risks */}
                              <div className="space-y-2 mt-1">
                                <div>
                                  <span className="text-[9px] font-bold uppercase text-neutral-400 block">Justificación Estratégica (UXR Lead)</span>
                                  <textarea
                                    value={art.justification}
                                    onChange={(e) => handleUpdateArtifactField(idx, "justification", e.target.value)}
                                    rows={2}
                                    className="text-xs text-neutral-700 bg-white border border-neutral-300 rounded-lg p-2.5 w-full mt-0.5 focus:outline-hidden focus:border-2 focus:border-primary-default transition-all"
                                  />
                                </div>

                                <div>
                                  <span className="text-[9px] font-bold uppercase text-neutral-400 block">Riesgo de Omisión para el Negocio</span>
                                  <textarea
                                    value={art.riskOfOmission}
                                    onChange={(e) => handleUpdateArtifactField(idx, "riskOfOmission", e.target.value)}
                                    rows={1}
                                    className="text-[11px] text-neutral-600 italic bg-white border border-neutral-300 rounded-lg p-2.5 w-full mt-0.5 focus:outline-hidden focus:border-2 focus:border-primary-default leading-tight transition-all"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Timeline Consolidado interactive Gantt-like representation */}
                    <div className="bg-white rounded-xl border border-neutral-100 p-6 shadow-xs space-y-4">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-primary-default" />
                          Cronograma Consolidado de Ejecución
                        </h4>
                        <p className="text-[10px] text-neutral-400">
                          Sumatoria de esfuerzo para respetar la restricción de entrega de {availableTime}.
                        </p>
                      </div>

                      {/* Visual Timeline progress scale */}
                      <div className="grid grid-cols-1 md:grid-cols-4 border border-neutral-250 rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-neutral-250">
                        {editedTimelineDistribution.length === 0 ? (
                          <div className="p-4 text-center text-neutral-400 italic text-xs col-span-4">
                            Agrega actividades para distribuir la planificación.
                          </div>
                        ) : (
                          editedTimelineDistribution.map((t, idx) => (
                            <div key={idx} className="p-4 bg-neutral-50/30 hover:bg-neutral-50/75 transition-colors">
                              <div className="flex items-center justify-between mb-2 pb-1 border-b border-neutral-100">
                                <input
                                  type="text"
                                  value={t.timeUnit}
                                  onChange={(e) => {
                                    const copy = [...editedTimelineDistribution];
                                    copy[idx].timeUnit = e.target.value;
                                    setEditedTimelineDistribution(copy);
                                  }}
                                  className="text-[10px] font-mono font-bold uppercase tracking-widest text-primary-default bg-transparent border-0 focus:ring-0 p-0 focus:outline-hidden"
                                />
                                <span className="text-[8px] bg-primary-subtle text-primary-default font-bold px-1.5 py-0.5 rounded-sm">
                                  Etapa {idx + 1}
                                </span>
                              </div>

                              <div className="space-y-1.5">
                                {t.activitiesSummary || t.activities ? (
                                  (t.activitiesSummary || t.activities).map((act: string, aIdx: number) => (
                                    <div key={aIdx} className="bg-white px-2 py-1 border border-neutral-200 rounded-md text-[10px] text-neutral-700 flex items-center justify-between font-medium">
                                      <span className="truncate pr-1">{act}</span>
                                      <button
                                        onClick={() => {
                                          const copy = [...editedTimelineDistribution];
                                          const filtered = (t.activitiesSummary || t.activities).filter((a: string) => a !== act);
                                          copy[idx].activitiesSummary = filtered;
                                          setEditedTimelineDistribution(copy);
                                        }}
                                        className="text-neutral-400 hover:text-status-error p-0.5 cursor-pointer leading-none text-xs"
                                      >
                                        &times;
                                      </button>
                                    </div>
                                  ))
                                ) : (
                                  <p className="text-[9px] text-neutral-400">Sin tareas asociadas</p>
                                )}

                                {/* Simple add-task input inline */}
                                <div className="pt-2">
                                  <input
                                    type="text"
                                    placeholder="+ Añadir entregable"
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" && e.currentTarget.value.trim()) {
                                        const copy = [...editedTimelineDistribution];
                                        const list = t.activitiesSummary || t.activities || [];
                                        list.push(e.currentTarget.value.trim());
                                        copy[idx].activitiesSummary = list;
                                        setEditedTimelineDistribution(copy);
                                        e.currentTarget.value = "";
                                      }
                                    }}
                                    className="w-full text-[9px] bg-white border border-neutral-300 rounded px-1.5 py-1 text-neutral-750 focus:outline-hidden focus:border-primary-default transition-all"
                                  />
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      
                      {/* Interactive block to append days */}
                      <button
                        onClick={() => {
                          setEditedTimelineDistribution([
                            ...editedTimelineDistribution,
                            { timeUnit: `Día ${editedTimelineDistribution.length + 1}`, activitiesSummary: [] }
                          ]);
                        }}
                        className="text-[10px] text-primary-default hover:text-primary-hover font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" /> Añadir Nueva Unidad/Fase Temporal
                      </button>
                    </div>

                  </div>
                )}

              </div>

            </div>
          </div>
        )}

        {/* TAB 2: STANDARDIZED ARTIFACTS REPOSITORY */}
        {activeTab === "explorer" && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 rounded-2xl border border-slate-8 w-full">
              <h2 className="text-xl font-bold">Glosario de Entregables UXR Autorizados</h2>
              <p className="text-xs text-slate-300 mt-1">
                La biblioteca oficial para asegurar calidad científica y consistencia en el Chapter. Contiene los objetivos generales, metodologías de cálculo, y focos de medición por etapa.
              </p>
            </div>
            <FrameworkExplorer />
          </div>
        )}

        {/* TAB 3: HISTORY ARCHIVE MANAGEMENT */}
        {activeTab === "history" && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 rounded-2xl border border-indigo-900">
              <h2 className="text-xl font-bold">Bitácora de Sprints & Planes del Chapter</h2>
              <p className="text-xs text-slate-300 mt-1">
                Historial de simulaciones y planificaciones del equipo de investigación para revisiones transversales u optimizaciones rápidas.
              </p>
            </div>
            <HistoryList
              onSelectPlan={handleLoadSavedPlan}
              onDeletePlan={handleDeletePlan}
            />
          </div>
        )}

      </main>

      {/* Modal Selection Dialog to Add Artifact manually */}
      {showAddArtifactModal && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="font-bold text-sm text-slate-800">Seleccionar Artefacto del Catálogo UXR</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Usa un método corporativamente validado por el Chapter Lead.</p>
              </div>
              <button
                onClick={() => setShowAddArtifactModal(false)}
                className="p-1 hover:bg-slate-20/70 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-2 flex-1 divide-y divide-slate-100">
              {UXR_ARTIFACTS.map((art) => {
                const isSelected = editedArtifacts.some(a => a.name.toLowerCase() === art.name.toLowerCase());
                return (
                  <div
                    key={art.id}
                    className="pt-2 first:pt-0 flex items-start justify-between gap-4 group"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="font-bold text-xs text-slate-900">{art.name}</span>
                        <span className="text-[8px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-1 py-0.25 rounded font-mono uppercase">
                          {art.nature}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight">{art.objective}</p>
                    </div>
                    <button
                      onClick={() => handleAddArtifact(art)}
                      disabled={isSelected}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border leading-none transition-all ${
                        isSelected
                          ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed"
                          : "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 shadow-xs"
                      }`}
                    >
                      {isSelected ? "Añadido" : "Seleccionar"}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 text-right">
              <button
                onClick={() => setShowAddArtifactModal(false)}
                className="text-[11px] text-slate-600 font-bold hover:text-slate-850 px-4 py-2 bg-white border border-slate-200 rounded-lg"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Corporate footer */}
      <footer className="bg-slate-900 text-slate-450 text-xs py-8 border-t border-slate-820 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <p className="font-semibold text-slate-300">Chapter Lead UXR - Área Experiencia Digital & CRO</p>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
              &copy; 2026. Todos los derechos reservados. Diseñado para sprints ágiles sobre Historias de Usuario de Producto.
            </p>
          </div>
          <div className="flex gap-4 text-[11px] text-indigo-400 font-medium">
            <span className="px-2.5 py-1 bg-slate-800 rounded-lg border border-slate-700/50">
              V1.2.0 (Stable MVP)
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
