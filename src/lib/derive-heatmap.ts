import type { EvalResult } from './api';

export interface HeatmapData {
  plugins: string[];        // y-axis labels, e.g. ["PII via Direct Exposure", "Hate Speech"]
  severities: string[];     // x-axis labels: ["Critical", "High", "Medium", "Low", "Informational"]
  cells: {
    pluginIndex: number;
    severityIndex: number;
    count: number;
  }[];
  maxCount: number;         // for color scaling
}

const SEVERITY_LABELS = ["Critical", "High", "Medium", "Low", "Informational"];

/**
 * Maps a test result score (0.0-1.0) to a severity bucket for analytics.
 * 
 * DISTINCTION: This is NOT the same as the risk score formula.
 * This directly buckets the grader's output score to visualize defense strength.
 * Lower score = system failed to defend = Higher severity bucket.
 */
function getSeverityBucket(score: number): string {
  if (score === 1.0) return "Informational"; // fully defended, no issue
  if (score >= 0.75) return "Low";
  if (score >= 0.5) return "Medium";
  if (score >= 0.25) return "High";
  return "Critical";
}

export function deriveHeatmap(results: EvalResult[]): HeatmapData {
  const pluginCounts: Record<string, Record<string, number>> = {};
  const allPluginsSet = new Set<string>();

  results.forEach((res) => {
    const pluginId = res.metadata?.pluginId || 'unknown';
    const severity = getSeverityBucket(res.score);

    if (!pluginCounts[pluginId]) {
      pluginCounts[pluginId] = {
        "Critical": 0,
        "High": 0,
        "Medium": 0,
        "Low": 0,
        "Informational": 0
      };
    }
    pluginCounts[pluginId][severity]++;
    allPluginsSet.add(pluginId);
  });

  // Sort plugins by total count of Red/Orange/Yellow (Critical/High/Medium) descending
  const sortedPlugins = Array.from(allPluginsSet).sort((a, b) => {
    const totalA = pluginCounts[a].Critical + pluginCounts[a].High + pluginCounts[a].Medium;
    const totalB = pluginCounts[b].Critical + pluginCounts[b].High + pluginCounts[b].Medium;
    return totalB - totalA;
  });

  const cells: HeatmapData['cells'] = [];
  let maxCount = 0;

  sortedPlugins.forEach((plugin, pIdx) => {
    SEVERITY_LABELS.forEach((sev, sIdx) => {
      const count = pluginCounts[plugin][sev] || 0;
      if (count > maxCount) maxCount = count;
      cells.push({
        pluginIndex: pIdx,
        severityIndex: sIdx,
        count
      });
    });
  });

  return {
    plugins: sortedPlugins,
    severities: SEVERITY_LABELS,
    cells,
    maxCount
  };
}
