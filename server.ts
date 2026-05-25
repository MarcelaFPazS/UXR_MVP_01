import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { UXR_ARTIFACTS } from "./src/data/uxrModel";

// Load environment variables in case they are needed
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json({ limit: "50mb" }));

const PORT = 3000;

// Initialize GoogleGenAI SDK with server-side rules
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "MOCK_KEY", // fallback to prevent immediate crash if key is undefined on first boot
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Endpoint to generate UXR plan
app.post("/api/generate-plan", async (req, res) => {
  try {
    const { userStory, availableTime, context, squad } = req.body;

    if (!userStory || !availableTime) {
      return res.status(400).json({ error: "Historia de Usuario y Tiempo Disponible son requeridos." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Falta configurar GEMINI_API_KEY en los secretos o .env. Por favor, asegúrate de añadir la clave.",
      });
    }

    // Build the list of allowed artifacts to inject into the prompt
    const artifactsListStr = UXR_ARTIFACTS.map((a, i) => {
      return `${i + 1}. **${a.name}** (${a.type}):
   - Objetivo: ${a.objective}
   - Momento IDÓNEO: ${a.momento} | Naturaleza: ${a.nature}
   - Mide/Enfoque: ${a.measuredOrFocus}
   - Entregables típicos: ${a.outputs.join(", ")}
   - Descripción: ${a.description}`;
    }).join("\n\n");

    const prompt = `Actúa como un UX Research Lead Senior. Tu objetivo es analizar una Historia de Usuario (HU), el equipo (squad), el tiempo disponible de restricción actual y el contexto para recomendar la planificación investigativa ideal de UX Research.

DATOS DEL INPUT:
- **Historia de Usuario (HU)**: "${userStory}"
- **Tiempo de Restricción Disponible**: "${availableTime}"
- **Célula / Squad asignada**: "${squad || "General"}"
- **Contexto del Proyecto/Célula**: "${context || "Sin contexto adicional suministrado."}"

CATÁLOGO EXCLUSIVO DE ARTEFACTOS (SÓLO puedes recomendar actividades de este listado. NO inventes otros métodos ni incluyas UI/diseño visual de prototipos):
${artifactsListStr}

REGLAS DE PLANIFICACIÓN ESTRATÉGICA:
1. **Fidelidad al Tiempo**: La suma estimada del plan recomendado en 'consolidatedTimeline' y 'recommendedPlan' NUNCA debe exceder la restricción declarada de "${availableTime}". Si el tiempo es corto (ej. 8 horas o 2 días), sé extremadamente Lean, recomendando solamente 1 o 2 artefactos ultrarrápidos y justificándolo. Si el tiempo es abundante (ej. 2-3 semanas), puedes incluir métodos más cualitativos o profundos.
2. **Excluir UI/UX Visual**: No incluyas actividades como wireframes, UI design, mockups, etc. Esta planificación es EXCLUSIVAMENTE para actividades de UX Research integral.
3. **Justificación Estratégica**: Para cada artefacto seleccionado, elabora una justificación a la medida que vincule: la HU específica, la célula especificada ("${squad}"), el contexto actual y el porqué compensa la inversión de tiempo.
4. **Priorización de Artefactos**: Clasifica cada tarea recomendada como "Crítico", "Recomendado" u "Opcional". Advierte explícitamente en 'riskOfOmission' qué perdería el negocio si se omite el análisis de ese artefacto.
5. **Timeline Consolidado**: Produce cómo distribuirías la ejecución dentro del tiempo disponible (ej. si son "3 días", distribuye Día 1 -> Tarea X, Día 2 -> Tarea Y, Día 3 -> Tarea Z. Sé realista).
6. **Escenarios de Planificación Alternativos**: Genera tres versiones alternativas con sus pros y contras prácticos:
   - **Lean**: El plan táctico más rápido posible.
   - **Recomendado**: El balance estratégico ideal.
   - **Robusto**: Para máxima certidumbre si se dispusiera de más tiempo o holgura.

Genera la respuesta estrictamente bajo el esquema JSON especificado.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Eres un experto UX Research Lead bilingüe español/inglés, con gran rigor metodológico ágil y enfoque de producto estratégico.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strategicSummary: {
              type: Type.OBJECT,
              properties: {
                interpretedProblem: { 
                  type: Type.STRING, 
                  description: "Interpretación clara y automática del problema u objetivo de negocio de la HU." 
                },
                detectedRisks: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Riesgos de entendimiento, validación de hipótesis o de experiencia que detectaste." 
                },
                complexityLevel: { 
                  type: Type.STRING, 
                  enum: ["Baja", "Media", "Alta"],
                  description: "Gravedad o nivel de complejidad inferido."
                },
                researchApproach: { 
                  type: Type.STRING, 
                  description: "Enfoque recomendado de investigación (ej. exploratorio, evaluativo rápido, etc.)." 
                }
              },
              required: ["interpretedProblem", "detectedRisks", "complexityLevel", "researchApproach"]
            },
            recommendedPlan: {
              type: Type.ARRAY,
              description: "Lista de artefactos recomendados tomados estrictamente del catálogo.",
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Nombre exacto del artefacto recomendado (ej., Benchmark, Desk Research)." },
                  justification: { type: Type.STRING, description: "Justificación de peso de por qué es idóneo con respecto a la HU, restricciones y squad." },
                  description: { type: Type.STRING, description: "Qué es el artefacto y qué resuelve en este caso." },
                  estimatedDuration: { type: Type.STRING, description: "Estimación realista para este artefacto (p. ej. '4 horas', '1 día')." },
                  priority: { type: Type.STRING, enum: ["Crítico", "Recomendado", "Opcional"] },
                  riskOfOmission: { type: Type.STRING, description: "Declaración contundente de riesgo si el equipo omite esta actividad." }
                },
                required: ["name", "justification", "description", "estimatedDuration", "priority", "riskOfOmission"]
              }
            },
            consolidatedTimeline: {
              type: Type.OBJECT,
              properties: {
                totalDuration: { type: Type.STRING, description: "Tiempo total estimado de ejecución, ej: '3 días'" },
                distribution: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      timeUnit: { type: Type.STRING, description: "Unidad de tiempo, ej: 'Día 1', 'Día 2', 'Horas 1-4'" },
                      activitiesSummary: { 
                        type: Type.ARRAY, 
                        items: { type: Type.STRING },
                        description: "Acciones o artefactos previstos en esta fase."
                      }
                    },
                    required: ["timeUnit", "activitiesSummary"]
                  }
                }
              },
              required: ["totalDuration", "distribution"]
            },
            scenarios: {
              type: Type.OBJECT,
              properties: {
                lean: {
                  type: Type.OBJECT,
                  properties: {
                    brief: { type: Type.STRING },
                    artifacts: { type: Type.ARRAY, items: { type: Type.STRING } },
                    tradeOffs: { type: Type.STRING }
                  },
                  required: ["brief", "artifacts", "tradeOffs"]
                },
                recommended: {
                  type: Type.OBJECT,
                  properties: {
                    brief: { type: Type.STRING },
                    artifacts: { type: Type.ARRAY, items: { type: Type.STRING } },
                    tradeOffs: { type: Type.STRING }
                  },
                  required: ["brief", "artifacts", "tradeOffs"]
                },
                robust: {
                  type: Type.OBJECT,
                  properties: {
                    brief: { type: Type.STRING },
                    artifacts: { type: Type.ARRAY, items: { type: Type.STRING } },
                    tradeOffs: { type: Type.STRING }
                  },
                  required: ["brief", "artifacts", "tradeOffs"]
                }
              },
              required: ["lean", "recommended", "robust"]
            }
          },
          required: ["strategicSummary", "recommendedPlan", "consolidatedTimeline", "scenarios"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No se obtuvo respuesta del modelo AI.");
    }

    const data = JSON.parse(resultText.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Error al generar planificación:", error);
    return res.status(500).json({ error: error.message || "Error al procesar la solicitud con Gemini." });
  }
});

// Setup Vite Dev server or static files depending on mode
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA Fallback for production
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[UXR Planner] Server running on http://localhost:${PORT}`);
  });
}

startServer();
