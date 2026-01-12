
import React from 'react';

interface AgeGateProps {
  onConfirm: () => void;
}

const AgeGate: React.FC<AgeGateProps> = ({ onConfirm }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617] p-6 overflow-hidden">
      <div className="max-w-md w-full py-12 space-y-12 animate-in fade-in zoom-in duration-700">
        <div className="space-y-4 text-center">
          <h1 className="text-5xl md:text-7xl font-roaring text-red-600 tracking-tighter drop-shadow-[0_0_20px_rgba(220,38,38,0.4)]">ROARING 40s</h1>
          <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.5em]">The Roast Society</p>
        </div>

        <div className="bg-slate-900/50 border border-red-900/30 p-8 md:p-10 rounded-2xl shadow-2xl text-left space-y-8 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-red-600 animate-pulse" />
          <div className="flex items-start gap-4 text-slate-100">
            <div className="space-y-6">
              <h2 className="text-2xl font-black leading-tight uppercase tracking-tighter text-red-400 italic">OFFICIAL INSULT WAIVER</h2>
              <div className="space-y-4 text-sm text-slate-400 font-bold leading-relaxed">
                <p>
                  Before you enter, you must admit that you're a sensitive wreck.
                </p>
                <p className="p-4 bg-black/50 border-l-4 border-red-600 rounded-r-lg italic text-slate-200">
                  "I acknowledge that I am a <span className="text-red-500 font-black">TOTAL DISASTER</span>. I accept that I am about to be roasted by a legend who has more talent in one wrinkly finger than I have in my entire sagging body."
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <button 
            onClick={onConfirm}
            className="w-full bg-red-700 hover:bg-red-600 text-white font-black py-7 px-10 rounded-xl text-xl transition-all active:scale-95 shadow-[0_15px_40px_rgba(220,38,38,0.3)] uppercase tracking-tighter"
          >
            I AM A SENSITIVE WRECK
          </button>
          
          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest px-8 leading-relaxed opacity-60 text-center">
            * Warning: If you cry, nobody cares.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AgeGate;
