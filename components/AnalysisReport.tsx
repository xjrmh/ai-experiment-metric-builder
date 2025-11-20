import React from 'react';
import { AnalysisResult, MetricDefinition } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
import { AlertTriangle, CheckCircle2, TrendingUp, Activity, Clock, Users, Target, Split } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AnalysisReportProps {
  analysis: AnalysisResult;
  selectedMetrics: MetricDefinition[];
  onBack: () => void;
}

export const AnalysisReport: React.FC<AnalysisReportProps> = ({ analysis, selectedMetrics, onBack }) => {
  
  const getBarColor = (impact: number) => {
    if (impact > 0) return '#10b981'; // emerald-500
    if (impact < 0) return '#f43f5e'; // rose-500
    return '#94a3b8'; // slate-400
  };

  // Fallback for existing analyses in state if they don't have the new field yet (though refreshing will fix it)
  const design = analysis.experimentDesign || {
    sampleSize: "N/A",
    duration: "N/A",
    randomizationUnit: "N/A",
    exposurePoint: "N/A"
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Executive Summary */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Activity className="text-indigo-600" size={24} />
          <h2 className="text-xl font-bold text-slate-800">Executive Summary</h2>
        </div>
        <div className="prose prose-slate max-w-none">
           <ReactMarkdown>{analysis.summary}</ReactMarkdown>
        </div>
      </section>

      {/* Experiment Design Recommendations */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
         <div className="flex items-center gap-3 mb-6">
            <Split className="text-blue-600" size={24} />
            <h2 className="text-xl font-bold text-slate-800">Experiment Design Specs</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
             <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                   <Users size={16} />
                   <span className="text-xs font-semibold uppercase tracking-wider">Sample Size</span>
                </div>
                <div className="font-medium text-slate-800 leading-snug">{design.sampleSize}</div>
             </div>
             <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                   <Clock size={16} />
                   <span className="text-xs font-semibold uppercase tracking-wider">Duration</span>
                </div>
                <div className="font-medium text-slate-800 leading-snug">{design.duration}</div>
             </div>
             <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                   <Split size={16} />
                   <span className="text-xs font-semibold uppercase tracking-wider">Randomization</span>
                </div>
                <div className="font-medium text-slate-800 leading-snug">{design.randomizationUnit}</div>
             </div>
             <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                   <Target size={16} />
                   <span className="text-xs font-semibold uppercase tracking-wider">Exposure Point</span>
                </div>
                <div className="font-medium text-slate-800 leading-snug">{design.exposurePoint}</div>
             </div>
          </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Simulated Impact Chart */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
           <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="text-emerald-600" size={24} />
            <h2 className="text-xl font-bold text-slate-800">Predicted Metric Sensitivity</h2>
          </div>
          <p className="text-sm text-slate-500 mb-6">
            Hypothetical directional impact based on experiment description. This helps visualize potential movements.
          </p>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analysis.simulatedImpactData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" domain={[-100, 100]} />
                <YAxis dataKey="metricName" type="category" width={120} tick={{fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`${value > 0 ? '+' : ''}${value} impact score`, 'Predicted Impact']}
                />
                <ReferenceLine x={0} stroke="#000" />
                <Bar dataKey="impact" name="Impact" radius={[4, 4, 4, 4]}>
                   {analysis.simulatedImpactData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getBarColor(entry.impact)} />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Trade-offs */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="text-amber-500" size={24} />
            <h2 className="text-xl font-bold text-slate-800">Trade-off Analysis</h2>
          </div>
          <div className="prose prose-sm prose-amber max-w-none">
            <ReactMarkdown>{analysis.tradeOffs}</ReactMarkdown>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Validation Plan */}
         <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle2 className="text-blue-600" size={24} />
            <h2 className="text-xl font-bold text-slate-800">Validation Strategy</h2>
          </div>
          <div className="prose prose-sm prose-blue max-w-none">
             <ReactMarkdown>{analysis.validationPlan}</ReactMarkdown>
          </div>
        </section>

         {/* Recommendations */}
         <section className="bg-gradient-to-br from-indigo-50 to-white rounded-xl shadow-sm border border-indigo-100 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-100 p-2 rounded-lg">
               <Activity className="text-indigo-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Final Recommendations</h2>
          </div>
           <div className="prose prose-sm prose-indigo max-w-none">
             <ReactMarkdown>{analysis.recommendations}</ReactMarkdown>
          </div>
        </section>
      </div>

      <div className="flex justify-center pt-8 pb-20">
        <button
          onClick={onBack}
          className="px-6 py-3 bg-slate-800 text-white rounded-lg font-medium shadow-lg hover:bg-slate-900 transition-all transform hover:-translate-y-0.5"
        >
          Start New Experiment Analysis
        </button>
      </div>
    </div>
  );
};