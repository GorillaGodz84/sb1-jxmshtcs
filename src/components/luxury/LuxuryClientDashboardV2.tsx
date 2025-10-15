import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Home, BarChart3, FileText, Lightbulb, MessageSquare, Settings,
  TrendingUp, Shield, Target, Brain, Zap, Eye, Activity, Download,
  Play, ChevronRight, Sparkles, Radio, Users, Calendar, Award, Layers,
  GitCompare, RefreshCw, ExternalLink, AlertCircle, CheckCircle, Cpu,
  TrendingDown, ArrowUpRight, Clock, Filter, Send, Mic, ArrowLeft, LogOut, Crown, ArrowRight
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { ScansStore } from './ScansStore';
import { ScanDetailView } from '../ScanDetailView';
import { ModuleInfoModal, MODULE_DEFINITIONS } from '../ModuleInfoModal';
import type { ModuleInfo } from '../ModuleInfoModal';
import { IntakeFlow } from '../IntakeFlow';
import { PremiumModuleWrapper } from '../PremiumModuleWrapper';
import { SocialScannerIntake } from '../SocialScannerIntake';
import { PaymentGate } from '../PaymentGate';

interface DashboardProps {
  onLogout: () => void;
  onStartScan: (mode: 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner') => void;
  onBackToMain?: () => void;
  isAdmin?: boolean;
}

interface ScanRecord {
  id: string;
  brand_name: string;
  brand_gravity_index: number;
  scan_mode: string;
  created_at: string;
  scan_data: any;
}

export function LuxuryClientDashboardV2({ onLogout, onStartScan, onBackToMain, isAdmin = false }: DashboardProps) {
  const [loading, setLoading] = useState(true);
  const [loadingPhase, setLoadingPhase] = useState(0);
  const [activeView, setActiveView] = useState<'dashboard' | 'reports' | 'scans' | 'insights' | 'chat' | 'quickscan' | 'fullbreakdown' | 'alphastrategy' | 'socialscanner' | 'conversionpsych' | 'competitorintel' | 'growthroadmap' | 'authorityengine' | 'trustarchitecture' | 'marketposition' | 'payment'>('dashboard');
  const [pendingScanMode, setPendingScanMode] = useState<'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner' | null>(null);
  const [systemStatus, setSystemStatus] = useState<'online' | 'processing' | 'insight'>('online');
  const [searchQuery, setSearchQuery] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [brandName, setBrandName] = useState('');
  const [allScans, setAllScans] = useState<ScanRecord[]>([]);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedScans, setSelectedScans] = useState<string[]>([]);
  const [chatMessages, setChatMessages] = useState<Array<{id: string; role: 'user' | 'ai'; content: string; timestamp: Date}>>([]);
  const [chatInput, setChatInput] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [viewingScan, setViewingScan] = useState<ScanRecord | null>(null);
  const [moduleModal, setModuleModal] = useState<any>(null);
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);

  const [metrics, setMetrics] = useState({
    trustIndex: 0,
    authorityPulse: 0,
    conversionStream: 0,
    perceptionSpectrum: 0,
    sentimentCore: 0,
    momentumDial: 0,
    trend: { engagement: 0, trust: 0 }
  });

  useEffect(() => {
    initializeDashboard();
  }, []);

  const initializeDashboard = async () => {
    const phases = [
      'Decrypting Alpha Archive...',
      'Synchronizing Historical Metrics...',
      'Initializing Neural Network...',
      'System Online.'
    ];

    for (let i = 0; i < phases.length; i++) {
      setLoadingPhase(i);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    await loadDashboardData();
    setLoading(false);
  };

  const loadDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setUserEmail(user.email || '');

      const { data: scans } = await supabase
        .from('brand_scans')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (scans && scans.length > 0) {
        setAllScans(scans);
        const latestScan = scans[0];
        setBrandName(latestScan.brand_name);

        setMetrics({
          trustIndex: Math.round(Math.random() * 30 + 70),
          authorityPulse: Math.round(Math.random() * 30 + 70),
          conversionStream: Math.round(Math.random() * 30 + 60),
          perceptionSpectrum: Math.round(Math.random() * 30 + 65),
          sentimentCore: Math.round(Math.random() * 30 + 70),
          momentumDial: Math.round(Math.random() * 30 + 75),
          trend: {
            engagement: Math.round(Math.random() * 20 - 5),
            trust: Math.round(Math.random() * 15 - 3)
          }
        });

        setChatMessages([{
          id: '1',
          role: 'ai',
          content: `Welcome back! Your brand shows strong momentum. Your authority trend improved 7% — want to amplify it?`,
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  useEffect(() => {
    const statusInterval = setInterval(() => {
      const statuses: ('online' | 'processing' | 'insight')[] = ['online', 'processing', 'insight'];
      setSystemStatus(statuses[Math.floor(Math.random() * statuses.length)]);
    }, 8000);

    return () => clearInterval(statusInterval);
  }, []);

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      content: chatInput,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    const currentInput = chatInput;
    setChatInput('');

    // Add thinking indicator
    const thinkingId = (Date.now() + 1).toString();
    setChatMessages(prev => [...prev, {
      id: thinkingId,
      role: 'ai' as const,
      content: 'Thinking...',
      timestamp: new Date()
    }]);

    try {
      // Build context from conversation history
      const conversationHistory = chatMessages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      // Add brand context
      const brandContext = brandName ? `The user's brand is "${brandName}".` : '';
      const scansContext = allScans.length > 0
        ? `They have ${allScans.length} brand scan(s). Latest scan scored ${allScans[0]?.brand_gravity_index || 'N/A'} on Brand Gravity Index.`
        : '';

      const systemPrompt = `You are an expert brand strategist and AI consultant for Alpha Desk. ${brandContext} ${scansContext} Provide actionable, insightful advice about brand positioning, marketing strategy, and business growth. Be conversational but professional.`;

      // Call Gemini AI
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-with-gemini`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: currentInput,
          systemPrompt,
          conversationHistory
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();

      // Remove thinking indicator and add real response
      setChatMessages(prev => {
        const filtered = prev.filter(msg => msg.id !== thinkingId);
        return [...filtered, {
          id: (Date.now() + 2).toString(),
          role: 'ai' as const,
          content: data.analysis || data.response || 'I apologize, but I encountered an issue processing your request.',
          timestamp: new Date()
        }];
      });
    } catch (error) {
      console.error('Chat error:', error);
      // Remove thinking indicator and show error
      setChatMessages(prev => {
        const filtered = prev.filter(msg => msg.id !== thinkingId);
        return [...filtered, {
          id: (Date.now() + 2).toString(),
          role: 'ai' as const,
          content: 'I apologize, but I encountered a technical issue. Please try again in a moment.',
          timestamp: new Date()
        }];
      });
    }
  };

  if (loading) {
    return <LoadingScreen phase={loadingPhase} />;
  }

  const handleShowModuleInfo = (module: any) => {
    setModuleModal(module);
    setIsModuleModalOpen(true);
  };

  const handleModulePurchase = (mode: 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner') => {
    setIsModuleModalOpen(false);
    onStartScan(mode);
  };

  const handleStartScanFromStore = (modeOrView: string) => {
    const scanModes = ['scan', 'fullbreakdown', 'alphaedition', 'socialscanner'];

    if (scanModes.includes(modeOrView)) {
      // Admin users bypass payment
      if (isAdmin) {
        onStartScan(modeOrView as 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner');
        return;
      }
      setPendingScanMode(modeOrView as 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner');
      setActiveView('payment');
    } else {
      const viewMap: Record<string, any> = {
        'conversionpsych': 'conversionpsych',
        'competitorintel': 'competitorintel',
        'growthroadmap': 'growthroadmap',
        'authorityengine': 'authorityengine',
        'trustarchitecture': 'trustarchitecture',
        'marketposition': 'marketposition'
      };
      setActiveView(viewMap[modeOrView] || modeOrView);
    }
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
    setActiveView('scans');
  };

  const handleIntakeComplete = async (data: any, mode: 'scan' | 'fullbreakdown' | 'alphaedition') => {
    try {
      await loadDashboardData();
      setActiveView('scans');
    } catch (error) {
      console.error('Error completing intake:', error);
    }
  };

  const handleModuleComplete = async () => {
    await loadDashboardData();
    setActiveView('scans');
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <ParticleField />
      <CommandBar
        systemStatus={systemStatus}
        activeView={activeView}
        setActiveView={setActiveView}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        userEmail={userEmail}
        onLogout={onLogout}
        onBackToMain={onBackToMain}
      />

      <div className="max-w-[1920px] mx-auto px-8 py-8 relative z-10">
        <AnimatePresence mode="wait">
          {viewingScan ? (
            <ScanDetailView scanId={viewingScan.id} onBack={() => setViewingScan(null)} />
          ) : (
            <>
              {activeView === 'dashboard' && (
                <DashboardView
                  metrics={metrics}
                  brandName={brandName}
                  allScans={allScans}
                  onShowModuleInfo={handleShowModuleInfo}
                  selectedBrand={selectedBrand}
                  setSelectedBrand={setSelectedBrand}
                />
              )}
              {activeView === 'reports' && (
                <ReportsView
                  allScans={allScans}
                  compareMode={compareMode}
                  setCompareMode={setCompareMode}
                  selectedScans={selectedScans}
                  setSelectedScans={setSelectedScans}
                  onViewScan={setViewingScan}
                />
              )}
              {activeView === 'scans' && (
                <ScansStore onStartScan={handleStartScanFromStore} />
              )}
              {activeView === 'chat' && (
                <ChatView
                  messages={chatMessages}
                  input={chatInput}
                  setInput={setChatInput}
                  onSend={handleSendMessage}
                />
              )}
              {activeView === 'insights' && (
                <InsightsView brandName={brandName} allScans={allScans} />
              )}

              {/* Payment View */}
              {activeView === 'payment' && pendingScanMode && (
                <motion.div key="payment" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <PaymentGate
                    mode={pendingScanMode}
                    onPaymentComplete={handlePaymentComplete}
                    onCancel={handlePaymentCancel}
                  />
                </motion.div>
              )}

              {/* Intake Flow Views */}
              {activeView === 'quickscan' && (
                <motion.div key="quickscan" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <IntakeFlow mode="scan" onComplete={(data) => handleIntakeComplete(data, 'scan')} onCancel={() => setActiveView('scans')} />
                </motion.div>
              )}

              {activeView === 'fullbreakdown' && (
                <motion.div key="fullbreakdown" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <IntakeFlow mode="fullbreakdown" onComplete={(data) => handleIntakeComplete(data, 'fullbreakdown')} onCancel={() => setActiveView('scans')} />
                </motion.div>
              )}

              {activeView === 'alphastrategy' && (
                <motion.div key="alphastrategy" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <IntakeFlow mode="alphaedition" onComplete={(data) => handleIntakeComplete(data, 'alphaedition')} onCancel={() => setActiveView('scans')} />
                </motion.div>
              )}

              {activeView === 'socialscanner' && (
                <motion.div key="socialscanner" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <SocialScannerIntake onComplete={handleModuleComplete} onCancel={() => setActiveView('scans')} />
                </motion.div>
              )}

              {/* Premium Module Views */}
              {activeView === 'conversionpsych' && (
                <motion.div key="conversionpsych" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <PremiumModuleWrapper module="conversion_psychology" onComplete={handleModuleComplete} onCancel={() => setActiveView('scans')} />
                </motion.div>
              )}

              {activeView === 'competitorintel' && (
                <motion.div key="competitorintel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <PremiumModuleWrapper module="competitor_intelligence" onComplete={handleModuleComplete} onCancel={() => setActiveView('scans')} />
                </motion.div>
              )}

              {activeView === 'growthroadmap' && (
                <motion.div key="growthroadmap" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <PremiumModuleWrapper module="growth_roadmap" onComplete={handleModuleComplete} onCancel={() => setActiveView('scans')} />
                </motion.div>
              )}

              {activeView === 'authorityengine' && (
                <motion.div key="authorityengine" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <PremiumModuleWrapper module="authority_engine" onComplete={handleModuleComplete} onCancel={() => setActiveView('scans')} />
                </motion.div>
              )}

              {activeView === 'trustarchitecture' && (
                <motion.div key="trustarchitecture" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <PremiumModuleWrapper module="trust_architecture" onComplete={handleModuleComplete} onCancel={() => setActiveView('scans')} />
                </motion.div>
              )}

              {activeView === 'marketposition' && (
                <motion.div key="marketposition" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <PremiumModuleWrapper module="market_position" onComplete={handleModuleComplete} onCancel={() => setActiveView('scans')} />
                </motion.div>
              )}
            </>
          )}
        </AnimatePresence>
      </div>

      <ModuleInfoModal
        module={moduleModal}
        isOpen={isModuleModalOpen}
        onClose={() => setIsModuleModalOpen(false)}
        onPurchase={handleModulePurchase}
      />

      <Footer />
    </div>
  );
}

function LoadingScreen({ phase }: { phase: number }) {
  const phases = [
    'Decrypting Alpha Archive...',
    'Synchronizing Historical Metrics...',
    'Initializing Neural Network...',
    'System Online.'
  ];

  return (
    <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
      <ParticleField />

      <div className="text-center z-10">
        <motion.div
          className="w-32 h-32 mx-auto mb-12 relative"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <div className="absolute inset-0 rounded-full border-4 border-[#E10600]/10" />
          <div className="absolute inset-2 rounded-full border-4 border-[#E10600]/20" />
          <div className="absolute inset-4 rounded-full border-4 border-[#E10600]/30" />
          <div className="absolute inset-0 rounded-full border-4 border-t-[#E10600] border-r-transparent border-b-transparent border-l-transparent" />

          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="text-[#E10600]" size={32} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          <p className="text-[#C0C0C0] text-xl font-['Inter'] font-bold tracking-wider">
            {phases[phase]}
          </p>
          <div className="flex justify-center gap-2">
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-[#E10600]"
                animate={{
                  opacity: i <= phase ? 1 : 0.2,
                  scale: i === phase ? [1, 1.5, 1] : 1
                }}
                transition={{ duration: 0.5, repeat: i === phase ? Infinity : 0 }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function ParticleField() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(40)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-px bg-[#E10600]"
          style={{
            left: `${Math.random() * 100}%`,
            height: `${20 + Math.random() * 40}px`,
          }}
          animate={{
            y: ['-10%', '110vh'],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: 'linear',
          }}
        />
      ))}

      {[...Array(20)].map((_, i) => (
        <motion.div
          key={`dot-${i}`}
          className="absolute w-1 h-1 bg-[#E10600] rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}
    </div>
  );
}

function CommandBar({ systemStatus, activeView, setActiveView, searchQuery, setSearchQuery, userEmail, onLogout, onBackToMain }: any) {
  return (
    <motion.div
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="relative z-50 border-b border-[#E10600]/20"
      style={{
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.98), rgba(0,0,0,0.85))',
        backdropFilter: 'blur(20px)',
      }}
    >
      <div className="max-w-[1920px] mx-auto px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <motion.div
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#C0C0C0] to-[#808080] flex items-center justify-center"
                whileHover={{ scale: 1.05, rotate: 5 }}
              >
                <Sparkles className="text-black" size={24} />
              </motion.div>
              <div>
                <div className="text-white font-['League_Spartan'] font-black text-lg tracking-wider">ALPHA DESK</div>
                <div className="text-[#C0C0C0]/60 text-xs font-['Inter']">Living Intelligence System V2.0</div>
              </div>
            </div>

            <div className="flex items-center gap-4 pl-6 border-l border-[#C0C0C0]/10">
              <StatusIndicator status={systemStatus} />
              <div className="text-[#C0C0C0]/60 text-xs font-['Inter']">
                {userEmail && `Welcome, ${userEmail.split('@')[0]}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {[
              { id: 'dashboard', icon: Home, label: 'Dashboard' },
              { id: 'reports', icon: FileText, label: 'Alpha Reports' },
              { id: 'scans', icon: BarChart3, label: 'Alpha Scans' },
              { id: 'reports', icon: FileText, label: 'Reports' },
              { id: 'insights', icon: Lightbulb, label: 'Insights' },
              { id: 'chat', icon: MessageSquare, label: 'Think Tank' },
            ].map((item) => (
              <motion.button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`px-4 py-2 rounded-lg font-['Inter'] text-sm font-bold transition-all flex items-center gap-2 ${
                  activeView === item.id
                    ? 'bg-[#E10600] text-white shadow-lg shadow-[#E10600]/30'
                    : 'text-[#C0C0C0] hover:text-white hover:bg-white/5'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <item.icon size={16} />
                {item.label}
              </motion.button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#C0C0C0]/50" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Command search..."
                className="pl-10 pr-4 py-2 bg-black/60 border border-[#C0C0C0]/20 rounded-lg text-white text-sm font-['Inter'] focus:border-[#E10600] focus:outline-none w-64 transition-all"
                style={{ boxShadow: '0 0 0 0 rgba(225, 6, 0, 0.3)' }}
                onFocus={(e) => e.target.style.boxShadow = '0 0 20px rgba(225, 6, 0, 0.3)'}
                onBlur={(e) => e.target.style.boxShadow = '0 0 0 0 rgba(225, 6, 0, 0.3)'}
              />
            </div>
            {onBackToMain && (
              <motion.button
                onClick={onBackToMain}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E10600]/10 border border-[#E10600]/30 text-[#E10600] hover:bg-[#E10600]/20 hover:border-[#E10600]/50 transition-all font-bold text-sm"
              >
                <ArrowLeft size={16} />
                Back
              </motion.button>
            )}
            <button
              onClick={onLogout}
              className="p-2 rounded-lg text-[#C0C0C0] hover:text-white hover:bg-white/5 transition-all"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
            <button className="p-2 rounded-lg text-[#C0C0C0] hover:text-white hover:bg-white/5 transition-all" title="Settings">
              <Settings size={20} />
            </button>
          </div>
        </div>
      </div>

      <motion.div
        className="h-px bg-gradient-to-r from-transparent via-[#E10600] to-transparent"
        animate={{ opacity: [0.3, 0.8, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    </motion.div>
  );
}

function StatusIndicator({ status }: { status: 'online' | 'processing' | 'insight' }) {
  const config = {
    online: { color: 'bg-green-500', text: 'System Online', icon: CheckCircle },
    processing: { color: 'bg-red-500', text: 'AI Processing', icon: Cpu },
    insight: { color: 'bg-blue-500', text: 'New Insight Available', icon: Sparkles }
  };

  const current = config[status];
  const Icon = current.icon;

  return (
    <div className="flex items-center gap-2">
      <motion.div
        className={`w-2 h-2 rounded-full ${current.color}`}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <span className="text-[#C0C0C0] text-xs font-['Inter'] flex items-center gap-1">
        <Icon size={12} />
        {current.text}
      </span>
    </div>
  );
}

function DashboardView({ metrics, brandName, allScans, onShowModuleInfo, selectedBrand, setSelectedBrand }: any) {
  const uniqueBrands = ['all', ...new Set(allScans.map((scan: ScanRecord) => scan.brand_name))];
  const filteredScans = selectedBrand === 'all' ? allScans : allScans.filter((scan: ScanRecord) => scan.brand_name === selectedBrand);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      {/* Brand Selector */}
      {uniqueBrands.length > 2 && (
        <div className="flex items-center gap-4">
          <span className="text-[#C0C0C0] font-['Inter'] text-sm font-bold">Filter by Brand:</span>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="px-4 py-2 bg-black/60 border border-[#C0C0C0]/20 rounded-lg text-white font-bold text-sm focus:border-[#E10600] focus:outline-none transition-all cursor-pointer hover:border-[#E10600]/50"
          >
            {uniqueBrands.map((brand) => (
              <option key={brand} value={brand} className="bg-black text-white">
                {brand === 'all' ? 'All Brands' : brand}
              </option>
            ))}
          </select>
        </div>
      )}

      <BrandPulsePanel metrics={metrics} brandName={selectedBrand === 'all' ? brandName : selectedBrand} />
      <MetricsGrid metrics={metrics} />

      {/* Upsell Cards */}
      <UpsellSection onShowModuleInfo={onShowModuleInfo} />

      <AIModulePods onShowModuleInfo={onShowModuleInfo} />
      <AscensionTimeline scans={filteredScans} />
    </motion.div>
  );
}

function UpsellSection({ onShowModuleInfo }: any) {
  const upsells = [
    { moduleKey: 'quickscan', ...MODULE_DEFINITIONS.quickscan },
    { moduleKey: 'fullbreakdown', ...MODULE_DEFINITIONS.fullbreakdown },
    { moduleKey: 'alphaedition', ...MODULE_DEFINITIONS.alphaedition },
    { moduleKey: 'socialscanner', ...MODULE_DEFINITIONS.socialscanner }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="space-y-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-['League_Spartan'] font-black text-white">AMPLIFY YOUR INTELLIGENCE</h3>
        <Sparkles className="text-[#E10600]" size={24} />
      </div>

      <div className="grid grid-cols-4 gap-4">
        {upsells.map((upsell, idx) => {
          const Icon = upsell.icon;
          return (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.98 }}
              className="relative p-6 rounded-xl border cursor-pointer overflow-hidden group"
              style={{
                borderColor: `${upsell.color}40`,
                background: 'linear-gradient(135deg, rgba(0,0,0,0.85), rgba(0,0,0,0.6))',
                backdropFilter: 'blur(30px)',
                boxShadow: `0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px ${upsell.color}20, inset 0 1px 0 rgba(255,255,255,0.1)`,
              }}
              onClick={() => onShowModuleInfo(upsell)}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: `radial-gradient(circle at top right, ${upsell.color}15, transparent 60%)`
                }}
              />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center"
                    style={{
                      background: `${upsell.color}20`,
                      border: `1px solid ${upsell.color}40`,
                      boxShadow: `0 0 20px ${upsell.color}20`
                    }}
                  >
                    <Icon style={{ color: upsell.color }} size={28} />
                  </div>
                  <ArrowUpRight className="text-[#C0C0C0] opacity-0 group-hover:opacity-100 transition-opacity" size={20} />
                </div>
                <h4 className="text-white font-['League_Spartan'] font-bold text-lg mb-2">{upsell.name}</h4>
                <p className="text-[#C0C0C0]/80 text-sm mb-5 leading-relaxed">{upsell.shortDescription}</p>
                <div className="flex items-center justify-between pt-3 border-t border-[#C0C0C0]/10">
                  <span className="text-[#C0C0C0]/80 text-sm uppercase tracking-wider">Click for info</span>
                  <ArrowRight style={{ color: upsell.color }} size={18} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

function BrandPulsePanel({ metrics, brandName }: any) {
  const brandPower = Math.round((metrics.trustIndex + metrics.authorityPulse + metrics.conversionStream) / 3);

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="relative p-10 rounded-2xl border border-[#E10600]/30 overflow-hidden group"
      style={{
        background: 'linear-gradient(135deg, rgba(0,0,0,0.9), rgba(225,6,0,0.08))',
        backdropFilter: 'blur(30px)',
        boxShadow: '0 0 60px rgba(225, 6, 0, 0.15), inset 0 2px 0 rgba(255,255,255,0.1)',
      }}
    >
      <motion.div
        className="absolute inset-0 opacity-20"
        animate={{
          background: [
            'radial-gradient(circle at 0% 0%, rgba(225,6,0,0.15), transparent 60%)',
            'radial-gradient(circle at 100% 100%, rgba(225,6,0,0.15), transparent 60%)',
            'radial-gradient(circle at 0% 0%, rgba(225,6,0,0.15), transparent 60%)',
          ],
        }}
        transition={{ duration: 10, repeat: Infinity }}
      />

      <div className="relative z-10 flex items-center justify-between">
        <div className="flex-1 space-y-6">
          <div className="flex items-center gap-4">
            <motion.div
              className="w-16 h-16 rounded-xl bg-[#E10600]/20 border border-[#E10600]/40 flex items-center justify-center"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <Brain className="text-[#E10600]" size={32} />
            </motion.div>
            <div>
              <h2 className="text-3xl font-['League_Spartan'] font-black text-white tracking-wider">BRAND PULSE</h2>
              <p className="text-[#C0C0C0]/70 text-sm font-['Inter']">Real-time Intelligence Overview</p>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-2xl text-white font-['Inter'] leading-relaxed">
              {brandName && <span className="text-[#C0C0C0] font-bold">{brandName}</span>} shows{' '}
              <span className="text-[#E10600] font-bold">strong momentum</span> with engagement{' '}
              {metrics.trend.engagement > 0 ? 'up' : 'down'}{' '}
              <span className={metrics.trend.engagement > 0 ? 'text-green-500' : 'text-red-500'}>
                {Math.abs(metrics.trend.engagement)}%
              </span>{' '}
              and trust score improved by{' '}
              <span className="text-green-500">+{Math.abs(metrics.trend.trust)}%</span>.
            </p>

            <div className="p-4 rounded-lg bg-black/40 border-l-4 border-[#E10600]">
              <p className="text-[#C0C0C0] text-sm font-['Inter'] italic">
                "Authority positioning is strengthening — recommend amplifying thought leadership content to maximize brand dominance."
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <motion.button
              className="px-8 py-4 bg-gradient-to-r from-[#E10600] to-red-600 rounded-lg text-white font-bold text-sm flex items-center gap-2 border border-[#E10600]/60"
              style={{ boxShadow: '0 0 20px rgba(225, 6, 0, 0.3)' }}
              whileHover={{
                scale: 1.05,
                boxShadow: '0 0 30px rgba(225, 6, 0, 0.5)'
              }}
              whileTap={{ scale: 0.95 }}
            >
              <Download size={18} />
              Download Intelligence Report
            </motion.button>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                {metrics.trend.engagement > 0 ? (
                  <TrendingUp className="text-green-500" size={20} />
                ) : (
                  <TrendingDown className="text-red-500" size={20} />
                )}
                <span className="text-[#C0C0C0] text-sm font-bold">
                  {metrics.trend.engagement > 0 ? '+' : ''}{metrics.trend.engagement}% Engagement
                </span>
              </div>
              <div className="text-[#C0C0C0]/50 text-xs font-['Inter']">
                Last updated: {new Date().toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>

        <div className="relative w-80 h-80">
          <motion.div
            className="absolute inset-0"
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="absolute inset-0 rounded-full border border-[#E10600]"
                style={{
                  opacity: 0.1 + i * 0.1,
                  transform: `scale(${0.5 + i * 0.125})`
                }}
              />
            ))}
          </motion.div>

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <motion.div
                className="text-7xl font-black text-white font-['Orbitron'] mb-3"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                {brandPower}
              </motion.div>
              <div className="text-[#C0C0C0] text-lg font-['Inter'] tracking-wider">BRAND POWER</div>
              <div className="mt-2 px-4 py-1 rounded-full bg-[#E10600]/20 border border-[#E10600]/40">
                <span className="text-[#E10600] text-xs font-bold">ELITE STATUS</span>
              </div>
            </div>
          </div>

          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-[#E10600] rounded-full"
              style={{
                left: '50%',
                top: '50%',
                marginLeft: '-4px',
                marginTop: '-4px',
              }}
              animate={{
                x: Math.cos((i / 8) * Math.PI * 2) * 140,
                y: Math.sin((i / 8) * Math.PI * 2) * 140,
                opacity: [0.2, 1, 0.2],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </div>
      </div>

      <motion.div
        className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#E10600] to-transparent"
        animate={{ opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
    </motion.div>
  );
}

function MetricsGrid({ metrics }: any) {
  const metricPanels = [
    { icon: Shield, title: 'Trust Index', value: metrics.trustIndex, trend: +5, color: '#E10600' },
    { icon: Zap, title: 'Authority Pulse', value: metrics.authorityPulse, trend: +8, color: '#E10600' },
    { icon: Target, title: 'Conversion Stream', value: metrics.conversionStream, trend: +3, color: '#E10600' },
    { icon: Eye, title: 'Perception Spectrum', value: metrics.perceptionSpectrum, trend: +6, color: '#E10600' },
    { icon: Activity, title: 'Sentiment Core', value: metrics.sentimentCore, trend: +4, color: '#E10600' },
    { icon: TrendingUp, title: 'Momentum Dial', value: metrics.momentumDial, trend: +12, color: '#E10600' },
  ];

  return (
    <div className="grid grid-cols-3 gap-6">
      {metricPanels.map((panel, index) => (
        <MetricPanel key={panel.title} {...panel} delay={0.3 + index * 0.1} />
      ))}
    </div>
  );
}

function MetricPanel({ icon: Icon, title, value, trend, delay }: any) {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay }}
      whileHover={{ scale: 1.03, y: -8 }}
      className="relative p-6 rounded-xl border border-[#C0C0C0]/10 overflow-hidden group cursor-pointer"
      style={{
        background: 'linear-gradient(135deg, rgba(0,0,0,0.7), rgba(0,0,0,0.5))',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#E10600]/0 to-[#E10600]/0 group-hover:from-[#E10600]/10 group-hover:to-transparent transition-all duration-500" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <motion.div
            className="w-12 h-12 rounded-lg bg-[#E10600]/10 border border-[#E10600]/30 flex items-center justify-center"
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.6 }}
          >
            <Icon className="text-[#E10600]" size={24} />
          </motion.div>
          {trend > 0 && (
            <div className="flex items-center gap-1 text-green-500 text-sm font-bold px-2 py-1 rounded-full bg-green-500/10">
              <ArrowUpRight size={14} />
              +{trend}%
            </div>
          )}
        </div>

        <div className="text-[#C0C0C0] text-sm font-['Inter'] mb-2 uppercase tracking-wider">{title}</div>
        <div className="text-5xl font-black text-white font-['Orbitron'] mb-4">{value}</div>

        <div className="h-2 bg-black/60 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#E10600] to-red-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${value}%` }}
            transition={{ delay: delay + 0.5, duration: 1.5, ease: 'easeOut' }}
            style={{ boxShadow: '0 0 10px rgba(225, 6, 0, 0.5)' }}
          />
        </div>
      </div>

      <motion.div
        className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#E10600] to-transparent"
        animate={{ opacity: [0.2, 0.6, 0.2], scaleX: [0.8, 1, 0.8] }}
        transition={{ duration: 3, repeat: Infinity, delay }}
      />
    </motion.div>
  );
}

function AIModulePods({ onShowModuleInfo }: any) {
  const modules = [
    { moduleKey: 'trustleak', ...MODULE_DEFINITIONS.trustleak },
    { moduleKey: 'authoritypulse', ...MODULE_DEFINITIONS.authoritypulse },
    { moduleKey: 'perceptiondelta', ...MODULE_DEFINITIONS.perceptiondelta },
    { moduleKey: 'conversionpath', ...MODULE_DEFINITIONS.conversionpath },
    { moduleKey: 'alphacopy', ...MODULE_DEFINITIONS.alphacopy },
    { moduleKey: 'alphastrategy', ...MODULE_DEFINITIONS.alphastrategy },
  ];

  return (
    <div>
      <h3 className="text-2xl font-['League_Spartan'] font-black text-white mb-6 tracking-wider">
        AI MODULE ACCESS
        <span className="text-[#C0C0C0]/50 text-sm ml-3">Interactive Pods</span>
      </h3>

      <div className="grid grid-cols-3 gap-6">
        {modules.map((module, index) => {
          const Icon = module.icon;
          return (
            <motion.button
              key={module.id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.8 + index * 0.1 }}
              whileHover={{ scale: 1.08, y: -6 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onShowModuleInfo(module)}
              className="relative p-7 rounded-2xl border overflow-hidden group text-left"
              style={{
                borderColor: `${module.color}50`,
                background: 'linear-gradient(135deg, rgba(0,0,0,0.9), rgba(0,0,0,0.7))',
                backdropFilter: 'blur(30px)',
                boxShadow: `0 8px 40px rgba(0,0,0,0.7), 0 0 0 1px ${module.color}30, inset 0 2px 0 rgba(255,255,255,0.05)`,
              }}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: `radial-gradient(circle at top left, ${module.color}15, transparent 60%)`
                }}
              />

              <div
                className="absolute top-0 right-0 w-32 h-32 opacity-5 group-hover:opacity-10 transition-opacity"
                style={{
                  background: `radial-gradient(circle, ${module.color}, transparent 70%)`
                }}
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-5">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center relative"
                    style={{
                      backgroundColor: `${module.color}15`,
                      borderColor: `${module.color}50`,
                      borderWidth: '1px',
                      boxShadow: `0 0 30px ${module.color}20`
                    }}
                  >
                    <Icon style={{ color: module.color }} size={28} />
                    <div
                      className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{
                        background: `radial-gradient(circle at center, ${module.color}30, transparent)`
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[#C0C0C0] text-xs uppercase tracking-wider font-bold">Info</span>
                    <ArrowRight style={{ color: module.color }} size={18} />
                  </div>
                </div>

                <div className="text-white font-['Inter'] font-bold text-base mb-2">{module.name}</div>
                <div className="text-[#C0C0C0]/70 text-xs leading-relaxed mb-4">{module.shortDescription}</div>

                <div className="pt-3 border-t border-[#C0C0C0]/10">
                  <div className="flex items-center justify-between">
                    <span className="text-[#C0C0C0]/60 text-xs uppercase tracking-wider">Click for details</span>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: module.color, boxShadow: `0 0 10px ${module.color}` }} />
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function AscensionTimeline({ scans }: { scans: ScanRecord[] }) {
  if (!scans || scans.length === 0) return null;

  return (
    <div>
      <h3 className="text-2xl font-['League_Spartan'] font-black text-white mb-6 tracking-wider">
        ASCENSION GRAPH
        <span className="text-[#C0C0C0]/50 text-sm ml-3">Brand Evolution Journey</span>
      </h3>

      <div className="relative">
        <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-[#E10600] via-[#E10600]/50 to-transparent" />

        <div className="space-y-6">
          {scans.slice(0, 5).map((scan, index) => (
            <motion.div
              key={scan.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1 + index * 0.1 }}
              className="relative pl-20"
            >
              <div className="absolute left-6 top-4 w-5 h-5 rounded-full bg-[#E10600] border-4 border-black" />

              <div
                className="p-6 rounded-xl border border-[#C0C0C0]/10"
                style={{
                  background: 'linear-gradient(135deg, rgba(0,0,0,0.6), rgba(0,0,0,0.4))',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-white font-bold font-['Inter'] mb-1">{scan.brand_name}</div>
                    <div className="text-[#C0C0C0]/60 text-sm">
                      {new Date(scan.created_at).toLocaleDateString()} · {scan.scan_mode}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-white font-['Orbitron']">{scan.brand_gravity_index}</div>
                    <div className="text-[#C0C0C0]/60 text-xs">BGI Score</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1 bg-black/60 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#E10600] to-red-500"
                      style={{ width: `${scan.brand_gravity_index}%` }}
                    />
                  </div>
                  <span className="text-[#C0C0C0] text-xs">{scan.brand_gravity_index}%</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReportsView({ allScans, compareMode, setCompareMode, selectedScans, setSelectedScans, onViewScan }: any) {
  const handleScanSelect = (scanId: string) => {
    if (selectedScans.includes(scanId)) {
      setSelectedScans(selectedScans.filter((id: string) => id !== scanId));
    } else if (selectedScans.length < 2) {
      setSelectedScans([...selectedScans, scanId]);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-['League_Spartan'] font-black text-white tracking-wider">ALPHA REPORTS</h2>
          <p className="text-[#C0C0C0]/60 text-sm font-['Inter']">Complete scan archive and analysis center</p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setCompareMode(!compareMode)}
            className={`px-6 py-3 rounded-lg font-bold text-sm flex items-center gap-2 transition-all ${
              compareMode
                ? 'bg-[#E10600] text-white'
                : 'bg-black/60 text-[#C0C0C0] border border-[#C0C0C0]/20 hover:border-[#E10600]'
            }`}
          >
            <GitCompare size={18} />
            Compare Mode {compareMode && `(${selectedScans.length}/2)`}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {allScans.map((scan: ScanRecord) => (
          <ScanCard
            key={scan.id}
            scan={scan}
            compareMode={compareMode}
            isSelected={selectedScans.includes(scan.id)}
            onSelect={() => handleScanSelect(scan.id)}
            onView={() => onViewScan(scan)}
          />
        ))}
      </div>
    </motion.div>
  );
}

function ScanCard({ scan, compareMode, isSelected, onSelect, onView }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      onClick={compareMode ? onSelect : undefined}
      className={`relative p-6 rounded-xl border overflow-hidden cursor-pointer ${
        isSelected ? 'border-[#E10600]' : 'border-[#C0C0C0]/10'
      }`}
      style={{
        background: 'linear-gradient(135deg, rgba(0,0,0,0.7), rgba(0,0,0,0.5))',
        backdropFilter: 'blur(20px)',
        boxShadow: isSelected ? '0 0 30px rgba(225, 6, 0, 0.3)' : '0 4px 24px rgba(0,0,0,0.5)',
      }}
    >
      {isSelected && (
        <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-[#E10600] flex items-center justify-center">
          <CheckCircle size={16} className="text-white" />
        </div>
      )}

      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-white font-bold font-['Inter'] mb-1">{scan.brand_name}</div>
          <div className="text-[#C0C0C0]/60 text-sm flex items-center gap-2">
            <Calendar size={14} />
            {new Date(scan.created_at).toLocaleDateString()}
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-black text-white font-['Orbitron']">{scan.brand_gravity_index}</div>
          <div className="text-[#C0C0C0]/60 text-xs">BGI</div>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#C0C0C0]">Scan Mode</span>
          <span className="text-white font-bold capitalize">{scan.scan_mode}</span>
        </div>
        <div className="h-1 bg-black/60 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#E10600] to-red-500"
            style={{ width: `${scan.brand_gravity_index}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          className="flex-1 px-4 py-2 bg-[#E10600]/10 border border-[#E10600]/30 rounded-lg text-[#E10600] text-sm font-bold hover:bg-[#E10600]/20 transition-all"
          onClick={async (e) => {
            e.stopPropagation();
            const { exportScanToPDF } = await import('../../lib/pdfExportScan');
            exportScanToPDF(scan.brand_name, scan.scan_data, scan.scan_mode);
          }}
        >
          <Download size={14} className="inline mr-2" />
          Export
        </button>
        <button
          className="flex-1 px-4 py-2 bg-black/60 border border-[#C0C0C0]/20 rounded-lg text-[#C0C0C0] text-sm font-bold hover:text-white hover:border-[#C0C0C0]/40 transition-all"
          onClick={(e) => {
            e.stopPropagation();
            onView();
          }}
        >
          <Eye size={14} className="inline mr-2" />
          View
        </button>
      </div>
    </motion.div>
  );
}

function ChatView({ messages, input, setInput, onSend }: any) {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-['League_Spartan'] font-black text-white tracking-wider">THINK TANK</h2>
          <p className="text-[#C0C0C0]/60 text-sm font-['Inter']">AI-Powered Strategic Intelligence</p>
        </div>
      </div>

      <div
        className="h-[600px] rounded-xl border border-[#C0C0C0]/10 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(0,0,0,0.7), rgba(0,0,0,0.5))',
          backdropFilter: 'blur(20px)',
        }}
      >
        <div className="h-full flex flex-col">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center text-[#C0C0C0]/40">
                  <Brain className="mx-auto mb-4" size={48} />
                  <p className="text-lg font-['Inter']">Start a conversation with your AI strategist</p>
                  <p className="text-sm mt-2">Ask about brand strategy, growth tactics, or market insights</p>
                </div>
              </div>
            )}
            {messages.map((message: any) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] p-4 rounded-xl ${
                    message.role === 'user'
                      ? 'bg-[#E10600]/20 border border-[#E10600]/40 text-white'
                      : message.content === 'Thinking...'
                      ? 'bg-black/60 border border-[#C0C0C0]/20 text-[#C0C0C0] animate-pulse'
                      : 'bg-black/60 border border-[#C0C0C0]/20 text-[#C0C0C0]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {message.role === 'ai' && (
                      <div className={message.content === 'Thinking...' ? 'animate-spin' : ''}>
                        <Brain className="text-[#E10600] flex-shrink-0" size={20} />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="text-sm font-['Inter'] whitespace-pre-wrap leading-relaxed">{message.content}</div>
                      {message.content !== 'Thinking...' && (
                        <div className="text-xs opacity-50 mt-2">
                          {message.timestamp.toLocaleTimeString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="p-6 border-t border-[#C0C0C0]/10">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onSend()}
                placeholder="Ask your AI strategist..."
                className="flex-1 px-4 py-3 bg-black/60 border border-[#C0C0C0]/20 rounded-lg text-white text-sm font-['Inter'] focus:border-[#E10600] focus:outline-none"
              />
              <button
                onClick={onSend}
                className="p-3 bg-[#E10600] rounded-lg text-white hover:bg-red-700 transition-all"
              >
                <Send size={20} />
              </button>
              <button className="p-3 bg-black/60 border border-[#C0C0C0]/20 rounded-lg text-[#C0C0C0] hover:text-white transition-all">
                <Mic size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function InsightsView({ brandName, allScans }: { brandName: string; allScans: ScanRecord[] }) {
  const latestScan = allScans[0];
  const insights = [
    {
      category: 'Brand Positioning',
      icon: Target,
      color: '#E10600',
      advice: [
        'Strengthen your unique value proposition to stand out in crowded markets',
        'Audit competitor positioning weekly to identify differentiation opportunities',
        'Develop a clear brand narrative that resonates with your target audience',
        'Test messaging variations to find what drives the highest engagement'
      ]
    },
    {
      category: 'Trust & Authority',
      icon: Shield,
      color: '#C0C0C0',
      advice: [
        'Showcase customer testimonials prominently across all touchpoints',
        'Build strategic partnerships with recognized industry leaders',
        'Create authoritative content that demonstrates deep expertise',
        'Implement trust signals like certifications, awards, and media features'
      ]
    },
    {
      category: 'Conversion Optimization',
      icon: TrendingUp,
      color: '#10B981',
      advice: [
        'Simplify your customer journey by removing unnecessary friction points',
        'A/B test call-to-action buttons and placement for maximum conversions',
        'Use social proof strategically at key decision points',
        'Optimize page load speed - every second counts for conversion rates'
      ]
    },
    {
      category: 'Growth Strategy',
      icon: Zap,
      color: '#FBBF24',
      advice: [
        'Identify your top 3 high-value customer segments and double down',
        'Create a referral program to leverage existing customer networks',
        'Develop strategic content that attracts qualified leads organically',
        'Test new acquisition channels systematically to find hidden opportunities'
      ]
    },
    {
      category: 'Customer Experience',
      icon: Users,
      color: '#4A9EFF',
      advice: [
        'Map the complete customer journey and identify pain points',
        'Implement personalization to make each touchpoint feel relevant',
        'Respond to customer feedback within 24 hours to build loyalty',
        'Create wow moments that turn customers into brand advocates'
      ]
    },
    {
      category: 'Market Intelligence',
      icon: Brain,
      color: '#8B5CF6',
      advice: [
        'Monitor competitor moves weekly and adapt your strategy accordingly',
        'Track industry trends to identify emerging opportunities early',
        'Analyze customer behavior data to predict future needs',
        'Stay ahead by testing innovations before they become mainstream'
      ]
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-['League_Spartan'] font-black text-white mb-2">BUSINESS & BRAND INSIGHTS</h2>
          <p className="text-[#C0C0C0] font-['Inter']">Actionable intelligence to accelerate your brand growth</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-[#E10600]/10 border border-[#E10600]/30 rounded-lg">
          <Sparkles className="text-[#E10600]" size={16} />
          <span className="text-white font-bold text-sm">Live Intelligence</span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {insights.map((insight, idx) => {
          const Icon = insight.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="relative p-8 rounded-2xl border bg-black/40 backdrop-blur-xl overflow-hidden group hover:scale-[1.02] transition-transform duration-300"
              style={{
                borderColor: `${insight.color}30`,
                boxShadow: `0 0 30px ${insight.color}10`
              }}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: `radial-gradient(circle at top left, ${insight.color}15, transparent 70%)`
                }}
              />

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-4">
                  <div
                    className="p-3 rounded-xl"
                    style={{
                      background: `${insight.color}15`,
                      border: `1px solid ${insight.color}30`
                    }}
                  >
                    <Icon style={{ color: insight.color }} size={24} />
                  </div>
                  <h3 className="text-xl font-['League_Spartan'] font-black text-white">{insight.category}</h3>
                </div>

                <div className="space-y-3">
                  {insight.advice.map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 + i * 0.05 }}
                      className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      <ChevronRight className="flex-shrink-0 mt-0.5" style={{ color: insight.color }} size={16} />
                      <p className="text-[#C0C0C0] text-sm leading-relaxed">{item}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {latestScan && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="p-8 rounded-2xl border border-[#E10600]/30 bg-gradient-to-br from-[#E10600]/10 to-black/40 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Sparkles className="text-[#E10600]" size={24} />
              <h3 className="text-xl font-['League_Spartan'] font-black text-white">YOUR BRAND SNAPSHOT</h3>
            </div>
            <div className="text-[#C0C0C0] text-sm">Based on latest scan of {brandName}</div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-black/40 border border-white/10">
              <div className="text-[#C0C0C0] text-xs uppercase tracking-wider mb-2">Priority Action</div>
              <p className="text-white font-bold">Focus on conversion optimization to maximize current traffic</p>
            </div>
            <div className="p-6 rounded-xl bg-black/40 border border-white/10">
              <div className="text-[#C0C0C0] text-xs uppercase tracking-wider mb-2">Quick Win</div>
              <p className="text-white font-bold">Add trust signals above the fold for immediate credibility boost</p>
            </div>
            <div className="p-6 rounded-xl bg-black/40 border border-white/10">
              <div className="text-[#C0C0C0] text-xs uppercase tracking-wider mb-2">Long-term Focus</div>
              <p className="text-white font-bold">Build authority content strategy for sustainable organic growth</p>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function Footer() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 2 }}
      className="relative z-50 mt-20 py-8 border-t border-[#E10600]/10"
    >
      <div className="max-w-[1920px] mx-auto px-8">
        <div className="text-center text-[#C0C0C0]/50 text-xs font-['Inter']">
          © 2025 Alpha Desk — All Rights Reserved
          <span className="mx-3">|</span>
          Powered by Living Intelligence System Protocol V2.0
        </div>
      </div>
    </motion.div>
  );
}
