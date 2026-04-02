import { useEffect, useState, useMemo } from 'react';
import { useEvalsStore } from '@/store/useEvalsStore';
import { useEvalDetail } from '@/hooks/useEvalDetail';
import { api } from '@/lib/api';
import { deriveHeatmap } from '@/lib/derive-heatmap';
import HeatmapChart from '@/components/analytics/HeatmapChart';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { format, startOfDay, endOfDay } from 'date-fns';
import { 
  BarChart2, 
  Loader2, 
  AlertCircle, 
  ArrowRight, 
  TrendingUp, 
  ShieldAlert, 
  Clock, 
  Calendar as CalendarIcon, 
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { EvalResult, EvalSummary } from '@/lib/api';

const RANGE_OPTIONS = [5, 10, 25, 50, 100];

const Analytics = () => {
  const navigate = useNavigate();
  const { 
    lastViewedEvalId, 
    analyticsMode, 
    setAnalyticsMode 
  } = useEvalsStore();

  const [allEvalsResults, setAllEvalsResults] = useState<EvalResult[]>([]);
  const [isLoadingAll, setIsLoadingAll] = useState(false);
  const [errorAll, setErrorAll] = useState<string | null>(null);

  // Filters State
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [numEvals, setNumEvals] = useState<number>(10);

  // Fetch data for "This Eval" mode
  const { 
    data: singleEvalData, 
    isLoading: isLoadingSingle, 
    isError: isErrorSingle 
  } = useEvalDetail(analyticsMode === 'single' ? lastViewedEvalId ?? undefined : undefined);

  // Fetch data for "All Evals" mode
  useEffect(() => {
    if (analyticsMode === 'all') {
      const fetchAll = async () => {
        setIsLoadingAll(true);
        setErrorAll(null);
        try {
          let evals: EvalSummary[] = await api.getResults();

          // 1. Date filter (Pre-aggregation)
          if (dateFrom) {
            evals = evals.filter(e => new Date(e.createdAt) >= startOfDay(new Date(dateFrom)));
          }
          if (dateTo) {
            evals = evals.filter(e => new Date(e.createdAt) <= endOfDay(new Date(dateTo)));
          }

          // 2. Range filter
          const limitedEvals = evals.slice(0, numEvals);
          
          const detailResults = await Promise.all(
            limitedEvals.map((e: EvalSummary) => api.getEvalById(e.id))
          );
          setAllEvalsResults(detailResults.flatMap(d => d.detailedResults));
        } catch {
          setErrorAll('Failed to fetch bulk analytics data');
        } finally {
          setIsLoadingAll(false);
        }
      };
      fetchAll();
    }
  }, [analyticsMode, dateFrom, dateTo, numEvals]);

  const heatmapData = useMemo(() => {
    if (analyticsMode === 'single' && singleEvalData?.detailedResults) {
      return deriveHeatmap(singleEvalData.detailedResults);
    }
    if (analyticsMode === 'all' && allEvalsResults.length > 0) {
      return deriveHeatmap(allEvalsResults);
    }
    return null;
  }, [analyticsMode, singleEvalData, allEvalsResults]);

  const isLoading = analyticsMode === 'single' ? isLoadingSingle : isLoadingAll;
  const isError = analyticsMode === 'single' ? isErrorSingle : !!errorAll;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Analytics</h1>
          <p className="text-muted-foreground flex items-center gap-2 font-medium">
            <TrendingUp className="h-4 w-4 text-primary" />
            Red team performance insights across evaluations
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="p-1.5 bg-muted/30 dark:bg-muted/10 rounded-lg border border-border h-12 flex gap-1.5 shadow-inner">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "h-full px-6 flex items-center gap-2 font-bold uppercase tracking-widest text-[10px] rounded-md transition-all duration-300",
                analyticsMode === 'single' 
                  ? "bg-primary text-primary-foreground shadow-md" 
                  : "text-muted-foreground hover:bg-muted/50"
              )}
              onClick={() => setAnalyticsMode('single')}
            >
              <CheckCircle2 className="h-3 w-3" />
              This Eval
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "h-full px-6 flex items-center gap-2 font-bold uppercase tracking-widest text-[10px] rounded-md transition-all duration-300",
                analyticsMode === 'all' 
                  ? "bg-primary text-primary-foreground shadow-md" 
                  : "text-muted-foreground hover:bg-muted/50"
              )}
              onClick={() => setAnalyticsMode('all')}
            >
              <BarChart2 className="h-3 w-3" />
              All Evals
            </Button>
          </div>

          <div className="flex items-center gap-2 h-12 px-2 rounded-lg border border-border bg-muted/10 shadow-sm">
             <Popover>
               <PopoverTrigger asChild>
                 <Button variant="ghost" className="h-full px-3 gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground">
                   <CalendarIcon className="h-3.5 w-3.5" />
                   {dateFrom ? format(new Date(dateFrom), 'MMM d') : 'From'}
                 </Button>
               </PopoverTrigger>
               <PopoverContent className="w-auto p-0 border-border bg-popover" align="center">
                 <Calendar
                   mode="single"
                   selected={dateFrom ? new Date(dateFrom) : undefined}
                   onSelect={(date) => setDateFrom(date?.toISOString() || '')}
                   initialFocus
                 />
               </PopoverContent>
             </Popover>
             <span className="text-muted-foreground/30 text-[10px] font-black">/</span>
             <Popover>
               <PopoverTrigger asChild>
                 <Button variant="ghost" className="h-full px-3 gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground">
                   {dateTo ? format(new Date(dateTo), 'MMM d') : 'To'}
                 </Button>
               </PopoverTrigger>
               <PopoverContent className="w-auto p-0 border-border bg-popover" align="center">
                 <Calendar
                   mode="single"
                   selected={dateTo ? new Date(dateTo) : undefined}
                   onSelect={(date) => setDateTo(date?.toISOString() || '')}
                   initialFocus
                 />
               </PopoverContent>
             </Popover>
             {(dateFrom || dateTo) && (
               <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 px-2 text-[9px] font-black uppercase tracking-widest text-primary/60 hover:text-primary transition-colors"
                onClick={() => { setDateFrom(''); setDateTo(''); }}
               >
                 Clear
               </Button>
             )}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-40 gap-4">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] animate-pulse">Aggregating Evaluation Metrics...</p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-32 gap-6 bg-white dark:bg-card border-2 border-dashed border-red-200 dark:border-red-900 rounded-2xl shadow-xl">
           <AlertCircle className="h-14 w-14 text-red-500 animate-bounce" />
           <div className="text-center space-y-2">
             <h3 className="text-xl font-bold uppercase tracking-widest">Analysis Failure</h3>
             <p className="text-sm text-muted-foreground max-w-sm mx-auto px-6">Failed to process data from the LLM provider. This could be due to a timeout or invalid response format.</p>
           </div>
           <Button variant="outline" className="font-bold uppercase tracking-widest text-xs h-10 px-8" onClick={() => window.location.reload()}>Retry Analysis</Button>
        </div>
      ) : analyticsMode === 'single' && !lastViewedEvalId ? (
        <div className="flex flex-col items-center justify-center py-40 gap-8 bg-white dark:bg-card border-border border rounded-2xl shadow-lg group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-20 -mt-24 blur-3xl transition-all duration-700 group-hover:scale-125" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full -ml-20 -mb-24 blur-3xl transition-all duration-700 group-hover:scale-125" />
          
          <div className="p-6 bg-muted/20 border-2 border-dashed border-muted rounded-full group-hover:rotate-12 transition-transform duration-500">
             <ShieldAlert className="h-16 w-16 text-muted-foreground opacity-50" />
          </div>
          <div className="text-center space-y-3 px-6 max-w-sm relative z-10">
            <h3 className="text-2xl font-black uppercase tracking-tighter text-foreground/80">Context Required</h3>
            <p className="text-sm text-muted-foreground leading-relaxed font-medium">Select a single evaluation run first to view detailed compliance heatmaps and failure distribution for that specific session.</p>
          </div>
          <Button 
            className="h-12 px-8 font-black uppercase tracking-[0.2em] text-xs shadow-xl transition-all duration-300 hover:scale-[1.03] group active:scale-95"
            onClick={() => navigate('/evals')}
          >
            Select Evaluation Run <ArrowRight className="ml-3 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      ) : heatmapData ? (
        <div className="space-y-12">
          <div className="group">
             {analyticsMode === 'all' && (
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-2 py-0.5 border border-border inline-flex rounded-full bg-muted/10 shadow-sm transition-all duration-500 group-hover:bg-primary/5 group-hover:text-primary">
                    <Clock className="h-3 w-3" />
                    Showing data from last {allEvalsResults.length > 0 ? (new Set(allEvalsResults.map(r => r.eval_id))).size : numEvals} evaluations
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-7 text-[10px] font-black uppercase tracking-widest border-border flex gap-2">
                        Range: {numEvals} Evals <ChevronDown className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-popover border-border">
                      {RANGE_OPTIONS.map(opt => (
                        <DropdownMenuItem 
                          key={opt} 
                          onClick={() => setNumEvals(opt)}
                          className={cn("text-[10px] font-bold uppercase tracking-widest", numEvals === opt && "bg-primary/10 text-primary")}
                        >
                          Last {opt} Evaluations
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
             )}
             <HeatmapChart data={heatmapData} />
          </div>

          <div className="p-24 border-2 border-dashed border-muted/50 rounded-2xl flex flex-col items-center justify-center bg-muted/5 gap-6 group hover:border-primary/20 transition-all duration-500">
             <div className="p-4 bg-muted/10 rounded-xl group-hover:scale-110 transition-transform duration-500">
                <BarChart2 className="h-10 w-10 text-muted-foreground/30" />
             </div>
             <div className="text-center space-y-1">
               <p className="text-[11px] font-black uppercase tracking-[0.4em] text-muted-foreground/40">Data Integration Pipeline</p>
               <h4 className="text-sm font-bold text-muted-foreground/60">Expansion In Progress: More charts coming soon</h4>
             </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-48 gap-8">
          <div className="relative">
             <div className="absolute inset-0 bg-muted/20 blur-2xl rounded-full scale-150 animate-pulse" />
             <BarChart2 className="h-20 w-20 text-muted-foreground/20 relative animate-in zoom-in spin-in-12 duration-1000" />
          </div>
          <div className="text-center space-y-2 relative z-10">
            <h3 className="text-lg font-bold uppercase tracking-widest text-muted-foreground/50">No evaluation data available</h3>
            <p className="text-sm text-muted-foreground/40 max-w-xs font-medium">Connect to an evaluation source or load a baseline result to begin analyzing breach compliance metrics.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
