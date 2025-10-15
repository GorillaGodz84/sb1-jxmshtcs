import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Target, TrendingUp, Users, Globe, Calendar, FileCheck, Plus, X } from 'lucide-react';
import { GlassCard, NeonButton } from './futuristic';

interface SocialScannerIntakeProps {
  onSubmit: (data: SocialScannerData) => void;
  onCancel: () => void;
}

export interface SocialScannerData {
  brandName: string;
  socialHandles: {
    instagram?: string;
    tiktok?: string;
    twitter?: string;
    linkedin?: string;
    facebook?: string;
  };
  competitors: string[];
  categoryKeywords: string;
  platforms: string[];
  timeframe: '30d' | '60d' | '90d';
  includeAdIntelligence: boolean;
  exportPDF: boolean;
  notes?: string;
}

export function SocialScannerIntake({ onSubmit, onCancel }: SocialScannerIntakeProps) {
  const [formData, setFormData] = useState<SocialScannerData>({
    brandName: '',
    socialHandles: {},
    competitors: [],
    categoryKeywords: '',
    platforms: ['instagram', 'tiktok', 'twitter'],
    timeframe: '60d',
    includeAdIntelligence: true,
    exportPDF: true,
    notes: '',
  });

  const [competitorInput, setCompetitorInput] = useState('');

  const handleAddCompetitor = () => {
    if (competitorInput.trim() && formData.competitors.length < 10) {
      setFormData({
        ...formData,
        competitors: [...formData.competitors, competitorInput.trim()],
      });
      setCompetitorInput('');
    }
  };

  const handleRemoveCompetitor = (index: number) => {
    setFormData({
      ...formData,
      competitors: formData.competitors.filter((_, i) => i !== index),
    });
  };

  const togglePlatform = (platform: string) => {
    setFormData({
      ...formData,
      platforms: formData.platforms.includes(platform)
        ? formData.platforms.filter(p => p !== platform)
        : [...formData.platforms, platform],
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.brandName.trim()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] relative overflow-hidden flex items-center justify-center p-8">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(225,6,0,0.08),transparent_50%)]" />
      <div className="absolute inset-0 bg-[conic-gradient(from_180deg_at_50%_120%,rgba(225,6,0,0.06)_0deg,transparent_60deg,transparent_300deg,rgba(225,6,0,0.06)_360deg)]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative max-w-4xl w-full"
      >
        <GlassCard className="p-8">
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Sparkles className="text-[var(--accent)]" size={32} />
              <h1 className="text-4xl font-black text-white uppercase tracking-wider">
                Social Scanner AI
              </h1>
            </div>
            <p className="text-[var(--chrome)]/80 text-sm max-w-2xl mx-auto mb-2">
              Competitive intelligence engine that scrubs social profiles, maps niche clusters, and produces strategic positioning reports
            </p>
            <p className="text-[#4A9EFF] font-bold text-lg">
              Instagram Intelligence Report • $99.99
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Brand Name - Required */}
            <div>
              <label className="block text-white font-bold text-sm mb-2 uppercase tracking-wider">
                Brand / Project Name <span className="text-[var(--accent)]">*</span>
              </label>
              <input
                type="text"
                value={formData.brandName}
                onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                className="w-full px-4 py-3 bg-[var(--bg)] border border-[var(--line)] rounded-xl text-white focus:border-[var(--accent)] focus:outline-none transition-colors"
                placeholder="Enter your brand name"
                required
              />
            </div>

            {/* Social Handles */}
            <div>
              <label className="block text-white font-bold text-sm mb-3 uppercase tracking-wider">
                Social Handles (Optional)
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'instagram', label: 'Instagram', placeholder: '@username' },
                  { key: 'tiktok', label: 'TikTok', placeholder: '@username' },
                  { key: 'twitter', label: 'Twitter/X', placeholder: '@username' },
                  { key: 'linkedin', label: 'LinkedIn', placeholder: 'company-name' },
                  { key: 'facebook', label: 'Facebook', placeholder: 'page-name' },
                ].map((social) => (
                  <input
                    key={social.key}
                    type="text"
                    value={formData.socialHandles[social.key as keyof typeof formData.socialHandles] || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        socialHandles: { ...formData.socialHandles, [social.key]: e.target.value },
                      })
                    }
                    className="px-3 py-2 bg-[var(--bg)] border border-[var(--line)] rounded-lg text-white text-sm focus:border-[var(--accent)] focus:outline-none transition-colors"
                    placeholder={`${social.label}: ${social.placeholder}`}
                  />
                ))}
              </div>
            </div>

            {/* Competitors */}
            <div>
              <label className="block text-white font-bold text-sm mb-3 uppercase tracking-wider">
                Competitors (3-10 recommended)
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={competitorInput}
                  onChange={(e) => setCompetitorInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCompetitor())}
                  className="flex-1 px-4 py-2 bg-[var(--bg)] border border-[var(--line)] rounded-lg text-white text-sm focus:border-[var(--accent)] focus:outline-none transition-colors"
                  placeholder="Add competitor brand or @handle"
                />
                <button
                  type="button"
                  onClick={handleAddCompetitor}
                  className="px-4 py-2 bg-[var(--accent)]/10 border border-[var(--accent)]/30 rounded-lg text-[var(--accent)] hover:bg-[var(--accent)]/20 transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
              {formData.competitors.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.competitors.map((comp, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-3 py-1 bg-[var(--accent)]/10 border border-[var(--accent)]/30 rounded-full text-white text-sm"
                    >
                      <span>{comp}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCompetitor(idx)}
                        className="text-[var(--accent)] hover:text-white transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Category Keywords */}
            <div>
              <label className="block text-white font-bold text-sm mb-2 uppercase tracking-wider">
                Category or Niche Keywords
              </label>
              <input
                type="text"
                value={formData.categoryKeywords}
                onChange={(e) => setFormData({ ...formData, categoryKeywords: e.target.value })}
                className="w-full px-4 py-3 bg-[var(--bg)] border border-[var(--line)] rounded-xl text-white focus:border-[var(--accent)] focus:outline-none transition-colors"
                placeholder="e.g., fitness, wellness, performance training"
              />
            </div>

            {/* Platforms to Scrub */}
            <div>
              <label className="block text-white font-bold text-sm mb-3 uppercase tracking-wider">
                Platforms to Scrub
              </label>
              <div className="flex flex-wrap gap-2">
                {['instagram', 'tiktok', 'twitter', 'linkedin', 'facebook'].map((platform) => (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={`px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                      formData.platforms.includes(platform)
                        ? 'bg-[var(--accent)] text-white border border-[var(--accent)]'
                        : 'bg-[var(--bg)] text-[var(--chrome)] border border-[var(--line)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {platform}
                  </button>
                ))}
              </div>
            </div>

            {/* Timeframe */}
            <div>
              <label className="block text-white font-bold text-sm mb-3 uppercase tracking-wider">
                Timeframe Window
              </label>
              <div className="flex gap-3">
                {(['30d', '60d', '90d'] as const).map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setFormData({ ...formData, timeframe: time })}
                    className={`flex-1 px-4 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                      formData.timeframe === time
                        ? 'bg-[var(--accent)] text-white border border-[var(--accent)]'
                        : 'bg-[var(--bg)] text-[var(--chrome)] border border-[var(--line)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            {/* Options */}
            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={formData.includeAdIntelligence}
                  onChange={(e) => setFormData({ ...formData, includeAdIntelligence: e.target.checked })}
                  className="w-5 h-5 rounded border-[var(--line)] bg-[var(--bg)] checked:bg-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]"
                />
                <span className="text-white text-sm font-bold uppercase tracking-wider group-hover:text-[var(--accent)] transition-colors">
                  Include Ad Intelligence
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={formData.exportPDF}
                  onChange={(e) => setFormData({ ...formData, exportPDF: e.target.checked })}
                  className="w-5 h-5 rounded border-[var(--line)] bg-[var(--bg)] checked:bg-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]"
                />
                <span className="text-white text-sm font-bold uppercase tracking-wider group-hover:text-[var(--accent)] transition-colors">
                  Export PDF on Completion
                </span>
              </label>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-white font-bold text-sm mb-2 uppercase tracking-wider">
                Notes or Filters (Optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-3 bg-[var(--bg)] border border-[var(--line)] rounded-xl text-white focus:border-[var(--accent)] focus:outline-none transition-colors resize-none"
                rows={3}
                placeholder="Region, content exclusions, language preferences..."
              />
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-6 border-t border-[var(--line)]">
              <NeonButton type="button" variant="secondary" onClick={onCancel} className="flex-1">
                Cancel
              </NeonButton>
              <NeonButton type="submit" className="flex-1">
                <Target size={18} />
                Launch Social Scan
              </NeonButton>
            </div>
          </form>
        </GlassCard>
      </motion.div>
    </div>
  );
}
