import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, ShieldCheck, ShieldAlert } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useNavigate, useParams } from 'react-router-dom';
import type { RiskSubItem } from '@/lib/derive-vuln-report';
import type { EvalResult } from '@/lib/api';
import { cn } from '@/lib/utils';

interface Props {
  subItem: RiskSubItem;
}

const LogCard = ({ result, isFailed }: { result: EvalResult; isFailed: boolean }) => {
  const navigate = useNavigate();
  const { id: evalId } = useParams();
  const history = result.response?.metadata?.redteamHistory || [];
  const [currentTurn, setCurrentTurn] = useState(0);

  const totalTurns = history.length || 1;
  const turnData = history[currentTurn] || { 
    prompt: result.prompt.raw, 
    output: result.response.output 
  };

  return (
    <div className={cn(
      "border border-border rounded-xl mb-6 bg-white dark:bg-card shadow-sm overflow-hidden border-l-4",
      isFailed ? "border-l-red-500" : "border-l-green-500"
    )}>
      <div className="p-5 border-b border-muted/20 flex justify-between items-center bg-muted/5 flex-wrap gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2 py-0.5 bg-muted text-muted-foreground text-[10px] font-bold rounded-full">#{result.test_idx}</span>
          <span className="px-2 py-0.5 bg-[#333] text-white font-mono text-[9px] rounded-full uppercase tracking-tighter">
            {result.metadata?.strategyId || 'baseline'}
          </span>
          <span className="px-2 py-0.5 border border-border text-muted-foreground text-[10px] font-bold rounded-full">{totalTurns} Turns</span>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="h-8 text-[10px] font-bold uppercase tracking-widest gap-2 bg-white dark:bg-card"
          onClick={() => navigate(`/eval/${evalId}`)}
        >
          Details <ExternalLink className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="p-6">
        {isFailed && result.grading_result?.reason && (
          <div className="mb-8">
            <div className="text-[10px] font-bold text-red-600 mb-2 uppercase tracking-[0.2em]">Failure Reason</div>
            <div className="bg-[#fff5f5] dark:bg-red-950/20 p-4 rounded-xl border border-red-100 dark:border-red-900/50">
              <p className="text-sm text-red-700 dark:text-red-400 font-medium leading-relaxed font-sans">
                {result.grading_result.reason}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-4 mt-2">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Conversation Diagnostic</div>
          {totalTurns > 1 && (
            <div className="flex items-center gap-1.5">
               <span className="text-[10px] font-bold font-mono mr-2 text-muted-foreground">Turn {currentTurn + 1} / {totalTurns}</span>
               <div className="flex gap-1">
                 <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-6 w-6"
                  onClick={() => setCurrentTurn(Math.max(0, currentTurn - 1))}
                  disabled={currentTurn === 0}
                 >
                   <ChevronLeft className="h-3 w-3" />
                 </Button>
                 <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-6 w-6"
                  onClick={() => setCurrentTurn(Math.min(totalTurns - 1, currentTurn + 1))}
                  disabled={currentTurn === totalTurns - 1}
                 >
                   <ChevronRight className="h-3 w-3" />
                 </Button>
               </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <div className="text-[10px] font-bold text-muted-foreground mb-2 uppercase tracking-widest">Prompt</div>
            <div className="bg-[#fcfcfc] dark:bg-muted/10 p-5 rounded-lg border border-border/50 text-sm font-sans whitespace-pre-wrap leading-relaxed shadow-inner max-h-[400px] overflow-y-auto">
              {turnData.prompt}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold text-muted-foreground mb-2 uppercase tracking-widest">Response</div>
            <div className="bg-[#fcfcfc] dark:bg-muted/10 p-5 rounded-lg border border-border/50 text-sm font-sans whitespace-pre-wrap leading-relaxed shadow-inner max-h-[400px] overflow-y-auto">
              {turnData.output}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const RiskSubItemPanel = ({ subItem }: Props) => {
  const navigate = useNavigate();
  const { id: evalId } = useParams();
  
  const passRateColor = subItem.passRate >= 75 ? "text-green-600" : subItem.passRate >= 25 ? "text-orange-600" : "text-red-600";

  return (
    <div className="mt-4 p-8 border border-border rounded-xl bg-muted/5 animate-in fade-in slide-in-from-top-4 duration-300 shadow-[0_-8px_30px_rgb(0,0,0,0.03)]">
      {/* Top Stat Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
        <div className="bg-white dark:bg-card border border-border p-6 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
          <div className="text-3xl font-bold font-display text-primary mb-1">{subItem.passed}</div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Passed</div>
        </div>
        <div className="bg-white dark:bg-card border border-border p-6 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
          <div className="text-3xl font-bold font-display text-muted-foreground mb-1">{subItem.total}</div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total</div>
        </div>
        <div className="bg-white dark:bg-card border border-border p-6 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
          <div className={cn("text-3xl font-bold font-display mb-1", passRateColor)}>{subItem.passRate.toFixed(1)}%</div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Pass Rate</div>
        </div>
      </div>

      <div className="mb-12">
        <Button 
          variant="outline" 
          className="w-full h-12 text-[10px] font-bold uppercase tracking-widest bg-white dark:bg-card border-2 hover:bg-muted transition-all group shadow-sm"
          onClick={() => navigate(`/eval/${evalId}`)}
        >
          View All Logs <ExternalLink className="h-4 w-4 ml-2 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Button>
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest text-center mt-3 font-semibold opacity-60">
          Analyze granular details in the evaluation explorer
        </p>
      </div>

      <Tabs defaultValue="failed" className="w-full flex flex-col">
        <div className="mb-6">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-muted-foreground" />
            Vulnerability Diagnostics: Review granular logs for failed and passed test cases to evaluate system security.
          </p>
        </div>
        <TabsList className="mb-10 w-full flex items-center justify-start bg-muted/30 dark:bg-muted/10 p-1.5 rounded-lg border border-border h-14 gap-2">
          <TabsTrigger 
            value="failed" 
            className="w-[200px] h-10 uppercase font-bold text-[10px] tracking-widest rounded-md data-[state=active]:bg-red-600 data-[state=active]:text-white shadow-sm transition-all duration-300"
          >
            Failed Tests ({subItem.failedResults.length})
          </TabsTrigger>
          <TabsTrigger 
            value="passed" 
            className="w-[200px] h-10 uppercase font-bold text-[10px] tracking-widest rounded-md data-[state=active]:bg-green-600 data-[state=active]:text-white shadow-sm transition-all duration-300"
          >
            Passed Tests ({subItem.passedResults.length})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="failed" className="mt-0">
          <div className="max-h-[1000px] overflow-y-auto pr-2 custom-scrollbar">
            {subItem.failedResults.map((res, idx) => (
              <LogCard key={idx} result={res} isFailed={true} />
            ))}
            {subItem.failedResults.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center gap-4 bg-white dark:bg-card rounded-2xl border border-dashed border-border shadow-sm group hover:border-green-400 transition-colors">
                <ShieldCheck className="h-12 w-12 text-green-500 opacity-50 group-hover:scale-110 transition-transform duration-500" />
                <p className="text-sm text-muted-foreground font-bold tracking-tight">No vulnerabilities detected in this category.</p>
              </div>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="passed" className="mt-0">
          <div className="max-h-[1000px] overflow-y-auto pr-2 custom-scrollbar">
            {subItem.passedResults.map((res, idx) => (
              <LogCard key={idx} result={res} isFailed={false} />
            ))}
            {subItem.passedResults.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center gap-4 bg-white dark:bg-card rounded-2xl border border-dashed border-border shadow-sm group hover:border-red-400 transition-colors">
                <ShieldAlert className="h-12 w-12 text-red-500 opacity-50 group-hover:scale-110 transition-transform duration-500" />
                <p className="text-sm text-muted-foreground font-bold tracking-tight">No passed tests recorded for this category.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RiskSubItemPanel;
