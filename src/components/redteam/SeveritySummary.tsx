import { cn } from '@/lib/utils';

interface SeveritySummaryProps {
  severity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    informational: number;
  };
}

const SeveritySummary = ({ severity }: SeveritySummaryProps) => {
  const allZero = Object.values(severity).every(count => count === 0);

  const cards = [
    { label: 'Critical', count: severity.critical, color: 'border-l-red-600 bg-red-50/50 dark:bg-red-950/20 text-red-600' },
    { label: 'High', count: severity.high, color: 'border-l-red-500 bg-red-50/50 dark:bg-red-950/20 text-red-500' },
    { label: 'Medium', count: severity.medium, color: 'border-l-orange-500 bg-orange-50/50 dark:bg-orange-950/20 text-orange-500' },
    { label: 'Low', count: severity.low, color: 'border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20 text-blue-500' },
    { label: 'Informational', count: severity.informational, color: 'border-l-blue-400 bg-blue-50/50 dark:bg-blue-950/20 text-blue-400' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
      {allZero ? (
        <div className="col-span-full bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-xl p-8 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="text-3xl font-bold text-green-600 mb-2 font-display">No vulnerabilities detected</div>
          <p className="text-green-600/80 font-medium font-sans">Great job! The model passed all red-teaming checks.</p>
        </div>
      ) : (
        cards.map((card) => (
          <div
            key={card.label}
            className={cn(
              "p-6 rounded-xl border border-border border-l-4 bg-white dark:bg-card shadow-sm transition-all hover:translate-y-[-2px] hover:shadow-md",
              card.color
            )}
          >
            <h3 className="text-sm font-semibold mb-2">{card.label}</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-display">{card.count}</span>
              <span className="text-xs font-medium text-muted-foreground font-sans">Vulnerabilities</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default SeveritySummary;
