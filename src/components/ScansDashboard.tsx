import { useEffect, useState } from 'react';
import { FileText, Download, Calendar, TrendingUp, CheckCircle2, Circle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Reveal } from './motion/Reveal';
import type { ScanResult } from '../types';

interface ScanRecord {
  id: string;
  brand_name: string;
  scan_mode: string;
  created_at: string;
  result?: ScanResult;
  actionItemsCompleted?: number;
  actionItemsTotal?: number;
}

interface ScansDashboardProps {
  onViewScan: (scanId: string) => void;
}

export function ScansDashboard({ onViewScan }: ScansDashboardProps) {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedScan, setSelectedScan] = useState<string | null>(null);

  useEffect(() => {
    loadScans();
  }, []);

  async function loadScans() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: scansData, error } = await supabase
        .from('brand_scans')
        .select(`
          id,
          brand_name,
          scan_mode,
          created_at,
          scan_results (
            rubric_scores,
            blind_spots,
            priority_move,
            overall_verdict,
            action_map,
            expansion_strategy
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const enrichedScans = await Promise.all(
        (scansData || []).map(async (scan: any) => {
          const { data: actionItems } = await supabase
            .from('scan_action_items')
            .select('completed')
            .eq('scan_id', scan.id);

          const completed = actionItems?.filter(item => item.completed).length || 0;
          const total = actionItems?.length || 0;

          return {
            id: scan.id,
            brand_name: scan.brand_name,
            scan_mode: scan.scan_mode,
            created_at: scan.created_at,
            result: scan.scan_results?.[0],
            actionItemsCompleted: completed,
            actionItemsTotal: total,
          };
        })
      );

      setScans(enrichedScans);
    } catch (error) {
      console.error('Error loading scans:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleExport(scan: ScanRecord) {
    if (!scan.result) return;

    setSelectedScan(scan.id);
    try {
      const { exportScanToPDF } = await import('../lib/pdfExportScan');
      await exportScanToPDF(scan.brand_name, scan.result, scan.scan_mode as any);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setSelectedScan(null);
    }
  }

  function getScanModeLabel(mode: string): string {
    switch (mode) {
      case 'scan': return 'Quick Scan';
      case 'fullbreakdown': return 'Full Breakdown';
      case 'alphaedition': return 'Alpha Edition';
      default: return mode;
    }
  }

  function getScanModeColor(mode: string): string {
    switch (mode) {
      case 'scan': return 'from-blue-500/20 to-blue-600/20 border-blue-500/30';
      case 'fullbreakdown': return 'from-purple-500/20 to-purple-600/20 border-purple-500/30';
      case 'alphaedition': return 'from-red-500/20 to-red-600/20 border-red-500/30';
      default: return 'from-gray-500/20 to-gray-600/20 border-gray-500/30';
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gg-silver/60">Loading scans...</div>
      </div>
    );
  }

  if (scans.length === 0) {
    return (
      <Reveal>
        <div className="text-center py-20">
          <FileText className="w-16 h-16 text-gg-silver/40 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-white mb-2">No Scans Yet</h3>
          <p className="text-gg-silver/60">Run your first brand scan to see results here</p>
        </div>
      </Reveal>
    );
  }

  return (
    <div className="space-y-6">
      <Reveal>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black text-white gg-heading">Your Scans</h2>
            <p className="text-gg-silver/60 mt-2">View, manage, and export your brand analysis reports</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-black text-white gg-heading">{scans.length}</div>
            <div className="text-gg-silver/60 text-sm uppercase tracking-wider">Total Scans</div>
          </div>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-6">
        {scans.map((scan, index) => (
          <Reveal key={scan.id} delay={index * 0.1}>
            <div className="group relative p-8 rounded-2xl bg-gradient-to-br from-[#0a0a0a] to-black border border-white/10 hover:border-white/20 transition-all duration-300">
              {/* Top Row: Brand Name and Mode Badge */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-black text-white gg-heading mb-2">
                    {scan.brand_name}
                  </h3>
                  <div className="flex items-center gap-2 text-gg-silver/60 text-sm">
                    <Calendar className="w-4 h-4" />
                    {new Date(scan.created_at).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </div>
                <div className={`px-4 py-2 rounded-lg bg-gradient-to-br border ${getScanModeColor(scan.scan_mode)}`}>
                  <span className="text-white font-bold text-sm uppercase tracking-wider">
                    {getScanModeLabel(scan.scan_mode)}
                  </span>
                </div>
              </div>

              {/* Progress Section */}
              {scan.actionItemsTotal > 0 && (
                <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gg-silver/80 text-sm font-bold uppercase tracking-wider">
                      Action Items Progress
                    </span>
                    <span className="text-white font-bold">
                      {scan.actionItemsCompleted} / {scan.actionItemsTotal}
                    </span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${(scan.actionItemsCompleted / scan.actionItemsTotal) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Stats Row */}
              {scan.result && (
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-gg-silver/60 text-xs uppercase tracking-wider font-bold mb-1">
                      Rubric Scores
                    </div>
                    <div className="text-2xl font-black text-white gg-heading">
                      {scan.result.rubric_scores.length}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-gg-silver/60 text-xs uppercase tracking-wider font-bold mb-1">
                      Blind Spots
                    </div>
                    <div className="text-2xl font-black text-white gg-heading">
                      {scan.result.blind_spots.length}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-gg-silver/60 text-xs uppercase tracking-wider font-bold mb-1">
                      Avg Score
                    </div>
                    <div className="text-2xl font-black text-white gg-heading">
                      {Math.round(
                        scan.result.rubric_scores.reduce((sum, s) => sum + s.score, 0) /
                          scan.result.rubric_scores.length
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => onViewScan(scan.id)}
                  className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-luxury-crimson to-red-600 text-white font-bold uppercase tracking-wider hover:shadow-lg hover:shadow-luxury-crimson/50 transition-all duration-300"
                >
                  <FileText className="w-4 h-4 inline mr-2" />
                  View Details
                </button>
                <button
                  onClick={() => handleExport(scan)}
                  disabled={selectedScan === scan.id || !scan.result}
                  className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-bold uppercase tracking-wider hover:bg-white/10 hover:border-white/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="w-4 h-4 inline mr-2" />
                  {selectedScan === scan.id ? 'Exporting...' : 'Export PDF'}
                </button>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
