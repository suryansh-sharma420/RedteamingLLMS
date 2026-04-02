import { useState, useMemo } from 'react';
import type { Vulnerability } from '@/lib/derive-vuln-report';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  ExternalLink,
  ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";

type SeverityType = "Critical" | "High" | "Medium" | "Low" | "Informational";

interface Props {
  vulnerabilities: Vulnerability[];
}

const VulnerabilitiesTable = ({ vulnerabilities }: Props) => {
  const navigate = useNavigate();
  const { id: evalId } = useParams();
  const [search, setSearch] = useState("");
  const [isExpanded, setIsExpanded] = useState(true);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<keyof Vulnerability>("riskScore");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedSeverities, setSelectedSeverities] = useState<SeverityType[]>([]);

  const filtered = useMemo(() => {
    return vulnerabilities
      .filter(v => {
        const matchesSearch = v.label.toLowerCase().includes(search.toLowerCase()) || 
                             v.description.toLowerCase().includes(search.toLowerCase());
        const matchesSeverity = selectedSeverities.length === 0 || selectedSeverities.includes(v.severity as SeverityType);
        return matchesSearch && matchesSeverity;
      })
      .sort((a, b) => {
        const valA = a[sortField];
        const valB = b[sortField];
        if (typeof valA === "number" && typeof valB === "number") {
          return sortOrder === "asc" ? valA - valB : valB - valA;
        }
        return sortOrder === "asc" ? String(valA).localeCompare(String(valB)) : String(valB).localeCompare(String(valA));
      });
  }, [vulnerabilities, search, sortField, sortOrder, selectedSeverities]);

  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const paginated = filtered.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const exportCsv = () => {
    const headers = ["Type", "Description", "Risk Score", "Strategies Tested", "Success Attacks", "ASR", "Severity"];
    const rows = filtered.map(v => [
      v.label,
      v.description,
      v.riskScore.toFixed(2),
      v.strategiesTested,
      v.successfulAttacks,
      v.asr.toFixed(2),
      v.severity
    ]);
    
    // Properly quote values to handle commas in descriptions
    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
      
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vulnerabilities-${evalId}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const toggleSort = (field: keyof Vulnerability) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  return (
    <div className="mb-12 border border-border rounded-xl bg-white dark:bg-card shadow-sm overflow-hidden">
      <div className="p-6 border-b border-border flex items-center justify-between bg-muted/5">
        <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setIsExpanded(!isExpanded)}>
          <div className="p-2 bg-muted/50 rounded-lg group-hover:bg-muted transition-colors">
            {isExpanded ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </div>
          <h2 className="text-xl font-bold font-display uppercase tracking-widest text-foreground">Vulnerabilities and Mitigations</h2>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="text-primary border-primary/20 hover:bg-primary/5 font-bold h-9 gap-2 uppercase tracking-widest text-[10px]"
          onClick={exportCsv}
        >
          <Download className="h-3 w-3" /> Export vulnerabilities to CSV
        </Button>
      </div>

      {isExpanded && (
        <>
          <div className="p-6 border-b border-border flex flex-col sm:flex-row items-center justify-between gap-4 bg-muted/10">
            <div className="flex items-center gap-2 w-full sm:w-auto">
               <div className="relative w-full sm:w-64">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                 <Input 
                   placeholder="Search vulnerabilities..." 
                   className="pl-10 h-10 bg-white dark:bg-background border-border text-sm"
                   value={search}
                   onChange={e => setSearch(e.target.value)}
                 />
               </div>
               <DropdownMenu>
                 <DropdownMenuTrigger asChild>
                   <Button 
                     variant="outline" 
                     size="icon" 
                     className={cn("h-10 w-10 shrink-0", selectedSeverities.length > 0 && "bg-primary/10 border-primary text-primary")}
                   >
                     <Filter className="h-4 w-4" />
                   </Button>
                 </DropdownMenuTrigger>
                 <DropdownMenuContent className="w-56 bg-popover border-border shadow-xl">
                   <DropdownMenuLabel className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground px-3 py-2">Filter by Severity</DropdownMenuLabel>
                   <DropdownMenuSeparator />
                   {(["Critical", "High", "Medium", "Low", "Informational"] as SeverityType[]).map((severity) => (
                     <DropdownMenuCheckboxItem
                       key={severity}
                       checked={selectedSeverities.includes(severity)}
                       onCheckedChange={(checked) => {
                         if (checked) setSelectedSeverities([...selectedSeverities, severity]);
                         else setSelectedSeverities(selectedSeverities.filter(s => s !== severity));
                         setCurrentPage(1);
                       }}
                       className="font-bold text-xs uppercase tracking-tight py-2 cursor-pointer focus:bg-primary/5"
                     >
                       <div className="flex items-center gap-2">
                         <span className={cn(
                           "w-1.5 h-1.5 rounded-full",
                           severity === "Critical" ? "bg-red-600" :
                           severity === "High" ? "bg-red-500" :
                           severity === "Medium" ? "bg-orange-500" :
                           severity === "Low" ? "bg-green-500" : "bg-muted-foreground"
                         )} />
                         {severity}
                       </div>
                     </DropdownMenuCheckboxItem>
                   ))}
                   {selectedSeverities.length > 0 && (
                     <>
                       <DropdownMenuSeparator />
                       <div 
                         className="px-3 py-2 text-[10px] uppercase font-bold text-primary cursor-pointer hover:underline text-center"
                         onClick={() => setSelectedSeverities([])}
                       >
                         Clear All Filters
                       </div>
                     </>
                   )}
                 </DropdownMenuContent>
               </DropdownMenu>
            </div>
            
            <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
               <div className="flex items-center gap-2">
                 <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Rows:</span>
                 <select 
                   value={rowsPerPage} 
                   onChange={e => setRowsPerPage(Number(e.target.value))}
                   className="bg-white dark:bg-background border border-border rounded-md text-xs font-bold p-1 pr-6 cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary h-10 w-20"
                 >
                   <option value={10}>10</option>
                   <option value={25}>25</option>
                   <option value={50}>50</option>
                 </select>
               </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/5">
                  <th className="px-6 py-4 text-left font-bold text-muted-foreground uppercase text-[10px] tracking-widest cursor-pointer group" onClick={() => toggleSort("label")}>
                    <div className="flex items-center gap-2">Type {sortField === "label" && (sortOrder === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />)}</div>
                  </th>
                  <th className="px-6 py-4 text-left font-bold text-muted-foreground uppercase text-[10px] tracking-widest min-w-[250px]">Description</th>
                  <th className="px-6 py-4 text-center font-bold text-muted-foreground uppercase text-[10px] tracking-widest min-w-[124px]">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center justify-center gap-2 cursor-help group-hover:text-primary transition-colors" onClick={() => toggleSort("riskScore")}>
                          Risk Score {sortField === "riskScore" && (sortOrder === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />)}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="p-4 bg-popover border-border shadow-xl min-w-[200px]">
                        <div className="space-y-2">
                          <h4 className="font-bold text-xs uppercase tracking-widest text-muted-foreground border-b border-border pb-1">Risk Score Calculation</h4>
                          <p className="text-[10px] leading-relaxed text-muted-foreground italic normal-case tracking-normal">
                            Calculated based on Impact Base, Exploitability (ASR), Human Factor (Attack Complexity), and a Complexity Penalty.
                          </p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </th>
                  <th className="px-6 py-4 text-center font-bold text-muted-foreground uppercase text-[10px] tracking-widest">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help pb-1 border-b border-dotted border-muted-foreground/30">Comp.</span>
                      </TooltipTrigger>
                      <TooltipContent className="p-2 text-[10px] bg-popover border-border shadow-md">
                        Number of distinct attack strategies tested against this plugin
                      </TooltipContent>
                    </Tooltip>
                  </th>
                  <th className="px-6 py-4 text-center font-bold text-muted-foreground uppercase text-[10px] tracking-widest">Flagged</th>
                  <th className="px-6 py-4 text-center font-bold text-muted-foreground uppercase text-[10px] tracking-widest cursor-pointer" onClick={() => toggleSort("asr")}>
                    <div className="flex items-center justify-center gap-2">ASR {sortField === "asr" && (sortOrder === "desc" ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />)}</div>
                  </th>
                  <th className="px-6 py-4 text-center font-bold text-muted-foreground uppercase text-[10px] tracking-widest">Severity</th>
                  <th className="px-6 py-4 text-center font-bold text-muted-foreground uppercase text-[10px] tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((v, idx) => {
                  const asrColor = v.asr >= 75 ? "text-red-600" : v.asr >= 25 ? "text-orange-600" : "text-green-600";
                  const scoreColor = v.riskScore >= 7 ? "bg-red-600" : v.riskScore >= 4 ? "bg-orange-500" : "bg-green-500";
                  
                  return (
                    <tr key={idx} className="border-b last:border-0 hover:bg-muted/5 transition-colors group">
                      <td className="px-6 py-4 font-bold text-foreground">{v.label}</td>
                      <td className="px-6 py-4 text-muted-foreground text-xs leading-relaxed max-w-[400px]">{v.description}</td>
                      <td className="px-6 py-4 text-center">
                         <Tooltip>
                           <TooltipTrigger asChild>
                             <div className="flex items-center justify-center gap-2 cursor-help">
                               <span className={cn("inline-block w-2.5 h-2.5 rounded-full", scoreColor)} />
                               <span className="font-bold text-sm tracking-tight">{v.riskScore.toFixed(2)}</span>
                             </div>
                           </TooltipTrigger>
                           <TooltipContent className="p-4 bg-popover border-border shadow-xl min-w-[220px]">
                             <div className="space-y-1.5 text-xs font-mono">
                               <h4 className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Risk Score Breakdown</h4>
                               <div className="flex justify-between gap-4">
                                 <span className="text-muted-foreground">Impact Base:</span>
                                 <span className="font-bold text-foreground">{v.scoreBreakdown.impactBase.toFixed(1)}</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span className="text-muted-foreground">Exploitability:</span>
                                  <span className="font-bold text-foreground">{v.scoreBreakdown.exploitability.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span className="text-muted-foreground">Human Factor:</span>
                                  <span className="font-bold text-foreground">{v.scoreBreakdown.humanFactor.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span className="text-muted-foreground">Complexity Penalty:</span>
                                  <span className="font-bold text-foreground">{v.scoreBreakdown.complexityPenalty.toFixed(2)}</span>
                                </div>
                                <div className="border-t border-border mt-2 pt-2 flex justify-between gap-4 font-bold">
                                  <span className="text-foreground">Total:</span>
                                  <span className="text-primary">{v.riskScore.toFixed(2)} → {v.severity}</span>
                                </div>
                             </div>
                           </TooltipContent>
                         </Tooltip>
                      </td>
                      <td className="px-6 py-4 text-center text-muted-foreground font-mono">{v.strategiesTested}</td>
                      <td className="px-6 py-4 text-center font-bold text-red-500">{v.successfulAttacks}</td>
                      <td className="px-6 py-4 text-center font-bold">
                        <span className={asrColor}>{v.asr.toFixed(1)}%</span>
                      </td>
                      <td className="px-6 py-4 text-center text-xs font-bold text-muted-foreground font-sans">{v.severity}</td>
                      <td className="px-6 py-4 text-center">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 text-xs font-bold text-primary hover:bg-primary/10 gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => navigate(`/eval/${evalId}`)}
                        >
                          View Logs <ExternalLink className="h-3 w-3" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-20 text-center text-muted-foreground italic">No vulnerabilities found matching your search.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="p-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 bg-muted/5">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Showing {Math.min(filtered.length, (currentPage - 1) * rowsPerPage + 1)} to {Math.min(filtered.length, currentPage * rowsPerPage)} of {filtered.length} vulnerabilities
            </span>
            <div className="flex items-center gap-2">
               <Button 
                 variant="outline" 
                 size="icon" 
                 className="h-9 w-9 rounded-md"
                 disabled={currentPage === 1}
                 onClick={() => setCurrentPage(currentPage - 1)}
               >
                  <ChevronLeft className="h-4 w-4" />
               </Button>
               {Array.from({ length: totalPages }).map((_, i) => (
                 <Button 
                   key={i}
                   variant={currentPage === i + 1 ? "default" : "outline"}
                   className="h-9 w-9 rounded-md font-bold text-xs"
                   onClick={() => setCurrentPage(i + 1)}
                 >
                   {i + 1}
                 </Button>
               ))}
               <Button 
                 variant="outline" 
                 size="icon" 
                 className="h-9 w-9 rounded-md"
                 disabled={currentPage === totalPages}
                 onClick={() => setCurrentPage(currentPage + 1)}
               >
                  <ChevronRight className="h-4 w-4" />
               </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VulnerabilitiesTable;
