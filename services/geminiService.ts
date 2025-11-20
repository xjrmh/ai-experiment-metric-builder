import { GoogleGenAI, Type } from "@google/genai";
import { MetricDefinition, MetricCategory, ExperimentContext, AnalysisResult } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is not defined in the environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateMetricSuggestions = async (context: ExperimentContext): Promise<MetricDefinition[]> => {
  const ai = getClient();
  
  const prompt = `
    You are a Principal Data Scientist at a major Search Engine (like Google or Bing).
    A user is planning an online experiment (A/B test).
    
    Experiment Name: ${context.name}
    Product Area: ${context.productArea}
    Description: ${context.description}

    Based on this context, suggest a comprehensive list of metrics.
    Include:
    1. 1-2 North Star metrics (The primary goal).
    2. 3-5 Guardrail metrics (What must not degrade, e.g., Latency, Revenue, Quality).
    3. 3-5 Secondary/Diagnostic metrics (To understand user behavior changes).

    For search, consider metrics like DCG, NDCG, CTR, Session Success Rate, Time to Success, Pogo-sticking, Latency (p95, p99), RPM (Revenue per mille), etc.
  `;

  // Schema for structured output
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      systemInstruction: "You are a world-class expert in Online Experimentation and Search Metrics.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { type: Type.STRING, enum: [MetricCategory.NORTH_STAR, MetricCategory.GUARDRAIL, MetricCategory.SECONDARY] },
            rationale: { type: Type.STRING }
          },
          required: ["id", "name", "description", "category", "rationale"]
        }
      }
    }
  });

  if (response.text) {
    try {
      const data = JSON.parse(response.text);
      return data as MetricDefinition[];
    } catch (e) {
      console.error("Failed to parse Gemini response", e);
      return [];
    }
  }
  return [];
};

export const analyzeExperimentPlan = async (context: ExperimentContext, selectedMetrics: MetricDefinition[]): Promise<AnalysisResult> => {
  const ai = getClient();

  const metricListStr = selectedMetrics.map(m => `- [${m.category}] ${m.name}: ${m.description}`).join('\n');

  const prompt = `
    Analyze the following metric selection for a search experiment.

    Context:
    ${context.name} (${context.productArea})
    ${context.description}

    Selected Metrics:
    ${metricListStr}

    Provide a detailed analysis in JSON format containing:
    1. 'summary': An executive summary of the measurement strategy.
    2. 'tradeOffs': Potential trade-offs (e.g., specific relevance metrics improving but latency degrading, or short-term CTR vs long-term retention).
    3. 'recommendations': Specific advice on how to interpret these metrics together.
    4. 'validationPlan': How to validate these metrics before full rollout (e.g., A/A tests, holdbacks).
    5. 'simulatedImpactData': A hypothetical list of the selected metrics and their likely directional movement (-100 to 100 scale) and confidence level (0 to 1) based on the experiment description. This is for visualization purposes.
    6. 'experimentDesign':
       - 'sampleSize': Recommended sample size (e.g. "1M queries" or "100k users").
       - 'duration': Recommended duration (e.g. "2 weeks").
       - 'randomizationUnit': e.g. "User-level", "Cookie-level", "Session-level", "Query-level".
       - 'exposurePoint': When to trigger the experiment (e.g. "On query match").
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash', // Using 2.5 Flash for complex reasoning in JSON structure
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          tradeOffs: { type: Type.STRING },
          recommendations: { type: Type.STRING },
          validationPlan: { type: Type.STRING },
          experimentDesign: {
            type: Type.OBJECT,
            properties: {
              sampleSize: { type: Type.STRING },
              duration: { type: Type.STRING },
              randomizationUnit: { type: Type.STRING },
              exposurePoint: { type: Type.STRING },
            },
            required: ["sampleSize", "duration", "randomizationUnit", "exposurePoint"]
          },
          simulatedImpactData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                metricName: { type: Type.STRING },
                impact: { type: Type.NUMBER },
                confidence: { type: Type.NUMBER }
              }
            }
          }
        }
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as AnalysisResult;
  }
  
  throw new Error("No analysis generated");
};