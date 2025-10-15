import { useEffect, useState } from 'react';
import { ArrowLeft, Download, CheckCircle2, Circle, Plus, Trash2, Copy, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Reveal } from './motion/Reveal';
import type { ScanResult } from '../types';

interface ActionItem {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  priority: string;
  completed: boolean;
  completed_at: string | null;
}

interface ScanDetailViewProps {
  scanId: string;
  onBack: () => void;
}

export function ScanDetailView({ scanId, onBack }: ScanDetailViewProps) {
  const [scan, setScan] = useState<any>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    loadScanDetails();
  }, [scanId]);

  async function loadScanDetails() {
    try {
      const { data: scanData, error: scanError } = await supabase
        .from('brand_scans')
        .select('*')
        .eq('id', scanId)
        .single();

      if (scanError) throw scanError;

      const { data: resultsData, error: resultsError } = await supabase
        .from('scan_results')
        .select('*')
        .eq('scan_id', scanId)
        .maybeSingle();

      if (resultsError && resultsError.code !== 'PGRST116') {
        console.error('Error loading results:', resultsError);
      }

      setScan(scanData);

      if (resultsData) {
        setResult(resultsData);
        await generateDefaultActionItems(resultsData);
      } else if (scanData.scan_data) {
        setResult(scanData.scan_data as ScanResult);
        await generateDefaultActionItems(scanData.scan_data as ScanResult);
      } else if (scanData.results) {
        setResult(scanData.results as ScanResult);
        await generateDefaultActionItems(scanData.results as ScanResult);
      }

      await loadActionItems();
    } catch (error) {
      console.error('Error loading scan details:', error);
    } finally {
      setLoading(false);
    }
  }

  async function generateDefaultActionItems(result: ScanResult) {
    const { data: existing } = await supabase
      .from('scan_action_items')
      .select('id')
      .eq('scan_id', scanId);

    if (existing && existing.length > 0) return;

    const defaultItems: any[] = [];

    result.blind_spots.forEach((spot) => {
      defaultItems.push({
        scan_id: scanId,
        title: spot.title,
        description: spot.description,
        category: 'Blind Spot',
        priority: 'high',
      });
    });

    if (result.action_map) {
      Object.entries(result.action_map).forEach(([phase, actions]: [string, any]) => {
        (actions as string[]).forEach((action: string) => {
          defaultItems.push({
            scan_id: scanId,
            title: action.substring(0, 100),
            description: action,
            category: phase.replace('_', ' ').toUpperCase(),
            priority: phase === 'days_0_30' ? 'high' : phase === 'days_30_90' ? 'medium' : 'low',
          });
        });
      });
    }

    if (defaultItems.length > 0) {
      await supabase.from('scan_action_items').insert(defaultItems);
    }
  }

  async function loadActionItems() {
    const { data, error } = await supabase
      .from('scan_action_items')
      .select('*')
      .eq('scan_id', scanId)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setActionItems(data);
    }
  }

  async function toggleActionItem(itemId: string, currentState: boolean) {
    const { error } = await supabase
      .from('scan_action_items')
      .update({
        completed: !currentState,
        completed_at: !currentState ? new Date().toISOString() : null,
      })
      .eq('id', itemId);

    if (!error) {
      await loadActionItems();

      if (!currentState) {
        setTimeout(async () => {
          await deleteActionItem(itemId);
        }, 3000);
      }
    }
  }

  function toggleSelectItem(itemId: string) {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId);
    } else {
      newSelected.add(itemId);
    }
    setSelectedItems(newSelected);
  }

  function selectAll() {
    setSelectedItems(new Set(actionItems.filter(item => !item.completed).map(item => item.id)));
  }

  function deselectAll() {
    setSelectedItems(new Set());
  }

  async function copySelectedTasks() {
    const selected = actionItems.filter(item => selectedItems.has(item.id));
    if (selected.length === 0) return;

    const taskText = selected.map(item => {
      let text = `- ${item.title}`;
      if (item.description) {
        text += `\n  ${item.description}`;
      }
      if (item.category) {
        text += ` [${item.category}]`;
      }
      text += ` (${item.priority} priority)`;
      return text;
    }).join('\n\n');

    const fullText = `Action Items for ${scan.brand_name}:\n\n${taskText}`;

    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }

  async function addActionItem() {
    if (!newItemTitle.trim()) return;

    const { error } = await supabase.from('scan_action_items').insert({
      scan_id: scanId,
      title: newItemTitle,
      category: 'Custom',
      priority: 'medium',
    });

    if (!error) {
      setNewItemTitle('');
      setShowAddForm(false);
      await loadActionItems();
    }
  }

  async function deleteActionItem(itemId: string) {
    const { error } = await supabase
      .from('scan_action_items')
      .delete()
      .eq('id', itemId);

    if (!error) {
      await loadActionItems();
    }
  }

  async function handleExport() {
    if (!result || !scan) return;

    setExporting(true);
    try {
      const { exportScanToPDF } = await import('../lib/pdfExportScan');
      await exportScanToPDF(scan.brand_name, result, scan.scan_mode);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  }

  function getPriorityColor(priority: string): string {
    switch (priority) {
      case 'high': return 'text-red-400';
      case 'medium': return 'text-yellow-400';
      case 'low': return 'text-green-400';
      default: return 'text-gg-silver';
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gg-silver/60">Loading scan details...</div>
      </div>
    );
  }

  if (!scan || !result) {
    return (
      <div className="text-center py-20">
        <p className="text-gg-silver/60">Scan not found</p>
      </div>
    );
  }

  const completedCount = actionItems.filter(item => item.completed).length;
  const progressPercent = actionItems.length > 0 ? (completedCount / actionItems.length) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <Reveal>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all duration-300"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-3xl font-black text-white gg-heading">{scan.brand_name}</h2>
              <p className="text-gg-silver/60 mt-1">
                {new Date(scan.created_at).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-luxury-crimson to-red-600 text-white font-bold uppercase tracking-wider hover:shadow-lg hover:shadow-luxury-crimson/50 transition-all duration-300 disabled:opacity-50"
          >
            <Download className="w-4 h-4 inline mr-2" />
            {exporting ? 'Exporting...' : 'Export PDF'}
          </button>
        </div>
      </Reveal>

      {/* Action Items Progress */}
      <Reveal delay={0.1}>
        <div className="p-8 rounded-2xl bg-gradient-to-br from-[#0a0a0a] to-black border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-black text-white gg-heading">Action Items</h3>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-2xl font-black text-white gg-heading">
                  {completedCount} / {actionItems.length}
                </div>
                <div className="text-gg-silver/60 text-xs uppercase tracking-wider">Completed</div>
              </div>
            </div>
          </div>

          {/* Selection Controls */}
          {actionItems.length > 0 && (
            <div className="flex items-center justify-between mb-4 p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gg-silver/60">
                  {selectedItems.size} selected
                </span>
                {selectedItems.size > 0 && (
                  <button
                    onClick={deselectAll}
                    className="text-xs text-gg-silver/60 hover:text-white underline"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={selectAll}
                  className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-gg-silver text-xs font-bold hover:bg-white/10 transition-all duration-300"
                >
                  Select All
                </button>
                <button
                  onClick={copySelectedTasks}
                  disabled={selectedItems.size === 0}
                  className="px-3 py-1.5 rounded-lg bg-luxury-crimson text-white text-xs font-bold hover:bg-red-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy for Bolt
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
          <div className="w-full bg-white/10 rounded-full h-3 mb-6">
            <div
              className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Action Items List */}
          <div className="space-y-3 mb-4">
            {actionItems.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all duration-300 ${
                  item.completed
                    ? 'bg-green-500/10 border-green-500/30 opacity-60'
                    : selectedItems.has(item.id)
                    ? 'bg-luxury-crimson/10 border-luxury-crimson/40'
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-start gap-4">
                  {!item.completed && (
                    <input
                      type="checkbox"
                      checked={selectedItems.has(item.id)}
                      onChange={() => toggleSelectItem(item.id)}
                      className="mt-1.5 w-5 h-5 rounded border-2 border-white/30 bg-black/50 checked:bg-luxury-crimson checked:border-luxury-crimson cursor-pointer"
                    />
                  )}
                  <button
                    onClick={() => toggleActionItem(item.id, item.completed)}
                    className="mt-1 text-gg-silver hover:text-white transition-colors"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <Circle className="w-6 h-6" />
                    )}
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4
                        className={`font-bold ${
                          item.completed ? 'text-gg-silver/60 line-through' : 'text-white'
                        }`}
                      >
                        {item.title}
                      </h4>
                      {item.category && (
                        <span className="px-2 py-1 rounded bg-white/10 text-gg-silver/80 text-xs font-bold uppercase tracking-wider">
                          {item.category}
                        </span>
                      )}
                      <span className={`text-xs font-bold uppercase ${getPriorityColor(item.priority)}`}>
                        {item.priority}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-gg-silver/60 text-sm">{item.description}</p>
                    )}
                    {item.completed && (
                      <p className="text-green-400 text-xs mt-2 italic">
                        Will be removed in 3 seconds...
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteActionItem(item.id)}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 text-red-400 hover:bg-red-500/10 hover:border-red-500/30 transition-all duration-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Item */}
          {showAddForm ? (
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <input
                type="text"
                value={newItemTitle}
                onChange={(e) => setNewItemTitle(e.target.value)}
                placeholder="Enter action item..."
                className="w-full px-4 py-2 rounded-lg bg-black/50 border border-white/10 text-white placeholder-gg-silver/40 focus:outline-none focus:border-luxury-crimson mb-3"
                onKeyDown={(e) => e.key === 'Enter' && addActionItem()}
              />
              <div className="flex gap-2">
                <button
                  onClick={addActionItem}
                  className="px-4 py-2 rounded-lg bg-luxury-crimson text-white font-bold text-sm hover:bg-red-600 transition-all duration-300"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setNewItemTitle('');
                  }}
                  className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white font-bold text-sm hover:bg-white/10 transition-all duration-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full py-3 rounded-xl border-2 border-dashed border-white/20 text-gg-silver/60 hover:text-white hover:border-white/40 transition-all duration-300 font-bold uppercase tracking-wider"
            >
              <Plus className="w-4 h-4 inline mr-2" />
              Add Custom Action Item
            </button>
          )}
        </div>
      </Reveal>

      {/* Scan Results Overview */}
      <Reveal delay={0.2}>
        <div className="p-8 rounded-2xl bg-gradient-to-br from-[#0a0a0a] to-black border border-white/10">
          <h3 className="text-xl font-black text-white gg-heading mb-6">Rubric Scores</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {result.rubric_scores.map((score, index) => (
              <div key={index} className="p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="text-gg-silver/60 text-xs uppercase tracking-wider font-bold mb-2">
                  {score.category}
                </div>
                <div className="text-3xl font-black text-white gg-heading mb-2">{score.score}/10</div>
                <p className="text-gg-silver/60 text-sm">{score.rationale}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Blind Spots */}
      <Reveal delay={0.3}>
        <div className="p-8 rounded-2xl bg-gradient-to-br from-[#0a0a0a] to-black border border-white/10">
          <h3 className="text-xl font-black text-white gg-heading mb-6">Blind Spots</h3>
          <div className="space-y-4">
            {result.blind_spots.map((spot, index) => (
              <div key={index} className="p-6 rounded-xl bg-red-500/10 border border-red-500/30">
                <h4 className="text-lg font-black text-white mb-2">{spot.title}</h4>
                <p className="text-gg-silver/80 mb-3">{spot.description}</p>
                <div className="p-4 rounded-lg bg-black/50 border border-white/10">
                  <div className="text-gg-silver/60 text-xs uppercase tracking-wider font-bold mb-1">
                    Impact
                  </div>
                  <p className="text-white text-sm">{spot.impact}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
