import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, ShieldCheck, ShieldAlert } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { user, signIn, loading } = useAuth();

  if (loading || user) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-w-md w-full bg-neutral-900 border border-neutral-800 p-8 rounded-2xl shadow-2xl relative overflow-hidden"
      >
        {/* Aesthetic Background Accents */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-industrial-yellow/5 -rotate-45 translate-x-16 -translate-y-16" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-red-500/5 rotate-12 -translate-x-8 translate-y-12" />

        <div className="relative z-10">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-industrial-yellow/10 border border-industrial-yellow rounded-2xl flex items-center justify-center rotate-3">
              <LogIn className="w-8 h-8 text-industrial-yellow -rotate-3" />
            </div>
          </div>

          <h2 className="text-2xl font-black text-center mb-2 tracking-tighter uppercase italic">
            Operator <span className="text-industrial-yellow">Identification</span>
          </h2>
          <p className="text-neutral-500 text-center text-sm mb-8 leading-relaxed">
            Please authenticate with your central command credentials to log operations and track your performance on the global leaderboard.
          </p>

          <button 
            onClick={signIn}
            className="w-full h-14 bg-white hover:bg-neutral-100 text-neutral-950 font-bold rounded-xl flex items-center justify-center gap-3 transition-all active:scale-95 group shadow-lg"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            <span className="uppercase tracking-widest text-xs">Authorize with Google</span>
          </button>

          <div className="mt-8 flex items-center gap-4 text-neutral-600">
            <div className="h-px flex-1 bg-neutral-800" />
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold">Secure Access</span>
            <div className="h-px flex-1 bg-neutral-800" />
          </div>

          <div className="mt-6 flex items-start gap-3 bg-neutral-950/50 p-4 rounded-lg border border-neutral-800">
             <ShieldAlert className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
             <p className="text-[9px] text-neutral-500 uppercase leading-loose font-mono">
               Notice: By logging in, you agree that your mission progress and display name will be visible to other operators on the global telemetry feed.
             </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
