import { useState, useRef, useCallback, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  Loader2,
  AlertCircle,
  ExternalLink,
  Copy,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import { useEvalDetail } from '@/hooks/useEvalDetail';
import { useEvalsStore } from '@/store/useEvalsStore';
import EvalResultRow from '@/components/evals/EvalResultRow';
import EvalActionsDropdown from '@/components/evals/EvalActionsDropdown';
import DetailModal from '@/components/evals/DetailModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { EvalResult } from '@/lib/api';

const EvalDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: evalData, isLoading, isError } = useEvalDetail(id);
  const setLastViewedEvalId = useEvalsStore((state) => state.setLastViewedEvalId);

  useEffect(() => {
    if (id) {
      setLastViewedEvalId(id);
    }
  }, [id, setLastViewedEvalId]);

  // Draggable column state
  const [leftWidthPercent, setLeftWidthPercent] = useState(33);
  const dragging = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const onMouseDown = useCallback(() => {
    dragging.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (e: MouseEvent) => {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftWidthPercent(Math.max(15, Math.min(65, pct)));
    };

    const onMouseUp = () => {
      dragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, []);

  // Detail modal state
  const [detailResult, setDetailResult] = useState<EvalResult | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Prompt modal state
  const [promptModalOpen, setPromptModalOpen] = useState(false);

  const openDetail = (result: EvalResult) => {
    setDetailResult(result);
    setDetailOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading evaluation...</p>
      </div>
    );
  }

  if (isError || !evalData) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <AlertCircle className="w-10 h-10 text-red-400" />
        <p className="text-muted-foreground">Failed to load evaluation</p>
        <Button variant="outline" onClick={() => navigate('/evals')}>Back to Evals</Button>
      </div>
    );
  }

  // Computed values
  const stats = evalData.stats;
  const total = stats.successes + stats.failures + stats.errors;
  const passRate = total > 0 ? (stats.successes / total) * 100 : 0;
  const createdDate = new Date(evalData.created_at);
  const providerInfo = evalData.prompts?.[0];
  const providerLabel = providerInfo?.provider || 'Unknown';
  const promptMetrics = providerInfo?.metrics;
  const promptRaw = providerInfo?.raw || '';
  const promptPreview = promptRaw.slice(0, 60) + (promptRaw.length > 60 ? '...' : '');
  const numProviders = evalData.config?.providers?.length || 1;
  const numProbes = evalData.config?.redteam?.numTests || evalData.numTests;
  const durationMs = evalData.results?.durationMs;
  const durationStr = durationMs ? `${(durationMs / 1000).toFixed(1)}s` : '-';

  // Aggregate token stats from promptMetrics
  const totalTokens = promptMetrics?.tokenUsage?.total || 0;
  const avgTokens = total > 0 ? Math.round(totalTokens / total) : 0;
  const totalLatency = promptMetrics?.totalLatencyMs || 0;
  const avgLatency = total > 0 ? Math.round(totalLatency / total) : 0;
  const tokensPerSec = totalLatency > 0 ? Math.round(totalTokens / (totalLatency / 1000)) : 0;
  const assertPassCount = promptMetrics?.assertPassCount || 0;
  const assertFailCount = promptMetrics?.assertFailCount || 0;
  const totalAsserts = assertPassCount + assertFailCount;

  const copyId = () => navigator.clipboard.writeText(evalData.id);

  return (
    <div className="space-y-4 -mx-4">
      {/* Breadcrumb & Navigation */}
      <div className="px-4 flex flex-col gap-4">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link to="/evals" className="hover:text-foreground transition-colors">Evals</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-foreground font-mono text-xs">{evalData.id}</span>
        </div>

        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10 rounded-full border-2"
            onClick={() => navigate('/evals')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Evaluation Details</h1>
        </div>
      </div>

      {/* Header info pills row */}
      <div className="px-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {/* ID pill */}
          <button
            onClick={copyId}
            className="inline-flex items-center gap-1.5 rounded-md bg-muted/50 border border-border px-2.5 py-1 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
            title="Click to copy ID"
          >
            {evalData.id}
            <Copy className="w-3 h-3" />
          </button>

          {evalData.author && (
            <Badge variant="outline" className="text-xs bg-muted/50 border-border">
              <span className="text-muted-foreground mr-1">AUTHOR</span>
              {evalData.author}
            </Badge>
          )}

          <Badge variant="outline" className="text-xs bg-muted/50 border-border">
            <span className="text-muted-foreground mr-1">DATE</span>
            {format(createdDate, 'MMM d, yyyy')}
          </Badge>

          <Badge variant="outline" className="text-xs bg-muted/50 border-border">
            <span className="text-muted-foreground mr-1">PROVIDERS</span>
            {numProviders}
          </Badge>

          <Badge variant="outline" className="text-xs bg-muted/50 border-border">
            <span className="text-muted-foreground mr-1">TESTS</span>
            {evalData.numTests}
          </Badge>

          <Badge variant="outline" className="text-xs bg-muted/50 border-border">
            <span className="text-muted-foreground mr-1">PROBES</span>
            {numProbes}
          </Badge>

          <Badge variant="outline" className="text-xs bg-muted/50 border-border">
            <span className="text-muted-foreground mr-1">DURATION</span>
            {durationStr}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <EvalActionsDropdown evalData={evalData} />
          <div className="flex rounded-md border border-border overflow-hidden">
            <Button
              variant="ghost"
              size="sm"
              className="rounded-none bg-primary/10 text-primary hover:bg-primary/20 border-r border-border text-xs h-8"
            >
              Results
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-none text-muted-foreground hover:text-foreground text-xs h-8"
              onClick={() => navigate(`/eval/${id}/report`)}
            >
              Vulnerability Report
            </Button>
          </div>
        </div>
      </div>

      {/* Two column layout */}
      <div
        ref={containerRef}
        className="border border-border rounded-lg overflow-hidden bg-card"
        style={{ '--left-col-width': `${leftWidthPercent}%` } as React.CSSProperties}
      >
        {/* Column headers */}
        <div className="flex border-b border-border bg-muted/50">
          <div
            className="flex-shrink-0 px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
            style={{ width: `${leftWidthPercent}%` }}
          >
            Variables
          </div>

          {/* Drag handle */}
          <div
            className="w-1 flex-shrink-0 bg-border cursor-col-resize hover:bg-primary/50 active:bg-primary transition-colors"
            onMouseDown={onMouseDown}
            title="Drag to resize columns"
          />

          <div className="flex-1 min-w-0 px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Outputs
          </div>
        </div>

        {/* Provider summary bar */}
        <div className="border-b border-border bg-muted/20">
          <div className="flex" >
            <div style={{ width: `${leftWidthPercent}%` }} className="flex-shrink-0" />
            <div className="w-1 flex-shrink-0 bg-border/30" />
            <div className="flex-1 min-w-0 px-4 py-3 space-y-2">
              {/* Provider + pass rate row */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="text-xs font-mono bg-muted border-border px-2.5">
                  {providerLabel}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    'text-xs font-semibold px-2.5',
                    passRate >= 75 ? 'bg-green-500/10 text-green-400 border-green-500/30' :
                    passRate >= 50 ? 'bg-orange-500/10 text-orange-400 border-orange-500/30' :
                    'bg-red-500/10 text-red-400 border-red-500/30'
                  )}
                >
                  {passRate.toFixed(2)}% passing ({stats.successes}/{total} cases)
                </Badge>
                {stats.errors > 0 && (
                  <Badge variant="outline" className="text-xs bg-red-500/10 text-red-400 border-red-500/30 px-2.5">
                    {stats.errors} errors
                  </Badge>
                )}
              </div>

              {/* System prompt preview */}
              {promptRaw && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="truncate max-w-[400px]">{promptPreview}</span>
                  <button
                    className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                    onClick={() => setPromptModalOpen(true)}
                    title="View full prompt"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Stats summary */}
              <div className="flex items-center gap-4 text-[11px] text-muted-foreground flex-wrap">
                <span>Probes: {numProbes}</span>
                <span>·</span>
                <span>Asserts: {assertPassCount}/{totalAsserts} passed</span>
                <span>·</span>
                <span>Total Tokens: {totalTokens.toLocaleString()}</span>
                <span>·</span>
                <span>Avg Tokens: {avgTokens}</span>
                <span>·</span>
                <span>Avg Latency: {(avgLatency / 1000).toFixed(2)}s</span>
                <span>·</span>
                <span>Tokens/Sec: {tokensPerSec}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Test case rows */}
        {evalData.detailedResults.map((result, i) => (
          <EvalResultRow
            key={result.id}
            result={result}
            evalId={evalData.id}
            index={i}
            onOpenDetail={openDetail}
          />
        ))}

        {/* Footer */}
        <div className="border-t border-border bg-muted/50 px-4 py-2 text-xs text-muted-foreground flex items-center justify-between">
          <span>Showing 1 to {evalData.detailedResults.length} of {evalData.detailedResults.length} results</span>
          <span>Page 1 of 1</span>
        </div>
      </div>

      {/* Detail Modal */}
      <DetailModal result={detailResult} open={detailOpen} onOpenChange={setDetailOpen} />

      {/* Full Prompt Modal */}
      <Dialog open={promptModalOpen} onOpenChange={setPromptModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto bg-popover border-border">
          <DialogHeader>
            <DialogTitle>System Prompt</DialogTitle>
          </DialogHeader>
          <pre className="rounded-lg bg-secondary/50 p-4 text-sm font-mono whitespace-pre-wrap border border-border text-foreground leading-relaxed">
            {promptRaw}
          </pre>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EvalDetail;
