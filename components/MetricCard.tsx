import React from 'react';
import { MetricDefinition, MetricCategory } from '../types';
import { CheckCircle, Circle, Info } from 'lucide-react';

interface MetricCardProps {
  metric: MetricDefinition;
  isSelected: boolean;
  onToggle: (metric: MetricDefinition) => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({ metric, isSelected, onToggle }) => {
  const getBorderColor = () => {
    if (!isSelected) return 'border-slate-200 hover:border-slate-300';
    switch (metric.category) {
      case MetricCategory.NORTH_STAR: return 'border-indigo-500 bg-indigo-50/50';
      case MetricCategory.GUARDRAIL: return 'border-rose-500 bg-rose-50/50';
      case MetricCategory.SECONDARY: return 'border-emerald-500 bg-emerald-50/50';
      default: return 'border-slate-200';
    }
  };

  const getIconColor = () => {
     if (!isSelected) return 'text-slate-300';
     switch (metric.category) {
      case MetricCategory.NORTH_STAR: return 'text-indigo-600';
      case MetricCategory.GUARDRAIL: return 'text-rose-600';
      case MetricCategory.SECONDARY: return 'text-emerald-600';
      default: return 'text-slate-400';
    }
  }

  return (
    <div 
      onClick={() => onToggle(metric)}
      className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${getBorderColor()} flex flex-col gap-2 shadow-sm hover:shadow-md`}
    >
      <div className="flex justify-between items-start">
        <h3 className="font-semibold text-slate-800 pr-6">{metric.name}</h3>
        <div className={getIconColor()}>
          {isSelected ? <CheckCircle size={20} className="fill-current text-white stroke-current" /> : <Circle size={20} />}
        </div>
      </div>
      
      <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{metric.category}</p>
      <p className="text-sm text-slate-600 line-clamp-2">{metric.description}</p>
      
      {metric.rationale && (
        <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-500 bg-white/50 p-2 rounded">
          <Info size={14} className="mt-0.5 flex-shrink-0" />
          <span>{metric.rationale}</span>
        </div>
      )}
    </div>
  );
};