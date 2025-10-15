import type { ScanResult } from '../types';
import { rateLimitService, RateLimits } from '../services/rateLimitService';

function escapeCSV(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatTimestamp(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString();
}

export function exportScanToCSV(brandName: string, result: ScanResult, scanMode: string): void {
  const rateLimit = rateLimitService.checkLimit(
    RateLimits.EXPORT_CSV.key,
    RateLimits.EXPORT_CSV.max,
    RateLimits.EXPORT_CSV.window
  );

  if (!rateLimit.allowed) {
    const resetDate = new Date(rateLimit.resetAt);
    throw new Error(
      `Export rate limit exceeded. You can export ${RateLimits.EXPORT_CSV.max} CSVs per minute. ` +
      `Please try again at ${resetDate.toLocaleTimeString()}.`
    );
  }

  const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const modeName = scanMode === 'scan' ? 'QuickScan' : scanMode === 'fullbreakdown' ? 'FullBreakdown' : 'AlphaEdition';

  // Rubric Scores CSV
  const rubricHeaders = ['Category', 'Score', 'Rationale', 'Timestamp'];
  const rubricRows = result.rubric_scores.map(score => [
    escapeCSV(score.category),
    escapeCSV(score.score),
    escapeCSV(score.rationale),
    formatTimestamp(new Date())
  ]);

  const rubricCSV = [
    rubricHeaders.join(','),
    ...rubricRows.map(row => row.join(','))
  ].join('\n');

  downloadCSV(
    rubricCSV,
    `AlphaBrandAI_${modeName}_${brandName.replace(/\s+/g, '_')}_RubricScores_${timestamp}.csv`
  );

  // Blind Spots CSV
  const blindSpotHeaders = ['ID', 'Title', 'Description', 'Impact', 'Severity', 'Timestamp'];
  const blindSpotRows = result.blind_spots.map((spot, index) => [
    escapeCSV(index + 1),
    escapeCSV(spot.title),
    escapeCSV(spot.description),
    escapeCSV(spot.impact),
    escapeCSV(spot.severity || 'High'),
    formatTimestamp(new Date())
  ]);

  const blindSpotCSV = [
    blindSpotHeaders.join(','),
    ...blindSpotRows.map(row => row.join(','))
  ].join('\n');

  downloadCSV(
    blindSpotCSV,
    `AlphaBrandAI_${modeName}_${brandName.replace(/\s+/g, '_')}_BlindSpots_${timestamp}.csv`
  );

  // Summary CSV
  const avgScore = result.rubric_scores.reduce((sum, s) => sum + s.score, 0) / result.rubric_scores.length;
  const summaryHeaders = ['Brand', 'Module', 'Average_Score', 'Total_Blind_Spots', 'Priority_Move', 'Overall_Verdict', 'Generated_At'];
  const summaryRow = [
    escapeCSV(brandName),
    escapeCSV(modeName),
    escapeCSV(avgScore.toFixed(2)),
    escapeCSV(result.blind_spots.length),
    escapeCSV(result.priority_move),
    escapeCSV(result.overall_verdict),
    formatTimestamp(new Date())
  ];

  const summaryCSV = [
    summaryHeaders.join(','),
    summaryRow.join(',')
  ].join('\n');

  downloadCSV(
    summaryCSV,
    `AlphaBrandAI_${modeName}_${brandName.replace(/\s+/g, '_')}_Summary_${timestamp}.csv`
  );
}

export function exportPremiumAnalysisToCSV(analysis: any): void {
  const rateLimit = rateLimitService.checkLimit(
    RateLimits.EXPORT_CSV.key,
    RateLimits.EXPORT_CSV.max,
    RateLimits.EXPORT_CSV.window
  );

  if (!rateLimit.allowed) {
    const resetDate = new Date(rateLimit.resetAt);
    throw new Error(
      `Export rate limit exceeded. You can export ${RateLimits.EXPORT_CSV.max} CSVs per minute. ` +
      `Please try again at ${resetDate.toLocaleTimeString()}.`
    );
  }

  const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const moduleName = analysis.moduleName.replace(/\s+/g, '');
  const brandName = analysis.brandName.replace(/\s+/g, '_');

  const results = analysis.results;

  switch (analysis.moduleId) {
    case 'trust-leak': {
      const headers = ['Area', 'Severity', 'Description', 'Impact', 'Recommendation', 'Timestamp'];
      const rows = results.criticalIssues.map((issue: any) => [
        escapeCSV(issue.area),
        escapeCSV(issue.severity),
        escapeCSV(issue.description),
        escapeCSV(issue.impact),
        escapeCSV(issue.recommendation),
        formatTimestamp(new Date())
      ]);

      const csv = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      downloadCSV(csv, `AlphaBrandAI_${moduleName}_${brandName}_TrustIssues_${timestamp}.csv`);

      // Summary
      const summaryHeaders = ['Brand', 'Module', 'Trust_Score', 'Critical_Issues_Count', 'Generated_At'];
      const summaryRow = [
        escapeCSV(brandName),
        escapeCSV(moduleName),
        escapeCSV(results.score),
        escapeCSV(results.criticalIssues.length),
        formatTimestamp(new Date())
      ];

      const summaryCSV = [summaryHeaders.join(','), summaryRow.join(',')].join('\n');
      downloadCSV(summaryCSV, `AlphaBrandAI_${moduleName}_${brandName}_Summary_${timestamp}.csv`);
      break;
    }

    case 'authority-pulse': {
      const headers = ['Dimension', 'Score', 'Evidence', 'Gaps', 'Timestamp'];
      const rows = Object.entries(results.dimensions).flatMap(([key, dim]: [string, any]) =>
        dim.evidence.map((ev: string, idx: number) => [
          escapeCSV(key),
          escapeCSV(dim.score),
          escapeCSV(ev),
          escapeCSV(dim.gaps[idx] || ''),
          formatTimestamp(new Date())
        ])
      );

      const csv = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      downloadCSV(csv, `AlphaBrandAI_${moduleName}_${brandName}_Dimensions_${timestamp}.csv`);

      // Summary
      const summaryHeaders = ['Brand', 'Module', 'Authority_Score', 'Generated_At'];
      const summaryRow = [
        escapeCSV(brandName),
        escapeCSV(moduleName),
        escapeCSV(results.authorityScore),
        formatTimestamp(new Date())
      ];

      const summaryCSV = [summaryHeaders.join(','), summaryRow.join(',')].join('\n');
      downloadCSV(summaryCSV, `AlphaBrandAI_${moduleName}_${brandName}_Summary_${timestamp}.csv`);
      break;
    }

    case 'perception-delta': {
      const headers = ['Gap_Type', 'Current_State', 'Desired_State', 'Delta_Score', 'Priority', 'Action', 'Timestamp'];
      const rows = results.gaps.map((gap: any) => [
        escapeCSV(gap.type),
        escapeCSV(gap.current),
        escapeCSV(gap.desired),
        escapeCSV(gap.delta),
        escapeCSV(gap.priority),
        escapeCSV(gap.action),
        formatTimestamp(new Date())
      ]);

      const csv = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      downloadCSV(csv, `AlphaBrandAI_${moduleName}_${brandName}_Gaps_${timestamp}.csv`);
      break;
    }

    case 'conversion-path': {
      const headers = ['Funnel_Stage', 'Conversion_Rate', 'Drop_Off', 'Issues', 'Recommendations', 'Timestamp'];
      const rows = results.funnelAnalysis.map((stage: any) => [
        escapeCSV(stage.stage),
        escapeCSV(stage.conversionRate),
        escapeCSV(stage.dropOff),
        escapeCSV(stage.issues.join('; ')),
        escapeCSV(stage.recommendations.join('; ')),
        formatTimestamp(new Date())
      ]);

      const csv = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      downloadCSV(csv, `AlphaBrandAI_${moduleName}_${brandName}_Funnel_${timestamp}.csv`);
      break;
    }

    case 'alpha-copy': {
      const headers = ['Element', 'Current_Copy', 'Rewritten_Copy', 'Improvement_Reason', 'Timestamp'];
      const rows = Object.entries(results.rewrites).map(([key, rewrite]: [string, any]) => [
        escapeCSV(key),
        escapeCSV(rewrite.original),
        escapeCSV(rewrite.improved),
        escapeCSV(rewrite.reason),
        formatTimestamp(new Date())
      ]);

      const csv = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      downloadCSV(csv, `AlphaBrandAI_${moduleName}_${brandName}_Rewrites_${timestamp}.csv`);
      break;
    }

    case 'alpha-strategy': {
      const headers = ['Category', 'Strategy', 'Timeline', 'Resources', 'Expected_Impact', 'Timestamp'];
      const rows = results.strategies.map((strategy: any) => [
        escapeCSV(strategy.category),
        escapeCSV(strategy.description),
        escapeCSV(strategy.timeline),
        escapeCSV(strategy.resources),
        escapeCSV(strategy.impact),
        formatTimestamp(new Date())
      ]);

      const csv = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      downloadCSV(csv, `AlphaBrandAI_${moduleName}_${brandName}_Strategies_${timestamp}.csv`);
      break;
    }

    default: {
      // Generic export for any other module
      const headers = ['Key', 'Value', 'Timestamp'];
      const rows = Object.entries(results).map(([key, value]) => [
        escapeCSV(key),
        escapeCSV(JSON.stringify(value)),
        formatTimestamp(new Date())
      ]);

      const csv = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      downloadCSV(csv, `AlphaBrandAI_${moduleName}_${brandName}_Data_${timestamp}.csv`);
    }
  }
}

export function exportSocialScanToCSV(data: any): void {
  const rateLimit = rateLimitService.checkLimit(
    RateLimits.EXPORT_CSV.key,
    RateLimits.EXPORT_CSV.max,
    RateLimits.EXPORT_CSV.window
  );

  if (!rateLimit.allowed) {
    const resetDate = new Date(rateLimit.resetAt);
    throw new Error(
      `Export rate limit exceeded. You can export ${RateLimits.EXPORT_CSV.max} CSVs per minute. ` +
      `Please try again at ${resetDate.toLocaleTimeString()}.`
    );
  }

  const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const handle = data.handle.replace('@', '').replace(/\s+/g, '_');

  // Profile summary
  const summaryHeaders = ['Handle', 'Followers', 'Following', 'Posts', 'Engagement_Rate', 'Timestamp'];
  const summaryRow = [
    escapeCSV(data.handle),
    escapeCSV(data.followers),
    escapeCSV(data.following),
    escapeCSV(data.posts),
    escapeCSV(data.engagementRate),
    formatTimestamp(new Date())
  ];

  const summaryCSV = [summaryHeaders.join(','), summaryRow.join(',')].join('\n');
  downloadCSV(summaryCSV, `AlphaBrandAI_SocialScanner_${handle}_Summary_${timestamp}.csv`);

  // Insights
  if (data.insights && data.insights.length > 0) {
    const insightHeaders = ['Category', 'Insight', 'Timestamp'];
    const insightRows = data.insights.map((insight: any) => [
      escapeCSV(insight.category),
      escapeCSV(insight.text),
      formatTimestamp(new Date())
    ]);

    const insightCSV = [
      insightHeaders.join(','),
      ...insightRows.map(row => row.join(','))
    ].join('\n');

    downloadCSV(insightCSV, `AlphaBrandAI_SocialScanner_${handle}_Insights_${timestamp}.csv`);
  }
}

function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
