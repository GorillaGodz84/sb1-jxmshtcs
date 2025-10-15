import { ScanResult, ScanMode } from '../types';
import { Download, AlertTriangle, TrendingUp, CheckCircle2 } from 'lucide-react';

interface ScanResultsProps {
  result: ScanResult;
  mode: ScanMode;
  brandName: string;
  onStartNew: () => void;
}

export function ScanResults({ result, mode, brandName, onStartNew }: ScanResultsProps) {
  return (
    <div className="min-h-screen bg-dark py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-gold mb-2">
              {mode === 'scan' && 'Quick Scan Results'}
              {mode === 'fullbreakdown' && 'Full Breakdown'}
              {mode === 'alphaedition' && 'Alpha Strategy Edition'}
            </h1>
            <p className="text-gray-400">Brand Analysis for {brandName}</p>
          </div>
          <button
            onClick={onStartNew}
            className="px-6 py-3 bg-graphite text-white rounded border border-gray-700 hover:border-gold transition-all"
          >
            New Scan
          </button>
        </div>

        <div className="bg-graphite p-8 rounded-lg border border-gray-800 mb-6">
          <h2 className="text-2xl font-bold text-gold mb-4">Overall Verdict</h2>
          <p className="text-gray-300 leading-relaxed">{result.overall_verdict}</p>
        </div>

        <div className="bg-graphite p-8 rounded-lg border border-gray-800 mb-6">
          <h2 className="text-2xl font-bold text-gold mb-6">Rubric Scores</h2>
          <div className="space-y-4">
            {result.rubric_scores.map((score) => (
              <div key={score.category}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-white font-semibold">{score.category}</span>
                  <span className={`text-lg font-bold ${score.score >= 7 ? 'text-green-400' : score.score >= 5 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {score.score}/10
                  </span>
                </div>
                <div className="h-2 bg-[#0B0B0B] rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full transition-all ${score.score >= 7 ? 'bg-green-400' : score.score >= 5 ? 'bg-yellow-400' : 'bg-red-400'}`}
                    style={{ width: `${score.score * 10}%` }}
                  />
                </div>
                <p className="text-sm text-gray-400">{score.rationale}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-graphite p-8 rounded-lg border border-gray-800 mb-6">
          <div className="flex items-center gap-2 mb-6">
            <AlertTriangle className="text-gold" size={24} />
            <h2 className="text-2xl font-bold text-gold">Top 3 Blind Spots</h2>
          </div>
          <div className="space-y-6">
            {result.blind_spots.map((spot, idx) => (
              <div key={idx} className="border-l-2 border-gold pl-4">
                <h3 className="text-xl font-bold text-white mb-2">{spot.title}</h3>
                <p className="text-gray-300 mb-2">{spot.description}</p>
                <p className="text-sm text-red-400 font-semibold">Impact: {spot.impact}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-graphite p-8 rounded-lg border border-gold mb-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="text-gold" size={24} />
            <h2 className="text-2xl font-bold text-gold">Priority Move</h2>
          </div>
          <div className="prose prose-invert max-w-none">
            <p className="text-gray-300 leading-relaxed whitespace-pre-line">{result.priority_move}</p>
          </div>
        </div>

        {result.action_map && (
          <div className="bg-graphite p-8 rounded-lg border border-gray-800 mb-6">
            <h2 className="text-2xl font-bold text-gold mb-6">Priority Action Map</h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <CheckCircle2 className="text-gold" size={20} />
                  0-30 Days
                </h3>
                <ul className="space-y-2">
                  {result.action_map.days_0_30.map((action, idx) => (
                    <li key={idx} className="text-gray-300 pl-4 border-l-2 border-gold">
                      {action}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <CheckCircle2 className="text-gold" size={20} />
                  30-90 Days
                </h3>
                <ul className="space-y-2">
                  {result.action_map.days_30_90.map((action, idx) => (
                    <li key={idx} className="text-gray-300 pl-4 border-l-2 border-gold">
                      {action}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <CheckCircle2 className="text-gold" size={20} />
                  90+ Days
                </h3>
                <ul className="space-y-2">
                  {result.action_map.days_90_plus.map((action, idx) => (
                    <li key={idx} className="text-gray-300 pl-4 border-l-2 border-gold">
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {result.expansion_strategy && (
          <div className="bg-graphite p-8 rounded-lg border border-gold mb-6">
            <h2 className="text-2xl font-bold text-gold mb-6">Expansion Strategy</h2>
            <div className="prose prose-invert max-w-none">
              <p className="text-gray-300 leading-relaxed whitespace-pre-line">{result.expansion_strategy}</p>
            </div>
          </div>
        )}

        <div className="bg-[#0B0B0B] p-6 rounded-lg border border-gray-800 text-center">
          <p className="text-gray-400 mb-4 italic">
            "Your brand doesn't need more noise. It needs alignment, gravity, and authority. The Alpha Strategy is how you build that."
          </p>
          <div className="text-gold font-semibold">Alpha Brand AI</div>
          <div className="text-gray-500 text-sm mt-2">Strategic Brand Intelligence</div>
        </div>

        {mode === 'scan' && (
          <div className="mt-8 bg-graphite p-6 rounded-lg border border-gold text-center">
            <h3 className="text-xl font-bold text-white mb-2">Want the Full Picture?</h3>
            <p className="text-gray-400 mb-4">
              Upgrade to Full Breakdown or Alpha Strategy Edition for deep diagnosis and transformation architecture.
            </p>
            <button
              onClick={onStartNew}
              className="px-8 py-3 bg-gold text-[#0B0B0B] rounded font-semibold hover:bg-[#D4B46E] transition-all"
            >
              Run Advanced Scan
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
