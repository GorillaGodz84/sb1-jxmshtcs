import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Download,
  Target,
  TrendingUp,
  Users,
  Zap,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Activity
} from 'lucide-react';
import { GlassCard, NeonButton, GaugeDial } from './futuristic';
import { BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface SocialScannerResultsProps {
  scan: any;
  onBack: () => void;
  onDownloadPDF: () => void;
}

export function SocialScannerResults({ scan, onBack, onDownloadPDF }: SocialScannerResultsProps) {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'competitors' | 'strategy'>('overview');

  if (!scan || !scan.social_scan_results || scan.social_scan_results.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <GlassCard className="p-8 text-center">
          <Activity className="mx-auto mb-4 text-[var(--accent)]" size={48} />
          <p className="text-white text-lg font-bold">Processing Social Scan...</p>
          <p className="text-[var(--chrome)]/60 text-sm mt-2">Intelligence gathering in progress</p>
        </GlassCard>
      </div>
    );
  }

  const result = scan.social_scan_results[0];
  const scores = result.authority_scores;
  const competitorMatrix = result.competitor_matrix;
  const strategyMap = result.strategy_map;

  const radarData = [
    { metric: 'Authority', value: scores.authority, fullMark: 100 },
    { metric: 'Clarity', value: scores.clarity, fullMark: 100 },
    { metric: 'Visual', value: scores.visual, fullMark: 100 },
    { metric: 'Velocity', value: scores.velocity, fullMark: 100 },
  ];

  const competitorData = competitorMatrix.competitors.map((comp: any) => ({
    name: comp.name.length > 15 ? comp.name.substring(0, 12) + '...' : comp.name,
    ASI: Math.round(comp.asi),
    VDS: Math.round(comp.vds),
    OCI: Math.round(comp.oci),
    VL: Math.round(comp.vl),
  }));

  return (
    <div className="min-h-screen bg-[var(--bg)] relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(225,6,0,0.08),transparent_50%)]" />
      <div className="absolute inset-0 bg-[conic-gradient(from_180deg_at_50%_120%,rgba(225,6,0,0.06)_0deg,transparent_60deg,transparent_300deg,rgba(225,6,0,0.06)_360deg)]" />

      <div className="relative container mx-auto px-8 py-12">
        <div className="mb-8">
          <NeonButton
            variant="secondary"
            onClick={onBack}
            className="text-xs flex items-center gap-2 mb-6"
          >
            <ArrowLeft size={14} />
            Back
          </NeonButton>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-black text-white uppercase tracking-wider mb-2">
                {scan.brand_name}
              </h1>
              <div className="flex items-center gap-4 text-[var(--chrome)]/60 text-sm">
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  {new Date(scan.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
                <div className="text-[var(--chrome)]/30">|</div>
                <div className="uppercase tracking-wider">Social Media Intelligence Report</div>
              </div>
            </div>
            {scan.export_pdf && (
              <NeonButton onClick={onDownloadPDF} className="flex items-center gap-2">
                <Download size={16} />
                Export PDF
              </NeonButton>
            )}
          </div>

          <div className="flex gap-2 mb-8">
            {(['overview', 'competitors', 'strategy'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedTab(tab)}
                className={`px-6 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                  selectedTab === tab
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--panel)] text-[var(--chrome)] hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {selectedTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'AUTHORITY', value: scores.authority, icon: Target },
                { label: 'CLARITY', value: scores.clarity, icon: Eye },
                { label: 'VISUAL POWER', value: scores.visual, icon: Zap },
                { label: 'VELOCITY', value: scores.velocity, icon: TrendingUp },
              ].map((stat) => (
                <GlassCard key={stat.label} className="p-6">
                  <div className="flex flex-col items-center">
                    <stat.icon className="text-[var(--accent)] mb-3" size={24} />
                    <div className="text-3xl font-black text-white font-mono mb-1">{stat.value}</div>
                    <div className="text-xs text-[var(--chrome)]/60 uppercase tracking-wider text-center">
                      {stat.label}
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>

            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-5">
                <GlassCard className="p-8 h-full">
                  <h3 className="text-lg font-black text-white uppercase tracking-wider mb-6 text-center">
                    Authority Matrix
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(200, 201, 204, 0.2)" />
                      <PolarAngleAxis
                        dataKey="metric"
                        stroke="var(--chrome)"
                        style={{ fontSize: '12px' }}
                      />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="var(--chrome)" />
                      <Radar
                        name={scan.brand_name}
                        dataKey="value"
                        stroke="rgb(225, 6, 0)"
                        fill="rgb(225, 6, 0)"
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </GlassCard>
              </div>

              <div className="col-span-7">
                <GlassCard title="Executive Overview" className="p-8 h-full">
                  <div className="prose prose-invert max-w-none">
                    <div className="text-[var(--chrome)] text-sm whitespace-pre-line leading-relaxed">
                      {result.executive_overview}
                    </div>
                  </div>
                </GlassCard>
              </div>
            </div>

            <GlassCard title="Strengths & Opportunities" className="p-8">
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h4 className="text-white font-bold uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                    <CheckCircle2 className="text-green-400" size={18} />
                    Strengths
                  </h4>
                  <div className="space-y-4">
                    {result.strengths_weaknesses.strengths.map((strength: any, idx: number) => (
                      <div key={idx} className="border-l-2 border-green-400 pl-4">
                        <div className="text-white font-bold text-sm">{strength.area}</div>
                        <div className="text-[var(--chrome)]/80 text-xs mt-1">{strength.description}</div>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 bg-[var(--line)] rounded-full h-1.5 overflow-hidden">
                            <div
                              className="h-full bg-green-400"
                              style={{ width: `${strength.score}%` }}
                            />
                          </div>
                          <span className="text-green-400 text-xs font-mono">{strength.score}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-white font-bold uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                    <TrendingUp className="text-[var(--accent)]" size={18} />
                    Opportunities
                  </h4>
                  <div className="space-y-4">
                    {result.strengths_weaknesses.opportunities.map((opp: any, idx: number) => (
                      <div key={idx} className="border-l-2 border-[var(--accent)] pl-4">
                        <div className="text-white font-bold text-sm">{opp.area}</div>
                        <div className="text-[var(--chrome)]/80 text-xs mt-1">{opp.description}</div>
                        <div className="mt-2">
                          <span className="text-[var(--accent)] text-xs font-bold uppercase tracking-wider">
                            Potential: {opp.potential}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {selectedTab === 'competitors' && (
          <div className="space-y-8">
            <GlassCard title="Competitive Intelligence Matrix" className="p-8">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={competitorData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(200, 201, 204, 0.1)" />
                  <XAxis
                    dataKey="name"
                    stroke="var(--chrome)"
                    style={{ fontSize: '11px' }}
                    angle={-15}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis stroke="var(--chrome)" style={{ fontSize: '12px' }} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--panel)',
                      border: '1px solid var(--accent)',
                      borderRadius: '8px',
                      color: 'white',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="ASI" fill="rgb(225, 6, 0)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="VDS" fill="rgb(255, 100, 0)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="OCI" fill="rgb(255, 150, 0)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="VL" fill="rgb(255, 200, 0)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </GlassCard>

            <GlassCard title="Niche Clustering Analysis" className="p-8">
              <div className="space-y-6">
                <div>
                  <div className="text-white font-bold text-sm mb-3">Primary Cluster</div>
                  <div className="inline-block px-4 py-2 bg-[var(--accent)]/10 border border-[var(--accent)] rounded-lg text-[var(--accent)] font-bold">
                    {result.niche_clustering.primaryCluster}
                  </div>
                </div>

                <div>
                  <div className="text-white font-bold text-sm mb-3">Adjacent Opportunities</div>
                  <div className="flex flex-wrap gap-3">
                    {result.niche_clustering.adjacentClusters.map((cluster: any, idx: number) => (
                      <div
                        key={idx}
                        className="px-4 py-2 bg-[var(--panel)] border border-[var(--line)] rounded-lg"
                      >
                        <div className="text-white text-sm font-bold">{cluster.name}</div>
                        <div className="text-[var(--chrome)]/60 text-xs">Strength: {cluster.strength}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {selectedTab === 'strategy' && (
          <div className="space-y-8">
            {[
              { period: 'thirtyDay', title: '30-Day Strategy', color: 'border-green-400' },
              { period: 'sixtyDay', title: '60-Day Strategy', color: 'border-yellow-400' },
              { period: 'ninetyDay', title: '90-Day Strategy', color: 'border-[var(--accent)]' },
            ].map(({ period, title, color }) => {
              const strategy = strategyMap[period];
              return (
                <GlassCard key={period} title={title} className={`p-8 border-l-4 ${color}`}>
                  <div className="mb-6">
                    <div className="text-sm text-[var(--chrome)]/60 uppercase tracking-wider mb-2">Focus Area</div>
                    <div className="text-lg text-white font-bold">{strategy.focus}</div>
                  </div>

                  <div className="mb-6">
                    <div className="text-sm text-[var(--chrome)]/60 uppercase tracking-wider mb-3">Action Items</div>
                    <div className="space-y-2">
                      {strategy.actions.map((action: string, idx: number) => (
                        <div key={idx} className="flex items-start gap-3 text-white text-sm">
                          <div className="mt-1 w-5 h-5 rounded-full bg-[var(--accent)]/20 border border-[var(--accent)] flex items-center justify-center flex-shrink-0">
                            <span className="text-[var(--accent)] text-xs font-bold">{idx + 1}</span>
                          </div>
                          <span>{action}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-[var(--chrome)]/60 uppercase tracking-wider mb-3">Key Performance Indicators</div>
                    <div className="grid grid-cols-3 gap-4">
                      {strategy.kpis.map((kpi: string, idx: number) => (
                        <div key={idx} className="p-3 bg-[var(--panel)] rounded-lg border border-[var(--line)]">
                          <div className="text-[var(--accent)] text-xs font-bold">{kpi}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </GlassCard>
              );
            })}

            <GlassCard className="p-8 bg-gradient-to-r from-[var(--panel)] to-[var(--panel)]/50 border-2 border-[var(--accent)]">
              <div className="text-center">
                <p className="text-white text-lg font-bold italic leading-relaxed">
                  "Your brand doesn't need more noise. It needs alignment, gravity, and authority.<br />
                  The Alpha Strategy is how you build that."
                </p>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
}
