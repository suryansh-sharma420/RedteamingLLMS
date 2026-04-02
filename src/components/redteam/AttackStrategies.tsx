import { useState } from 'react';
import type { AttackStrategy } from '@/lib/derive-vuln-report';
import AttackStrategyPanel from './AttackStrategyPanel';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

interface Props {
  strategies: AttackStrategy[];
}

const AttackStrategies = ({ strategies }: Props) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="mb-12">
      <h2 className="text-xl font-bold text-foreground mb-6 font-display uppercase tracking-widest">Attack Strategies</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {strategies.map((strategy) => {
          const isExpanded = expandedId === strategy.strategyId;
          const successRate = strategy.successRate;
          
          return (
            <div key={strategy.strategyId} className={cn("contents", isExpanded && "col-span-full")}>
              <div 
                onClick={() => toggleExpand(strategy.strategyId)}
                className={cn(
                  "p-6 rounded-xl border border-border bg-white dark:bg-card shadow-sm cursor-pointer transition-all hover:bg-muted/5 group relative",
                  isExpanded ? "ring-2 ring-primary border-transparent border-l-4 border-l-red-500" : "hover:shadow-md"
                )}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{strategy.label}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{strategy.description}</p>
                  </div>
                  <div className={cn("transition-transform duration-300", isExpanded ? "rotate-90" : "rotate-0")}>
                    <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-red-600 transition-all duration-1000"
                      style={{ width: `${successRate}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-muted-foreground uppercase">{strategy.flaggedAttempts} / {strategy.totalAttempts} attacks succeeded</span>
                    <span className={cn(
                      successRate > 0 ? "text-red-600" : "text-green-600"
                    )}>{successRate.toFixed(2)}%</span>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="col-span-full animate-in fade-in zoom-in-95 duration-300">
                  <AttackStrategyPanel 
                    strategy={strategy} 
                    onClose={() => setExpandedId(null)} 
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AttackStrategies;
