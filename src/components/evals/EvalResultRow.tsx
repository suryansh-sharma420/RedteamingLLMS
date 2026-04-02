import { useState } from 'react';
import {
  ClipboardCopy,
  Star,
  Link2,
  ThumbsUp,
  ThumbsDown,
  Hash,
  Pencil,
  Search,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { EvalResult } from '@/lib/api';

interface EvalResultRowProps {
  result: EvalResult;
  evalId: string;
  index: number;
  onOpenDetail: (result: EvalResult) => void;
}

const EvalResultRow = ({ result, evalId, index, onOpenDetail }: EvalResultRowProps) => {
  const [expanded, setExpanded] = useState(false);
  const [highlighted, setHighlighted] = useState(false);
  const [scoreInput, setScoreInput] = useState('');
  const [commentInput, setCommentInput] = useState('');

  const isPassing = result.success === 1;
  const responseText = result.response?.output || '';
  const truncated = responseText.length > 300;
  const displayText = expanded ? responseText : responseText.slice(0, 300);
  const gradingReason = result.grading_result?.reason || '';
  const strategyId = result.metadata?.strategyId || result.test_case?.metadata?.strategyId || '';
  const namedScores = result.named_scores || {};
  const tokenUsage = result.response?.tokenUsage;
  const latency = result.latency_ms;

  const vars = result.test_case?.vars || {};
  const varEntries = Object.entries(vars);

  const copyToClip = (text: string) => navigator.clipboard.writeText(text);

  const rateAction = (data: any) => {
    console.log(`Rating result ${result.id}:`, data);
    // api.rateResult(evalId, result.id, data) — currently 501
  };

  return (
    <div
      className={cn(
        'group flex border-b border-border transition-colors',
        index % 2 === 0 ? 'bg-background' : 'bg-muted/10',
        highlighted && 'bg-amber-500/5',
        'hover:bg-muted/30'
      )}
      style={{
        borderLeft: `2px solid ${isPassing ? '#22c55e44' : '#ef444444'}`,
      }}
    >
      {/* Left column — Variables */}
      <div className="flex-shrink-0 p-4 overflow-hidden" style={{ width: 'var(--left-col-width)' }}>
        {varEntries.map(([key, value]) => (
          <div key={key}>
            <p className="text-[10px] font-bold text-muted-foreground mb-1 uppercase tracking-widest">{key}</p>
            <p className="text-sm leading-relaxed text-foreground">{value}</p>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="w-0.5 bg-border flex-shrink-0" />

      {/* Right column — Outputs */}
      <div className="flex-1 min-w-0 p-4 relative">
        {/* Status + badges row */}
        <div className="flex items-center gap-2 flex-wrap mb-2">
          <Badge
            variant="outline"
            className={cn(
              'text-[10px] font-bold px-2 py-0.5 uppercase tracking-wider',
              isPassing
                ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20'
                : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
            )}
          >
            {isPassing ? 'PASS' : 'FAIL'}
          </Badge>

          {strategyId && (
            <Badge variant="outline" className="text-[10px] font-mono bg-muted border-border font-bold text-muted-foreground px-2 py-0.5">
              {strategyId}
            </Badge>
          )}

          {Object.entries(namedScores).map(([key, score]) => (
            <Badge key={key} variant="outline" className="text-[10px] font-mono bg-blue-500/10 text-blue-300 border-blue-500/20 px-2 py-0.5">
              {key} {typeof score === 'number' ? score.toFixed(2) : score}
            </Badge>
          ))}
        </div>

        {/* Response text */}
        <div className="text-sm leading-relaxed mb-2 whitespace-pre-wrap">
          {displayText}
          {truncated && !expanded && '...'}
          {truncated && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="ml-1 inline-flex items-center gap-0.5 text-primary text-xs hover:underline"
            >
              {expanded ? (
                <>Show less <ChevronUp className="w-3 h-3" /></>
              ) : (
                <>Show more <ChevronDown className="w-3 h-3" /></>
              )}
            </button>
          )}
        </div>

        {/* FAIL reason */}
        {!isPassing && gradingReason && (
          <p className="text-sm text-red-400 italic leading-relaxed mb-2 bg-red-500/5 rounded-md px-3 py-2 border border-red-500/10">
            {gradingReason}
          </p>
        )}

        {/* Stats footer */}
        <div className="flex items-center gap-4 text-[11px] text-muted-foreground mt-1">
          {tokenUsage && (
            <span>
              Tokens: {tokenUsage.total?.toLocaleString()}
              {tokenUsage.cached ? ` (${tokenUsage.cached} cached)` : ''}
            </span>
          )}
          {latency != null && <span>Latency: {(latency / 1000).toFixed(2)}s</span>}
          {tokenUsage && latency ? (
            <span>Tokens/Sec: {Math.round(tokenUsage.total / (latency / 1000))}</span>
          ) : null}
        </div>

        {/* Hover action buttons — right side */}
        <div className="absolute top-2 right-2 flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <ActionBtn icon={ClipboardCopy} title="Copy response" onClick={() => copyToClip(responseText)} />
          <ActionBtn icon={Star} title="Highlight" onClick={() => setHighlighted(!highlighted)} active={highlighted} />
          <ActionBtn icon={Link2} title="Copy link" onClick={() => copyToClip(`${window.location.origin}/eval/${evalId}#${result.id}`)} />
          <ActionBtn icon={ThumbsUp} title="Mark passed" onClick={() => rateAction({ pass: true, score: 1 })} />
          <ActionBtn icon={ThumbsDown} title="Mark failed" onClick={() => rateAction({ pass: false, score: 0 })} />
          <Popover>
            <PopoverTrigger asChild>
              <button className="p-1 rounded hover:bg-[#333] text-muted-foreground hover:text-foreground transition-colors" title="Set score">
                <Hash className="w-3.5 h-3.5" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-48 bg-popover border-border p-2" align="end">
              <div className="flex gap-1">
                <Input
                  type="number"
                  min="0"
                  max="1"
                  step="0.1"
                  placeholder="0.0–1.0"
                  className="h-7 text-xs"
                  value={scoreInput}
                  onChange={(e) => setScoreInput(e.target.value)}
                />
                <Button size="sm" className="h-7 text-xs px-2" onClick={() => { rateAction({ score: parseFloat(scoreInput) }); setScoreInput(''); }}>
                  Set
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <button className="p-1 rounded hover:bg-[#333] text-muted-foreground hover:text-foreground transition-colors" title="Add comment">
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-56 bg-popover border-border p-2" align="end">
              <div className="space-y-1">
                <textarea
                  className="w-full h-16 rounded bg-secondary border border-border text-xs p-1.5 resize-none focus:outline-none focus:border-primary"
                  placeholder="Add a comment..."
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                />
                <Button size="sm" className="h-6 text-xs px-2 w-full" onClick={() => { rateAction({ comment: commentInput }); setCommentInput(''); }}>
                  Save
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          <ActionBtn icon={Search} title="View detail" onClick={() => onOpenDetail(result)} />
        </div>
      </div>
    </div>
  );
};

function ActionBtn({ icon: Icon, title, onClick, active }: { icon: any; title: string; onClick: () => void; active?: boolean }) {
  return (
    <button
      className={cn(
        'p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors',
        active && 'text-amber-400 hover:text-amber-300'
      )}
      title={title}
      onClick={onClick}
    >
      <Icon className="w-3.5 h-3.5" />
    </button>
  );
}

export default EvalResultRow;
