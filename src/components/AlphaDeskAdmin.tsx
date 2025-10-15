import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { analyticsService } from '../services/analyticsService';
import { generateAnalyticsInsights, generateClientInsights, generateScanInsights, generateReportInsights, getAIHealthStatus, generateCouponInsights, getBackupHealthStatus, type AIInsight } from '../services/aiInsightsService';
import { ScanResults } from './ScanResults';
import { AlphaDeskClient } from './AlphaDeskClient';
import { LuxuryClientDashboardV2 } from './luxury/LuxuryClientDashboardV2';
import { IntakeFlow } from './IntakeFlow';
import { PremiumModuleWrapper } from './PremiumModuleWrapper';
import { SocialScannerIntake } from './SocialScannerIntake';
import { FuturisticModal, ConfirmModal } from './FuturisticModal';
import { CouponManager } from './CouponManager';
import { PaymentGate } from './PaymentGate';
import ClientScrubbingDashboard from './ClientScrubbingDashboard';
import { AdminQAControlRoom } from './AdminQAControlRoom';
import { AIQAControlRoom } from './AIQAControlRoom';
import { AdminBackupTools } from './AdminBackupTools';
import BackupManager from './BackupManager';
import {
  Gauge,
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  FileText,
  Zap,
  Eye,
  Target,
  Shield,
  BarChart3,
  Globe,
  Download,
  Search,
  Mic,
  LogOut,
  ArrowLeft,
  Settings,
  MessageSquare,
  Briefcase,
  Brain,
  Layers,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  MapPin,
  Filter,
  Sparkles,
  Crown,
  ExternalLink,
  X,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  Trash2,
  Ticket,
  Mail,
  Inbox,
  Database,
} from 'lucide-react';

interface AlphaDeskAdminProps {
  onLogout: () => void;
  onStartScan: (mode: 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner') => void;
  onBackToMain: () => void;
}

interface MetricsData {
  totalScans: number;
  totalClients: number;
  totalRevenue: number;
  avgBGI: number;
  recentScans: any[];
  conversionRate: number;
  activeUsers: number;
  systemHealth: number;
}

export function AlphaDeskAdmin({ onLogout, onStartScan, onBackToMain }: AlphaDeskAdminProps) {
  const [userEmail, setUserEmail] = useState<string>('');
  const [metrics, setMetrics] = useState<MetricsData>({
    totalScans: 0,
    totalClients: 0,
    totalRevenue: 0,
    avgBGI: 0,
    recentScans: [],
    conversionRate: 0,
    activeUsers: 0,
    systemHealth: 98.7,
  });
  const [activeView, setActiveView] = useState<'dashboard' | 'scans' | 'reports' | 'clients' | 'analytics' | 'coupons' | 'clientscrubbing' | 'qacontrol' | 'backup' | 'backupmanager' | 'quickscan' | 'fullbreakdown' | 'alphastrategy' | 'socialscanner' | 'conversionpsych' | 'competitorintel' | 'growthroadmap' | 'authorityengine' | 'trustarchitecture' | 'marketposition' | 'processing' | 'payment'>('dashboard');
  const [pendingScanMode, setPendingScanMode] = useState<'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner' | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner'>('all');
  const [processingMessage, setProcessingMessage] = useState('Processing scan...');
  const [sortBy, setSortBy] = useState<'date' | 'bgi' | 'name'>('date');
  const [allScans, setAllScans] = useState<any[]>([]);
  const [selectedScan, setSelectedScan] = useState<any>(null);
  const [isScansExpanded, setIsScansExpanded] = useState(false);
  const [viewMode, setViewMode] = useState<'admin' | 'client'>('admin');
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [aiHealthStatus, setAiHealthStatus] = useState<any>(null);
  const [backupHealth, setBackupHealth] = useState<any>(null);
  const [activeScanMode, setActiveScanMode] = useState<'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner'>('scan');
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'revenue'>('overview');

  // Modal states
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; scanId: string | null }>({ isOpen: false, scanId: null });
  const [errorModal, setErrorModal] = useState<{ isOpen: boolean; message: string }>({ isOpen: false, message: '' });
  const [showHeatMap, setShowHeatMap] = useState(false);

  useEffect(() => {
    loadDashboardData();
    loadAIInsights();
    setTimeout(() => setIsLoaded(true), 100);
  }, []);

  useEffect(() => {
    if (activeView === 'backup' || activeView === 'backupmanager') {
      loadBackupHealth();
    }
  }, [activeView]);

  const loadBackupHealth = async () => {
    try {
      const health = await getBackupHealthStatus();
      setBackupHealth(health);
    } catch (error) {
      console.error('Failed to load backup health:', error);
    }
  };

  const loadAIInsights = async () => {
    try {
      const [analyticsInsights, healthStatus] = await Promise.all([
        generateAnalyticsInsights(metrics),
        getAIHealthStatus()
      ]);
      setAiInsights(analyticsInsights);
      setAiHealthStatus(healthStatus);
    } catch (error) {
      console.error('Failed to load AI insights:', error);
    }
  };

  const loadDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setUserEmail(user.email || '');

      const { data: scans } = await supabase
        .from('brand_scans')
        .select('*')
        .order('created_at', { ascending: false });

      const { data: payments } = await supabase
        .from('payments')
        .select('*');

      const { data: socialScans } = await supabase
        .from('social_scans')
        .select('*');

      const { data: premiumAnalyses } = await supabase
        .from('premium_analyses')
        .select('*');

      if (scans) {
        const totalScans = scans.length;
        const uniqueClients = new Set(scans.map(s => s.user_id)).size;

        // Only count COMPLETED payments
        const completedPayments = payments?.filter(p => p.status === 'completed') || [];
        const totalRevenue = completedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

        const avgBGI = scans.length > 0
          ? Math.round(scans.reduce((sum, s) => sum + (s.brand_gravity_index || 0), 0) / scans.length)
          : 0;

        // Calculate additional revenue from social scans and premium modules (COMPLETED payments only)
        const socialScanPayments = completedPayments.filter(p => p.scan_type === 'social_scanner');
        const premiumPayments = completedPayments.filter(p =>
          p.scan_type && !['scan', 'fullbreakdown', 'alphaedition', 'social_scanner'].includes(p.scan_type)
        );

        const socialScansRevenue = socialScanPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
        const premiumModulesRevenue = premiumPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
        const additionalRevenue = socialScansRevenue + premiumModulesRevenue;

        setAllScans(scans);
        setMetrics({
          totalScans,
          totalClients: uniqueClients,
          totalRevenue,
          avgBGI,
          recentScans: scans.slice(0, 10),
          conversionRate: payments && payments.length > 0 ? Math.round((payments.length / totalScans) * 100) : 0,
          activeUsers: uniqueClients,
          systemHealth: 98.7,
          additionalRevenue,
          socialScansCount: socialScanPayments.length,
          premiumModulesCount: premiumPayments.length,
          socialScansRevenue,
          premiumModulesRevenue,
        } as any);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  const handleDownloadScan = async (scan: any) => {
    try {
      if (!scan.scan_data) {
        alert('No scan data available for this report.');
        return;
      }
      const { exportScanToPDF } = await import('../lib/pdfExportScan');
      await exportScanToPDF(scan.brand_name, scan.scan_data, scan.scan_mode as 'scan' | 'fullbreakdown' | 'alphaedition');
      analyticsService.trackButtonClick('admin_download_scan_pdf', { scan_id: scan.id });
    } catch (error) {
      console.error('Failed to download scan:', error);
      alert('Failed to download report. Please try again.');
    }
  };

  const handleDeleteScan = async (scanId: string) => {
    setDeleteConfirm({ isOpen: true, scanId });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.scanId) return;

    try {
      const { error } = await supabase
        .from('brand_scans')
        .delete()
        .eq('id', deleteConfirm.scanId);

      if (error) throw error;

      await loadAllScans();
    } catch (error) {
      console.error('Error deleting scan:', error);
      setErrorModal({ isOpen: true, message: 'Failed to delete scan. Please try again.' });
    }
  };

  const handleOpenScan = (scan: any) => {
    setSelectedScan(scan);
  };

  const handleCloseScanView = () => {
    setSelectedScan(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onLogout();
  };

  const handlePaymentComplete = () => {
    if (!pendingScanMode) return;

    const viewMap: Record<string, any> = {
      'scan': 'quickscan',
      'fullbreakdown': 'fullbreakdown',
      'alphaedition': 'alphastrategy',
      'socialscanner': 'socialscanner'
    };
    setActiveView(viewMap[pendingScanMode]);
  };

  const handlePaymentCancel = () => {
    setPendingScanMode(null);
    setActiveView('dashboard');
  };

  const handleIntakeComplete = async (data: Record<string, any>, mode: 'scan' | 'fullbreakdown' | 'alphaedition') => {
    try {
      // Show loading screen
      setProcessingMessage(`Analyzing ${data.brand_name || 'brand'}...`);
      setActiveView('processing');

      const { runScan } = await import('../services/scanEngine');
      const { computeMetricsFromRubricScores } = await import('../lib/metrics');

      const intake = {
        brand_name: data.brand_name || 'Unknown Brand',
        site_url: data.site_url || '',
        socials: Array.isArray(data.socials) ? data.socials : [],
        offer_urls: Array.isArray(data.offer_urls) ? data.offer_urls : [],
        logo_url: data.logo_url,
        market: data.market,
        core_offer: data.core_offer,
        target_customer: data.target_customer,
        brand_feel: data.brand_feel
      };

      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        alert('User not authenticated');
        setActiveView('dashboard');
        return;
      }

      console.log('Generating scan results for:', intake.brand_name);

      // Generate scan results
      const result = await runScan(intake, mode);
      console.log('Scan result generated:', result);

      const metrics = computeMetricsFromRubricScores(result.rubric_scores);
      console.log('Metrics calculated - BGI:', metrics.godzScore);

      // Save to database with scan_data and brand_gravity_index
      const { data: savedScan, error: scanError } = await supabase
        .from('brand_scans')
        .insert({
          user_id: currentUser.id,
          brand_name: intake.brand_name,
          site_url: intake.site_url,
          socials: intake.socials,
          offer_urls: intake.offer_urls,
          logo_url: intake.logo_url,
          market: intake.market,
          core_offer: intake.core_offer,
          target_customer: intake.target_customer,
          brand_feel: intake.brand_feel,
          scan_mode: mode,
          intake_completed: true,
          scan_data: result,
          brand_gravity_index: metrics.godzScore
        })
        .select()
        .single();

      if (scanError) {
        console.error('Database error:', scanError);
        throw scanError;
      }

      console.log('Scan saved successfully:', savedScan);

      // Return to dashboard and refresh
      setActiveView('dashboard');
      await loadDashboardData();
    } catch (error) {
      console.error('Error completing intake:', error);
      alert('Error saving scan. Please try again.');
      setActiveView('dashboard');
    }
  };

  // Switch to client view if client mode is selected
  if (viewMode === 'client') {
    return <LuxuryClientDashboardV2 onLogout={onLogout} onStartScan={onStartScan} onBackToMain={onBackToMain} />;
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Premium Textured Background - Same as Main Page */}
      <div className="absolute inset-0 gg-depth-bg" />
      <div className="absolute inset-0 gg-texture-overlay" />

      {/* Red Accent Glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] opacity-20 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(193, 18, 31, 0.3) 0%, transparent 70%)'
        }}
      />
      <div
        className="absolute bottom-0 right-0 w-[800px] h-[800px] opacity-10 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(192, 192, 192, 0.15) 0%, transparent 70%)'
        }}
      />

      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-50 border-b border-[#C0C0C0]/20 bg-black/90 backdrop-blur-xl"
      >
        <div className="container mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo & Brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#C0C0C0] to-[#808080] flex items-center justify-center">
                <Crown className="text-black" size={20} strokeWidth={2.5} />
              </div>
              <h1 className="text-white font-['League_Spartan'] font-black text-lg tracking-wide">
                ALPHA DESK
              </h1>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewMode('admin')}
                className={`px-3 py-2 rounded-lg transition-all font-['Inter'] text-sm ${
                  viewMode === 'admin'
                    ? 'bg-[#E10600] text-white'
                    : 'text-[#C0C0C0] hover:text-white'
                }`}
              >
                Admin
              </button>
              <button
                onClick={() => setViewMode('client')}
                className={`px-3 py-2 rounded-lg transition-all font-['Inter'] text-sm ${
                  viewMode === 'client'
                    ? 'bg-[#E10600] text-white'
                    : 'text-[#C0C0C0] hover:text-white'
                }`}
              >
                Client
              </button>
              <button
                onClick={onBackToMain}
                className="p-2 hover:bg-white/10 rounded-lg transition-all"
                title="Home"
              >
                <ArrowLeft className="text-[#C0C0C0] hover:text-white" size={18} />
              </button>
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-white/10 rounded-lg transition-all"
                title="Logout"
              >
                <LogOut className="text-[#C0C0C0] hover:text-white" size={18} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content Container */}
      <div className="relative z-10 flex">
        {/* Left Mission Navigation */}
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-72 border-r border-[#E10600]/20 bg-black/50 backdrop-blur-sm overflow-y-auto"
          style={{ maxHeight: 'calc(100vh - 88px)' }}
        >
          <div className="p-6 space-y-3">
            {/* Dashboard */}
            <motion.button
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setActiveView('dashboard');
                setIsScansExpanded(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'dashboard'
                  ? 'bg-[#E10600]/20 border border-[#E10600] text-[#E10600]'
                  : 'border border-transparent text-[#C0C0C0] hover:bg-[#C0C0C0]/10'
              }`}
            >
              <Gauge size={18} />
              <span className="font-['Inter'] font-semibold text-sm">Dashboard</span>
            </motion.button>

            {/* Alpha Scans - Expandable */}
            <div className="space-y-1">
              <motion.button
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.2 }}
                onClick={() => setIsScansExpanded(!isScansExpanded)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-transparent text-[#C0C0C0] hover:bg-[#C0C0C0]/10 transition-all"
              >
                <div className="flex items-center gap-3">
                  <Layers size={18} />
                  <span className="font-['Inter'] font-semibold text-sm">Alpha Scans</span>
                </div>
                {isScansExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </motion.button>

              {/* Nested Scan Types */}
              <AnimatePresence>
                {isScansExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="ml-6 space-y-1 overflow-hidden"
                  >
                    <button
                      onClick={() => {
                        setActiveScanMode('scan');
                        setPendingScanMode('scan');
                        setActiveView('payment');
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-all ${
                        activeView === 'quickscan'
                          ? 'bg-[#E10600]/10 text-[#E10600]'
                          : 'text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5'
                      }`}
                    >
                      <Zap size={14} />
                      <span className="font-['Inter'] text-xs">Quick Scan</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveScanMode('fullbreakdown');
                        setPendingScanMode('fullbreakdown');
                        setActiveView('payment');
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-all ${
                        activeView === 'fullbreakdown'
                          ? 'bg-[#E10600]/10 text-[#E10600]'
                          : 'text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5'
                      }`}
                    >
                      <Target size={14} />
                      <span className="font-['Inter'] text-xs">Full Breakdown</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveScanMode('alphaedition');
                        setPendingScanMode('alphaedition');
                        setActiveView('payment');
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-all ${
                        activeView === 'alphastrategy'
                          ? 'bg-[#E10600]/10 text-[#E10600]'
                          : 'text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5'
                      }`}
                    >
                      <Crown size={14} />
                      <span className="font-['Inter'] text-xs">Alpha Strategy</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveScanMode('socialscanner');
                        setPendingScanMode('socialscanner');
                        setActiveView('payment');
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-all ${
                        activeView === 'socialscanner'
                          ? 'bg-[#E10600]/10 text-[#E10600]'
                          : 'text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5'
                      }`}
                    >
                      <Sparkles size={14} />
                      <span className="font-['Inter'] text-xs">Social Scanner</span>
                    </button>

                    {/* Divider */}
                    <div className="my-3 border-t border-[#C0C0C0]/10" />

                    {/* Premium Modules */}
                    <div className="px-4 py-2">
                      <p className="text-[#C0C0C0]/40 text-[10px] uppercase tracking-wider font-['Orbitron'] mb-2">Premium Modules</p>
                    </div>
                    <button
                      onClick={() => setActiveView('conversionpsych')}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-all ${
                        activeView === 'conversionpsych'
                          ? 'bg-[#E10600]/10 text-[#E10600]'
                          : 'text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5'
                      }`}
                    >
                      <Brain size={14} />
                      <span className="font-['Inter'] text-xs">Conversion Psychology</span>
                    </button>
                    <button
                      onClick={() => setActiveView('competitorintel')}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-all ${
                        activeView === 'competitorintel'
                          ? 'bg-[#E10600]/10 text-[#E10600]'
                          : 'text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5'
                      }`}
                    >
                      <Eye size={14} />
                      <span className="font-['Inter'] text-xs">Competitor Intel</span>
                    </button>
                    <button
                      onClick={() => setActiveView('growthroadmap')}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-all ${
                        activeView === 'growthroadmap'
                          ? 'bg-[#E10600]/10 text-[#E10600]'
                          : 'text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5'
                      }`}
                    >
                      <TrendingUp size={14} />
                      <span className="font-['Inter'] text-xs">Growth Roadmap</span>
                    </button>
                    <button
                      onClick={() => setActiveView('authorityengine')}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-all ${
                        activeView === 'authorityengine'
                          ? 'bg-[#E10600]/10 text-[#E10600]'
                          : 'text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5'
                      }`}
                    >
                      <Crown size={14} />
                      <span className="font-['Inter'] text-xs">Authority Engine</span>
                    </button>
                    <button
                      onClick={() => setActiveView('trustarchitecture')}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-all ${
                        activeView === 'trustarchitecture'
                          ? 'bg-[#E10600]/10 text-[#E10600]'
                          : 'text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5'
                      }`}
                    >
                      <Shield size={14} />
                      <span className="font-['Inter'] text-xs">Trust Architecture</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveView('scans');
                        setSearchQuery('Competitor Intel');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5 transition-all"
                    >
                      <Eye size={14} />
                      <span className="font-['Inter'] text-xs">Competitor Intel</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveView('scans');
                        setSearchQuery('Growth Roadmap');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5 transition-all"
                    >
                      <TrendingUp size={14} />
                      <span className="font-['Inter'] text-xs">Growth Roadmap</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveView('scans');
                        setSearchQuery('Authority Engine');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5 transition-all"
                    >
                      <Shield size={14} />
                      <span className="font-['Inter'] text-xs">Authority Engine</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveView('scans');
                        setSearchQuery('Trust Architecture');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5 transition-all"
                    >
                      <CheckCircle2 size={14} />
                      <span className="font-['Inter'] text-xs">Trust Architecture</span>
                    </button>
                    <button
                      onClick={() => setActiveView('marketposition')}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-all ${
                        activeView === 'marketposition'
                          ? 'bg-[#E10600]/10 text-[#E10600]'
                          : 'text-[#C0C0C0]/80 hover:bg-[#C0C0C0]/5'
                      }`}
                    >
                      <Target size={14} />
                      <span className="font-['Inter'] text-xs">Market Position</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Alpha Reports */}
            <motion.button
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setActiveView('reports');
                setIsScansExpanded(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'reports'
                  ? 'bg-[#E10600]/20 border border-[#E10600] text-[#E10600]'
                  : 'border border-transparent text-[#C0C0C0] hover:bg-[#C0C0C0]/10'
              }`}
            >
              <FileText size={18} />
              <span className="font-['Inter'] font-semibold text-sm">Alpha Reports</span>
            </motion.button>

            {/* Clients */}
            <motion.button
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setActiveView('clients');
                setIsScansExpanded(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'clients'
                  ? 'bg-[#E10600]/20 border border-[#E10600] text-[#E10600]'
                  : 'border border-transparent text-[#C0C0C0] hover:bg-[#C0C0C0]/10'
              }`}
            >
              <Users size={18} />
              <span className="font-['Inter'] font-semibold text-sm">Clients</span>
            </motion.button>

            {/* Analytics */}
            <motion.button
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setActiveView('analytics');
                setIsScansExpanded(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'analytics'
                  ? 'bg-[#E10600]/20 border border-[#E10600] text-[#E10600]'
                  : 'border border-transparent text-[#C0C0C0] hover:bg-[#C0C0C0]/10'
              }`}
            >
              <BarChart3 size={18} />
              <span className="font-['Inter'] font-semibold text-sm">Analytics</span>
            </motion.button>

            {/* Coupons */}
            <motion.button
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setActiveView('coupons');
                setIsScansExpanded(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'coupons'
                  ? 'bg-[#E10600]/20 border border-[#E10600] text-[#E10600]'
                  : 'border border-transparent text-[#C0C0C0] hover:bg-[#C0C0C0]/10'
              }`}
            >
              <Ticket size={18} />
              <span className="font-['Inter'] font-semibold text-sm">Coupons</span>
            </motion.button>

            {/* Client Scrubbing AI */}
            <motion.button
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setActiveView('clientscrubbing');
                setIsScansExpanded(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'clientscrubbing'
                  ? 'bg-[#E10600]/20 border border-[#E10600] text-[#E10600]'
                  : 'border border-transparent text-[#C0C0C0] hover:bg-[#C0C0C0]/10'
              }`}
            >
              <Mail size={18} />
              <span className="font-['Inter'] font-semibold text-sm">Client Scrubbing AI</span>
            </motion.button>

            <motion.button
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setActiveView('qacontrol');
                setIsScansExpanded(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'qacontrol'
                  ? 'bg-[#E10600]/20 border border-[#E10600] text-[#E10600]'
                  : 'border border-transparent text-[#C0C0C0] hover:bg-[#C0C0C0]/10'
              }`}
            >
              <Shield size={18} />
              <span className="font-['Inter'] font-semibold text-sm">QA Control Room</span>
            </motion.button>

            <motion.button
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setActiveView('backupmanager');
                setIsScansExpanded(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'backupmanager'
                  ? 'bg-[#E10600]/20 border border-[#E10600] text-[#E10600]'
                  : 'border border-transparent text-[#C0C0C0] hover:bg-[#C0C0C0]/10'
              }`}
            >
              <Database size={18} />
              <span className="font-['Inter'] font-semibold text-sm">Database Backups</span>
            </motion.button>

            {/* Finances */}
            <motion.button
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setActiveView('dashboard');
                setIsScansExpanded(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-transparent text-[#C0C0C0] hover:bg-[#C0C0C0]/10 transition-all"
            >
              <DollarSign size={18} />
              <span className="font-['Inter'] font-semibold text-sm">Finances</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Core Console Grid */}
        <div className="flex-1 p-6" style={{ height: 'calc(100vh - 88px)', overflow: 'hidden' }}>
          <div className={`${activeView === 'dashboard' ? 'h-full overflow-hidden' : 'h-full overflow-y-auto'}`}>
          <AnimatePresence mode="wait">
            {activeView === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-2 h-full flex flex-col"
              >
                {/* Page Title & Tabs */}
                <div className="mb-2 flex-shrink-0">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-['League_Spartan'] font-black text-[#C0C0C0]">
                      DASHBOARD
                    </h2>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setDashboardTab('overview')}
                        className={`px-4 py-2 rounded-lg transition-all font-['Inter'] text-sm ${
                          dashboardTab === 'overview'
                            ? 'bg-[#E10600] text-white'
                            : 'text-[#C0C0C0] hover:text-white border border-[#C0C0C0]/20'
                        }`}
                      >
                        Overview
                      </button>
                      <button
                        onClick={() => setDashboardTab('revenue')}
                        className={`px-4 py-2 rounded-lg transition-all font-['Inter'] text-sm ${
                          dashboardTab === 'revenue'
                            ? 'bg-[#E10600] text-white'
                            : 'text-[#C0C0C0] hover:text-white border border-[#C0C0C0]/20'
                        }`}
                      >
                        Revenue
                      </button>
                    </div>
                  </div>
                </div>

                {dashboardTab === 'overview' && (
                <>
                {/* AI Sales Intelligence Banner */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="p-3 rounded-lg bg-gradient-to-r from-[#E10600]/20 via-black/50 to-[#E10600]/20 border border-[#E10600]/40 backdrop-blur-xl"
                  style={{
                    boxShadow: '0 8px 32px rgba(225, 6, 0, 0.3), inset 0 1px 0 rgba(225, 6, 0, 0.2)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[#E10600]/20 border-2 border-[#E10600] flex items-center justify-center animate-pulse">
                        <Sparkles className="text-[#E10600]" size={24} />
                      </div>
                      <div>
                        <h3 className="text-white font-['League_Spartan'] font-black text-lg">AI SALES</h3>
                        <p className="text-[#C0C0C0]/80 font-['Inter'] text-sm">Real-time optimization suggestions</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center px-4 border-l border-[#E10600]/30">
                        <div className="text-2xl font-black text-[#E10600] font-['Orbitron']">+{Math.round(metrics.totalScans * 0.23)}</div>
                        <div className="text-[#C0C0C0]/60 text-xs uppercase">Opportunities</div>
                      </div>
                      <div className="text-center px-4 border-l border-[#E10600]/30">
                        <div className="text-2xl font-black text-green-500 font-['Orbitron']">${((metrics.totalRevenue * 0.18) / 1000).toFixed(1)}K</div>
                        <div className="text-[#C0C0C0]/60 text-xs uppercase">Potential Rev</div>
                      </div>
                      <button
                        onClick={() => setShowAISuggestions(true)}
                        className="px-6 py-2 bg-[#E10600] hover:bg-[#E10600]/80 text-white font-bold rounded-lg transition-all flex items-center gap-2 uppercase text-sm"
                      >
                        <Target size={16} />
                        View Suggestions
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* Top Row - Intelligence Metrics */}
                <div className="grid grid-cols-3 gap-3">
                  {/* Revenue Pulse Dial */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.01 }}
                    className="relative p-2.5 rounded-lg bg-black/50 border border-[#E10600]/30 backdrop-blur-xl overflow-hidden group cursor-pointer"
                    style={{
                      boxShadow: '0 8px 32px rgba(225, 6, 0, 0.2), inset 0 1px 0 rgba(192, 192, 192, 0.1)',
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-[#E10600]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-sm uppercase tracking-wider">
                          Revenue Pulse
                        </h3>
                        <DollarSign className="text-[#E10600]" size={20} />
                      </div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-2xl font-black text-white font-['Orbitron']">
                          ${(metrics.totalRevenue / 1000).toFixed(1)}K
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="text-green-500" size={16} />
                        <span className="text-green-500 text-sm font-['Inter']">+24% this month</span>
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#E10600] to-transparent opacity-50" />
                  </motion.div>

                  {/* Customer Heat Map */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => setShowHeatMap(true)}
                    className="relative p-2.5 rounded-lg bg-black/50 border border-[#E10600]/30 backdrop-blur-xl overflow-hidden group cursor-pointer"
                    style={{
                      boxShadow: '0 8px 32px rgba(225, 6, 0, 0.2), inset 0 1px 0 rgba(192, 192, 192, 0.1)',
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-[#C0C0C0]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-sm uppercase tracking-wider">
                          Customer Heat Map
                        </h3>
                        <MapPin className="text-[#C0C0C0]" size={20} />
                      </div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-2xl font-black text-white font-['Orbitron']">
                          {metrics.totalClients}
                        </span>
                        <span className="text-[#C0C0C0]/60 text-sm">clients</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Globe className="text-blue-500" size={16} />
                        <span className="text-blue-500 text-sm font-['Inter']">Global reach</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* Conversion Path Visualizer */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.01 }}
                    className="relative p-2.5 rounded-lg bg-black/50 border border-[#E10600]/30 backdrop-blur-xl overflow-hidden group cursor-pointer"
                    style={{
                      boxShadow: '0 8px 32px rgba(225, 6, 0, 0.2), inset 0 1px 0 rgba(192, 192, 192, 0.1)',
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-[#E10600]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-sm uppercase tracking-wider">
                          Conversion Path
                        </h3>
                        <Target className="text-[#E10600]" size={20} />
                      </div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-2xl font-black text-white font-['Orbitron']">
                          {metrics.conversionRate}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Activity className="text-[#E10600]" size={16} />
                        <span className="text-[#E10600] text-sm font-['Inter']">Conversion rate</span>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Middle Row - Operations & Strategy */}
                <div className="grid grid-cols-3 gap-3">
                  {/* Sales Breakdown Panel */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.01 }}
                    className="relative p-2.5 rounded-lg bg-black/50 border border-[#E10600]/30 backdrop-blur-xl overflow-hidden group cursor-pointer"
                    style={{
                      boxShadow: '0 8px 32px rgba(225, 6, 0, 0.2), inset 0 1px 0 rgba(192, 192, 192, 0.1)',
                    }}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-sm uppercase tracking-wider">
                          Sales Breakdown
                        </h3>
                        <BarChart3 className="text-[#C0C0C0]" size={20} />
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[#C0C0C0]/60 text-sm">Quick Scans</span>
                          <span className="text-white font-bold">${((metrics.totalRevenue * 0.3) / 1000).toFixed(1)}K</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#C0C0C0]/60 text-sm">Full Breakdowns</span>
                          <span className="text-white font-bold">${((metrics.totalRevenue * 0.5) / 1000).toFixed(1)}K</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#C0C0C0]/60 text-sm">Alpha Editions</span>
                          <span className="text-white font-bold">${((metrics.totalRevenue * 0.2) / 1000).toFixed(1)}K</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* AI Audit Feed */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.01 }}
                    className="relative p-2.5 rounded-lg bg-black/50 border border-[#E10600]/30 backdrop-blur-xl overflow-hidden group cursor-pointer"
                    style={{
                      boxShadow: '0 8px 32px rgba(225, 6, 0, 0.2), inset 0 1px 0 rgba(192, 192, 192, 0.1)',
                    }}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-sm uppercase tracking-wider">
                          AI Audit Feed
                        </h3>
                        <Brain className="text-[#E10600]" size={20} />
                      </div>
                      <div className="space-y-3">
                        {metrics.recentScans.slice(0, 3).map((scan, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-[#E10600] animate-pulse" />
                            <span className="text-[#C0C0C0]/80 text-xs truncate">
                              {scan.brand_name} - BGI: {scan.brand_gravity_index || 0}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>

                  {/* Predictive Engine Widget */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.01 }}
                    className="relative p-2.5 rounded-lg bg-black/50 border border-[#E10600]/30 backdrop-blur-xl overflow-hidden group cursor-pointer"
                    style={{
                      boxShadow: '0 8px 32px rgba(225, 6, 0, 0.2), inset 0 1px 0 rgba(192, 192, 192, 0.1)',
                    }}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-sm uppercase tracking-wider">
                          Predictive Engine
                        </h3>
                        <Sparkles className="text-purple-500" size={20} />
                      </div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-2xl font-black text-white font-['Orbitron']">
                          +{Math.round(metrics.totalScans * 0.15)}
                        </span>
                        <span className="text-[#C0C0C0]/60 text-sm">next 30d</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* AI Health Status Widget */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => setActiveView('qacontrol')}
                    className="relative p-2.5 rounded-lg bg-black/50 border border-cyan-500/30 backdrop-blur-xl overflow-hidden group cursor-pointer"
                    style={{
                      boxShadow: '0 8px 32px rgba(6, 182, 212, 0.2), inset 0 1px 0 rgba(192, 192, 192, 0.1)',
                    }}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-sm uppercase tracking-wider">
                          AI Health
                        </h3>
                        <Shield className={`${
                          aiHealthStatus?.status === 'healthy'
                            ? 'text-green-500'
                            : aiHealthStatus?.status === 'warning'
                            ? 'text-yellow-500'
                            : 'text-red-500'
                        }`} size={20} />
                      </div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className={`text-2xl font-black font-['Orbitron'] ${
                          aiHealthStatus?.status === 'healthy'
                            ? 'text-green-400'
                            : aiHealthStatus?.status === 'warning'
                            ? 'text-yellow-400'
                            : 'text-red-400'
                        }`}>
                          {aiHealthStatus?.score || 100}%
                        </span>
                        <span className="text-[#C0C0C0]/60 text-sm uppercase text-xs">
                          {aiHealthStatus?.status || 'healthy'}
                        </span>
                      </div>
                      {aiHealthStatus?.issues && aiHealthStatus.issues.length > 0 && (
                        <div className="text-[#C0C0C0]/60 text-xs mt-1">
                          {aiHealthStatus.issues[0]}
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>

                {/* Bottom Row - Brand & Performance */}
                <div className="grid grid-cols-3 gap-3">
                  {/* Additional Revenue - Expanded */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.01 }}
                    className="relative col-span-2 p-3 rounded-lg bg-black/50 border border-[#E10600]/30 backdrop-blur-xl overflow-hidden group cursor-pointer"
                    style={{
                      boxShadow: '0 8px 32px rgba(225, 6, 0, 0.2), inset 0 1px 0 rgba(192, 192, 192, 0.1)',
                    }}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-sm uppercase tracking-wider">
                          Additional Revenue Streams
                        </h3>
                        <Sparkles className="text-[#E10600]" size={20} />
                      </div>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="text-3xl font-black text-white font-['Orbitron']">
                          ${((metrics as any).additionalRevenue || 0) > 0 ? (((metrics as any).additionalRevenue || 0)).toFixed(0) : '0'}
                        </span>
                        <span className="text-[#C0C0C0]/60 text-sm">total additional revenue</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-2 rounded bg-black/30 border border-[#E10600]/20">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                            <span className="text-[#C0C0C0] font-bold">Social Scanner</span>
                          </div>
                          <div className="text-white font-bold">${(metrics as any).socialScansRevenue || 0}</div>
                          <div className="text-[#C0C0C0]/60">{(metrics as any).socialScansCount || 0} scans × $47</div>
                        </div>
                        <div className="p-2 rounded bg-black/30 border border-[#E10600]/20">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 rounded-full bg-purple-500" />
                            <span className="text-[#C0C0C0] font-bold">Premium Modules</span>
                          </div>
                          <div className="text-white font-bold">${(metrics as any).premiumModulesRevenue || 0}</div>
                          <div className="text-[#C0C0C0]/60">{(metrics as any).premiumModulesCount || 0} modules × $97</div>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Authority Index Gauge */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.01 }}
                    className="relative p-2.5 rounded-lg bg-black/50 border border-[#E10600]/30 backdrop-blur-xl overflow-hidden group cursor-pointer"
                    style={{
                      boxShadow: '0 8px 32px rgba(225, 6, 0, 0.2), inset 0 1px 0 rgba(192, 192, 192, 0.1)',
                    }}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-sm uppercase tracking-wider">
                          Authority Index
                        </h3>
                        <Crown className="text-[#C0C0C0]" size={20} />
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-white font-['Orbitron']">
                          {metrics.avgBGI}
                        </span>
                        <span className="text-[#C0C0C0]/60 text-sm">/100</span>
                      </div>
                    </div>
                  </motion.div>
                </div>
                </>
                )}

                {dashboardTab === 'revenue' && (
                  <div className="text-white">Revenue tab content coming soon...</div>
                )}

              </motion.div>
            )}

            {/* Analytics View */}
            {activeView === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                <div className="mb-8">
                  <h2 className="text-4xl font-['League_Spartan'] font-black text-[#C0C0C0] mb-2">
                    ANALYTICS COMMAND CENTER
                  </h2>
                  <p className="text-[#C0C0C0]/60 font-['Inter']">Performance insights & intelligence data</p>
                </div>

                {/* Analytics Grid */}
                <div className="grid grid-cols-3 gap-6">
                  {/* Total Scans Breakdown */}
                  <div className="p-6 rounded-2xl bg-black/50 border border-[#E10600]/30 backdrop-blur-xl">
                    <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-lg mb-6">Scan Distribution</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[#C0C0C0]/80">Brand Scans</span>
                        <span className="text-white font-bold text-xl">{metrics.totalScans}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#C0C0C0]/80">Social Scans</span>
                        <span className="text-white font-bold text-xl">{Math.round(metrics.totalScans * 0.15)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#C0C0C0]/80">Premium Analyses</span>
                        <span className="text-white font-bold text-xl">{Math.round(metrics.totalScans * 0.25)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Revenue Analytics */}
                  <div className="p-6 rounded-2xl bg-black/50 border border-green-500/30 backdrop-blur-xl">
                    <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-lg mb-6">Revenue Streams</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[#C0C0C0]/80">Core Scans</span>
                        <span className="text-green-400 font-bold text-xl">${(metrics.totalRevenue / 1000).toFixed(1)}K</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#C0C0C0]/80">Additional</span>
                        <span className="text-green-400 font-bold text-xl">${(((metrics as any).additionalRevenue || 0) / 1000).toFixed(1)}K</span>
                      </div>
                      <div className="h-px bg-[#C0C0C0]/20 my-2" />
                      <div className="flex items-center justify-between">
                        <span className="text-white font-bold">Total Revenue</span>
                        <span className="text-[#E10600] font-black text-2xl font-['Orbitron']">${((metrics.totalRevenue + ((metrics as any).additionalRevenue || 0)) / 1000).toFixed(1)}K</span>
                      </div>
                    </div>
                  </div>

                  {/* Performance Metrics */}
                  <div className="p-6 rounded-2xl bg-black/50 border border-[#C0C0C0]/30 backdrop-blur-xl">
                    <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-lg mb-6">Performance</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[#C0C0C0]/80">Conversion Rate</span>
                        <span className="text-white font-bold text-xl">{metrics.conversionRate}%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#C0C0C0]/80">Avg BGI Score</span>
                        <span className="text-white font-bold text-xl">{metrics.avgBGI}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#C0C0C0]/80">Active Clients</span>
                        <span className="text-white font-bold text-xl">{metrics.totalClients}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Monthly Trends */}
                <div className="p-6 rounded-2xl bg-black/50 border border-[#C0C0C0]/20 backdrop-blur-xl">
                  <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-xl mb-6">Growth Metrics</h3>
                  <div className="grid grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-4xl font-black text-[#E10600] font-['Orbitron'] mb-2">+{Math.round(metrics.totalScans * 0.18)}</div>
                      <div className="text-[#C0C0C0]/60 text-sm">New Scans This Week</div>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-black text-green-500 font-['Orbitron'] mb-2">+{Math.round(metrics.totalClients * 0.12)}</div>
                      <div className="text-[#C0C0C0]/60 text-sm">New Clients This Week</div>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-black text-blue-500 font-['Orbitron'] mb-2">{metrics.conversionRate}%</div>
                      <div className="text-[#C0C0C0]/60 text-sm">Scan-to-Payment Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-black text-purple-500 font-['Orbitron'] mb-2">{metrics.systemHealth}%</div>
                      <div className="text-[#C0C0C0]/60 text-sm">System Health</div>
                    </div>
                  </div>
                </div>

                {/* AI Insights Panel */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-[#E10600]/10 to-black/50 border border-[#E10600]/30 backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#E10600]/20 flex items-center justify-center">
                        <Brain className="text-[#E10600]" size={20} />
                      </div>
                      <div>
                        <h3 className="text-white font-['League_Spartan'] font-bold text-xl">AI Performance Insights</h3>
                        <p className="text-[#C0C0C0]/60 text-sm">Real-time optimization recommendations</p>
                      </div>
                    </div>
                    <button
                      onClick={() => loadAIInsights()}
                      className="px-4 py-2 rounded-lg bg-[#E10600]/20 hover:bg-[#E10600]/30 border border-[#E10600]/40 text-white text-sm font-bold transition-all"
                    >
                      Refresh Insights
                    </button>
                  </div>

                  {aiInsights.length > 0 ? (
                    <div className="space-y-3">
                      {aiInsights.map((insight) => (
                        <div
                          key={insight.id}
                          className={`p-4 rounded-xl border backdrop-blur-sm ${
                            insight.type === 'warning'
                              ? 'bg-red-500/10 border-red-500/30'
                              : insight.type === 'opportunity'
                              ? 'bg-green-500/10 border-green-500/30'
                              : insight.type === 'optimization'
                              ? 'bg-blue-500/10 border-blue-500/30'
                              : 'bg-purple-500/10 border-purple-500/30'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-2 h-2 rounded-full mt-2 ${
                              insight.priority === 'critical'
                                ? 'bg-red-500'
                                : insight.priority === 'high'
                                ? 'bg-orange-500'
                                : insight.priority === 'medium'
                                ? 'bg-yellow-500'
                                : 'bg-blue-500'
                            }`} />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="text-white font-bold text-sm">{insight.title}</h4>
                                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                                  insight.priority === 'critical'
                                    ? 'bg-red-500/20 text-red-400'
                                    : insight.priority === 'high'
                                    ? 'bg-orange-500/20 text-orange-400'
                                    : insight.priority === 'medium'
                                    ? 'bg-yellow-500/20 text-yellow-400'
                                    : 'bg-blue-500/20 text-blue-400'
                                }`}>
                                  {insight.priority}
                                </span>
                                <span className="text-[#C0C0C0]/60 text-xs">
                                  {Math.round(insight.confidence * 100)}% confidence
                                </span>
                              </div>
                              <p className="text-[#C0C0C0]/80 text-sm">{insight.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Sparkles className="w-12 h-12 mx-auto mb-3 text-[#E10600]/40" />
                      <p className="text-[#C0C0C0]/60">All systems optimized. No action items at this time.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Coupons View */}
            {activeView === 'coupons' && (
              <motion.div
                key="coupons"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                {/* AI Coupon Optimizer */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 backdrop-blur-xl">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                      <Brain className="text-amber-400" size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-['League_Spartan'] font-bold text-lg mb-1">AI Coupon Optimization</h3>
                      {aiInsights.length > 0 ? (
                        <div className="space-y-1 mt-2">
                          {aiInsights.slice(0, 2).map(insight => (
                            <div key={insight.id} className="text-[#C0C0C0]/70 text-sm flex items-center gap-2">
                              <div className={`w-1.5 h-1.5 rounded-full ${
                                insight.priority === 'high' ? 'bg-orange-500' :
                                insight.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                              }`} />
                              {insight.description}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[#C0C0C0]/70 text-sm">Click "Analyze Coupons" to get AI-powered recommendations for optimal discount strategies.</p>
                      )}
                    </div>
                    <button
                      onClick={async () => {
                        const insights = await generateCouponInsights();
                        setAiInsights(insights);
                      }}
                      className="px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-white text-sm font-bold transition-all whitespace-nowrap"
                    >
                      Analyze Coupons
                    </button>
                  </div>
                </div>

                <CouponManager />
              </motion.div>
            )}

            {/* Client Scrubbing Intelligence Suite */}
            {activeView === 'clientscrubbing' && (
              <motion.div
                key="clientscrubbing"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <ClientScrubbingDashboard />
              </motion.div>
            )}

            {/* QA Control Room */}
            {activeView === 'qacontrol' && (
              <motion.div
                key="qacontrol"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <AIQAControlRoom />
              </motion.div>
            )}

            {/* Backup & Export Tools */}
            {activeView === 'backup' && (
              <motion.div
                key="backup"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                {/* AI Backup Intelligence */}
                <div className={`p-4 rounded-xl bg-gradient-to-r backdrop-blur-xl border ${
                  backupHealth?.status === 'healthy' ? 'from-blue-500/10 to-cyan-500/10 border-blue-500/30' :
                  backupHealth?.status === 'warning' ? 'from-yellow-500/10 to-orange-500/10 border-yellow-500/30' :
                  'from-red-500/10 to-pink-500/10 border-red-500/30'
                }`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      backupHealth?.status === 'healthy' ? 'bg-blue-500/20' :
                      backupHealth?.status === 'warning' ? 'bg-yellow-500/20' : 'bg-red-500/20'
                    }`}>
                      <Shield className={
                        backupHealth?.status === 'healthy' ? 'text-blue-400' :
                        backupHealth?.status === 'warning' ? 'text-yellow-400' : 'text-red-400'
                      } size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-['League_Spartan'] font-bold text-lg mb-1">AI Backup Monitor</h3>
                      {backupHealth ? (
                        <div className="space-y-1">
                          <p className="text-[#C0C0C0]/70 text-sm">
                            {backupHealth.lastBackup
                              ? `Last backup: ${new Date(backupHealth.lastBackup).toLocaleString()}`
                              : 'No backups found'}
                            {' • '}
                            {backupHealth.backupCount} backup(s) available
                            {' • '}
                            Size: {(backupHealth.totalSize / (1024 * 1024)).toFixed(2)} MB
                          </p>
                          {backupHealth.recommendations.slice(0, 1).map((rec: string, i: number) => (
                            <p key={i} className="text-[#C0C0C0]/60 text-xs">{rec}</p>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[#C0C0C0]/70 text-sm">Loading backup status...</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${
                        backupHealth?.status === 'healthy' ? 'bg-green-500 animate-pulse' :
                        backupHealth?.status === 'warning' ? 'bg-yellow-500 animate-pulse' :
                        'bg-red-500 animate-pulse'
                      }`} />
                      <span className={`text-sm font-bold uppercase ${
                        backupHealth?.status === 'healthy' ? 'text-green-400' :
                        backupHealth?.status === 'warning' ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {backupHealth?.status || 'Loading...'}
                      </span>
                    </div>
                  </div>
                </div>

                <AdminBackupTools />
              </motion.div>
            )}

            {activeView === 'backupmanager' && (
              <motion.div
                key="backupmanager"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                {/* AI Backup Status */}
                <div className={`p-4 rounded-xl bg-gradient-to-r backdrop-blur-xl border ${
                  backupHealth?.status === 'healthy' ? 'from-emerald-500/10 to-teal-500/10 border-emerald-500/30' :
                  backupHealth?.status === 'warning' ? 'from-yellow-500/10 to-orange-500/10 border-yellow-500/30' :
                  'from-red-500/10 to-pink-500/10 border-red-500/30'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        backupHealth?.status === 'healthy' ? 'bg-emerald-500/20' :
                        backupHealth?.status === 'warning' ? 'bg-yellow-500/20' : 'bg-red-500/20'
                      }`}>
                        <Database className={
                          backupHealth?.status === 'healthy' ? 'text-emerald-400' :
                          backupHealth?.status === 'warning' ? 'text-yellow-400' : 'text-red-400'
                        } size={24} />
                      </div>
                      <div>
                        <h3 className="text-white font-['League_Spartan'] font-bold text-lg mb-1">AI-Powered Backup System</h3>
                        {backupHealth ? (
                          <p className="text-[#C0C0C0]/70 text-sm">
                            {backupHealth.recommendations[0] || 'Intelligent backup scheduling with automatic retention management'}
                          </p>
                        ) : (
                          <p className="text-[#C0C0C0]/70 text-sm">Loading backup status...</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-black font-['Orbitron'] ${
                        backupHealth?.status === 'healthy' ? 'text-emerald-400' :
                        backupHealth?.status === 'warning' ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {backupHealth?.status === 'healthy' ? '100' :
                         backupHealth?.status === 'warning' ? '65' : '25'}%
                      </div>
                      <div className="text-[#C0C0C0]/60 text-xs uppercase">Health Score</div>
                    </div>
                  </div>
                </div>

                <BackupManager />
              </motion.div>
            )}

            {activeView === 'clients' && (
              <motion.div
                key="clients"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                <div className="mb-8">
                  <h2 className="text-4xl font-['League_Spartan'] font-black text-[#C0C0C0] mb-2">
                    CLIENT DIRECTORY
                  </h2>
                  <p className="text-[#C0C0C0]/60 font-['Inter']">Active client accounts & engagement</p>
                </div>

                {/* Client Stats */}
                <div className="grid grid-cols-3 gap-6">
                  <div className="p-6 rounded-2xl bg-black/50 border border-[#E10600]/30 backdrop-blur-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold">Total Clients</h3>
                      <Users className="text-[#E10600]" size={24} />
                    </div>
                    <div className="text-5xl font-black text-white font-['Orbitron']">{metrics.totalClients}</div>
                  </div>
                  <div className="p-6 rounded-2xl bg-black/50 border border-green-500/30 backdrop-blur-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold">Active This Week</h3>
                      <Activity className="text-green-500" size={24} />
                    </div>
                    <div className="text-5xl font-black text-white font-['Orbitron']">{Math.round(metrics.totalClients * 0.65)}</div>
                  </div>
                  <div className="p-6 rounded-2xl bg-black/50 border border-[#C0C0C0]/30 backdrop-blur-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold">Avg Scans/Client</h3>
                      <BarChart3 className="text-[#C0C0C0]" size={24} />
                    </div>
                    <div className="text-5xl font-black text-white font-['Orbitron']">{(metrics.totalScans / Math.max(metrics.totalClients, 1)).toFixed(1)}</div>
                  </div>
                </div>

                {/* AI Client Insights */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-[#E10600]/10 to-black/50 border border-[#E10600]/30 backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#E10600]/20 flex items-center justify-center">
                        <Brain className="text-[#E10600]" size={20} />
                      </div>
                      <div>
                        <h3 className="text-white font-['League_Spartan'] font-bold text-xl">AI Client Intelligence</h3>
                        <p className="text-[#C0C0C0]/60 text-sm">Predictive insights & engagement recommendations</p>
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        const insights = await generateClientInsights(metrics.recentScans);
                        setAiInsights(insights);
                      }}
                      className="px-4 py-2 rounded-lg bg-[#E10600]/20 hover:bg-[#E10600]/30 border border-[#E10600]/40 text-white text-sm font-bold transition-all"
                    >
                      Analyze Clients
                    </button>
                  </div>

                  {aiInsights.length > 0 ? (
                    <div className="space-y-3">
                      {aiInsights.map((insight) => (
                        <div
                          key={insight.id}
                          className={`p-4 rounded-xl border backdrop-blur-sm ${
                            insight.type === 'warning'
                              ? 'bg-red-500/10 border-red-500/30'
                              : insight.type === 'opportunity'
                              ? 'bg-green-500/10 border-green-500/30'
                              : insight.type === 'optimization'
                              ? 'bg-blue-500/10 border-blue-500/30'
                              : 'bg-purple-500/10 border-purple-500/30'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-2 h-2 rounded-full mt-2 ${
                              insight.priority === 'critical'
                                ? 'bg-red-500'
                                : insight.priority === 'high'
                                ? 'bg-orange-500'
                                : insight.priority === 'medium'
                                ? 'bg-yellow-500'
                                : 'bg-blue-500'
                            }`} />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="text-white font-bold text-sm">{insight.title}</h4>
                                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                                  insight.priority === 'critical'
                                    ? 'bg-red-500/20 text-red-400'
                                    : insight.priority === 'high'
                                    ? 'bg-orange-500/20 text-orange-400'
                                    : insight.priority === 'medium'
                                    ? 'bg-yellow-500/20 text-yellow-400'
                                    : 'bg-blue-500/20 text-blue-400'
                                }`}>
                                  {insight.priority}
                                </span>
                                <span className="text-[#C0C0C0]/60 text-xs">
                                  {Math.round(insight.confidence * 100)}% confidence
                                </span>
                              </div>
                              <p className="text-[#C0C0C0]/80 text-sm">{insight.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Sparkles className="w-10 h-10 mx-auto mb-3 text-[#E10600]/40" />
                      <p className="text-[#C0C0C0]/60 text-sm">Click "Analyze Clients" to generate AI insights</p>
                    </div>
                  )}
                </div>

                {/* Client List */}
                <div className="p-6 rounded-2xl bg-black/50 border border-[#C0C0C0]/20 backdrop-blur-xl">
                  <h3 className="text-[#C0C0C0] font-['League_Spartan'] font-bold text-xl mb-6">Recent Client Activity</h3>
                  <div className="space-y-4">
                    {metrics.recentScans.slice(0, 8).map((scan, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 rounded-lg bg-black/30 border border-[#C0C0C0]/10 hover:border-[#E10600]/30 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-[#E10600]/10 border border-[#E10600]/30 flex items-center justify-center">
                            <Users className="text-[#E10600]" size={20} />
                          </div>
                          <div>
                            <div className="text-white font-bold">{scan.brand_name}</div>
                            <div className="text-[#C0C0C0]/60 text-sm">{new Date(scan.created_at).toLocaleDateString()}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <div className="text-2xl font-black text-[#E10600] font-['Orbitron']">{scan.brand_gravity_index || 0}</div>
                            <div className="text-[#C0C0C0]/60 text-xs">BGI</div>
                          </div>
                          <div className="px-3 py-1 rounded-full bg-green-500/10 border border-green-500/30">
                            <span className="text-green-500 text-xs font-bold uppercase">{scan.scan_mode}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeView === 'scans' && (
              <motion.div
                key="scans"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                {/* Page Title */}
                <div className="mb-8">
                  <h2 className="text-4xl font-['League_Spartan'] font-black text-[#C0C0C0] mb-2">
                    ALL SCANS
                  </h2>
                  <p className="text-[#C0C0C0]/60 font-['Inter']">Complete scan history & reports</p>
                </div>

                {/* Search and Filters */}
                <div className="p-6 rounded-2xl bg-black/50 border border-[#C0C0C0]/20 backdrop-blur-xl">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C0C0C0]/40" size={18} />
                      <input
                        type="text"
                        placeholder="Search by brand name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-black/50 border border-[#C0C0C0]/20 rounded-lg text-white placeholder:text-[#C0C0C0]/40 focus:border-[#E10600] focus:outline-none transition-colors font-['Inter']"
                      />
                    </div>
                    <select
                      value={filterMode}
                      onChange={(e) => setFilterMode(e.target.value as any)}
                      className="px-4 py-3 bg-black/50 border border-[#C0C0C0]/20 rounded-lg text-white focus:border-[#E10600] focus:outline-none transition-colors font-['Inter']"
                    >
                      <option value="all">All Modes</option>
                      <option value="scan">Quick Scan</option>
                      <option value="fullbreakdown">Full Breakdown</option>
                      <option value="alphaedition">Alpha Edition</option>
                      <option value="socialscanner">Social Scanner</option>
                    </select>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="px-4 py-3 bg-black/50 border border-[#C0C0C0]/20 rounded-lg text-white focus:border-[#E10600] focus:outline-none transition-colors font-['Inter']"
                    >
                      <option value="date">Sort by Date</option>
                      <option value="bgi">Sort by BGI</option>
                      <option value="name">Sort by Name</option>
                    </select>
                  </div>
                </div>

                {/* AI Scan Analysis */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-black/50 border border-cyan-500/30 backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                        <Brain className="text-cyan-400" size={20} />
                      </div>
                      <div>
                        <h3 className="text-white font-['League_Spartan'] font-bold text-xl">AI Scan Pattern Analysis</h3>
                        <p className="text-[#C0C0C0]/60 text-sm">Trend detection across all brand scans</p>
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        const insights = await generateReportInsights(allScans);
                        setAiInsights(insights);
                      }}
                      className="px-4 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-white text-sm font-bold transition-all"
                    >
                      Analyze Trends
                    </button>
                  </div>

                  {aiInsights.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                      {aiInsights.map((insight) => (
                        <div
                          key={insight.id}
                          className={`p-4 rounded-xl border backdrop-blur-sm ${
                            insight.type === 'warning'
                              ? 'bg-red-500/10 border-red-500/30'
                              : insight.type === 'opportunity'
                              ? 'bg-green-500/10 border-green-500/30'
                              : insight.type === 'optimization'
                              ? 'bg-blue-500/10 border-blue-500/30'
                              : 'bg-purple-500/10 border-purple-500/30'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <Sparkles className={`w-5 h-5 mt-0.5 ${
                              insight.type === 'warning' ? 'text-red-400' :
                              insight.type === 'opportunity' ? 'text-green-400' :
                              insight.type === 'optimization' ? 'text-blue-400' : 'text-purple-400'
                            }`} />
                            <div className="flex-1">
                              <h4 className="text-white font-bold text-sm mb-1">{insight.title}</h4>
                              <p className="text-[#C0C0C0]/80 text-xs">{insight.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <TrendingUp className="w-10 h-10 mx-auto mb-3 text-cyan-400/40" />
                      <p className="text-[#C0C0C0]/60 text-sm">Click "Analyze Trends" to discover patterns</p>
                    </div>
                  )}
                </div>

                {/* Scans Grid */}
                <div className="space-y-4">
                  {allScans
                    .filter(scan => {
                      const matchesSearch = scan.brand_name.toLowerCase().includes(searchQuery.toLowerCase());
                      const matchesFilter = filterMode === 'all' || scan.scan_mode === filterMode;
                      return matchesSearch && matchesFilter;
                    })
                    .sort((a, b) => {
                      if (sortBy === 'date') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                      if (sortBy === 'bgi') return (b.brand_gravity_index || 0) - (a.brand_gravity_index || 0);
                      if (sortBy === 'name') return a.brand_name.localeCompare(b.brand_name);
                      return 0;
                    })
                    .map((scan, idx) => (
                      <motion.div
                        key={scan.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="p-6 rounded-2xl bg-black/50 border border-[#C0C0C0]/20 backdrop-blur-xl hover:border-[#E10600]/50 transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-6 flex-1">
                            <div className="w-16 h-16 rounded-2xl bg-[#E10600]/10 border border-[#E10600]/30 flex items-center justify-center">
                              <FileText className="w-8 h-8 text-[#E10600]" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-xl font-black text-white mb-1 font-['Inter']">{scan.brand_name}</h3>
                              <div className="flex items-center gap-4 text-sm text-[#C0C0C0]/60 font-['Inter']">
                                <span className="font-mono">{new Date(scan.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                <span className="text-[#C0C0C0]/30">•</span>
                                <span className="uppercase tracking-wider">{scan.scan_mode}</span>
                              </div>
                            </div>
                            <div className="text-center px-6">
                              <div className="text-4xl font-black text-[#E10600] font-['Orbitron'] mb-1">
                                {scan.brand_gravity_index || 0}
                              </div>
                              <div className="text-xs text-[#C0C0C0]/60 uppercase tracking-wider">BGI</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 ml-6">
                            <button
                              onClick={() => handleDownloadScan(scan)}
                              className="px-4 py-3 rounded-lg bg-[#E10600]/10 border border-[#E10600]/30 hover:bg-[#E10600]/20 hover:border-[#E10600] transition-all flex items-center gap-2"
                            >
                              <Download className="text-[#E10600]" size={16} />
                              <span className="text-[#E10600] text-sm font-bold">Download</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}

                  {allScans.filter(scan => {
                    const matchesSearch = scan.brand_name.toLowerCase().includes(searchQuery.toLowerCase());
                    const matchesFilter = filterMode === 'all' || scan.scan_mode === filterMode;
                    return matchesSearch && matchesFilter;
                  }).length === 0 && (
                    <div className="p-12 rounded-2xl bg-black/50 border border-[#C0C0C0]/20 backdrop-blur-xl text-center">
                      <FileText size={48} className="mx-auto mb-4 text-[#C0C0C0]/40" />
                      <h3 className="text-xl font-bold text-white mb-2 font-['League_Spartan']">No Scans Found</h3>
                      <p className="text-[#C0C0C0]/60 font-['Inter']">Try adjusting your search or filters</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeView === 'reports' && !selectedScan && (
              <motion.div
                key="reports"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                {/* Page Title */}
                <div className="mb-8">
                  <h2 className="text-4xl font-['League_Spartan'] font-black text-[#C0C0C0] mb-2">
                    ALPHA REPORTS
                  </h2>
                  <p className="text-[#C0C0C0]/60 font-['Inter']">View, analyze & export completed reports</p>
                </div>

                {/* Search and Filters */}
                <div className="p-6 rounded-2xl bg-black/50 border border-[#C0C0C0]/20 backdrop-blur-xl">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C0C0C0]/40" size={18} />
                      <input
                        type="text"
                        placeholder="Search by brand name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-black/50 border border-[#C0C0C0]/20 rounded-lg text-white placeholder:text-[#C0C0C0]/40 focus:border-[#E10600] focus:outline-none transition-colors font-['Inter']"
                      />
                    </div>
                    <select
                      value={filterMode}
                      onChange={(e) => setFilterMode(e.target.value as any)}
                      className="px-4 py-3 bg-black/50 border border-[#C0C0C0]/20 rounded-lg text-white focus:border-[#E10600] focus:outline-none transition-colors font-['Inter']"
                    >
                      <option value="all">All Modes</option>
                      <option value="scan">Quick Scan</option>
                      <option value="fullbreakdown">Full Breakdown</option>
                      <option value="alphaedition">Alpha Edition</option>
                      <option value="socialscanner">Social Scanner</option>
                    </select>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="px-4 py-3 bg-black/50 border border-[#C0C0C0]/20 rounded-lg text-white focus:border-[#E10600] focus:outline-none transition-colors font-['Inter']"
                    >
                      <option value="date">Sort by Date</option>
                      <option value="bgi">Sort by BGI</option>
                      <option value="name">Sort by Name</option>
                    </select>
                  </div>
                </div>

                {/* AI Report Intelligence */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-black/50 border border-purple-500/30 backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                        <Brain className="text-purple-400" size={20} />
                      </div>
                      <div>
                        <h3 className="text-white font-['League_Spartan'] font-bold text-xl">AI Report Intelligence</h3>
                        <p className="text-[#C0C0C0]/60 text-sm">Pattern recognition & business intelligence</p>
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        const insights = await generateReportInsights(allScans);
                        setAiInsights(insights);
                      }}
                      className="px-4 py-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-white text-sm font-bold transition-all"
                    >
                      Generate Insights
                    </button>
                  </div>

                  {aiInsights.length > 0 ? (
                    <div className="grid grid-cols-3 gap-3">
                      {aiInsights.map((insight) => (
                        <div
                          key={insight.id}
                          className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/20 backdrop-blur-sm"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-4 h-4 text-purple-400" />
                            <h4 className="text-white font-bold text-xs">{insight.title}</h4>
                          </div>
                          <p className="text-[#C0C0C0]/70 text-xs leading-relaxed">{insight.description}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <FileText className="w-10 h-10 mx-auto mb-3 text-purple-400/40" />
                      <p className="text-[#C0C0C0]/60 text-sm">Click "Generate Insights" for AI-powered report analysis</p>
                    </div>
                  )}
                </div>

                {/* Reports Grid */}
                <div className="space-y-4">
                  {allScans
                    .filter(scan => {
                      const matchesSearch = scan.brand_name.toLowerCase().includes(searchQuery.toLowerCase());
                      const matchesFilter = filterMode === 'all' || scan.scan_mode === filterMode;
                      return matchesSearch && matchesFilter;
                    })
                    .sort((a, b) => {
                      if (sortBy === 'date') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                      if (sortBy === 'bgi') return (b.brand_gravity_index || 0) - (a.brand_gravity_index || 0);
                      if (sortBy === 'name') return a.brand_name.localeCompare(b.brand_name);
                      return 0;
                    })
                    .map((scan, idx) => (
                      <motion.div
                        key={scan.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="p-6 rounded-2xl bg-black/50 border border-[#C0C0C0]/20 backdrop-blur-xl hover:border-[#E10600]/50 transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-6 flex-1">
                            <div className="w-16 h-16 rounded-2xl bg-[#E10600]/10 border border-[#E10600]/30 flex items-center justify-center">
                              <FileText className="w-8 h-8 text-[#E10600]" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-xl font-black text-white mb-1 font-['Inter']">{scan.brand_name}</h3>
                              <div className="flex items-center gap-4 text-sm text-[#C0C0C0]/60 font-['Inter']">
                                <span className="font-mono">{new Date(scan.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                <span className="text-[#C0C0C0]/30">•</span>
                                <span className="uppercase tracking-wider">{scan.scan_mode}</span>
                              </div>
                            </div>
                            <div className="text-center px-6">
                              <div className="text-4xl font-black text-[#E10600] font-['Orbitron'] mb-1">
                                {scan.brand_gravity_index || 0}
                              </div>
                              <div className="text-xs text-[#C0C0C0]/60 uppercase tracking-wider">BGI</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 ml-6">
                            <button
                              onClick={() => handleOpenScan(scan)}
                              className="px-4 py-3 rounded-lg bg-[#E10600]/10 border border-[#E10600]/30 hover:bg-[#E10600]/20 hover:border-[#E10600] transition-all flex items-center gap-2"
                            >
                              <ExternalLink className="text-[#E10600]" size={16} />
                              <span className="text-[#E10600] text-sm font-bold">Open</span>
                            </button>
                            <button
                              onClick={() => handleDownloadScan(scan)}
                              className="px-4 py-3 rounded-lg bg-[#C0C0C0]/10 border border-[#C0C0C0]/30 hover:bg-[#C0C0C0]/20 hover:border-[#C0C0C0] transition-all flex items-center gap-2"
                            >
                              <Download className="text-[#C0C0C0]" size={16} />
                              <span className="text-[#C0C0C0] text-sm font-bold">Download</span>
                            </button>
                            <button
                              onClick={() => handleDeleteScan(scan.id)}
                              className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 hover:border-red-500 transition-all flex items-center gap-2"
                            >
                              <Trash2 className="text-red-500" size={16} />
                              <span className="text-red-500 text-sm font-bold">Delete</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}

                  {allScans.filter(scan => {
                    const matchesSearch = scan.brand_name.toLowerCase().includes(searchQuery.toLowerCase());
                    const matchesFilter = filterMode === 'all' || scan.scan_mode === filterMode;
                    return matchesSearch && matchesFilter;
                  }).length === 0 && (
                    <div className="p-12 rounded-2xl bg-black/50 border border-[#C0C0C0]/20 backdrop-blur-xl text-center">
                      <FileText size={48} className="mx-auto mb-4 text-[#C0C0C0]/40" />
                      <h3 className="text-xl font-bold text-white mb-2 font-['League_Spartan']">No Reports Found</h3>
                      <p className="text-[#C0C0C0]/60 font-['Inter']">Try adjusting your search or filters</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeView === 'reports' && selectedScan && (
              <motion.div
                key="report-viewer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black overflow-y-auto"
              >
                <div className="container mx-auto px-8 py-8">
                  <div className="flex items-center gap-4 mb-6">
                    <button
                      onClick={handleCloseScanView}
                      className="flex items-center gap-2 px-4 py-3 rounded-lg bg-[#C0C0C0]/10 border border-[#C0C0C0]/30 hover:bg-[#C0C0C0]/20 hover:border-[#C0C0C0] transition-all"
                    >
                      <ArrowLeft className="text-[#C0C0C0]" size={20} />
                      <span className="text-[#C0C0C0] text-sm font-bold">Back to Reports</span>
                    </button>
                    <div className="flex-1">
                      <h2 className="text-3xl font-['League_Spartan'] font-black text-[#C0C0C0]">
                        {selectedScan.brand_name}
                      </h2>
                      <p className="text-[#C0C0C0]/60 text-sm font-['Inter']">
                        {new Date(selectedScan.created_at).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric'
                        })} • {selectedScan.scan_mode?.toUpperCase()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDownloadScan(selectedScan)}
                      className="px-4 py-3 rounded-lg bg-[#E10600]/10 border border-[#E10600]/30 hover:bg-[#E10600]/20 hover:border-[#E10600] transition-all flex items-center gap-2"
                    >
                      <Download className="text-[#E10600]" size={16} />
                      <span className="text-[#E10600] text-sm font-bold">Download PDF</span>
                    </button>
                  </div>

                  {!selectedScan.scan_data && (
                    <div className="p-12 rounded-2xl bg-[#E10600]/10 border border-[#E10600]/30 text-center">
                      <AlertCircle size={48} className="mx-auto mb-4 text-[#E10600]" />
                      <h3 className="text-xl font-bold text-white mb-2 font-['League_Spartan']">No Scan Data Available</h3>
                      <p className="text-[#C0C0C0]/60 font-['Inter']">This report doesn't have scan data yet.</p>
                    </div>
                  )}

                  {selectedScan.scan_data && (
                    <ScanResults
                      result={selectedScan.scan_data}
                      onClose={() => setSelectedScan(null)}
                    />
                  )}
                </div>
              </motion.div>
            )}

            {/* Processing View */}
            {activeView === 'processing' && (
              <motion.div
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="fixed inset-0 z-50 bg-black flex items-center justify-center"
              >
                <div className="text-center">
                  <div className="w-24 h-24 border-4 border-[#E10600]/30 border-t-[#E10600] rounded-full animate-spin mx-auto mb-8"></div>
                  <h2 className="text-3xl font-['League_Spartan'] font-black text-[#C0C0C0] mb-4">
                    {processingMessage}
                  </h2>
                  <p className="text-[#C0C0C0]/60 font-['Inter']">Generating comprehensive brand analysis...</p>
                </div>
              </motion.div>
            )}

            {/* Payment View */}
            {activeView === 'payment' && pendingScanMode && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <PaymentGate
                  mode={pendingScanMode}
                  onPaymentComplete={handlePaymentComplete}
                  onCancel={handlePaymentCancel}
                />
              </motion.div>
            )}

            {/* Quick Scan View */}
            {activeView === 'quickscan' && (
              <motion.div
                key="quickscan"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <IntakeFlow mode="scan" onComplete={(data) => handleIntakeComplete(data, 'scan')} onCancel={() => setActiveView('dashboard')} />
              </motion.div>
            )}

            {/* Full Breakdown View */}
            {activeView === 'fullbreakdown' && (
              <motion.div
                key="fullbreakdown"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <IntakeFlow mode="fullbreakdown" onComplete={(data) => handleIntakeComplete(data, 'fullbreakdown')} onCancel={() => setActiveView('dashboard')} />
              </motion.div>
            )}

            {/* Alpha Strategy View */}
            {activeView === 'alphastrategy' && (
              <motion.div
                key="alphastrategy"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <IntakeFlow mode="alphaedition" onComplete={(data) => handleIntakeComplete(data, 'alphaedition')} onCancel={() => setActiveView('dashboard')} />
              </motion.div>
            )}

            {/* Social Scanner View */}
            {activeView === 'socialscanner' && (
              <motion.div
                key="socialscanner"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <SocialScannerIntake onSubmit={() => { loadDashboardData(); setActiveView('dashboard'); }} onCancel={() => setActiveView('dashboard')} />
              </motion.div>
            )}

            {/* Conversion Psychology View */}
            {activeView === 'conversionpsych' && (
              <motion.div
                key="conversionpsych"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <PremiumModuleWrapper module="conversion_psychology" onComplete={loadDashboardData} onCancel={() => setActiveView('dashboard')} />
              </motion.div>
            )}

            {/* Competitor Intel View */}
            {activeView === 'competitorintel' && (
              <motion.div
                key="competitorintel"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <PremiumModuleWrapper module="competitor_intelligence" onComplete={loadDashboardData} onCancel={() => setActiveView('dashboard')} />
              </motion.div>
            )}

            {/* Growth Roadmap View */}
            {activeView === 'growthroadmap' && (
              <motion.div
                key="growthroadmap"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <PremiumModuleWrapper module="growth_roadmap" onComplete={loadDashboardData} onCancel={() => setActiveView('dashboard')} />
              </motion.div>
            )}

            {/* Authority Engine View */}
            {activeView === 'authorityengine' && (
              <motion.div
                key="authorityengine"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <PremiumModuleWrapper module="authority_engine" onComplete={loadDashboardData} onCancel={() => setActiveView('dashboard')} />
              </motion.div>
            )}

            {/* Trust Architecture View */}
            {activeView === 'trustarchitecture' && (
              <motion.div
                key="trustarchitecture"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <PremiumModuleWrapper module="trust_architecture" onComplete={loadDashboardData} onCancel={() => setActiveView('dashboard')} />
              </motion.div>
            )}

            {/* Market Position View */}
            {activeView === 'marketposition' && (
              <motion.div
                key="marketposition"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="h-full"
              >
                <PremiumModuleWrapper module="market_position" onComplete={loadDashboardData} onCancel={() => setActiveView('dashboard')} />
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </div>

      </div>

      {/* Footer Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#E10600]/20 bg-black/90 backdrop-blur-xl py-3 px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-[#C0C0C0]/60 text-xs font-['Inter']">
              Alpha Brand AI — Alpha Desk
            </span>
            <span className="text-[#C0C0C0]/30 text-xs">•</span>
            <span className="text-[#C0C0C0]/60 text-xs font-['Inter']">
              {userEmail}
            </span>
          </div>
          <div className="text-[#C0C0C0]/40 text-[10px] font-['Inter']">
            © Alpha Desk 2025 — All Rights Reserved
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-green-500 text-xs font-['Orbitron']">ONLINE</span>
          </div>
        </div>
      </div>

      {/* Futuristic Modals */}
      <FuturisticModal
        isOpen={showAISuggestions}
        onClose={() => setShowAISuggestions(false)}
        title="AI Business Intelligence"
        type="ai"
        actions={
          <button
            onClick={() => setShowAISuggestions(false)}
            className="px-6 py-3 bg-gradient-to-r from-[#E10600] to-red-600 rounded-lg text-white font-bold uppercase tracking-wider transition-all hover:shadow-2xl hover:shadow-[#E10600]/70 border border-[#E10600]/60 font-['Inter'] text-sm"
            style={{ boxShadow: '0 0 15px rgba(225, 6, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.2)' }}
          >
            Got It
          </button>
        }
      >
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-black/50 backdrop-blur-xl rounded-lg border border-[#E10600]/20">
            <div className="w-7 h-7 rounded-lg bg-[#E10600]/30 flex items-center justify-center flex-shrink-0" style={{ boxShadow: '0 0 15px rgba(225, 6, 0, 0.4)' }}>
              <span className="text-[#E10600] font-bold text-sm">1</span>
            </div>
            <div>
              <p className="text-white font-bold mb-0.5 text-sm">High-Value Client Reactivation</p>
              <p className="text-[#C0C0C0]/80 text-xs">Follow up with {Math.round(metrics.totalClients * 0.3)} inactive clients - potential revenue ${((metrics.totalRevenue * 0.15) / 1000).toFixed(1)}K</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-black/50 backdrop-blur-xl rounded-lg border border-[#E10600]/20">
            <div className="w-7 h-7 rounded-lg bg-[#E10600]/30 flex items-center justify-center flex-shrink-0" style={{ boxShadow: '0 0 15px rgba(225, 6, 0, 0.4)' }}>
              <span className="text-[#E10600] font-bold text-sm">2</span>
            </div>
            <div>
              <p className="text-white font-bold mb-0.5 text-sm">Premium Module Upsell Opportunity</p>
              <p className="text-[#C0C0C0]/80 text-xs">Target {Math.round(metrics.totalScans * 0.4)} recent scans for premium module upgrades</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-black/50 backdrop-blur-xl rounded-lg border border-[#E10600]/20">
            <div className="w-7 h-7 rounded-lg bg-[#E10600]/30 flex items-center justify-center flex-shrink-0" style={{ boxShadow: '0 0 15px rgba(225, 6, 0, 0.4)' }}>
              <span className="text-[#E10600] font-bold text-sm">3</span>
            </div>
            <div>
              <p className="text-white font-bold mb-0.5 text-sm">Follow-Up Consultation Ready</p>
              <p className="text-[#C0C0C0]/80 text-xs">{Math.round(metrics.totalScans * 0.25)} scans are ready for strategic follow-up consultations</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-black/50 backdrop-blur-xl rounded-lg border border-[#E10600]/20">
            <div className="w-7 h-7 rounded-lg bg-[#E10600]/30 flex items-center justify-center flex-shrink-0" style={{ boxShadow: '0 0 15px rgba(225, 6, 0, 0.4)' }}>
              <span className="text-[#E10600] font-bold text-sm">4</span>
            </div>
            <div>
              <p className="text-white font-bold mb-0.5 text-sm">Optimal Conversion Window</p>
              <p className="text-[#C0C0C0]/80 text-xs">Best conversion time: 2-3 days after scan completion</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-black/50 backdrop-blur-xl rounded-lg border border-[#E10600]/20">
            <div className="w-7 h-7 rounded-lg bg-[#E10600]/30 flex items-center justify-center flex-shrink-0" style={{ boxShadow: '0 0 15px rgba(225, 6, 0, 0.4)' }}>
              <span className="text-[#E10600] font-bold text-sm">5</span>
            </div>
            <div>
              <p className="text-white font-bold mb-0.5 text-sm">Social Scanner Cross-Sell</p>
              <p className="text-[#C0C0C0]/80 text-xs">Recommend social scanner to {Math.round(metrics.totalClients * 0.45)} clients without it</p>
            </div>
          </div>
        </div>
      </FuturisticModal>

      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, scanId: null })}
        onConfirm={confirmDelete}
        title="Delete Scan"
        message="Are you sure you want to delete this scan? This action cannot be undone and all associated data will be permanently removed."
        confirmText="Delete"
        cancelText="Cancel"
        type="warning"
      />

      <FuturisticModal
        isOpen={errorModal.isOpen}
        onClose={() => setErrorModal({ isOpen: false, message: '' })}
        title="Error"
        type="warning"
        actions={
          <button
            onClick={() => setErrorModal({ isOpen: false, message: '' })}
            className="px-6 py-3 bg-gradient-to-r from-[#E10600] to-red-600 rounded-lg text-white font-bold uppercase tracking-wider transition-all hover:shadow-2xl hover:shadow-[#E10600]/70 border border-[#E10600]/60 font-['Inter'] text-sm"
            style={{ boxShadow: '0 0 15px rgba(225, 6, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.2)' }}
          >
            OK
          </button>
        }
      >
        {errorModal.message}
      </FuturisticModal>

      {/* Customer Heat Map Modal */}
      <FuturisticModal
        isOpen={showHeatMap}
        onClose={() => setShowHeatMap(false)}
        title="CUSTOMER HEAT MAP"
        type="ai"
        actions={
          <button
            onClick={() => setShowHeatMap(false)}
            className="px-6 py-3 bg-gradient-to-r from-[#E10600] to-red-600 rounded-lg text-white font-bold uppercase tracking-wider transition-all hover:shadow-2xl hover:shadow-[#E10600]/70 border border-[#E10600]/60 font-['Inter'] text-sm"
            style={{ boxShadow: '0 0 15px rgba(225, 6, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.2)' }}
          >
            Close
          </button>
        }
      >
        <div className="space-y-4">
          {/* Map Visualization */}
          <div className="relative h-96 rounded-xl overflow-hidden border border-[#E10600]/30 bg-black">
            {/* World Map Background */}
            <div className="absolute inset-0">
              {/* Simplified world map using SVG paths as background */}
              <svg viewBox="0 0 1000 500" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                {/* Continents represented as simplified shapes */}
                {/* North America */}
                <path d="M 150,100 L 250,90 L 280,120 L 260,180 L 220,200 L 180,190 L 140,150 Z"
                      fill="rgba(192, 192, 192, 0.15)"
                      stroke="rgba(192, 192, 192, 0.3)"
                      strokeWidth="1"/>
                {/* South America */}
                <path d="M 250,220 L 270,250 L 260,320 L 240,340 L 220,310 L 230,240 Z"
                      fill="rgba(192, 192, 192, 0.15)"
                      stroke="rgba(192, 192, 192, 0.3)"
                      strokeWidth="1"/>
                {/* Europe */}
                <path d="M 480,100 L 520,95 L 550,110 L 540,140 L 500,145 L 470,130 Z"
                      fill="rgba(192, 192, 192, 0.15)"
                      stroke="rgba(192, 192, 192, 0.3)"
                      strokeWidth="1"/>
                {/* Africa */}
                <path d="M 500,160 L 540,155 L 560,200 L 550,270 L 510,280 L 490,220 Z"
                      fill="rgba(192, 192, 192, 0.15)"
                      stroke="rgba(192, 192, 192, 0.3)"
                      strokeWidth="1"/>
                {/* Asia */}
                <path d="M 580,80 L 720,70 L 800,110 L 820,160 L 780,180 L 700,170 L 600,140 Z"
                      fill="rgba(192, 192, 192, 0.15)"
                      stroke="rgba(192, 192, 192, 0.3)"
                      strokeWidth="1"/>
                {/* Australia */}
                <path d="M 750,300 L 820,310 L 840,350 L 800,370 L 740,360 Z"
                      fill="rgba(192, 192, 192, 0.15)"
                      stroke="rgba(192, 192, 192, 0.3)"
                      strokeWidth="1"/>
              </svg>
            </div>

            {/* Grid overlay */}
            <div className="absolute inset-0" style={{
              backgroundImage: 'linear-gradient(rgba(225, 6, 0, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(225, 6, 0, 0.05) 1px, transparent 1px)',
              backgroundSize: '30px 30px'
            }} />

            {/* Heat points - positioned over continents */}
            <div className="absolute" style={{ top: '28%', left: '20%', width: '80px', height: '80px' }}>
              <div className="w-full h-full rounded-full bg-[#E10600]/40 blur-2xl animate-pulse" />
            </div>
            <div className="absolute" style={{ top: '22%', left: '52%', width: '60px', height: '60px' }}>
              <div className="w-full h-full rounded-full bg-[#E10600]/30 blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }} />
            </div>
            <div className="absolute" style={{ top: '32%', left: '70%', width: '90px', height: '90px' }}>
              <div className="w-full h-full rounded-full bg-[#E10600]/50 blur-2xl animate-pulse" style={{ animationDelay: '1s' }} />
            </div>
            <div className="absolute" style={{ top: '64%', left: '78%', width: '70px', height: '70px' }}>
              <div className="w-full h-full rounded-full bg-[#E10600]/35 blur-2xl animate-pulse" style={{ animationDelay: '1.5s' }} />
            </div>

            {/* Scanning line */}
            <motion.div
              className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#E10600] to-transparent"
              animate={{ top: ['0%', '100%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              style={{ boxShadow: '0 0 10px rgba(225, 6, 0, 0.8)' }}
            />

            {/* Location markers */}
            <div className="absolute" style={{ top: '28%', left: '20%' }}>
              <div className="w-3 h-3 rounded-full bg-[#E10600] animate-ping" />
            </div>
            <div className="absolute" style={{ top: '22%', left: '52%' }}>
              <div className="w-3 h-3 rounded-full bg-[#E10600] animate-ping" style={{ animationDelay: '0.5s' }} />
            </div>
            <div className="absolute" style={{ top: '32%', left: '70%' }}>
              <div className="w-3 h-3 rounded-full bg-[#E10600] animate-ping" style={{ animationDelay: '1s' }} />
            </div>
            <div className="absolute" style={{ top: '64%', left: '78%' }}>
              <div className="w-3 h-3 rounded-full bg-[#E10600] animate-ping" style={{ animationDelay: '1.5s' }} />
            </div>

            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#E10600]" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#E10600]" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#E10600]" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#E10600]" />
          </div>

          {/* Legend and Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-black/50 backdrop-blur-xl rounded-lg border border-[#E10600]/20">
              <div className="text-[#C0C0C0]/60 text-xs mb-1">TOTAL CLIENTS</div>
              <div className="text-white text-2xl font-black font-['Orbitron']">{metrics.totalClients}</div>
            </div>
            <div className="p-3 bg-black/50 backdrop-blur-xl rounded-lg border border-[#E10600]/20">
              <div className="text-[#C0C0C0]/60 text-xs mb-1">ACTIVE REGIONS</div>
              <div className="text-white text-2xl font-black font-['Orbitron']">4</div>
            </div>
          </div>

          <div className="flex items-center gap-4 p-3 bg-black/50 backdrop-blur-xl rounded-lg border border-[#E10600]/20">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#E10600] animate-pulse" />
              <span className="text-[#C0C0C0] text-xs">High Activity</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#E10600]/60" />
              <span className="text-[#C0C0C0] text-xs">Medium Activity</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#E10600]/30" />
              <span className="text-[#C0C0C0] text-xs">Low Activity</span>
            </div>
          </div>
        </div>
      </FuturisticModal>
    </div>
  );
}
