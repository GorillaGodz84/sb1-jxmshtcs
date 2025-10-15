import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Info, CheckCircle, Sparkles } from 'lucide-react';
import { ReactNode } from 'react';

interface FuturisticModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  type?: 'info' | 'warning' | 'success' | 'ai';
  actions?: ReactNode;
}

export function FuturisticModal({
  isOpen,
  onClose,
  title,
  children,
  type = 'info',
  actions,
}: FuturisticModalProps) {
  const getIcon = () => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-6 h-6 text-[#E10600]" strokeWidth={2.5} />;
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-500" strokeWidth={2.5} />;
      case 'ai':
        return <Sparkles className="w-6 h-6 text-[#E10600]" strokeWidth={2.5} />;
      default:
        return <Info className="w-6 h-6 text-[#C0C0C0]" strokeWidth={2.5} />;
    }
  };

  const getAccentColor = () => {
    switch (type) {
      case 'warning':
        return 'rgba(225, 6, 0, 0.3)';
      case 'success':
        return 'rgba(34, 197, 94, 0.3)';
      case 'ai':
        return 'rgba(225, 6, 0, 0.3)';
      default:
        return 'rgba(192, 192, 192, 0.3)';
    }
  };

  const getBorderGlow = () => {
    switch (type) {
      case 'warning':
        return 'rgba(225, 6, 0, 0.4)';
      case 'success':
        return 'rgba(34, 197, 94, 0.4)';
      case 'ai':
        return 'rgba(225, 6, 0, 0.5)';
      default:
        return 'rgba(192, 192, 192, 0.3)';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/90 backdrop-blur-2xl z-[100]"
          />

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-[101] p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 30 }}
              transition={{ type: 'spring', damping: 20, stiffness: 400 }}
              className="max-w-lg w-full bg-black/80 backdrop-blur-3xl border border-[#E10600]/40 rounded-2xl p-7 relative overflow-hidden"
              style={{
                boxShadow: `0 0 40px ${getAccentColor()}, 0 0 20px ${getBorderGlow()}, inset 0 1px 0 rgba(255,255,255,0.1), 0 30px 60px rgba(0, 0, 0, 0.7)`,
              }}
            >
              {/* Advanced Gradient overlays */}
              <div
                className="absolute inset-0 pointer-events-none opacity-60"
                style={{
                  background: `
                    radial-gradient(circle at top left, ${getAccentColor()}, transparent 40%),
                    radial-gradient(circle at bottom right, rgba(225, 6, 0, 0.3), transparent 40%),
                    linear-gradient(135deg, transparent 0%, rgba(0,0,0,0.3) 100%)
                  `,
                }}
              />
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#E10600] to-transparent" style={{ boxShadow: '0 0 6px rgba(225, 6, 0, 0.5)' }} />
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#E10600]/60 to-transparent" style={{ boxShadow: '0 0 4px rgba(225, 6, 0, 0.4)' }} />
              <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-[#E10600]/40 to-transparent" />
              <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-[#E10600]/40 to-transparent" />

              {/* Scanning line effect */}
              <motion.div
                className="absolute inset-0 pointer-events-none"
                initial={{ backgroundPosition: '0% 0%' }}
                animate={{ backgroundPosition: '0% 100%' }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                style={{
                  background: 'linear-gradient(180deg, transparent 0%, rgba(225, 6, 0, 0.1) 50%, transparent 100%)',
                  backgroundSize: '100% 50%',
                }}
              />

              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 hover:bg-[#E10600]/30 rounded-lg transition-all border border-[#E10600]/20 hover:border-[#E10600]/60 backdrop-blur-xl z-10 group"
                style={{ boxShadow: '0 0 10px rgba(225, 6, 0, 0.15)' }}
              >
                <X className="w-4 h-4 text-[#C0C0C0] group-hover:text-[#E10600] transition-colors" strokeWidth={2.5} />
              </button>

              {/* Content */}
              <div className="relative z-10">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-black/80 backdrop-blur-xl border border-[#E10600]/40 flex items-center justify-center" style={{ boxShadow: '0 0 15px rgba(225, 6, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.1)' }}>
                    {getIcon()}
                  </div>
                  <h2 className="text-2xl font-black text-white font-['Orbitron']" style={{ textShadow: '0 0 10px rgba(225, 6, 0, 0.3)' }}>
                    {title}
                  </h2>
                </div>

                {/* Body */}
                <div className="text-[#C0C0C0]/90 text-base leading-relaxed font-['Inter'] mb-6">
                  {children}
                </div>

                {/* Actions */}
                {actions && (
                  <div className="flex gap-3 justify-end">
                    {actions}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'info';
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning',
}: ConfirmModalProps) {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <FuturisticModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      type={type}
      actions={
        <>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-black/70 backdrop-blur-xl border border-[#C0C0C0]/30 rounded-lg text-[#C0C0C0] hover:text-white hover:border-[#C0C0C0]/60 hover:bg-black/90 font-bold uppercase tracking-wider transition-all font-['Inter'] text-sm"
            style={{ boxShadow: '0 0 15px rgba(192, 192, 192, 0.1)' }}
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            className="px-6 py-3 bg-gradient-to-r from-[#E10600] to-red-600 rounded-lg text-white font-bold uppercase tracking-wider transition-all hover:shadow-2xl hover:shadow-[#E10600]/40 border border-[#E10600]/60 font-['Inter'] text-sm"
            style={{ boxShadow: '0 0 15px rgba(225, 6, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.2)' }}
          >
            {confirmText}
          </button>
        </>
      }
    >
      {message}
    </FuturisticModal>
  );
}
