import { useState } from 'react';
import { X, Sparkles, ArrowRight } from 'lucide-react';
import { Reveal } from './motion/Reveal';

interface PremiumModuleIntakeProps {
  module: {
    id: string;
    name: string;
    description: string;
    price: string;
    type: string;
    runtime: string;
    output: string;
  };
  onAnalyze: (brandName: string) => void;
  onClose: () => void;
}

export function PremiumModuleIntake({ module, onAnalyze, onClose }: PremiumModuleIntakeProps) {
  const [brandName, setBrandName] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const sanitizeInput = (input: string): string => {
    return input
      .trim()
      .replace(/[<>]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '')
      .slice(0, 200);
  };

  const validateInput = (input: string): boolean => {
    if (!input || input.length < 2) {
      setError('Please enter at least 2 characters');
      return false;
    }
    if (input.length > 200) {
      setError('Input too long (max 200 characters)');
      return false;
    }
    const urlPattern = /^(https?:\/\/)?(\w[\w\-]*\.)+[\w\-]+(\:[0-9]+)?(\/[\w\-.~:/?#[\]@!$&'()*+,;=%]*)?$/i;
    const brandPattern = /^[\w\s\-&.,']+$/i;

    if (!urlPattern.test(input) && !brandPattern.test(input)) {
      setError('Please enter a valid brand name or URL');
      return false;
    }

    setError('');
    return true;
  };

  const handleInputChange = (value: string) => {
    const sanitized = sanitizeInput(value);
    setBrandName(sanitized);
    if (error) {
      validateInput(sanitized);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sanitized = sanitizeInput(brandName);

    if (!validateInput(sanitized)) {
      return;
    }

    setIsAnalyzing(true);
    await onAnalyze(sanitized);
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-3xl z-50 flex items-center justify-center p-4">
      <Reveal>
        <div className="max-w-2xl w-full bg-black/40 backdrop-blur-2xl border border-[#C0C0C0]/20 rounded-3xl p-10 relative overflow-hidden shadow-2xl shadow-[#E10600]/10">
          <div className="absolute inset-0 bg-gradient-to-br from-[#E10600]/5 via-transparent to-transparent pointer-events-none" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C0C0C0]/30 to-transparent" />

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            disabled={isAnalyzing}
            className="absolute top-6 right-6 p-3 hover:bg-[#E10600]/20 rounded-xl transition-all disabled:opacity-50 border border-[#C0C0C0]/10 hover:border-[#E10600]/30 backdrop-blur-xl z-10 cursor-pointer"
          >
            <X className="w-5 h-5 text-[#C0C0C0] hover:text-white transition-colors" />
          </button>

          <div className="relative">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E10600]/20 to-[#E10600]/5 border border-[#E10600]/30 flex items-center justify-center backdrop-blur-xl">
                <Sparkles className="w-8 h-8 text-[#E10600]" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-white font-['Orbitron'] mb-1">{module.name}</h2>
                <p className="text-[#C0C0C0]/60 text-sm font-['Inter'] uppercase tracking-wider mb-2">Premium AI Analysis Module</p>
                <p className="text-[#E10600] font-bold text-lg">Add-On Module • $97</p>
              </div>
            </div>

            <div className="mb-8 space-y-6">
              <p className="text-[#C0C0C0]/90 leading-relaxed text-lg font-['Inter']">
                {module.description}
              </p>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-black/60 backdrop-blur-xl border border-[#C0C0C0]/20 rounded-xl p-5 hover:border-[#E10600]/30 transition-all">
                  <p className="text-[#C0C0C0]/60 text-xs uppercase tracking-wider mb-2 font-['Inter'] font-bold">Analysis Type</p>
                  <p className="text-white font-bold text-sm font-['Inter']">{module.type}</p>
                </div>
                <div className="bg-black/60 backdrop-blur-xl border border-[#C0C0C0]/20 rounded-xl p-5 hover:border-[#E10600]/30 transition-all">
                  <p className="text-[#C0C0C0]/60 text-xs uppercase tracking-wider mb-2 font-['Inter'] font-bold">Runtime</p>
                  <p className="text-white font-bold text-sm font-['Inter']">{module.runtime}</p>
                </div>
                <div className="bg-black/60 backdrop-blur-xl border border-[#C0C0C0]/20 rounded-xl p-5 hover:border-[#E10600]/30 transition-all">
                  <p className="text-[#C0C0C0]/60 text-xs uppercase tracking-wider mb-2 font-['Inter'] font-bold">Output</p>
                  <p className="text-white font-bold text-sm font-['Inter']">{module.output}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-white font-bold mb-4 text-lg font-['Inter']">
                  What brand or company do you want to analyze?
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder="e.g., Nike.com, Apple, Tesla, YourCompany.com"
                  disabled={isAnalyzing}
                  className={`w-full px-6 py-5 bg-black/60 backdrop-blur-xl border-2 rounded-xl text-white placeholder:text-[#C0C0C0]/40 focus:outline-none transition-all disabled:opacity-50 text-lg font-['Inter'] ${
                    error ? 'border-red-500 focus:border-red-500' : 'border-[#C0C0C0]/30 focus:border-[#E10600] focus:shadow-lg focus:shadow-[#E10600]/20'
                  }`}
                  autoFocus
                />
                {error ? (
                  <p className="text-red-400 text-sm mt-3 flex items-center gap-2 font-['Inter']">
                    <span className="w-1.5 h-1.5 bg-red-400 rounded-full"></span>
                    {error}
                  </p>
                ) : (
                  <p className="text-[#C0C0C0]/60 text-sm mt-3 font-['Inter']">
                    Enter a brand name, company name, or website URL
                  </p>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isAnalyzing}
                  className="flex-1 py-5 bg-black/60 backdrop-blur-xl border-2 border-[#C0C0C0]/30 rounded-xl text-[#C0C0C0] hover:text-white hover:border-[#C0C0C0]/50 hover:bg-black/80 font-bold uppercase tracking-wider transition-all disabled:opacity-50 font-['Inter']"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!brandName.trim() || isAnalyzing}
                  className="flex-1 py-5 bg-gradient-to-r from-[#E10600] to-red-600 rounded-xl text-white font-bold uppercase tracking-wider transition-all hover:shadow-2xl hover:shadow-[#E10600]/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group font-['Inter'] border border-[#E10600]/50"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      Start Analysis
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-6 pt-6 border-t border-gg-silver/10">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gg-silver/60">Price:</span>
                <span className="text-2xl font-black text-green-500">{module.price}</span>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
