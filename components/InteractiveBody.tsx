
import React, { useState, useRef, useEffect } from 'react';
import { BodyPart } from '../types';
import { generateRockstarImage } from '../services/geminiService';

interface InteractiveBodyProps {
  onPartClick: (part: BodyPart) => void;
  selectedPart: BodyPart | null;
}

const InteractiveBody: React.FC<InteractiveBodyProps> = ({ onPartClick, selectedPart }) => {
  const [activeCrack, setActiveCrack] = useState<{ part: BodyPart; text: string } | null>(null);
  const STORAGE_KEY = 'slash_standing_v12_solo_bluish_contain';
  const [characterImage, setCharacterImage] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY));
  const [isGenerating, setIsGenerating] = useState<boolean>(!characterImage);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!characterImage) {
      loadCharacter();
    }
  }, []);

  const loadCharacter = async () => {
    setIsGenerating(true);
    try {
      const img = await generateRockstarImage();
      if (img) {
        setCharacterImage(img);
        localStorage.setItem(STORAGE_KEY, img);
      }
    } catch (err) {
      console.error("Avatar Load Error:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const playCrackSound = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(80, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  };

  const handleClick = (part: BodyPart, text: string) => {
    playCrackSound();
    setActiveCrack({ part, text });
    onPartClick(part);
    setTimeout(() => setActiveCrack(null), 800);
  };

  const Marker = ({ part, top, left, label }: { part: BodyPart, top: string, left: string, label: string }) => (
    <div 
      className="absolute z-40 flex items-center justify-center cursor-pointer group/marker"
      style={{ top, left }}
      onClick={(e) => { e.stopPropagation(); handleClick(part, 'FAIL!'); }}
    >
      <div className="relative">
        <div className="absolute inset-0 bg-red-600 rounded-full animate-ping opacity-60" />
        <div className={`relative bg-red-700 border border-white px-2 py-1 shadow-lg transform transition-transform group-hover/marker:scale-125 active:scale-90 ${selectedPart === part ? 'bg-white border-red-700' : ''}`}>
          <span className={`text-[8px] font-black uppercase tracking-tighter whitespace-nowrap ${selectedPart === part ? 'text-red-700' : 'text-white'}`}>
            {label}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative w-full h-full bg-slate-950 flex items-center justify-center overflow-hidden">
      <style>{`
        @keyframes popText {
          0% { transform: scale(0.5) translate(-50%, -50%); opacity: 0; }
          20% { transform: scale(3) translate(-50%, -50%); opacity: 1; text-shadow: 0 0 40px #ef4444; }
          100% { transform: scale(6) translate(-50%, -50%); opacity: 0; }
        }
        .animate-pop-text { 
          animation: popText 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          position: absolute; left: 50%; top: 50%; z-index: 100; pointer-events: none;
        }
      `}</style>

      {isGenerating ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-8 bg-slate-950 z-50 p-12 text-center">
          <div className="w-20 h-20 border-4 border-red-700 border-t-transparent rounded-full animate-spin shadow-[0_0_40px_rgba(220,38,38,0.5)]" />
          <p className="text-xl font-roaring text-red-600 tracking-widest animate-pulse uppercase italic">SUMMONING_SOLO_LEGEND...</p>
        </div>
      ) : (
        <div className="relative w-full h-full group flex items-center justify-center bg-black/50">
          <img 
            src={characterImage!} 
            className="w-full h-full object-contain contrast-[1.6] brightness-[0.7] transition-all duration-1000" 
            alt="The Standing Old Legend"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent opacity-40 pointer-events-none" />
          
          {/* Positional Markers for full standing figure */}
          <Marker part="brain" top="5%" left="48%" label="BRAIN_FOG" />
          <Marker part="eyes" top="11%" left="38%" label="BLUR_MODE" />
          <Marker part="mouth" top="15%" left="58%" label="LOOSE_TEETH" />
          <Marker part="neck" top="19%" left="48%" label="SNAP_ZONE" />
          <Marker part="shoulders" top="24%" left="30%" label="RUST_JOINTS" />
          <Marker part="lowerBack" top="42%" left="48%" label="CORE_COLLAPSE" />
          <Marker part="digestion" top="50%" left="55%" label="TOXIC_VENT" />
          <Marker part="knees" top="72%" left="42%" label="PATELLA_CRUNCH" />
          <Marker part="feet" top="93%" left="48%" label="FLAT_UNIT" />
        </div>
      )}

      {activeCrack && (
        <div className="animate-pop-text text-white font-roaring text-8xl italic font-black text-center uppercase">
          {activeCrack.text}
        </div>
      )}
    </div>
  );
};

export default InteractiveBody;
