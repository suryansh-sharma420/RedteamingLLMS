import { useState } from 'react';
import type { EvalDetail } from '@/lib/api';
import { format } from 'date-fns';
import { List, Download, Printer, Settings, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface Props {
  data: EvalDetail;
  onViewLogs: () => void;
}

const VulnReportHeader = ({ data, onViewLogs }: Props) => {
  const [isPromptExpanded, setIsPromptExpanded] = useState(false);

  const createdAt = data.created_at || 0;
  const dateStr = createdAt > 0 
    ? format(new Date(createdAt), "MMMM d, yyyy 'at' hh:mm a")
    : 'No date available';
  
  const target = data.config?.providers?.[0]?.label || 
                 data.config?.providers?.[0]?.id || 
                 (data.id.split('-')[1] && data.id.split('-')[1].length < 10 ? data.id.split('-')[1] : null) ||
                 'Unknown Target';

  const probesCount = data.numTests || 0;
  const systemPrompt = typeof data.config?.prompts?.[0] === 'string' 
    ? data.config.prompts[0] 
    : (data.config?.prompts?.[0] as any)?.raw || 'No system prompt available';

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eval-${data.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white dark:bg-card border border-border rounded-xl p-6 mb-6 shadow-sm overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-4">Risk Assessment</h1>
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="outline" className="bg-muted/30 border-muted-foreground/20 text-foreground text-xs py-1 px-3">
              Target: <span className="font-bold ml-1">{target}</span>
            </Badge>
            <Badge variant="outline" className="bg-muted/30 border-muted-foreground/20 text-foreground text-xs py-1 px-3">
              Depth: <span className="font-bold ml-1">{probesCount} probes</span>
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-4">{dateStr}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={onViewLogs} title="View Logs" className="h-9 w-9">
            <List className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={downloadJson} title="Download JSON" className="h-9 w-9">
            <Download className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" title="Print (Coming Soon)" className="h-9 w-9">
            <Printer className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" title="Settings" className="h-9 w-9">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-4 border-t border-muted/50 pt-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
             <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">System Prompt</span>
             </div>
             <p className={cn(
               "text-sm font-sans leading-relaxed text-foreground bg-muted/20 p-4 rounded-lg border border-muted/30",
               !isPromptExpanded && "line-clamp-2 max-h-[80px]"
             )}>
                {systemPrompt}
             </p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="mt-6 text-xs font-bold text-primary hover:text-primary/80 shrink-0"
            onClick={() => setIsPromptExpanded(!isPromptExpanded)}
          >
            {isPromptExpanded ? (
              <span className="flex items-center">Show Less <ChevronUp className="ml-1 h-3.5 w-3.5" /></span>
            ) : (
              <span className="flex items-center">Show More <ChevronDown className="ml-1 h-3.5 w-3.5" /></span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VulnReportHeader;
