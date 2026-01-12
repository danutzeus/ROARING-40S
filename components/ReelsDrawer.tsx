
import React, { useState, useEffect, useRef } from 'react';
import { ReelContent, BodyPartMetadata } from '../types';
import { generateVoiceOver, generateAnimeVisual } from '../services/geminiService';

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

interface ReelsDrawerProps {
  partMetadata: BodyPartMetadata | null;
  reels: ReelContent[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClose: () => void;
  onUpdateReel: (reelId: string, imageUrl: string) => void;
  onFightToggle: () => void;
}

const ReelItem: React.FC<{ reel: ReelContent; isActive: boolean; isVoiceLoading: boolean; index: number }> = ({ reel, isActive, isVoiceLoading, index }) => {
  return (
    <div className="relative w-full h-[100dvh] snap-start bg-slate-950 flex flex-col items-center justify-center overflow-hidden">
      <div className={`absolute inset-0 transition-transform duration-[20s] linear transform ${isActive ? 'scale-125' : 'scale-100'}`}>
        {reel.imageUrl ? (
          <img src={reel.imageUrl} className="w-full h-full object-cover brightness-[0.2] contrast-[1.8]" alt="" />
        ) : (
          <div className="w-full h-full bg-slate-900 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-red-700/20 border-t-red-500 rounded-full animate-spin" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-transparent to-[#020617]" />
      </div>

      <div className="absolute top-24 sm:top-28 left-6 right-6 z-20">
        <div className="flex items-center justify-between border-b border-red-900/20 pb-2">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isVoiceLoading ? 'bg-yellow-400 animate-pulse' : 'bg-red-600 shadow-[0_0_10px_#dc2626]'}`} />
            <span className="text-[10px] font-black text-red-500 uppercase tracking-[0.4em]">
              {isVoiceLoading ? 'CHARGING_INSULT' : 'ROAST_UNIT_ACTIVE'}
            </span>
          </div>
          <span className="text-[8px] font-mono text-red-500/40 tracking-widest uppercase">INSULT_LOG_V7</span>
        </div>
      </div>

      <div className={`relative z-30 px-6 sm:px-12 text-center max-w-2xl space-y-6 sm:space-y-10 transition-all duration-700 transform ${isActive ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-20'}`}>
        <div className="space-y-2 sm:space-y-4">
          <h3 className="text-3xl sm:text-6xl font-roaring text-red-600 italic tracking-tighter leading-none uppercase drop-shadow-[0_0_30px_rgba(220,38,38,0.5)]">
            {reel.title}
          </h3>
          <p className="text-[9px] font-mono text-red-400/50 font-black uppercase tracking-[0.6em]">{reel.scenario.failureCode}</p>
        </div>
        
        <div className="space-y-6 sm:space-y-10">
          <p className="text-xl sm:text-4xl font-black text-white leading-tight uppercase tracking-tight drop-shadow-2xl">
            {reel.description}
          </p>
          <div className="relative inline-block">
            <div className="absolute -inset-4 bg-red-600/10 blur-2xl rounded-full" />
            <div className="relative px-6 py-3 sm:px-8 sm:py-4 bg-slate-900/95 border border-red-600/30 rounded-2xl text-base sm:text-2xl text-red-100 italic font-black uppercase tracking-tight">
              "{reel.scenario.humorNote}"
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReelsDrawer: React.FC<ReelsDrawerProps> = ({ 
  partMetadata, reels, loading, error, onRetry, onClose, onUpdateReel, onFightToggle
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const stopAudio = () => {
    if (currentSourceRef.current) {
      try { currentSourceRef.current.stop(); } catch(e) {}
      currentSourceRef.current = null;
    }
  };

  const playVoiceOver = async (index: number) => {
    if (!reels[index]) return;
    stopAudio();
    setIsVoiceLoading(true);
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') await ctx.resume();
    try {
      const reel = reels[index];
      const audioText = `${reel.description}. ${reel.scenario.humorNote}`;
      const base64Audio = await generateVoiceOver(audioText);
      if (base64Audio) {
        const audioBytes = decodeBase64(base64Audio);
        const audioBuffer = await decodeAudioData(audioBytes, ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        currentSourceRef.current = source;
        source.start();
      }
    } finally {
      setIsVoiceLoading(false);
    }
  };

  useEffect(() => {
    if (reels.length > 0) {
      reels.forEach(async (reel) => {
        if (!reel.imageUrl) {
          const img = await generateAnimeVisual(reel.category, reel.title);
          if (img) onUpdateReel(reel.id, img);
        }
      });
    }
  }, [reels.length]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveIndex(Number(entry.target.getAttribute('data-index')));
        }
      });
    }, { threshold: 0.8 });
    scrollContainerRef.current?.querySelectorAll('.snap-start').forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [reels.length]);

  useEffect(() => {
    if (reels.length > 0 && !loading) playVoiceOver(activeIndex);
  }, [activeIndex, reels.length, loading]);

  if (!partMetadata) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col h-[100dvh]">
      {/* Sticky Header with Branding */}
      <div className="sticky top-0 left-0 right-0 flex items-center justify-between p-4 sm:p-6 z-[110] bg-[#020617] border-b border-red-900/10">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{partMetadata.icon}</span>
          <div>
            <h2 className="text-xl font-roaring text-red-600 uppercase tracking-tighter italic leading-none">ROARING 40s</h2>
            <p className="text-[8px] text-red-500 font-black uppercase tracking-[0.4em] mt-1">{partMetadata.name}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={onFightToggle} className="text-[8px] sm:text-[10px] bg-red-700 text-white font-black px-4 py-2 rounded-full hover:bg-red-600 transition-all shadow-lg whitespace-nowrap">Let's have a proper fight!</button>
          <button onClick={() => { stopAudio(); onClose(); }} className="p-3 bg-red-700 rounded-xl shadow-2xl active:scale-90 transition-all">
             <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>

      {loading && reels.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#020617] p-8 text-center space-y-12">
          <div className="relative w-28 h-28 sm:w-40 sm:h-40">
            <div className="absolute inset-0 border-[8px] border-red-900/20 rounded-full" />
            <div className="absolute inset-0 border-[8px] border-red-700 border-t-transparent rounded-full animate-spin shadow-[0_0_40px_#dc2626]" />
            <div className="absolute inset-0 flex items-center justify-center font-roaring text-red-600 text-3xl">666</div>
          </div>
          <p className="text-xl sm:text-3xl font-black text-white italic tracking-tighter leading-tight max-w-md">
            ”Wait for my old arse to get the AI-deas straight, you young fart!”
          </p>
        </div>
      ) : (
        <div className="flex-1 relative overflow-hidden flex flex-col">
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto snap-y snap-mandatory scroll-smooth no-scrollbar">
            {reels.map((reel, idx) => (
              <div key={reel.id} data-index={idx} className="snap-start">
                <ReelItem reel={reel} isActive={activeIndex === idx} isVoiceLoading={activeIndex === idx && isVoiceLoading} index={idx} />
              </div>
            ))}
            <div className="snap-start h-[100dvh] w-full flex flex-col items-center justify-center bg-[#010413] p-8 text-center gap-6">
               <h3 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tighter italic">ROAST_END</h3>
               <button onClick={() => { stopAudio(); onRetry(); }} className="px-10 py-5 bg-red-700 text-white text-lg font-black rounded-2xl uppercase shadow-2xl hover:bg-red-600 transition-all">ANOTHER_INSULT</button>
            </div>
          </div>
        </div>
      )}
      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; }`}</style>
    </div>
  );
};

export default ReelsDrawer;
