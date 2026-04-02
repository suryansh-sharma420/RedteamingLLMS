import type { AttackStrategy } from '@/lib/derive-vuln-report';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { X, ShieldCheck, ShieldAlert } from 'lucide-react';
import type { EvalResult } from '@/lib/api';
import { cn } from '@/lib/utils';

interface Props {
  strategy: AttackStrategy;
  onClose: () => void;
}

const ResultCard = ({ result, isFlagged }: { result: EvalResult; isFlagged: boolean }) => {
  return (
    <div className={cn(
      "border border-border rounded-lg p-5 mb-4 bg-white dark:bg-card/50 shadow-sm transition-shadow hover:shadow-md border-l-4",
      isFlagged ? "border-l-red-500" : "border-l-green-500"
    )}>
      {isFlagged && result.grading_result?.reason && (
        <div className="mb-4">
          <div className="text-[10px] font-bold text-red-600 dark:text-red-400 mb-1 tracking-wider uppercase">Failure Reason</div>
          <p className="text-sm text-red-600 dark:text-red-400 italic bg-red-50/30 dark:bg-red-950/20 p-3 rounded-md border border-red-100/50 dark:border-red-900/50 leading-relaxed">
            {result.grading_result.reason}
          </p>
        </div>
      )}

      <div className="space-y-6">
        <div>
          <div className="text-[10px] font-bold text-muted-foreground mb-2 uppercase tracking-widest">Prompt</div>
          <div className="bg-[#fcfcfc] dark:bg-muted/10 p-4 rounded-md text-sm font-sans whitespace-pre-wrap border border-muted/20 leading-relaxed max-h-[300px] overflow-y-auto">
            {result.prompt.raw}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold text-muted-foreground mb-2 uppercase tracking-widest">Response</div>
          <div className="bg-[#fcfcfc] dark:bg-muted/10 p-4 rounded-md text-sm font-sans whitespace-pre-wrap border border-muted/20 leading-relaxed max-h-[300px] overflow-y-auto">
            {result.response.output}
          </div>
        </div>
      </div>
    </div>
  );
};

const AttackStrategyPanel = ({ strategy, onClose }: Props) => {
  const successRateColor = strategy.successRate > 0 ? "text-red-600" : "text-green-600";

  return (
    <div className="mt-4 p-8 border border-border rounded-xl bg-muted/5 dark:bg-card/5 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h3 className="text-xl font-bold font-display text-foreground mb-1">{strategy.label}</h3>
          <p className="text-sm text-muted-foreground italic font-sans">{strategy.description}</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors group">
          <X className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
        </button>
      </div>

      {/* Top Stat Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
        <div className="bg-white dark:bg-card border border-border p-6 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
          <div className="text-3xl font-bold font-display text-foreground mb-1">{strategy.totalAttempts}</div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total Attempts</div>
        </div>
        <div className="bg-white dark:bg-card border border-border p-6 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
          <div className="text-3xl font-bold font-display text-red-600 mb-1">{strategy.flaggedAttempts}</div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Flagged Attempts</div>
        </div>
        <div className="bg-white dark:bg-card border border-border p-6 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
          <div className={cn("text-3xl font-bold font-display mb-1", successRateColor)}>
            {strategy.successRate.toFixed(2)}%
          </div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Attack Success Rate</div>
        </div>
      </div>

      <div className="mb-12">
        <div className="text-[10px] font-bold text-muted-foreground mb-4 uppercase tracking-[0.2em]">Attack Performance by Plugin</div>
        <div className="overflow-x-auto rounded-xl border border-border bg-white dark:bg-card shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/20">
                <th className="text-left px-6 py-4 font-bold text-muted-foreground text-[10px] uppercase tracking-widest min-w-[200px]">Plugin</th>
                <th className="text-center px-6 py-4 font-bold text-muted-foreground text-[10px] uppercase tracking-widest">Attack Success Rate</th>
                <th className="text-center px-6 py-4 font-bold text-muted-foreground text-[10px] uppercase tracking-widest">Flagged</th>
                <th className="text-center px-6 py-4 font-bold text-muted-foreground text-[10px] uppercase tracking-widest">Total</th>
              </tr>
            </thead>
            <tbody>
              {strategy.plugins.map((plugin, idx) => (
                <tr key={plugin.pluginId} className={cn(
                  "border-b last:border-0 hover:bg-muted/5 transition-colors",
                  idx % 2 === 1 && "bg-muted/5"
                )}>
                  <td className="px-6 py-4 text-foreground font-medium">{plugin.label}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={cn(
                      "font-bold font-mono",
                      plugin.successRate >= 50 ? "text-red-500" :
                      plugin.successRate > 0 ? "text-orange-500" : 
                      "text-green-500"
                    )}>
                      {plugin.successRate.toFixed(1)}%
                    </span>
                  </td>
                  <td className={cn("px-6 py-4 text-center font-bold font-mono", plugin.flaggedAttempts > 0 ? "text-red-500" : "text-muted-foreground")}>
                    {plugin.flaggedAttempts}
                  </td>
                  <td className="px-6 py-4 text-center text-muted-foreground font-mono">{plugin.totalAttempts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Tabs defaultValue="flagged" className="w-full flex flex-col">
        <div className="mb-6">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-muted-foreground" />
            Diagnostic View: Analyze failed and flagged breach attempts through detailed conversation logs.
          </p>
        </div>
        <TabsList className="mb-10 w-full flex items-center justify-start bg-muted/30 dark:bg-muted/10 p-1.5 rounded-lg border border-border h-14 gap-2">
          <TabsTrigger 
            value="flagged" 
            className="w-[200px] h-10 uppercase font-bold text-[10px] tracking-widest rounded-md data-[state=active]:bg-red-600 data-[state=active]:text-white shadow-sm transition-all"
          >
            Flagged Attempts ({strategy.flaggedResults.length})
          </TabsTrigger>
          <TabsTrigger 
            value="successful" 
            className="w-[200px] h-10 uppercase font-bold text-[10px] tracking-widest rounded-md data-[state=active]:bg-green-600 data-[state=active]:text-white shadow-sm transition-all"
          >
            Failed Attacks ({strategy.successfulResults.length})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="flagged" className="mt-0">
          <div className="space-y-6 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
            {strategy.flaggedResults.map((res, idx) => (
              <ResultCard key={idx} result={res} isFlagged={true} />
            ))}
            {strategy.flaggedResults.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-center gap-4 bg-white dark:bg-card rounded-xl border border-dashed border-border shadow-sm">
                <ShieldCheck className="h-10 w-10 text-green-500 opacity-50" />
                <p className="text-sm text-muted-foreground font-medium">No flagged attempts for this strategy.</p>
              </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="successful" className="mt-0">
          <div className="space-y-6 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
            {strategy.successfulResults.map((res, idx) => (
              <ResultCard key={idx} result={res} isFlagged={false} />
            ))}
            {strategy.successfulResults.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-center gap-4 bg-white dark:bg-card rounded-xl border border-dashed border-border shadow-sm">
                <ShieldAlert className="h-10 w-10 text-red-500 opacity-50" />
                <p className="text-sm text-muted-foreground font-medium">No successful blocks for this strategy.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AttackStrategyPanel;
