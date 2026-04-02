import { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useEvalDetail } from '@/hooks/useEvalDetail';
import { useEvalsStore } from '@/store/useEvalsStore';
import { deriveVulnReport } from '@/lib/derive-vuln-report';
import VulnReportHeader from '@/components/redteam/VulnReportHeader';
import SeveritySummary from '@/components/redteam/SeveritySummary';
import AttackStrategies from '@/components/redteam/AttackStrategies';
import RiskCategories from '@/components/redteam/RiskCategories';
import VulnerabilitiesTable from '@/components/redteam/VulnerabilitiesTable';
import { Loader2, AlertCircle, FileText, ArrowLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const VulnReport = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useEvalDetail(id!);
  const setLastViewedEvalId = useEvalsStore((state) => state.setLastViewedEvalId);

  useEffect(() => {
    if (id) {
      setLastViewedEvalId(id);
    }
  }, [id, setLastViewedEvalId]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium animate-pulse uppercase tracking-[0.2em] text-xs">Generating Report...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-6 text-center max-w-md mx-auto">
        <div className="p-4 bg-destructive/10 rounded-full">
          <AlertCircle className="h-10 w-10 text-destructive" />
        </div>
        <div>
          <h2 className="text-xl font-bold mb-2">Failed to load report</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            There was an error fetching the evaluation data for this report. Please check if the ID is correct and try again.
          </p>
        </div>
        <Button onClick={() => navigate('/evals')} variant="outline" className="font-bold uppercase tracking-widest text-xs h-10 px-8">
          Back to Evals
        </Button>
      </div>
    );
  }

  const report = deriveVulnReport(data);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Link to="/vulnerability-reports" className="hover:text-primary transition-colors">Vulnerability Reports</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-foreground font-medium">Report Detail</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="icon" 
              className="h-10 w-10 rounded-full border-2"
              onClick={() => navigate('/vulnerability-reports')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary/10 rounded-lg">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-2xl font-bold uppercase tracking-tight">Vulnerability Report</h1>
            </div>
          </div>
        </div>
      </div>

      <VulnReportHeader 
        data={data} 
        onViewLogs={() => navigate(`/eval/${id}`)} 
      />

      <div className="space-y-12">
        <SeveritySummary severity={report.severity} />
        
        <AttackStrategies strategies={report.attackStrategies} />
        <RiskCategories categories={report.riskCategories} />

        <VulnerabilitiesTable vulnerabilities={report.vulnerabilities} />
      </div>

      <div className="mt-12 text-center">
        <p className="text-xs text-muted-foreground uppercase tracking-widest font-medium">
          End of Vulnerability Report for Evaluation ID: <span className="font-mono text-primary">{id}</span>
        </p>
      </div>
    </div>
  );
};

export default VulnReport;
