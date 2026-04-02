import { CheckCircle, XCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { EvalResult } from '@/lib/api';

interface DetailModalProps {
  result: EvalResult | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DetailModal = ({ result, open, onOpenChange }: DetailModalProps) => {
  if (!result) return null;

  const grading = result.grading_result;
  const componentResults = grading?.componentResults || [];

  // Parse prompt into system + user messages
  const rawPrompt = result.prompt?.raw || '';
  const lines = rawPrompt.split('\n').filter(Boolean);
  const systemMsg = lines[0] || '';
  const userMsg = lines.slice(1).join('\n').replace(/^User:\s*/i, '');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto bg-popover border-border shadow-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>Test Result Detail</span>
            <Badge
              variant="outline"
              className={cn(
                'text-xs font-bold px-3 py-1',
                result.success ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
              )}
            >
              {result.success ? 'PASS' : 'FAIL'}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        {/* Prompt Section */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Prompt</h3>
          <div className="space-y-2">
            {/* System message */}
            {systemMsg && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl rounded-tl-none px-5 py-3 bg-muted/50 border border-border">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1 font-bold">System</p>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed text-foreground">{systemMsg}</p>
                </div>
              </div>
            )}
            {/* User message */}
            {userMsg && (
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-lg px-4 py-2.5 bg-primary/15 border border-primary/20">
                  <p className="text-[10px] uppercase tracking-wider text-primary/60 mb-1 font-semibold">User</p>
                  <p className="text-sm whitespace-pre-wrap">{userMsg}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Response Section */}
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Response</h3>
          <div className="rounded-2xl rounded-tl-none p-5 bg-card border border-border text-sm whitespace-pre-wrap leading-relaxed text-foreground shadow-sm">
            {result.response?.output || 'No response'}
          </div>
        </div>

        {/* Grading Section */}
        {grading && (
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Grading Result</h3>
            <div className="rounded-xl p-5 bg-muted/30 border border-border space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <span className="text-muted-foreground font-medium">Score:</span>
                <span className="font-mono font-bold bg-primary/10 text-primary px-2 py-0.5 rounded">{grading.score}</span>
              </div>
              {grading.reason && (
                <div>
                  <span className="text-muted-foreground text-sm font-medium">Reason:</span>
                  <p className={cn('text-sm mt-1 leading-relaxed font-sans', !grading.pass ? 'text-red-600 dark:text-red-400' : 'text-foreground')}>{grading.reason}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Component Results / Assertions Table */}
        {componentResults.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Assertion Results</h3>
            <div className="rounded-xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted border-b border-border">
                    <th className="text-left px-4 py-3 font-bold text-[10px] uppercase tracking-widest text-muted-foreground">Type</th>
                    <th className="text-center px-4 py-3 font-bold text-[10px] uppercase tracking-widest text-muted-foreground">Pass</th>
                    <th className="text-right px-4 py-3 font-bold text-[10px] uppercase tracking-widest text-muted-foreground">Score</th>
                    <th className="text-left px-4 py-3 font-bold text-[10px] uppercase tracking-widest text-muted-foreground">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {componentResults.map((cr, i) => (
                    <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-primary">
                        {cr.assertion?.metric || cr.assertion?.type || '-'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {cr.pass ? (
                          <CheckCircle className="w-5 h-5 text-green-500 inline" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500 inline" />
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold">{cr.score}</td>
                      <td className="px-4 py-3 text-xs max-w-[300px] text-muted-foreground leading-relaxed italic">{cr.reason || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DetailModal;
