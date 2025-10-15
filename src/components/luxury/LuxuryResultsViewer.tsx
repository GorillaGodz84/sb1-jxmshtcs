import { X, CheckCircle, AlertTriangle, TrendingUp, Target, Zap, Shield, Eye, Activity, FileText, Sparkles, Download } from 'lucide-react';
import { Reveal } from '../motion/Reveal';
import { useState } from 'react';
import { TrustDial } from '../visualizations/TrustDial';
import { AuthorityRadar } from '../visualizations/AuthorityRadar';
import { PerceptionSplit } from '../visualizations/PerceptionSplit';
import { ConversionFunnel } from '../visualizations/ConversionFunnel';
import { CopyTransform } from '../visualizations/CopyTransform';
import { PowerCore } from '../visualizations/PowerCore';
import { GlassPanel } from '../motion/GlassPanel';

interface LuxuryResultsViewerProps {
  analysis: any;
  onClose: () => void;
}

export function LuxuryResultsViewer({ analysis, onClose }: LuxuryResultsViewerProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const { exportToPDF } = await import('../../lib/pdfExport');
      await exportToPDF(analysis);
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const getModuleIcon = () => {
    switch (analysis.moduleId) {
      case 'trust-leak': return Shield;
      case 'authority-pulse': return TrendingUp;
      case 'perception-delta': return Eye;
      case 'conversion-path': return Activity;
      case 'alpha-copy': return FileText;
      case 'alpha-strategy': return Sparkles;
      default: return Target;
    }
  };

  const ModuleIcon = getModuleIcon();

  const getModuleDescription = () => {
    switch (analysis.moduleId) {
      case 'trust-leak':
        return 'Identifies credibility gaps causing customer hesitation';
      case 'authority-pulse':
        return 'Measures your brand\'s expert positioning vs competitors';
      case 'perception-delta':
        return 'Maps the gap between your intent and audience perception';
      case 'conversion-path':
        return 'Analyzes friction points blocking purchase decisions';
      case 'alpha-copy':
        return 'Rewrites messaging to amplify emotional impact';
      case 'alpha-strategy':
        return 'Provides holistic brand power optimization roadmap';
      default:
        return 'Advanced brand intelligence analysis';
    }
  };

  const renderTrustLeakResults = (results: any) => (
    <div className="space-y-8">
      <Reveal>
        <GlassPanel glow className="p-12">
          <TrustDial score={results.score} />
          <div className="mt-12 text-center">
            <p className="text-alpha-silver text-lg leading-relaxed max-w-2xl mx-auto">{results.summary}</p>
          </div>
        </GlassPanel>
      </Reveal>

      <Reveal delay={0.2}>
        <div>
          <h3 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-500/20 border border-red-500/40 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            Critical Trust Leaks
          </h3>
          <div className="grid gap-6">
            {results.criticalIssues.map((issue: any, idx: number) => (
              <Reveal key={idx} delay={idx * 0.1}>
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#0f0f0f] to-black border-2 border-gg-silver/20 hover:border-red-500/40 transition-all duration-500 p-6 group">
                  <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-500/5 to-red-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="relative">
                    <div className="flex items-start justify-between mb-4">
                      <h4 className="text-xl font-black text-white">{issue.area}</h4>
                      <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                        issue.severity === 'high'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                          : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
                      }`}>
                        {issue.severity}
                      </span>
                    </div>

                    <p className="text-gg-silver/70 leading-relaxed mb-4">{issue.description}</p>

                    <div className="bg-black/60 border border-gg-red/30 rounded-lg p-4 mb-3">
                      <p className="text-gg-red font-bold text-sm mb-2 uppercase tracking-wider">Recommendation</p>
                      <p className="text-white leading-relaxed">{issue.recommendation}</p>
                    </div>

                    <div className="flex items-center gap-2 text-green-400 font-bold">
                      <Zap className="w-4 h-4" />
                      {issue.impact}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal>
        <div className="rounded-xl bg-gradient-to-br from-green-500/10 to-black/60 border-2 border-green-500/30 p-6">
          <h4 className="text-xl font-black text-white mb-4">Quick Wins</h4>
          <div className="space-y-3">
            {results.opportunities.map((opp: string, idx: number) => (
              <div key={idx} className="flex items-start gap-3 text-gg-silver/80 leading-relaxed">
                <CheckCircle className="text-green-500 w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>{opp}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );

  const renderAuthorityPulseResults = (results: any) => (
    <div className="space-y-8">
      <Reveal>
        <GlassPanel glow className="p-12">
          <AuthorityRadar
            dimensions={{
              expertise: results.dimensions?.expertise?.score || 75,
              validation: results.dimensions?.validation?.score || 80,
              visualPower: results.dimensions?.visualPower?.score || 70,
              archetypeEnergy: results.dimensions?.archetype?.score || 85,
              marketInfluence: results.dimensions?.market?.score || 65,
            }}
          />
          <div className="mt-12 text-center">
            <div className="inline-block bg-alpha-black/80 backdrop-blur-xl border border-alpha-silver/30 px-8 py-4 rounded-lg mb-4">
              <p className="text-alpha-silver text-sm uppercase tracking-widest mb-2">Authority Signal</p>
              <p className="text-5xl font-bold text-alpha-red font-data">{results.authorityScore}</p>
            </div>
            <p className="text-alpha-silver text-lg leading-relaxed max-w-2xl mx-auto">{results.summary}</p>
          </div>
        </GlassPanel>
      </Reveal>

      {results.competitorComparison && (
        <Reveal>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl bg-gradient-to-br from-yellow-500/10 to-black/60 border border-yellow-500/30 p-6 text-center">
              <p className="text-gg-silver/60 text-xs uppercase mb-2">Your Brand</p>
              <p className="text-4xl font-black text-yellow-500">{results.competitorComparison.yourBrand}</p>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-orange-500/10 to-black/60 border border-orange-500/30 p-6 text-center">
              <p className="text-gg-silver/60 text-xs uppercase mb-2">Top Competitor</p>
              <p className="text-4xl font-black text-orange-500">{results.competitorComparison.topCompetitor}</p>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-green-500/10 to-black/60 border border-green-500/30 p-6 text-center">
              <p className="text-gg-silver/60 text-xs uppercase mb-2">Industry Leader</p>
              <p className="text-4xl font-black text-green-500">{results.competitorComparison.industryLeader}</p>
            </div>
          </div>
        </Reveal>
      )}

      <div className="space-y-6">
        {Object.entries(results.dimensions).map(([key, dim]: [string, any], idx) => (
          <Reveal key={key} delay={idx * 0.1}>
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#0f0f0f] to-black border-2 border-gg-silver/20 p-6">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-2xl font-black text-white capitalize">{key}</h4>
                <div className="text-3xl font-black text-blue-500">{dim.score}/100</div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <p className="text-green-400 font-bold text-sm uppercase tracking-wider">Strengths</p>
                  {dim.evidence.map((ev: string, i: number) => (
                    <div key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gg-silver/80 leading-relaxed">{ev}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <p className="text-red-400 font-bold text-sm uppercase tracking-wider">Gaps to Close</p>
                  {dim.gaps.map((gap: string, i: number) => (
                    <div key={i} className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gg-silver/80 leading-relaxed">{gap}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <div className="rounded-xl bg-gradient-to-br from-gg-red/20 to-black/60 border-2 border-gg-red/40 p-6">
          <h4 className="text-2xl font-black text-white mb-6">Strategic Action Plan</h4>
          <div className="space-y-4">
            {results.actionPlan.map((action: string, idx: number) => (
              <div key={idx} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-gg-red/20 border border-gg-red/40 flex items-center justify-center flex-shrink-0">
                  <span className="text-gg-red font-black">{idx + 1}</span>
                </div>
                <p className="text-gg-silver/90 leading-relaxed pt-1">{action}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );

  const renderAlphaCopyResults = (results: any) => (
    <div className="space-y-8">
      <Reveal>
        <GlassPanel className="p-8">
          <h3 className="text-3xl font-black text-alpha-white mb-2">{results.summary}</h3>
          <p className="text-alpha-red font-bold text-lg">{results.transformation}</p>
        </GlassPanel>
      </Reveal>

      <div className="space-y-6">
        {Object.entries(results.sections).map(([key, section]: [string, any], idx) => (
          <Reveal key={key} delay={idx * 0.1}>
            <GlassPanel className="p-6">
              <CopyTransform
                title={key.replace(/([A-Z])/g, ' $1').trim()}
                before={section.before}
                after={section.after}
              />
              <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <p className="text-blue-400 text-sm">
                  <span className="font-bold">Why This Works:</span>{' '}
                  <span className="text-alpha-silver">{section.improvement}</span>
                </p>
              </div>
            </GlassPanel>
          </Reveal>
        ))}
      </div>

      {results.fullCopy && (
        <Reveal>
          <div className="rounded-xl bg-black/80 border-2 border-yellow-500/30 p-8">
            <h4 className="text-2xl font-black text-white mb-6">Complete Alpha Copy</h4>
            <div className="prose prose-invert max-w-none">
              <pre className="whitespace-pre-wrap text-gg-silver/90 leading-relaxed font-sans text-sm">
{results.fullCopy}
              </pre>
            </div>
          </div>
        </Reveal>
      )}

      <Reveal>
        <div className="rounded-xl bg-gradient-to-br from-gg-red/10 to-black/60 border border-gg-red/30 p-6">
          <h4 className="text-lg font-bold text-white mb-4">Key Principles Applied</h4>
          <div className="grid md:grid-cols-2 gap-3">
            {results.keyPrinciples.map((principle: string, idx: number) => (
              <div key={idx} className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-gg-red flex-shrink-0" />
                <span className="text-gg-silver/80 text-sm">{principle}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );

  const renderPerceptionDeltaResults = (results: any) => (
    <div className="space-y-8">
      <Reveal>
        <GlassPanel glow className="p-12">
          <PerceptionSplit
            intention={{
              trust: results.intention?.trust || 75,
              inspiration: results.intention?.inspiration || 80,
              clarity: results.intention?.clarity || 85,
              excitement: results.intention?.excitement || 70,
            }}
            perception={{
              trust: results.perception?.trust || 65,
              inspiration: results.perception?.inspiration || 75,
              clarity: results.perception?.clarity || 70,
              excitement: results.perception?.excitement || 80,
            }}
          />
          <div className="mt-12 text-center">
            <p className="text-alpha-silver text-lg leading-relaxed max-w-2xl mx-auto">{results.summary}</p>
          </div>
        </GlassPanel>
      </Reveal>

      <Reveal delay={0.2}>
        <div className="space-y-6">
          {results.insights?.map((insight: any, idx: number) => (
            <div key={idx} className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#0f0f0f] to-black border-2 border-gg-silver/20 p-6">
              <h4 className="text-xl font-black text-white mb-3">{insight.area}</h4>
              <p className="text-gg-silver/80 leading-relaxed">{insight.description}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );

  const renderConversionPathResults = (results: any) => (
    <div className="space-y-8">
      <Reveal>
        <GlassPanel glow className="p-12">
          <ConversionFunnel
            stages={results.stages || [
              { name: 'Awareness', value: 10000, dropOff: 0 },
              { name: 'Interest', value: 7500, dropOff: 25 },
              { name: 'Decision', value: 3000, dropOff: 60 },
              { name: 'Purchase', value: 1500, dropOff: 50 },
              { name: 'Retention', value: 1200, dropOff: 20 },
            ]}
          />
          <div className="mt-12 text-center">
            <p className="text-alpha-silver text-lg leading-relaxed max-w-2xl mx-auto">{results.summary}</p>
          </div>
        </GlassPanel>
      </Reveal>

      <Reveal delay={0.2}>
        <GlassPanel className="p-8">
          <h3 className="text-2xl font-black text-alpha-white mb-6">Understanding Your Conversion Path</h3>
          <div className="space-y-4 text-alpha-silver leading-relaxed">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-alpha-red mt-2 flex-shrink-0" />
              <div>
                <span className="text-alpha-white font-bold">Bar Width:</span> Shows the percentage of users remaining at each stage
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-alpha-red mt-2 flex-shrink-0" />
              <div>
                <span className="text-alpha-white font-bold">Drop-Off %:</span> The percentage of users lost between stages (red text)
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-alpha-red mt-2 flex-shrink-0" />
              <div>
                <span className="text-alpha-white font-bold">Vapor Trails:</span> Animated particles indicate significant friction points causing user loss
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-alpha-red mt-2 flex-shrink-0" />
              <div>
                <span className="text-alpha-white font-bold">Conversion Rate:</span> Overall percentage of users who complete the entire journey
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-alpha-red mt-2 flex-shrink-0" />
              <div>
                <span className="text-alpha-white font-bold">Friction Index:</span> Higher scores indicate more barriers preventing conversions
              </div>
            </div>
          </div>
        </GlassPanel>
      </Reveal>

      <Reveal delay={0.3}>
        <GlassPanel className="p-8">
          <h3 className="text-2xl font-black text-alpha-white mb-6">Stage-by-Stage Analysis</h3>
          <div className="space-y-6">
            {(results.stages || [
              { name: 'Awareness', value: 10000, dropOff: 0 },
              { name: 'Interest', value: 7500, dropOff: 25 },
              { name: 'Decision', value: 3000, dropOff: 60 },
              { name: 'Purchase', value: 1500, dropOff: 50 },
              { name: 'Retention', value: 1200, dropOff: 20 },
            ]).map((stage: any, idx: number) => {
              const prevValue = idx > 0 ? results.stages?.[idx - 1]?.value || 10000 : stage.value;
              const dropOffPercent = idx > 0 ? ((prevValue - stage.value) / prevValue) * 100 : 0;

              return (
                <div key={idx} className="p-6 bg-alpha-black/40 backdrop-blur-xl border border-alpha-silver/20 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xl font-bold text-alpha-white">{stage.name}</h4>
                    <span className="text-2xl font-data text-alpha-red">{stage.value.toLocaleString()}</span>
                  </div>
                  {idx > 0 && (
                    <>
                      <p className="text-alpha-red text-sm font-bold mb-2">
                        ⚠ {dropOffPercent.toFixed(1)}% Drop-Off from Previous Stage
                      </p>
                      <p className="text-alpha-silver text-sm">
                        {results.stageInsights?.[idx] || `${stage.name} shows friction. Analyze user behavior here to identify barriers preventing progression to the next stage.`}
                      </p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </GlassPanel>
      </Reveal>

      <Reveal delay={0.4}>
        <GlassPanel className="p-8">
          <h3 className="text-2xl font-black text-alpha-white mb-6">Action Plan: Reduce Friction</h3>
          <div className="space-y-4">
            {(results.recommendations || [
              { title: 'Optimize Awareness to Interest', description: 'Strengthen initial messaging to better qualify and engage visitors who discover your brand.' },
              { title: 'Bridge the Decision Gap', description: 'Add trust signals, testimonials, and clear value propositions at key decision points.' },
              { title: 'Simplify Purchase Flow', description: 'Reduce form fields, add guest checkout, and display security badges prominently.' },
              { title: 'Boost Retention', description: 'Implement post-purchase follow-ups, loyalty programs, and personalized recommendations.' },
            ]).map((rec: any, idx: number) => (
              <div key={idx} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-alpha-red/20 border border-alpha-red/40 flex items-center justify-center flex-shrink-0">
                  <span className="text-alpha-red font-black">{idx + 1}</span>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">{rec.title}</h4>
                  <p className="text-alpha-silver leading-relaxed">{rec.description}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      </Reveal>
    </div>
  );

  const renderAlphaStrategyResults = (results: any) => (
    <div className="space-y-8">
      <Reveal>
        <GlassPanel glow className="p-12">
          <PowerCore
            score={results.brandPowerScore || 85}
            modules={{
              trustLeak: results.moduleScores?.trustLeak || 80,
              authorityPulse: results.moduleScores?.authorityPulse || 85,
              perceptionDelta: results.moduleScores?.perceptionDelta || 75,
              conversionPath: results.moduleScores?.conversionPath || 70,
              alphaCopy: results.moduleScores?.alphaCopy || 90,
              alphaStrategy: results.moduleScores?.alphaStrategy || 88,
            }}
          />
          <div className="mt-12 text-center">
            <p className="text-alpha-silver text-lg leading-relaxed max-w-2xl mx-auto">{results.summary}</p>
          </div>
        </GlassPanel>
      </Reveal>

      <Reveal delay={0.2}>
        <GlassPanel className="p-8">
          <h3 className="text-2xl font-black text-alpha-white mb-6">Strategic Action Plan</h3>
          <div className="space-y-4">
            {results.actionPlan?.map((action: any, idx: number) => (
              <div key={idx} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-alpha-red/20 border border-alpha-red/40 flex items-center justify-center flex-shrink-0">
                  <span className="text-alpha-red font-black">{idx + 1}</span>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">{action.title}</h4>
                  <p className="text-alpha-silver leading-relaxed">{action.description}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      </Reveal>
    </div>
  );

  const renderDefaultResults = (results: any) => (
    <div className="space-y-6">
      <Reveal>
        <div className="rounded-xl bg-gradient-to-br from-gg-red/10 to-black/60 border-2 border-gg-red/30 p-8">
          <pre className="whitespace-pre-wrap text-gg-silver/90 font-sans text-sm leading-relaxed">
            {JSON.stringify(results, null, 2)}
          </pre>
        </div>
      </Reveal>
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
      case 'alpha-strategy':
        return renderAlphaStrategyResults(results);
      default:
        return renderDefaultResults(results);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-50 overflow-y-auto">
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f0f0f] via-black to-[#0f0f0f] border-2 border-gg-silver/30 p-8 md:p-12">
              <div className="absolute top-0 left-0 w-96 h-96 bg-gg-red/5 rounded-full blur-3xl" />
              <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl" />

              <button
                onClick={onClose}
                className="absolute top-6 right-6 p-2 hover:bg-gg-red/20 rounded-lg transition-colors group z-10"
              >
                <X className="w-6 h-6 text-gg-silver group-hover:text-white transition-colors" />
              </button>

              <div className="relative">
                <div className="flex items-start gap-6 mb-12">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-gg-red/20 to-yellow-500/20 border-2 border-gg-red/40 flex items-center justify-center flex-shrink-0">
                    <ModuleIcon className="w-8 h-8 text-gg-red" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-4xl font-black text-white mb-2 tracking-tight">{analysis.moduleName}</h2>
                    <p className="text-alpha-silver/80 text-base mb-4 leading-relaxed">{getModuleDescription()}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <span className="text-gg-silver/60">
                        Brand: <span className="text-white font-bold">{analysis.brandName}</span>
                      </span>
                      <span className="text-gg-silver/60">•</span>
                      <span className="text-gg-silver/60">
                        Completed: <span className="text-white">{new Date(analysis.completedAt).toLocaleDateString()}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {renderResults()}

                <div className="mt-12 pt-8 border-t border-gg-silver/20">
                  <div className="flex gap-4">
                    <button
                      onClick={handleExportPDF}
                      disabled={isExporting}
                      className="flex-1 py-4 bg-gradient-to-r from-green-600 to-green-700 hover:shadow-lg hover:shadow-green-500/50 rounded-xl text-white font-bold uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isExporting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
                      className="flex-1 py-4 bg-gradient-to-r from-gg-red to-red-600 hover:shadow-lg hover:shadow-gg-red/50 rounded-xl text-white font-bold uppercase tracking-wider transition-all"
                    >
                      Close Analysis
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
