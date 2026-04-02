import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowUpDown } from 'lucide-react';
import { useEvalsStore } from '@/store/useEvalsStore';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { EvalSummary } from '@/lib/api';

interface AllEvalsTableProps {
  data: EvalSummary[];
}

const AllEvalsTable = ({ data }: AllEvalsTableProps) => {
  const { selectedIds, toggleSelect, selectAll, visibleColumns } = useEvalsStore();

  const isAllSelected =
    data.length > 0 && data.every((item) => selectedIds.includes(item.id));

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      selectAll(data.map((item) => item.id));
    } else {
      selectAll([]);
    }
  };

  const getPassRateColor = (rate: number) => {
    if (rate >= 75) return 'text-green-500';
    if (rate >= 50) return 'text-orange-500';
    return 'text-red-500';
  };

  const isVisible = (colId: string) => visibleColumns.includes(colId);

  return (
    <div className="rounded-md border border-border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-border bg-muted/30">
            <TableHead className="w-[50px]">
              <Checkbox
                checked={isAllSelected}
                onCheckedChange={(checked) => handleSelectAll(!!checked)}
              />
            </TableHead>
            
            {isVisible('ID') && (
              <TableHead className="font-semibold">
                <div className="flex items-center space-x-2">
                  <span>ID</span>
                  <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
                </div>
              </TableHead>
            )}
            
            {isVisible('Created') && (
              <TableHead className="font-semibold text-right">
                <div className="flex items-center justify-end space-x-2">
                  <span>Created</span>
                  <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
                </div>
              </TableHead>
            )}
            
            
            {isVisible('Description') && (
              <TableHead className="font-semibold">Description</TableHead>
            )}
            
            {isVisible('Pass Rate') && (
              <TableHead className="font-semibold text-right">Pass Rate</TableHead>
            )}
            
            {isVisible('# Tests') && (
              <TableHead className="font-semibold text-right"># Tests</TableHead>
            )}
          </TableRow>
        </TableHeader>
        
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell 
                colSpan={visibleColumns.length + 1} 
                className="h-24 text-center text-muted-foreground"
              >
                No results found
              </TableCell>
            </TableRow>
          ) : (
            data.map((item) => {
              const stats = item.results.stats;
              const total = stats.successes + stats.failures + stats.errors;
              const passRate = total > 0 ? (stats.successes / total) * 100 : 0;
              
              return (
                <TableRow 
                  key={item.id}
                  className="hover:bg-muted/30 border-border transition-colors cursor-pointer group"
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selectedIds.includes(item.id)}
                      onCheckedChange={() => toggleSelect(item.id)}
                    />
                  </TableCell>
                  
                  {isVisible('ID') && (
                    <TableCell className="font-medium max-w-[200px]">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link 
                              to={`/eval/${item.id}`}
                              className="block truncate text-primary hover:underline"
                            >
                              {item.id}
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent className="bg-popover border-border p-3 shadow-xl max-w-xs animate-in fade-in zoom-in duration-200">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-4">
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Evaluation ID</p>
                                <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", item.is_redteam ? "bg-red-500/10 text-red-500 border-red-500/20" : "bg-blue-500/10 text-blue-500 border-blue-500/20")}>
                                  {item.is_redteam ? 'RED TEAM' : 'STANDARD'}
                                </span>
                              </div>
                              <p className="text-xs font-mono font-bold text-foreground break-all">{item.id}</p>
                              {item.config.description && (
                                <div className="pt-2 border-t border-border">
                                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Description</p>
                                  <p className="text-[11px] leading-relaxed text-foreground/80">{item.config.description}</p>
                                </div>
                              )}
                              <div className="pt-2 border-t border-border grid grid-cols-2 gap-2">
                                <div>
                                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Successes</p>
                                  <p className="text-xs font-bold text-green-500">{stats.successes}</p>
                                </div>
                                <div>
                                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Failures</p>
                                  <p className="text-xs font-bold text-red-500">{stats.failures}</p>
                                </div>
                              </div>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                  )}
                  
                  {isVisible('Created') && (
                    <TableCell className="text-right text-muted-foreground whitespace-nowrap">
                      {format(new Date(item.createdAt), 'MMMM d, yyyy \u0027at\u0027 hh:mm a')}
                    </TableCell>
                  )}
                  
                  
                  {isVisible('Description') && (
                    <TableCell className="max-w-[300px] truncate">
                      {item.config.description || '-'}
                    </TableCell>
                  )}
                  
                  {isVisible('Pass Rate') && (
                    <TableCell className={cn("text-right font-semibold", getPassRateColor(passRate))}>
                      {passRate.toFixed(2)}%
                    </TableCell>
                  )}
                  
                  {isVisible('# Tests') && (
                    <TableCell className="text-right font-mono">
                      {item.numTests || total}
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

export default AllEvalsTable;
