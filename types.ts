export enum MetricCategory {
  NORTH_STAR = 'North Star',
  GUARDRAIL = 'Guardrail',
  SECONDARY = 'Secondary/Diagnostic'
}

export interface MetricDefinition {
  id: string;
  name: string;
  description: string;
  category: MetricCategory;
  rationale?: string; // Why Gemini suggested it
}

export interface ExperimentContext {
  name: string;
  description: string;
  productArea: string; // e.g., "Ranking", "UI", "Ads"
}

export interface AnalysisResult {
  summary: string;
  tradeOffs: string;
  recommendations: string;
  validationPlan: string;
  simulatedImpactData: {
    metricName: string;
    impact: number; // -100 to 100 representing projected % change or movement direction
    confidence: number; // 0 to 1
  }[];
}
