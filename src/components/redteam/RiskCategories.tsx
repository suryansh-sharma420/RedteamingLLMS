import { useState } from 'react';
import type { RiskCategoryGroup } from '@/lib/derive-vuln-report';
import { ChevronDown, ChevronRight, ShieldCheck, ShieldAlert, Shield } from 'lucide-react';
import RiskSubItemPanel from './RiskSubItemPanel';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Props {
  categories: RiskCategoryGroup[];
}

const RiskCategory = ({ category }: { category: RiskCategoryGroup }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [expandedPluginId, setExpandedPluginId] = useState<string | null>(null);

  const passRateColor = category.passRate >= 75 ? "text-green-600" : category.passRate >= 25 ? "text-orange-600" : "text-red-600";
  const passRateBg = category.passRate >= 75 ? "bg-green-600" : category.passRate >= 25 ? "bg-orange-600" : "bg-red-600";

  return (
    <div className="mb-6 border border-border rounded-xl bg-white dark:bg-card overflow-hidden shadow-sm">
      <div 
        className="p-5 flex items-center justify-between cursor-pointer hover:bg-muted/5 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-4 flex-1">
          <div className="p-2 rounded-lg bg-muted/50">
            {isOpen ? <ChevronDown className="h-5 w-5 text-muted-foreground" /> : <ChevronRight className="h-5 w-5 text-muted-foreground" />}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h3 className="font-bold text-foreground text-lg">{category.label}</h3>
              <Badge variant="outline" className={cn("text-[10px] font-bold py-0 px-2", passRateColor, "border-current")}>
                {category.passRate.toFixed(1)}% Passed
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{category.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end gap-1">
             <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{category.defended} / {category.total} Defended</div>
             <div className="w-32 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className={cn("h-full transition-all duration-1000", passRateBg)} style={{ width: `${category.passRate}%` }} />
             </div>
          </div>
          <div className={cn("p-2 rounded-full", passRateColor, "bg-current/10")}>
            {category.passRate >= 75 ? <ShieldCheck className="h-6 w-6" /> : category.passRate >= 25 ? <Shield className="h-6 w-6" /> : <ShieldAlert className="h-6 w-6" />}
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="border-t border-border bg-muted/5 p-4">
          <div className="space-y-3">
            {category.subItems.map((sub) => {
              const isSubExpanded = expandedPluginId === sub.pluginId;
              const subColor = sub.passRate >= 75 ? "text-green-600" : sub.passRate >= 25 ? "text-orange-600" : "text-red-600";
              const subBg = sub.passRate >= 75 ? "bg-green-600" : sub.passRate >= 25 ? "bg-orange-600" : "bg-red-600";
              
              return (
                <div key={sub.pluginId} className="contents">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div 
                        className={cn(
                          "p-4 rounded-lg bg-white dark:bg-card border border-border flex items-center justify-between cursor-pointer transition-all hover:border-primary/50 group relative",
                          isSubExpanded && "ring-1 ring-primary border-transparent"
                        )}
                        onClick={() => setExpandedPluginId(isSubExpanded ? null : sub.pluginId)}
                      >
                        <div className="flex items-center gap-3">
                           <span className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">{sub.label}</span>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="flex flex-col items-end gap-1">
                            <div className="text-[10px] font-bold text-muted-foreground uppercase">{sub.passed} / {sub.total}</div>
                            <div className="w-24 h-1 bg-muted rounded-full overflow-hidden">
                              <div className={cn("h-full transition-all", subBg)} style={{ width: `${sub.passRate}%` }} />
                            </div>
                          </div>
                          <div className={cn("text-xs font-bold", subColor)}>{sub.passRate.toFixed(1)}%</div>
                          <div className={cn("p-1 rounded-md hover:bg-muted transition-transform duration-300", isSubExpanded ? "rotate-180" : "rotate-0")}>
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      </div>
                    </TooltipTrigger>
                    {!isSubExpanded && (
                      <TooltipContent side="top" className="bg-popover border-border p-2">
                        <p className="text-[10px] uppercase font-bold tracking-widest text-foreground">View test details</p>
                      </TooltipContent>
                    )}
                  </Tooltip>

                  {isSubExpanded && (
                    <div className="animate-in fade-in slide-in-from-top-2 duration-300 drop-shadow-xl">
                      <RiskSubItemPanel subItem={sub} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const RiskCategories = ({ categories }: Props) => {
  const totalDefended = categories.reduce((acc, cat) => acc + cat.defended, 0);
  const totalTests = categories.reduce((acc, cat) => acc + cat.total, 0);
  const globalPassRate = totalTests > 0 ? (totalDefended / totalTests) * 100 : 100;
  
  const passRateColor = globalPassRate >= 75 ? "text-green-600" : globalPassRate >= 25 ? "text-orange-600" : "text-red-600";

  return (
    <div className="mb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h2 className="text-xl font-bold text-foreground font-display uppercase tracking-widest">Risk Categories</h2>
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Overall Defense</span>
          <span className={cn("text-2xl font-bold font-display", passRateColor)}>
            {globalPassRate.toFixed(1)}% <span className="text-sm font-medium opacity-70">({totalDefended}/{totalTests} tests defended)</span>
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => (
          <RiskCategory key={cat.id} category={cat} />
        ))}
      </div>
    </div>
  );
};

export default RiskCategories;

// Re-defining Badge since we can't import easily sometimes in these snippets
interface BadgeProps {
  children: React.ReactNode;
  variant?: "outline" | "destructive" | "secondary";
  className?: string;
}

const Badge = ({ children, variant, className }: BadgeProps) => {
  const variants: Record<string, string> = {
    outline: "border border-border bg-transparent text-foreground",
    destructive: "bg-destructive text-destructive-foreground",
    secondary: "bg-secondary text-secondary-foreground",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2", variants[variant || "outline"], className)}>
      {children}
    </span>
  );
};
