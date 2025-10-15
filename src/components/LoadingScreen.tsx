interface LoadingScreenProps {
  mode: string;
}

export function LoadingScreen({ mode }: LoadingScreenProps) {
  const messages = [
    'ANALYZING PRESENCE',
    'EVALUATING AUTHORITY',
    'MAPPING GRAVITY',
    'EXPOSING BLIND SPOTS',
    'CALCULATING LEVERAGE',
    'SCORING DOMINANCE',
    'GENERATING STRATEGY'
  ];

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Cityscape background */}
      <div className="absolute inset-0 gg-cityscape-bg" />

      {/* Scanning line animation */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute w-full h-1 bg-gradient-to-r from-transparent via-gg-red to-transparent animate-pulse"
          style={{
            top: '50%',
            boxShadow: '0 0 30px rgba(193, 18, 31, 0.8), 0 0 60px rgba(193, 18, 31, 0.4)'
          }}
        />
      </div>

      <div className="text-center relative z-10">
        {/* Spinner */}
        <div className="mb-12">
          <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 border-2 border-gg-red/20 rounded-full" />
            <div
              className="absolute inset-0 border-2 border-transparent border-t-gg-red rounded-full animate-spin"
              style={{ animationDuration: '1s' }}
            />
            <div
              className="absolute inset-3 border-2 border-transparent border-t-gg-silver/50 rounded-full animate-spin"
              style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}
            />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-4xl md:text-5xl font-black text-white mb-6 gg-heading gg-text-shadow tracking-wider">
          DIAGNOSTIC<br/>IN PROGRESS
        </h2>

        {/* Animated message */}
        <p className="text-gg-red animate-pulse uppercase tracking-[0.3em] text-sm font-bold mb-16">
          {messages[Math.floor(Math.random() * messages.length)]}
        </p>

        {/* Footer */}
        <div className="text-xs text-gg-silver/40 uppercase tracking-[0.3em] font-semibold">
          <p>Clarity • Dominance • Evolution</p>
        </div>
      </div>
    </div>
  );
}
