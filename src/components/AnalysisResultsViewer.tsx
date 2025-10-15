import { X, CheckCircle, AlertTriangle, TrendingUp, Target, Zap, Download } from 'lucide-react';
import { useState } from 'react';

interface AnalysisResultsViewerProps {
  analysis: any;
  onClose: () => void;
}

export function AnalysisResultsViewer({ analysis, onClose }: AnalysisResultsViewerProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const { exportToPDF } = await import('../lib/pdfExport');
      await exportToPDF(analysis);
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const renderTrustLeakResults = (results: any) => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-gg-red/20 to-transparent border border-gg-red/30 rounded-xl p-6">
        <h3 className="text-2xl font-black text-white mb-2">Trust Score: {results.score}/100</h3>
        <p className="text-gg-silver/70">{results.summary}</p>
      </div>

      <div>
        <h4 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="text-gg-red" />
          Critical Issues
        </h4>
        <div className="space-y-4">
          {results.criticalIssues.map((issue: any, idx: number) => (
            <div key={idx} className="bg-black/40 border border-gg-silver/20 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <h5 className="font-bold text-white">{issue.area}</h5>
                <span className={`px-2 py-1 rounded text-xs font-bold ${
                  issue.severity === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {issue.severity.toUpperCase()}
                </span>
              </div>
              <p className="text-gg-silver/70 text-sm mb-3">{issue.description}</p>
              <div className="bg-gg-red/10 border border-gg-red/30 rounded p-3 mb-2">
                <p className="text-white text-sm font-medium">Recommendation:</p>
                <p className="text-gg-silver/80 text-sm">{issue.recommendation}</p>
              </div>
              <div className="text-green-400 text-sm font-bold">{issue.impact}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-xl font-bold text-white mb-4">Opportunities</h4>
        <ul className="space-y-2">
          {results.opportunities.map((opp: string, idx: number) => (
            <li key={idx} className="flex items-center gap-2 text-gg-silver/80">
              <CheckCircle className="text-green-500 w-5 h-5" />
              {opp}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  const renderAuthorityPulseResults = (results: any) => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-blue-500/20 to-transparent border border-blue-500/30 rounded-xl p-6">
        <h3 className="text-2xl font-black text-white mb-2">Authority Score: {results.authorityScore}/100</h3>
        <p className="text-gg-silver/70">{results.summary}</p>
      </div>

      {Object.entries(results.dimensions).map(([key, dim]: [string, any]) => (
        <div key={key} className="bg-black/40 border border-gg-silver/20 rounded-lg p-4">
          <h4 className="text-lg font-bold text-white mb-3 capitalize">{key}: {dim.score}/100</h4>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-green-400 font-bold text-sm mb-2">Evidence</p>
              <ul className="space-y-1">
                {dim.evidence.map((ev: string, idx: number) => (
                  <li key={idx} className="text-gg-silver/70 text-sm flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    {ev}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-red-400 font-bold text-sm mb-2">Gaps</p>
              <ul className="space-y-1">
                {dim.gaps.map((gap: string, idx: number) => (
                  <li key={idx} className="text-gg-silver/70 text-sm flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5" />
                    {gap}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ))}

      <div className="bg-gradient-to-r from-gg-red/20 to-blue-500/20 border border-gg-silver/30 rounded-lg p-4">
        <h4 className="text-lg font-bold text-white mb-3">Action Plan</h4>
        <ol className="space-y-2">
          {results.actionPlan.map((action: string, idx: number) => (
            <li key={idx} className="text-gg-silver/80 text-sm flex items-start gap-3">
              <span className="text-gg-red font-bold">{idx + 1}.</span>
              {action}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );

  const renderPerceptionDeltaResults = (results: any) => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-purple-500/20 to-transparent border border-purple-500/30 rounded-xl p-6">
        <h3 className="text-2xl font-black text-white mb-2">Perception Gap: {results.deltaScore}% Misalignment</h3>
        <p className="text-gg-silver/70">{results.summary}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
          <h4 className="text-lg font-bold text-green-400 mb-3">Your Internal View</h4>
          <p className="text-white font-medium mb-2">{results.internalPerception.positioning}</p>
          <div className="space-y-2">
            {results.internalPerception.brandValues.map((val: string, idx: number) => (
              <div key={idx} className="text-gg-silver/80 text-sm">• {val}</div>
            ))}
          </div>
        </div>
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <h4 className="text-lg font-bold text-red-400 mb-3">Market Perception</h4>
          <p className="text-white font-medium mb-2">{results.marketPerception.positioning}</p>
          <div className="space-y-2">
            {results.marketPerception.brandValues.map((val: string, idx: number) => (
              <div key={idx} className="text-gg-silver/80 text-sm">• {val}</div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-xl font-bold text-white mb-4">Critical Gaps</h4>
        <div className="space-y-4">
          {results.gaps.map((gap: any, idx: number) => (
            <div key={idx} className="bg-black/40 border border-gg-red/30 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <h5 className="font-bold text-white">{gap.attribute}</h5>
                <span className="px-2 py-1 rounded text-xs font-bold bg-red-500/20 text-red-400">
                  {gap.gap}
                </span>
              </div>
              <div className="grid md:grid-cols-2 gap-3 mb-3">
                <div>
                  <p className="text-green-400 text-xs font-bold mb-1">You Think:</p>
                  <p className="text-gg-silver/80 text-sm">{gap.internalView}</p>
                </div>
                <div>
                  <p className="text-red-400 text-xs font-bold mb-1">Market Sees:</p>
                  <p className="text-gg-silver/80 text-sm">{gap.marketView}</p>
                </div>
              </div>
              <div className="bg-gg-red/10 border border-gg-red/30 rounded p-3 mb-2">
                <p className="text-yellow-400 text-sm font-bold mb-1">Impact: {gap.impact}</p>
                <p className="text-white text-sm font-medium">Fix: {gap.fix}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-green-500/20 to-transparent border border-green-500/30 rounded-lg p-6">
        <h4 className="text-xl font-bold text-white mb-4">Projected Impact</h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-gg-silver/60 text-xs uppercase mb-1">Revenue</p>
            <p className="text-2xl font-black text-green-400">+{results.projectedImpact.revenueIncrease}</p>
          </div>
          <div>
            <p className="text-gg-silver/60 text-xs uppercase mb-1">Margins</p>
            <p className="text-2xl font-black text-green-400">+{results.projectedImpact.marginImprovement}</p>
          </div>
          <div>
            <p className="text-gg-silver/60 text-xs uppercase mb-1">Customer Quality</p>
            <p className="text-lg font-black text-green-400">{results.projectedImpact.customerQuality}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderConversionPathResults = (results: any) => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-orange-500/20 to-transparent border border-orange-500/30 rounded-xl p-6">
        <h3 className="text-2xl font-black text-white mb-2">Current Conversion: {results.overallConversion}%</h3>
        <p className="text-gg-silver/70">Industry Benchmark: {results.industryBenchmark}%</p>
      </div>

      {results.funnelStages.map((stage: any, idx: number) => (
        <div key={idx} className="bg-black/40 border border-gg-silver/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-bold text-white">{stage.stage}</h4>
            <span className="text-gg-red font-bold">{stage.conversionRate}%</span>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <p className="text-gg-silver/60 text-xs uppercase mb-1">Visitors</p>
              <p className="text-xl font-bold text-white">{stage.visitors.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gg-silver/60 text-xs uppercase mb-1">Drop Off</p>
              <p className="text-xl font-bold text-red-400">{stage.dropOff.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gg-silver/60 text-xs uppercase mb-1">Potential Gain</p>
              <p className="text-xl font-bold text-green-400">{stage.potentialGain}</p>
            </div>
          </div>

          <div className="mb-3">
            <p className="text-red-400 font-bold text-sm mb-2">Issues:</p>
            <ul className="space-y-1">
              {stage.issues.map((issue: string, i: number) => (
                <li key={i} className="text-gg-silver/70 text-sm">• {issue}</li>
              ))}
            </ul>
          </div>

          <div className="bg-green-500/10 border border-green-500/30 rounded p-3">
            <p className="text-green-400 font-bold text-sm mb-2">Fixes:</p>
            <ul className="space-y-1">
              {stage.fixes.map((fix: string, i: number) => (
                <li key={i} className="text-gg-silver/80 text-sm">✓ {fix}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}

      <div className="bg-gradient-to-br from-green-500/20 to-transparent border border-green-500/30 rounded-lg p-6">
        <h4 className="text-xl font-bold text-white mb-4">Total Opportunity</h4>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-gg-silver/60 text-sm mb-2">Current Monthly Conversions</p>
            <p className="text-3xl font-black text-white mb-4">{results.totalOpportunity.currentConversions}</p>
            <p className="text-gg-silver/60 text-sm mb-2">Optimized Monthly Conversions</p>
            <p className="text-3xl font-black text-green-400">{results.totalOpportunity.optimizedConversions}</p>
          </div>
          <div>
            <p className="text-gg-silver/60 text-sm mb-2">Revenue Impact</p>
            <p className="text-4xl font-black text-green-400">{results.totalOpportunity.revenueImpact}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAlphaCopyResults = (results: any) => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-yellow-500/20 to-transparent border border-yellow-500/30 rounded-xl p-6">
        <h3 className="text-2xl font-black text-white mb-2">{results.summary}</h3>
        <p className="text-gg-silver/70">Transformation: {results.transformation}</p>
      </div>

      {Object.entries(results.sections).map(([key, section]: [string, any]) => (
        <div key={key} className="bg-black/40 border border-gg-silver/20 rounded-lg p-4">
          <h4 className="text-lg font-bold text-white mb-3 capitalize">{key.replace(/([A-Z])/g, ' $1')}</h4>
          <div className="space-y-3">
            <div className="bg-red-500/10 border border-red-500/30 rounded p-3">
              <p className="text-red-400 text-xs font-bold mb-1">BEFORE (Weak):</p>
              <p className="text-gg-silver/80">{section.before}</p>
            </div>
            <div className="bg-green-500/10 border border-green-500/30 rounded p-3">
              <p className="text-green-400 text-xs font-bold mb-1">AFTER (Alpha):</p>
              <p className="text-white font-medium">{section.after}</p>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/30 rounded p-2">
              <p className="text-blue-400 text-xs font-bold">Why This Works: <span className="text-gg-silver/80 font-normal">{section.improvement}</span></p>
            </div>
          </div>
        </div>
      ))}

      <div className="bg-black/60 border border-yellow-500/30 rounded-lg p-6">
        <h4 className="text-xl font-bold text-white mb-4">Full Alpha Copy</h4>
        <div className="prose prose-invert max-w-none">
          <pre className="whitespace-pre-wrap text-gg-silver/80 text-sm leading-relaxed font-sans">
{results.fullCopy}
          </pre>
        </div>
      </div>
    </div>
  );

  const renderAlphaBlueprintResults = (results: any) => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-gg-red/20 to-yellow-500/20 border border-gg-red/30 rounded-xl p-6">
        <h3 className="text-2xl font-black text-white mb-2">{results.summary}</h3>
        <p className="text-gg-silver/70">{results.executiveOverview}</p>
      </div>

      {results.phases.map((phase: any) => (
        <div key={phase.phase} className="bg-black/40 border border-gg-silver/20 rounded-lg p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-gg-red/20 border-2 border-gg-red flex items-center justify-center">
              <span className="text-2xl font-black text-gg-red">{phase.phase}</span>
            </div>
            <div>
              <h4 className="text-xl font-bold text-white">{phase.name}</h4>
              <p className="text-gg-silver/60 text-sm">{phase.duration} • {phase.objective}</p>
            </div>
          </div>

          <div className="space-y-4">
            {phase.tactics.map((tactic: any, idx: number) => (
              <div key={idx} className="bg-gg-red/5 border border-gg-red/20 rounded p-4">
                <h5 className="font-bold text-white mb-2">{tactic.tactic}</h5>
                <p className="text-gg-silver/80 text-sm mb-3">{tactic.action}</p>
                <div className="grid md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gg-silver/60 font-bold">Rationale:</span>
                    <p className="text-gg-silver/80">{tactic.rationale}</p>
                  </div>
                  <div>
                    <span className="text-gg-silver/60 font-bold">Resources:</span>
                    <p className="text-gg-silver/80">{tactic.resources}</p>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-gg-silver/10">
                  <span className="text-green-400 font-bold text-sm">Expected: {tactic.expectedOutcome}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="bg-gradient-to-br from-green-500/20 to-transparent border border-green-500/30 rounded-lg p-6">
        <h4 className="text-xl font-bold text-white mb-4">Investment & Returns</h4>
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <p className="text-gg-silver/60 text-sm mb-2">Total Investment Required</p>
            <p className="text-3xl font-black text-white">{results.investmentRequired}</p>
          </div>
          <div>
            <p className="text-gg-silver/60 text-sm mb-2">Revenue Increase</p>
            <p className="text-3xl font-black text-green-400">{results.projectedReturn.revenue}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {results.keyMetrics.map((metric: string, idx: number) => (
            <div key={idx} className="text-gg-silver/80 text-sm flex items-center gap-2">
              <Zap className="text-gg-red w-4 h-4" />
              {metric}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderResults = () => {
    const results = analysis.results;

    switch (analysis.moduleId) {
      case 'trust-leak':
        return renderTrustLeakResults(results);
      case 'authority-pulse':
        return renderAuthorityPulseResults(results);
      case 'perception-delta':
        return renderPerceptionDeltaResults(results);
      case 'conversion-path':
        return renderConversionPathResults(results);
      case 'alpha-copy':
        return renderAlphaCopyResults(results);
      case 'alpha-blueprint':
        return renderAlphaBlueprintResults(results);
      default:
        return <div className="text-gg-silver">Results not available</div>;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-50 overflow-y-auto">
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="bg-gradient-to-br from-[#0f0f0f] to-black border-2 border-gg-silver/20 rounded-2xl p-8">
            <div className="flex items-start justify-between mb-8">
              <div>
                <h2 className="text-3xl font-black text-white mb-2">{analysis.moduleName}</h2>
                <p className="text-gg-silver/60 text-sm">
                  Analysis ID: {analysis.id} • Completed: {new Date(analysis.completedAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gg-red/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gg-silver hover:text-white" />
              </button>
            </div>

            {renderResults()}

            <div className="mt-8 pt-6 border-t border-gg-silver/20">
              <div className="flex gap-4">
                <button
                  onClick={handleExportPDF}
                  disabled={isExporting}
                  className="flex-1 py-3 bg-green-600 hover:bg-green-700 rounded-lg text-white font-bold uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isExporting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Exporting...
                    </>
                  ) : (
                    <>
                      <Download className="w-5 h-5" />
                      Export PDF
                    </>
                  )}
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 py-3 bg-gg-red hover:bg-gg-red/80 rounded-lg text-white font-bold uppercase tracking-wider transition-all"
                >
                  Close Analysis
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
