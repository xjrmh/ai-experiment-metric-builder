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

export interface ExperimentDesign {
  sampleSize: string; // e.g. "50,000 users per arm"
  duration: string; // e.g. "14 days"
  randomizationUnit: string; // e.g. "User ID"
  exposurePoint: string; // e.g. "Upon firing a query with > 3 words"
}

export interface AnalysisResult {
  summary: string;
  tradeOffs: string;
  recommendations: string;
  validationPlan: string;
  experimentDesign: ExperimentDesign;
  simulatedImpactData: {
    metricName: string;
    impact: number; // -100 to 100 representing projected % change or movement direction
    confidence: number; // 0 to 1
  }[];
}