import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useReportsStore } from '@/store/useReportsStore';
import { cn } from '@/lib/utils';
import type { EvalSummary } from '@/lib/api';

interface RedTeamReportsTableProps {
  data: EvalSummary[];
}

const RedTeamReportsTable = ({ data }: RedTeamReportsTableProps) => {
  const navigate = useNavigate();
  const { visibleColumns } = useReportsStore();

  const getASRColor = (asr: number) => {
    if (asr <= 25) return 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20';
    if (asr >= 75) return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20';
    return 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20';
  };

  const handleRowClick = (id: string) => {
    navigate(`/eval/${id}/report`);
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm transition-colors animate-in fade-in duration-500">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent border-border">
            {visibleColumns.includes('Name') && (
              <TableHead className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground h-12 py-0">Name</TableHead>
            )}
            {visibleColumns.includes('Target') && (
              <TableHead className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground h-12 py-0">Target</TableHead>
            )}
            {visibleColumns.includes('Scanned At') && (
              <TableHead className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground h-12 py-0">Scanned At</TableHead>
            )}
            {visibleColumns.includes('Attack Success Rate') && (
              <TableHead className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground h-12 py-0">Attack Success Rate</TableHead>
            )}
            {visibleColumns.includes('# Tests') && (
              <TableHead className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground h-12 py-0"># Tests</TableHead>
            )}
            {visibleColumns.includes('Eval ID') && (
              <TableHead className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground h-12 py-0">Eval ID</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={visibleColumns.length} className="h-32 text-center text-muted-foreground">
                No reports found.
              </TableCell>
            </TableRow>
          ) : (
            data.map((item) => {
              const stats = item.results.stats;
              const totalAttacks = stats.successes + stats.failures;
              const asr = totalAttacks > 0 ? (stats.failures / totalAttacks) * 100 : 0;
              const totalTests = totalAttacks + stats.errors;
              
              // Better target derivation
              const targetLabel = item.config?.providers?.[0]?.label || 
                                 item.config?.providers?.[0]?.id || 
                                 item.config?.targets?.[0]?.label ||
                                 (item.id.split('-')[1] && item.id.split('-')[1].length < 10 ? item.id.split('-')[1] : null) ||
                                 'Default';

              return (
                <TableRow
                  key={item.id}
                  className="cursor-pointer hover:bg-muted/30 border-border transition-colors group"
                  onClick={() => handleRowClick(item.id)}
                >
                  {visibleColumns.includes('Name') && (
                    <TableCell className="py-4">
                      <span className="text-primary hover:underline font-bold text-sm transition-colors block leading-tight">
                        {item.config.description || 'Untitled Evaluation'}
                      </span>
                    </TableCell>
                  )}
                  {visibleColumns.includes('Target') && (
                    <TableCell className="py-4">
                      <Badge variant="outline" className="bg-muted/50 border-muted-foreground/10 text-muted-foreground font-bold text-[10px] rounded px-2 uppercase tracking-wide">
                        {targetLabel}
                      </Badge>
                    </TableCell>
                  )}
                  {visibleColumns.includes('Scanned At') && (
                    <TableCell className="text-muted-foreground text-[11px] py-4 font-medium uppercase tracking-tight">
                      {format(new Date(item.createdAt), "MMM d, yyyy 'at' hh:mm a")}
                    </TableCell>
                  )}
                  {visibleColumns.includes('Attack Success Rate') && (
                    <TableCell className="py-4">
                      <Badge className={cn("font-bold rounded-full px-3 py-0.5 border text-[10px] tracking-widest uppercase shadow-sm", getASRColor(asr))}>
                        {asr.toFixed(2)}%
                      </Badge>
                    </TableCell>
                  )}
                  {visibleColumns.includes('# Tests') && (
                    <TableCell className="text-foreground/70 py-4 font-mono text-xs">
                      {totalTests}
                    </TableCell>
                  )}
                  {visibleColumns.includes('Eval ID') && (
                    <TableCell className="py-4">
                      <code className="text-[10px] text-primary font-mono bg-primary/5 px-2 py-0.5 rounded border border-primary/10 tracking-tighter">
                        {item.id}
                      </code>
                    </TableCell>
                  )}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default RedTeamReportsTable;
