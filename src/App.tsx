import { useState, useEffect, lazy, Suspense } from 'react';
import { ScanMode, IntakeData, ScanResult } from './types';
import { ModeSelector } from './components/ModeSelector';
import { PaymentGate } from './components/PaymentGate';
import { IntakeFlow } from './components/IntakeFlow';
import { LoadingScreen } from './components/LoadingScreen';
import { ScanResults } from './components/ScanResults';
import { AuthForm } from './components/AuthForm';
import { runAIScan } from './services/aiScanEngine';
import { socialScannerEngine } from './services/socialScannerEngine';
import { supabase } from './lib/supabase';
import { computeMetricsFromRubricScores } from './lib/metrics';
import { metricsService } from './services/metricsService';
import { User } from '@supabase/supabase-js';
import { UserCircle, Home } from 'lucide-react';
import { MagneticCursor } from './components/motion/MagneticCursor';
import { AIGreeting } from './components/console/AIGreeting';

const LuxuryClientDashboardV2 = lazy(() => import('./components/luxury/LuxuryClientDashboardV2').then(m => ({ default: m.LuxuryClientDashboardV2 })));
const AlphaDeskAdmin = lazy(() => import('./components/AlphaDeskAdmin').then(m => ({ default: m.AlphaDeskAdmin })));
const SocialScannerIntake = lazy(() => import('./components/SocialScannerIntake').then(m => ({ default: m.SocialScannerIntake })));
const SocialScannerResults = lazy(() => import('./components/SocialScannerResults').then(m => ({ default: m.SocialScannerResults })));

type AppState = 'mode-selection' | 'payment' | 'intake' | 'scanning' | 'results' | 'dashboard' | 'social-intake' | 'social-processing' | 'social-results';

function App() {
  const [state, setState] = useState<AppState>('mode-selection');
  const [selectedMode, setSelectedMode] = useState<ScanMode>('scan');
  const [intakeData, setIntakeData] = useState<IntakeData | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showGreeting, setShowGreeting] = useState(false);
  const [socialScanResult, setSocialScanResult] = useState<any>(null);

  useEffect(() => {
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      (async () => {
        console.log('Auth state changed - event:', event, 'session:', session?.user?.email);
        setUser(session?.user ?? null);
        if (session?.user) {
          if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
            console.log('User signed in, redirecting to dashboard');

            // Ensure user profile exists (especially for OAuth signups)
            try {
              const { data: existingProfile } = await supabase
                .from('user_profiles')
                .select('*')
                .eq('id', session.user.id)
                .maybeSingle();

              if (!existingProfile) {
                console.log('Creating user profile for OAuth user');
                const googleSub = session.user.user_metadata?.sub || session.user.user_metadata?.provider_id;
                await supabase
                  .from('user_profiles')
                  .insert({
                    id: session.user.id,
                    email: session.user.email,
                    full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name,
                    google_sub: googleSub,
                    google_avatar_url: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture,
                    email_verified: session.user.email_confirmed_at ? true : false,
                    last_login_at: new Date().toISOString(),
                  });
                console.log('User profile created successfully');
              } else {
                console.log('User profile exists, updating last login');
                await supabase
                  .from('user_profiles')
                  .update({ last_login_at: new Date().toISOString() })
                  .eq('id', session.user.id);
              }
            } catch (profileError) {
              console.error('Error ensuring user profile:', profileError);
            }

            // Give time for profile operations to complete
            await new Promise(resolve => setTimeout(resolve, 1000));
            await checkAdminStatus(session.user.id);
            setShowAuthForm(false);
            setState('dashboard');
          } else {
            await checkAdminStatus(session.user.id);
          }
        } else {
          setIsAdmin(false);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  // Ensure admin status is checked when on dashboard
  useEffect(() => {
    if (state === 'dashboard' && user && !isAdmin) {
      console.log('Dashboard mounted but isAdmin is false, rechecking...');
      checkAdminStatus(user.id);
    }
  }, [state, user]);

  const checkUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        await checkAdminStatus(user.id);
      }
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setCheckingAuth(false);
    }
  };

  const checkAdminStatus = async (userId: string): Promise<boolean> => {
    try {
      console.log('=== ADMIN CHECK START ===');
      console.log('Checking admin status for userId:', userId);

      // Retry logic in case profile is still being created
      let attempts = 0;
      let data = null;
      let error = null;

      while (attempts < 3) {
        const result = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        data = result.data;
        error = result.error;

        if (data || error?.code !== 'PGRST116') {
          break;
        }

        attempts++;
        if (attempts < 3) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }

      console.log('Admin check result - data:', data);
      console.log('Admin check result - error:', error);

      if (error && error.code !== 'PGRST116') {
        console.error('ERROR in admin check:', error);
        setIsAdmin(false);
        return false;
      }

      if (data) {
        console.log('Profile found! is_admin value:', data.is_admin);
        console.log('is_admin type:', typeof data.is_admin);
        const adminStatus = data.is_admin === true;
        console.log('Setting isAdmin to:', adminStatus);
        setIsAdmin(adminStatus);
        console.log('=== ADMIN CHECK END - SUCCESS ===');
        return adminStatus;
      }

      console.log('No profile data found for user after retries');
      console.log('=== ADMIN CHECK END - NO DATA ===');
      setIsAdmin(false);
      return false;
    } catch (error) {
      console.error('EXCEPTION in admin status check:', error);
      console.log('=== ADMIN CHECK END - EXCEPTION ===');
      setIsAdmin(false);
      return false;
    }
  };

  const handleModeSelect = (mode: ScanMode) => {
    setSelectedMode(mode);

    // Social Scanner uses different intake form
    if (mode === 'socialscanner') {
      if (isAdmin) {
        setState('social-intake');
      } else {
        setState('payment');
      }
    } else {
      // Regular brand scanner modes
      if (isAdmin) {
        setState('intake');
      } else {
        setState('payment');
      }
    }
  };

  const handlePaymentComplete = (orderId: string) => {
    console.log('Payment completed with order ID:', orderId);
    // Route to correct intake form based on selected mode
    if (selectedMode === 'socialscanner') {
      setState('social-intake');
    } else {
      setState('intake');
    }
  };

  const handlePaymentCancel = () => {
    setState('mode-selection');
  };

  const handleIntakeComplete = async (data: Record<string, any>) => {
    const intake: IntakeData = {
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

    setIntakeData(intake);
    setState('scanning');

    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();

      const { data: scanData, error: scanError } = await supabase
        .from('brand_scans')
        .insert({
          user_id: currentUser?.id,
          brand_name: intake.brand_name,
          site_url: intake.site_url,
          socials: intake.socials,
          offer_urls: intake.offer_urls,
          logo_url: intake.logo_url,
          market: intake.market,
          core_offer: intake.core_offer,
          target_customer: intake.target_customer,
          brand_feel: intake.brand_feel,
          scan_mode: selectedMode,
          intake_completed: true
        })
        .select()
        .maybeSingle();

      if (scanError) throw scanError;

      const result = await runAIScan(intake, selectedMode);
      setScanResult(result);

      if (scanData) {
        await supabase.from('scan_results').insert({
          scan_id: scanData.id,
          rubric_scores: result.rubric_scores,
          blind_spots: result.blind_spots,
          priority_move: result.priority_move,
          overall_verdict: result.overall_verdict,
          action_map: result.action_map,
          expansion_strategy: result.expansion_strategy
        });

        const metrics = computeMetricsFromRubricScores(result.rubric_scores);
        await metricsService.saveMetric(intake.brand_name, metrics, scanData.id);
      }

      setState('results');
    } catch (error) {
      console.error('Scan error:', error);
      const result = await runAIScan(intake, selectedMode);
      setScanResult(result);
      setState('results');
    }
  };

  const handleStartNew = () => {
    setState('mode-selection');
    setSelectedMode('scan');
    setIntakeData(null);
    setScanResult(null);
  };

  const handleBackToMain = () => {
    setState('mode-selection');
  };

  const handleStartScanFromDashboard = (mode: ScanMode) => {
    setSelectedMode(mode);
    if (mode === 'socialscanner') {
      if (isAdmin) {
        setState('social-intake');
      } else {
        setState('payment');
      }
    } else if (isAdmin) {
      setState('intake');
    } else {
      setState('payment');
    }
  };

  const handleSocialScannerSubmit = async (data: SocialScannerData) => {
    if (!user) return;

    try {
      setState('social-processing');
      const scanId = await socialScannerEngine.startScan(user.id, data);

      let attempts = 0;
      const maxAttempts = 30;
      const checkStatus = setInterval(async () => {
        attempts++;
        const status = await socialScannerEngine.getScanStatus(scanId);

        if (status === 'completed' || attempts >= maxAttempts) {
          clearInterval(checkStatus);
          const result = await socialScannerEngine.getScanResults(scanId);
          setSocialScanResult(result);
          setState('social-results');
        }
      }, 2000);
    } catch (error) {
      console.error('Social scan error:', error);
      setState('dashboard');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdmin(false);
    setState('mode-selection');
  };

  const handleShowDashboard = () => {
    setState('dashboard');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl gg-heading">Loading...</div>
      </div>
    );
  }

  console.log('App render - showAuthForm:', showAuthForm, 'user:', user?.email, 'state:', state, 'isAdmin:', isAdmin);

  return (
    <>
      {showGreeting && (
        <AIGreeting
          userName={user?.user_metadata?.full_name?.split(' ')[0] || 'Commander'}
          alphaIndex={0}
          onComplete={() => setShowGreeting(false)}
        />
      )}
      {showAuthForm && <AuthForm onClose={() => setShowAuthForm(false)} />}

      {!['dashboard', 'results', 'scanning', 'intake', 'payment'].includes(state) && user && (
        <button
          onClick={handleShowDashboard}
          className="fixed top-6 right-6 z-40 p-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full hover:bg-white/20 transition-all duration-300 shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:shadow-[0_0_40px_rgba(255,255,255,0.4)]"
          title="Admin Dashboard"
        >
          <UserCircle className="text-white" size={24} />
        </button>
      )}

      {!user && state === 'mode-selection' && (
        <button
          onClick={() => {
            console.log('Login clicked, current showAuthForm:', showAuthForm);
            setShowAuthForm(true);
          }}
          className="fixed top-6 right-6 z-40 px-6 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-300 shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] text-white font-bold uppercase tracking-wider text-xs"
        >
          Login
        </button>
      )}

      {state === 'dashboard' && (
        <Suspense fallback={<LoadingScreen message="Loading Dashboard..." />}>
          {isAdmin ? (
            <AlphaDeskAdmin onLogout={handleLogout} onStartScan={handleStartScanFromDashboard} onBackToMain={handleBackToMain} />
          ) : (
            <LuxuryClientDashboardV2 onLogout={handleLogout} onStartScan={handleStartScanFromDashboard} onBackToMain={handleBackToMain} isAdmin={isAdmin} />
          )}
        </Suspense>
      )}

      {state === 'social-intake' && (
        <Suspense fallback={<LoadingScreen message="Loading Social Scanner..." />}>
          <SocialScannerIntake
            onSubmit={handleSocialScannerSubmit}
            onCancel={() => setState('dashboard')}
          />
        </Suspense>
      )}

      {state === 'social-processing' && (
        <LoadingScreen message="Processing Social Intelligence Scan..." />
      )}

      {state === 'social-results' && socialScanResult && (
        <Suspense fallback={<LoadingScreen message="Loading Results..." />}>
          <SocialScannerResults
            scan={socialScanResult}
            onBack={() => setState('dashboard')}
            onDownloadPDF={() => {}}
          />
        </Suspense>
      )}
      {state === 'mode-selection' && <ModeSelector onSelectMode={handleModeSelect} isAdmin={isAdmin} onShowAuth={() => {
        console.log('onShowAuth called, user:', user?.email);
        if (user) {
          // User already logged in, go to dashboard
          setState('dashboard');
        } else {
          // Not logged in, show auth form
          setShowAuthForm(true);
        }
      }} />}
      {state === 'payment' && (
        <PaymentGate
          mode={selectedMode}
          onPaymentComplete={handlePaymentComplete}
          onCancel={handlePaymentCancel}
        />
      )}
      {state === 'intake' && <IntakeFlow mode={selectedMode} onComplete={handleIntakeComplete} onCancel={handleStartNew} />}
      {state === 'scanning' && <LoadingScreen mode={selectedMode} />}
      {state === 'results' && scanResult && intakeData && (
        <ScanResults
          result={scanResult}
          mode={selectedMode}
          brandName={intakeData.brand_name}
          onStartNew={handleStartNew}
        />
      )}
    </>
  );
}

export default App;
