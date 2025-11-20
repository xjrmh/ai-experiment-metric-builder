import React, { useState } from 'react';
import { FlaskConical, ChevronRight, Sparkles, Loader2, ArrowRight, Search, Plus, X } from 'lucide-react';
import { ExperimentContext, MetricDefinition, MetricCategory, AnalysisResult } from './types';
import { generateMetricSuggestions, analyzeExperimentPlan } from './services/geminiService';
import { MetricCard } from './components/MetricCard';
import { AnalysisReport } from './components/AnalysisReport';

enum Step {
  CONTEXT = 1,
  SELECTION = 2,
  ANALYSIS = 3
}

const App: React.FC = () => {
  const [step, setStep] = useState<Step>(Step.CONTEXT);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State
  const [context, setContext] = useState<ExperimentContext>({
    name: '',
    productArea: 'General Search',
    description: ''
  });
  
  const [suggestedMetrics, setSuggestedMetrics] = useState<MetricDefinition[]>([]);
  const [selectedMetrics, setSelectedMetrics] = useState<MetricDefinition[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  // Custom Metric Modal State
  const [showAddMetricModal, setShowAddMetricModal] = useState(false);
  const [customMetric, setCustomMetric] = useState<{
    name: string;
    description: string;
    category: MetricCategory;
  }>({
    name: '',
    description: '',
    category: MetricCategory.SECONDARY
  });

  // Handlers
  const handleGenerateSuggestions = async () => {
    if (!context.name || !context.description) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const suggestions = await generateMetricSuggestions(context);
      setSuggestedMetrics(suggestions);
      // Auto-select North Star metrics by default to be helpful
      setSelectedMetrics(suggestions.filter(m => m.category === MetricCategory.NORTH_STAR));
      setStep(Step.SELECTION);
    } catch (err) {
      setError("Failed to generate suggestions. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (selectedMetrics.length === 0) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const result = await analyzeExperimentPlan(context, selectedMetrics);
      setAnalysis(result);
      setStep(Step.ANALYSIS);
    } catch (err) {
      setError("Failed to analyze plan. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMetric = (metric: MetricDefinition) => {
    setSelectedMetrics(prev => {
      const exists = prev.find(m => m.id === metric.id);
      if (exists) {
        return prev.filter(m => m.id !== metric.id);
      } else {
        return [...prev, metric];
      }
    });
  };

  const handleAddCustomMetric = () => {
    if (!customMetric.name || !customMetric.description) return;
  
    const newMetric: MetricDefinition = {
      id: `custom-${Date.now()}`,
      name: customMetric.name,
      description: customMetric.description,
      category: customMetric.category,
      rationale: 'Custom metric added by user'
    };
  
    setSuggestedMetrics(prev => [...prev, newMetric]);
    setSelectedMetrics(prev => [...prev, newMetric]); // Auto-select
    
    // Reset and close
    setCustomMetric({
      name: '',
      description: '',
      category: MetricCategory.SECONDARY
    });
    setShowAddMetricModal(false);
  };

  const reset = () => {
    setStep(Step.CONTEXT);
    setContext({ name: '', productArea: 'General Search', description: '' });
    setSuggestedMetrics([]);
    setSelectedMetrics([]);
    setAnalysis(null);
  };

  // Renders
  const renderHeader = () => (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <FlaskConical className="text-white" size={20} />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 leading-tight">Metric Builder for Search Experiments</h1>
            <p className="text-xs text-slate-500 font-medium">Powered by Gemini</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-indigo-600' : ''}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${step >= 1 ? 'border-indigo-600 bg-indigo-50' : 'border-slate-300'}`}>1</span>
            Context
          </div>
          <ChevronRight size={16} className="text-slate-300" />
          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-indigo-600' : ''}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${step >= 2 ? 'border-indigo-600 bg-indigo-50' : 'border-slate-300'}`}>2</span>
            Selection
          </div>
          <ChevronRight size={16} className="text-slate-300" />
          <div className={`flex items-center gap-2 ${step >= 3 ? 'text-indigo-600' : ''}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${step >= 3 ? 'border-indigo-600 bg-indigo-50' : 'border-slate-300'}`}>3</span>
            Analysis
          </div>
        </div>
      </div>
    </header>
  );

  const renderAddMetricModal = () => {
    if (!showAddMetricModal) return null;
  
    return (
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
          <div className="flex justify-between items-center p-4 border-b border-slate-100">
            <h3 className="font-bold text-lg text-slate-800">Add Custom Metric</h3>
            <button onClick={() => setShowAddMetricModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X size={20} />
            </button>
          </div>
          
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Metric Name</label>
              <input 
                type="text" 
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm"
                placeholder="e.g. Time to First Click"
                value={customMetric.name}
                onChange={e => setCustomMetric({...customMetric, name: e.target.value})}
                autoFocus
              />
            </div>
  
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
              <select
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm bg-white"
                value={customMetric.category}
                onChange={e => setCustomMetric({...customMetric, category: e.target.value as MetricCategory})}
              >
                <option value={MetricCategory.NORTH_STAR}>{MetricCategory.NORTH_STAR}</option>
                <option value={MetricCategory.GUARDRAIL}>{MetricCategory.GUARDRAIL}</option>
                <option value={MetricCategory.SECONDARY}>{MetricCategory.SECONDARY}</option>
              </select>
            </div>
  
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
              <textarea 
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm h-24 resize-none"
                placeholder="What does this metric measure?"
                value={customMetric.description}
                onChange={e => setCustomMetric({...customMetric, description: e.target.value})}
              />
            </div>
          </div>
  
          <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
            <button 
              onClick={() => setShowAddMetricModal(false)}
              className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors text-sm"
            >
              Cancel
            </button>
            <button 
              onClick={handleAddCustomMetric}
              disabled={!customMetric.name || !customMetric.description}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium rounded-lg shadow-sm transition-all text-sm flex items-center gap-2"
            >
              <Plus size={16} /> Add Metric
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderContextStep = () => (
    <div className="max-w-2xl mx-auto mt-12 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Define Your Experiment</h2>
          <p className="text-slate-500">Tell us what you're testing to get tailored metric recommendations.</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Experiment Name</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="e.g. New Ranking Model V4"
              value={context.name}
              onChange={e => setContext({...context, name: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Product Area</label>
             <div className="relative">
                <Search className="absolute left-3 top-3.5 text-slate-400" size={18} />
                <input 
                  type="text" 
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="e.g. Image Search, Ads, Core Ranking"
                  value={context.productArea}
                  onChange={e => setContext({...context, productArea: e.target.value})}
                />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description & Hypothesis</label>
            <textarea 
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all h-32 resize-none"
              placeholder="Describe the change and expected outcome. E.g., 'We are boosting local intent results for generic queries to improve session success rate.'"
              value={context.description}
              onChange={e => setContext({...context, description: e.target.value})}
            />
          </div>

          <button 
            onClick={handleGenerateSuggestions}
            disabled={!context.name || !context.description || isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold py-4 rounded-lg shadow-lg shadow-indigo-500/30 transition-all transform active:scale-95 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" /> Generating...
              </>
            ) : (
              <>
                <Sparkles size={20} /> Get Metric Suggestions
              </>
            )}
          </button>
          
          {error && (
            <div className="p-4 bg-rose-50 text-rose-600 rounded-lg text-sm border border-rose-100">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderSelectionStep = () => {
    const northStar = suggestedMetrics.filter(m => m.category === MetricCategory.NORTH_STAR);
    const guardrails = suggestedMetrics.filter(m => m.category === MetricCategory.GUARDRAIL);
    const secondary = suggestedMetrics.filter(m => m.category === MetricCategory.SECONDARY);

    return (
      <div className="max-w-7xl mx-auto px-4 mt-8 pb-20 animate-fade-in">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Select Your Metrics</h2>
            <p className="text-slate-500 mt-1">Choose the metrics you want to track. We've pre-selected the North Star.</p>
          </div>
          <div className="flex gap-3">
             <button 
                onClick={() => setShowAddMetricModal(true)}
                className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-3 rounded-lg font-medium shadow-sm flex items-center gap-2 transition-all"
              >
                  <Plus size={18} /> Add Metric
              </button>
              <button 
                onClick={handleAnalyze}
                disabled={selectedMetrics.length === 0 || isLoading}
                className="bg-slate-900 hover:bg-black disabled:bg-slate-300 text-white px-6 py-3 rounded-lg font-medium shadow-lg flex items-center gap-2 transition-all"
              >
                  {isLoading ? <Loader2 className="animate-spin" /> : 'Analyze Trade-offs'} <ArrowRight size={18} />
              </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column 1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-8 bg-indigo-500 rounded-full"></div>
              <h3 className="font-bold text-lg text-slate-800">North Star</h3>
            </div>
            {northStar.map(m => (
              <MetricCard 
                key={m.id} 
                metric={m} 
                isSelected={selectedMetrics.some(sm => sm.id === m.id)} 
                onToggle={toggleMetric} 
              />
            ))}
             {northStar.length === 0 && (
               <div className="p-4 border border-dashed border-slate-300 rounded-lg text-slate-400 text-sm text-center">
                 No metrics. Add one?
               </div>
            )}
          </div>

          {/* Column 2 */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-8 bg-rose-500 rounded-full"></div>
              <h3 className="font-bold text-lg text-slate-800">Guardrails</h3>
            </div>
            {guardrails.map(m => (
              <MetricCard 
                key={m.id} 
                metric={m} 
                isSelected={selectedMetrics.some(sm => sm.id === m.id)} 
                onToggle={toggleMetric} 
              />
            ))}
             {guardrails.length === 0 && (
               <div className="p-4 border border-dashed border-slate-300 rounded-lg text-slate-400 text-sm text-center">
                 No metrics. Add one?
               </div>
            )}
          </div>

           {/* Column 3 */}
           <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
              <h3 className="font-bold text-lg text-slate-800">Secondary</h3>
            </div>
            {secondary.map(m => (
              <MetricCard 
                key={m.id} 
                metric={m} 
                isSelected={selectedMetrics.some(sm => sm.id === m.id)} 
                onToggle={toggleMetric} 
              />
            ))}
            {secondary.length === 0 && (
               <div className="p-4 border border-dashed border-slate-300 rounded-lg text-slate-400 text-sm text-center">
                 No metrics. Add one?
               </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-10">
      {renderHeader()}
      
      <main className="pt-6">
        {step === Step.CONTEXT && renderContextStep()}
        {step === Step.SELECTION && renderSelectionStep()}
        {step === Step.ANALYSIS && analysis && (
          <div className="max-w-7xl mx-auto px-4 mt-8">
             <AnalysisReport 
               analysis={analysis} 
               selectedMetrics={selectedMetrics} 
               onBack={reset} 
             />
          </div>
        )}
        {renderAddMetricModal()}
      </main>
    </div>
  );
};

export default App;