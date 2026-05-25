export interface UXRArtifact {
  id: string;
  name: string;
  objective: string;
  measuredOrFocus: string;
  outputs: string[];
  type: 'Exploratoria' | 'Evaluativa' | 'Generativa' | 'Mixto';
  momento: 'Descubrimiento' | 'Optimización' | 'Ideación' | 'Validación' | 'Todas las fases';
  nature: 'Cualitativo' | 'Cuantitativo' | 'Mixto';
  description: string;
}

export const UXR_ARTIFACTS: UXRArtifact[] = [
  {
    id: "benchmark",
    name: "Benchmark",
    objective: "Comparar productos o servicios con referentes de industria para detectar brechas y oportunidades.",
    measuredOrFocus: "Nivel de madurez, buenas prácticas, estándares de mercado.",
    outputs: ["Informe comparativo", "Scorecards UX", "Recomendaciones"],
    type: "Evaluativa",
    momento: "Optimización",
    nature: "Mixto",
    description: "Compara productos o servicios con referentes de la industria para detectar buenas prácticas, brechas funcionales y estándares del mercado actual."
  },
  {
    id: "desk-research",
    name: "Desk Research",
    objective: "Recolectar información existente de diversas fuentes secundarias para contextualizar problemas y generar hipótesis fundamentadas.",
    measuredOrFocus: "Mapa de supuestos, riesgos iniciales, tendencias de comportamiento secundarias.",
    outputs: ["Mapa de supuestos", "Riesgos", "Tendencias", "Hipótesis iniciales"],
    type: "Exploratoria",
    momento: "Descubrimiento",
    nature: "Mixto",
    description: "Consiste en la recolección, síntesis y análisis de información secundaria existente (estudios previos, reportes, datos de analítica) antes de iniciar una investigación primaria."
  },
  {
    id: "entrevistas-cualitativas",
    name: "Entrevistas Cualitativas",
    objective: "Comprender a profundidad las motivaciones, percepciones, expectativas y barreras reales de los usuarios.",
    measuredOrFocus: "Necesidades latentes, modelos mentales, frustraciones y motivaciones del usuario.",
    outputs: ["Insights", "Hallazgos de comportamiento", "Oportunidades de producto", "Fricciones principales"],
    type: "Exploratoria",
    momento: "Descubrimiento",
    nature: "Cualitativo",
    description: "Sesiones individuales de conversación estructurada o semiestructurada con usuarios finales para empatizar y profundizar en sus historias y motivaciones de uso."
  },
  {
    id: "encuestas",
    name: "Encuestas",
    objective: "Validar percepciones, nivel de satisfacción, frecuencia de uso y comprensión a escala estadística.",
    measuredOrFocus: "Métricas de satisfacción (NPS, CSAT), intención de uso, perfil sociodemográfico amplio.",
    outputs: ["Reporte cuantitativo", "Indicadores representativos", "Resultados estadísticos"],
    type: "Exploratoria",
    momento: "Todas las fases",
    nature: "Cuantitativo",
    description: "Cuestionarios estructurados aplicados a una muestra representativa de usuarios para dimensionar y cuantificar tendencias, perfiles y niveles de adopción o agrado."
  },
  {
    id: "evaluacion-heuristica",
    name: "Evaluación Heurística",
    objective: "Detectar problemas potenciales y brechas de usabilidad sobre interfaces existentes guiados por principios expertos.",
    measuredOrFocus: "Severidad de fricciones, cumplimiento de estándares de consistencia, accesibilidad inicial.",
    outputs: ["Matriz heurística", "Hallazgos priorizados según severidad", "Recomendaciones de diseño"],
    type: "Evaluativa",
    momento: "Validación",
    nature: "Cualitativo",
    description: "Análisis experto basado en principios establecidos (heurísticas de Nielsen, etc.) para identificar puntos críticos de usabilidad sin necesidad de interactuar directamente con usuarios."
  },
  {
    id: "field-studies",
    name: "Field Studies",
    objective: "Observar el comportamiento y uso real de un producto en el contexto natural y cotidiano del usuario.",
    measuredOrFocus: "Fricciones del entorno físico, comportamientos adaptativos, influencias externas.",
    outputs: ["Hallazgos contextuales", "Patrones reales de adopción", "Fricciones operativas o físicas"],
    type: "Exploratoria",
    momento: "Descubrimiento",
    nature: "Cualitativo",
    description: "Investigación contextual en terreno donde el investigador observa de primera mano cómo el usuario interactúa con su entorno y el producto de forma orgánica."
  },
  {
    id: "focus-groups",
    name: "Focus Groups",
    objective: "Explorar narrativas grupales, opiniones alineadas o divergentes y discursos colectivos sobre conceptos de marca o producto.",
    measuredOrFocus: "Percepciones compartidas, dinámicas sociales de aceptación, discursos colectivos.",
    outputs: ["Percepciones compartidas", "Tensiones identificadas", "Discursos de aceptación", "Reacciones grupales"],
    type: "Exploratoria",
    momento: "Ideación",
    nature: "Cualitativo",
    description: "Sesiones moderadas con un grupo pequeño de usuarios (5-8 personas) para explorar percepciones cruzadas, discusiones grupales e influencias colectivas sobre una temática de interés."
  },
  {
    id: "workshops-participativos",
    name: "Workshops Participativos",
    objective: "Co-crear soluciones alternativas o perfilar mapas de experiencia integrando activamente a usuarios o stakeholders clave.",
    measuredOrFocus: "Alineación interna, priorización de flujos de valor, ideación colaborativa guiada.",
    outputs: ["Ideas de solución priorizadas", "Borradores de journey maps", "Frameworks de valor", "Acuerdos estratégicos"],
    type: "Generativa",
    momento: "Ideación",
    nature: "Cualitativo",
    description: "Talleres colaborativos que reúnen a perfiles multidisciplinares (diseñadores, desarrolladores, POs, investigadores y opcionalmente usuarios) para mapear flujos e idear soluciones."
  },
  {
    id: "shadowing",
    name: "Shadowing",
    objective: "Observar con mínimo sesgo las tareas reales ejecutadas paso a paso en entornos operativos o domésticos.",
    measuredOrFocus: "Secuencia exacta de tareas, interrupciones, atajos no documentados.",
    outputs: ["Task flows de uso real", "Fricciones invisibles autodeclaradas", "Dependencias operativas implícitas"],
    type: "Exploratoria",
    momento: "Descubrimiento",
    nature: "Cualitativo",
    description: "Técnica de observación donde el investigador 'sigue como una sombra' al usuario durante su jornada cotidiana para anotar acciones exactas sin interrumpir el flujo."
  },
  {
    id: "tree-testing",
    name: "Tree Testing",
    objective: "Validar y evaluar de manera aislada la jerarquía y nomenclatura de la arquitectura de información sin componentes visuales.",
    measuredOrFocus: "Éxito de localización de ítems, tiempo de decisión de ruta, confusión en categorización.",
    outputs: ["Patrones de navegación e intención", "Porcentajes de éxito de búsqueda", "Recomendaciones de arquitectura de información"],
    type: "Evaluativa",
    momento: "Optimización",
    nature: "Cuantitativo",
    description: "Prueba cuantitativa interactiva de navegación basada puramente en texto que evalúa si los usuarios entienden y encuentran secciones dentro de una estructura jerárquica de menús."
  },
  {
    id: "usability-testing-moderado",
    name: "Usability Testing Moderado",
    objective: "Evaluar la usabilidad, navegación, comprensión y flujos críticos de una interfaz interactuando y repreguntando activamente al usuario.",
    measuredOrFocus: "Tasa de éxito de tareas, tasas de error cualitativo, fricciones de entendimiento y navegación.",
    outputs: ["Hallazgos priorizados por impacto", "Métricas cualitativas de éxito", "Recomendaciones accionables de mejora"],
    type: "Evaluativa",
    momento: "Validación",
    nature: "Mixto",
    description: "Consiste en sesiones en vivo guiadas por un facilitador donde el usuario realiza tareas específicas sobre un prototipo, permitiendo indagar por la razón detrás de cada acción."
  },
  {
    id: "usability-testing-no-moderado",
    name: "Usability Testing No Moderado",
    objective: "Recolectar evidencia masiva, objetiva y autónoma de usabilidad y clics sobre interfaces digitales con usuarios en entornos remotos.",
    measuredOrFocus: "Tasa de completitud de tareas, mapas de calor, grabaciones de pantalla asíncronas.",
    outputs: ["Métricas comparativas cuantitativas", "Heatmaps y tasas de clics erróneos", "Grabaciones individuales", "Recomendaciones priorizadas"],
    type: "Evaluativa",
    momento: "Validación",
    nature: "Mixto",
    description: "Pruebas de usabilidad remotas asíncronas donde los usuarios completan misiones utilizando una herramienta automatizada sin dirección humana en tiempo real."
  },
  {
    id: "guerrilla-testing",
    name: "Guerrilla Testing",
    objective: "Validar rápidamente supuestos o flujos muy simples y específicos con personas de bajo perfil de filtrado en entornos públicos.",
    measuredOrFocus: "Fricciones hiper-evidentes de la interfaz, comprensión inmediata del valor, agilidad de respuesta.",
    outputs: ["Quick wins de diseño", "Fricciones evidentes iniciales", "Validación ultra-ligera de flujos de bajo riesgo"],
    type: "Evaluativa",
    momento: "Validación",
    nature: "Mixto",
    description: "Método ágil caracterizado por realizar pruebas de usabilidad rápidas e informarles a personas aleatorias (en cafeterías, salas comunes) para validar hipótesis simples en minutos."
  },
  {
    id: "modelos-mentales",
    name: "Modelos Mentales",
    objective: "Comprender la conceptualización abstracta y las analogías nativas que los usuarios tienen sobre un ámbito determinado.",
    measuredOrFocus: "Expectativas relacionales, analogías lógicas, mapeo de procesos mentales cognitivos.",
    outputs: ["Modelos o esquemas de mapas mentales", "Brechas entre sistema real y mapa mental", "Estructuras cognitivas prevalentes"],
    type: "Exploratoria",
    momento: "Descubrimiento",
    nature: "Cualitativo",
    description: "Investigación profunda para mapear cómo el usuario imagina que funciona internamente un proceso o sistema, permitiendo estructurar el software acorde a su intuición."
  },
  {
    id: "card-sorting",
    name: "Card Sorting",
    objective: "Entender cómo agrupan cognitivamente los usuarios una serie de términos o secciones del producto para ordenar la arquitectura.",
    measuredOrFocus: "Nomenclaturas intuitivas, agrupaciones conceptuales, jerarquías semánticas.",
    outputs: ["Estructuras de familias de conceptos", "Arboles de similitud estadística", "Nomenclaturas validadas"],
    type: "Exploratoria",
    momento: "Descubrimiento",
    nature: "Mixto",
    description: "Técnica donde los participantes organizan conceptos individuales representados en tarjetas (físicas o dinámicas) en categorías coherentes para ellos."
  },
  {
    id: "customer-feedback",
    name: "Customer Feedback",
    objective: "Capturar comentarios recurrentes e históricos de canales de contacto directo con clientes para retroalimentar la experiencia activa.",
    measuredOrFocus: "Sentimiento general, volumen de fricción, fallas críticas e inconsistencias de cara al usuario.",
    outputs: ["Categorización de fricciones cotidianas", "Reporte de sugerencias recurrentes", "Acciones directas para optimización"],
    type: "Exploratoria",
    momento: "Optimización",
    nature: "Mixto",
    description: "Análisis estructurado y constante de quejas, felicitaciones, tickets de soporte, comentarios de store de apps o reviews para extraer valor cualitativo masivo."
  }
];

export interface RecommendedPlanArtifact {
  name: string;
  justification: string;
  description: string;
  estimatedDuration: string;
  priority: 'Crítico' | 'Recomendado' | 'Opcional';
  riskOfOmission: string;
}

export interface StrategicSummary {
  interpretedProblem: string;
  detectedRisks: string[];
  complexityLevel: 'Baja' | 'Media' | 'Alta';
  researchApproach: string;
}

export interface TimelineUnit {
  timeUnit: string;
  activities: string[];
}

export interface ScenarioPlan {
  brief: string;
  artifacts: string[];
  tradeOffs: string;
}

export interface UXRPlanResponse {
  strategicSummary: StrategicSummary;
  recommendedPlan: RecommendedPlanArtifact[];
  consolidatedTimeline: {
    totalDuration: string;
    distribution: TimelineUnit[];
  };
  scenarios: {
    lean: ScenarioPlan;
    recommended: ScenarioPlan;
    robust: ScenarioPlan;
  };
}
