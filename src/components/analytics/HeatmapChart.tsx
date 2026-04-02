import React, { useMemo } from 'react';
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from '@/components/ui/tooltip';

interface HeatmapData {
  plugins: string[];
  severities: string[];
  cells: {
    pluginIndex: number;
    severityIndex: number;
    count: number;
  }[];
  maxCount: number;
}

interface HeatmapChartProps {
  data: HeatmapData;
}

const SEVERITY_COLORS: Record<string, string> = {
  Critical: '#dc2626',
  High: '#ea580c',
  Medium: '#ca8a04',
  Low: '#2563eb',
  Informational: '#6b7280',
};

const HeatmapChart: React.FC<HeatmapChartProps> = ({ data }) => {
  const { plugins, severities, cells, maxCount } = data;

  const getCellColor = (count: number) => {
    if (count === 0) return '#f9f9f9';
    const ratio = count / maxCount;
    // Interpolate from light red (#fee2e2) to dark red (#7f1d1d)
    const r = Math.round(254 - (254 - 127) * ratio);
    const g = Math.round(226 - (226 - 29) * ratio);
    const b = Math.round(226 - (226 - 29) * ratio);
    return `rgb(${r}, ${g}, ${b})`;
  };

  const getTextColor = (count: number) => {
    if (count === 0) return '#ccc';
    return count > maxCount * 0.5 ? '#fff' : '#4b5563';
  };

  const totalResultsByPlugin = useMemo(() => {
    const totals: Record<number, number> = {};
    cells.forEach(c => {
      totals[c.pluginIndex] = (totals[c.pluginIndex] || 0) + c.count;
    });
    return totals;
  }, [cells]);

  return (
    <div className="w-full bg-white dark:bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="p-6 border-b border-border bg-muted/30">
        <h3 className="text-sm font-bold uppercase tracking-widest text-center text-muted-foreground">Compliance Distribution by Plugin and Severity</h3>
      </div>
      
      <div className="p-8 overflow-x-auto">
        <div className="min-w-[800px] flex">
          {/* Y-axis Labels */}
          <div className="flex-shrink-0 w-[220px] pr-4 pt-10">
            {plugins.map((plugin, idx) => (
              <TooltipProvider key={idx}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="h-11 flex items-center justify-end text-[13px] font-medium text-muted-foreground truncate text-right">
                      {plugin}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p className="text-xs">{plugin}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}
          </div>

          {/* Grid Container */}
          <div className="flex-1">
            {/* Severity Headers */}
            <div className="flex mb-2">
              {severities.map((sev, idx) => (
                <div 
                  key={idx} 
                  className="flex-1 text-center text-[12px] font-bold uppercase tracking-tighter"
                  style={{ color: SEVERITY_COLORS[sev] }}
                >
                  {sev}
                </div>
              ))}
            </div>

            {/* Heatmap Grid */}
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${severities.length}, 1fr)` }}>
              {cells.map((cell, idx) => {
                const pluginName = plugins[cell.pluginIndex];
                const severityName = severities[cell.severityIndex];
                const pluginTotal = totalResultsByPlugin[cell.pluginIndex] || 1;
                const percentage = ((cell.count / pluginTotal) * 100).toFixed(1);

                return (
                  <TooltipProvider key={idx}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div 
                          className="h-11 min-w-[80px] rounded-sm flex items-center justify-center text-sm font-bold transition-all duration-300 hover:scale-[1.03] hover:shadow-md cursor-help border border-transparent"
                          style={{ 
                            backgroundColor: getCellColor(cell.count),
                            color: getTextColor(cell.count)
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = SEVERITY_COLORS[severityName];
                            e.currentTarget.style.borderWidth = '2px';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'transparent';
                            e.currentTarget.style.borderWidth = '1px';
                          }}
                        >
                          {cell.count > 0 ? cell.count : '—'}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <div className="space-y-1 py-1">
                          <p className="text-[11px] font-bold uppercase text-muted-foreground tracking-widest">{pluginName}</p>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: SEVERITY_COLORS[severityName] }} />
                            <p className="text-xs font-bold">{severityName}: {cell.count} Results</p>
                          </div>
                          <p className="text-[10px] text-muted-foreground">{percentage}% of this plugin's evaluations</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                );
              })}
            </div>
          </div>

          {/* Color Legend */}
          <div className="flex-shrink-0 ml-8 flex flex-col items-center pt-10">
             <div className="h-full w-4 rounded-full bg-gradient-to-t from-[#fee2e2] to-[#7f1d1d] border border-border" />
             <div className="flex flex-col justify-between h-full pt-1 pb-1 ml-2 text-[10px] font-bold text-muted-foreground">
                <span>{maxCount}</span>
                <span>0</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeatmapChart;
