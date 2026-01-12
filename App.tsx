
import React, { useState, useCallback, useRef, useEffect } from 'react';
import AgeGate from './components/AgeGate';
import InteractiveBody from './components/InteractiveBody';
import ReelsDrawer from './components/ReelsDrawer';
import { BodyPart, ReelContent } from './types';
import { BODY_PARTS } from './constants';
import { generateScenarioTexts, startCrankyChat } from './services/geminiService';

const App: React.FC = () => {
  const [ageVerified, setAgeVerified] = useState<boolean>(() => {
    return localStorage.getItem('roaring40s_verified') === 'true';
  });
  const [userName, setUserName] = useState<string>('');
  const [userPain, setUserPain] = useState<string>('');
  const [showIntake, setShowIntake] = useState<boolean>(true);
  
  const [selectedPartId, setSelectedPartId] = useState<BodyPart | null>(null);
  const [reels, setReels] = useState<ReelContent[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [fightMode, setFightMode] = useState<boolean>(false);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [userInput, setUserInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const chatInstance = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isTyping]);

  const handleFightToggle = () => {
    if (!fightMode) {
      chatInstance.current = startCrankyChat();
      setChatHistory([{ role: 'model', text: "Oh, so you want a proper fight, do you, you young fart? Bring it on. Tell me something 'smart'." }]);
    }
    setFightMode(!fightMode);
  };

  const sendChatMessage = async () => {
    if (!userInput.trim() || isTyping) return;
    const userMsg = userInput.trim();
    setUserInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const responseStream = await chatInstance.current.sendMessageStream({ message: userMsg });
      let fullText = '';
      setChatHistory(prev => [...prev, { role: 'model', text: '' }]);
      
      for await (const chunk of responseStream) {
        fullText += chunk.text;
        setChatHistory(prev => {
          const newHist = [...prev];
          newHist[newHist.length - 1].text = fullText;
          return newHist;
        });
      }
    } catch (err) {
      console.error("Chat error:", err);
    } finally {
      setIsTyping(false);
    }
  };

  const fetchReels = async (partId: BodyPart) => {
    setLoading(true);
    setError(null);
    setReels([]);
    try {
      const scenarios = await generateScenarioTexts(partId, userName, userPain);
      if (scenarios.length === 0) throw new Error("Diagnostic failed to initialize.");
      
      const initialReels: ReelContent[] = scenarios.map((s, i) => ({
        id: `${partId}-${i}-${Date.now()}`,
        title: s.title,
        description: s.description,
        scenario: s,
        category: partId
      }));
      
      setReels(initialReels);
      setLoading(false); 
    } catch (err: any) {
      setError(err.message || "Hardware link failure.");
      setLoading(false);
    }
  };

  const updateReelImage = (reelId: string, imageUrl: string) => {
    setReels(prev => prev.map(r => r.id === reelId ? { ...r, imageUrl } : r));
  };

  const handlePartClick = useCallback((partId: BodyPart) => {
    setSelectedPartId(partId);
    fetchReels(partId);
  }, [userName, userPain]);

  if (!ageVerified) return <AgeGate onConfirm={() => setAgeVerified(true)} />;

  if (showIntake) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617] p-4 backdrop-blur-sm overflow-y-auto">
        <div className="max-w-md w-full space-y-6 my-auto animate-in fade-in slide-in-from-bottom-12 duration-700">
          <div className="text-center space-y-2">
            <h2 className="text-4xl sm:text-5xl font-roaring text-red-600 tracking-tighter italic">ROARING 40s</h2>
            <p className="text-slate-500 text-[10px] font-black tracking-[0.4em] uppercase">Identity Verification Required</p>
          </div>
          <div className="bg-slate-900/60 p-6 sm:p-10 rounded-3xl space-y-6 shadow-2xl border border-red-900/30">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-red-400 uppercase tracking-widest px-1">Identity Designation</label>
                <input type="text" value={userName} onChange={(e) => setUserName(e.target.value)} placeholder="Name..." className="w-full bg-black border border-red-900/50 rounded-xl px-4 py-4 text-white outline-none focus:border-red-500" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-red-400 uppercase tracking-widest px-1">Specific Malfunction Area</label>
                <textarea value={userPain} onChange={(e) => setUserPain(e.target.value)} placeholder="What's breaking?" className="w-full bg-black border border-red-900/50 rounded-xl px-4 py-4 text-white h-28 outline-none resize-none focus:border-red-500" />
              </div>
              <button disabled={!userName || !userPain} onClick={() => setShowIntake(false)} className="w-full bg-red-700 hover:bg-red-600 disabled:opacity-30 text-white font-black py-5 rounded-xl uppercase shadow-xl transition-all active:scale-95 text-lg tracking-tighter">ACCESS ROASTING HUB</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen h-[100dvh] w-full bg-[#020617] text-slate-200 flex flex-col overflow-hidden relative">
      {/* Permanent Header (Marquee + Sticky Branding) */}
      <div className="sticky top-0 z-[60] shrink-0 bg-[#020617]">
        <div className="w-full bg-red-600/10 border-b border-red-900/30 py-2">
          <div className="animate-marquee inline-block text-[9px] font-black text-red-500 uppercase tracking-[0.4em] whitespace-nowrap">
            PATIENT: {userName.toUpperCase()} • STATUS: PATHETIC • FAULT: {userPain.toUpperCase()} • ROARING 40s • PATIENT: {userName.toUpperCase()} • STATUS: PATHETIC • FAULT: {userPain.toUpperCase()} • ROARING 40s
          </div>
        </div>
        <header className="px-4 sm:px-8 py-3 flex items-center justify-between gap-4 bg-[#020617]/90 backdrop-blur-md border-b border-red-900/10">
          <div className="space-y-0">
            <h1 className="text-xl sm:text-3xl font-roaring text-red-600 tracking-tighter uppercase leading-none">ROARING 40s</h1>
            <p className="text-slate-600 text-[8px] font-black uppercase tracking-[0.2em]">INSULT_PORTAL_V7.0</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleFightToggle} className="text-[8px] sm:text-[10px] bg-red-700 text-white font-black px-4 py-2 rounded-full hover:bg-red-600 active:scale-95 transition-all shadow-lg whitespace-nowrap">Let's have a proper fight!</button>
            <button onClick={() => setShowIntake(true)} className="text-[8px] sm:text-[10px] text-red-500 font-black border border-red-900/40 px-3 py-2 rounded-full hover:bg-red-900/20 active:scale-95 transition-all">RE-INTAKE</button>
          </div>
        </header>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col lg:flex-row gap-4 px-4 pb-4 lg:px-8 overflow-hidden min-h-0">
        {/* Avatar Section */}
        <section className="flex-1 flex flex-col items-center justify-center min-h-0 relative">
          <div className="w-full h-full max-w-[450px] aspect-[9/16] bg-slate-950 rounded-[2rem] overflow-hidden border-2 border-red-900/40 shadow-2xl relative">
             <InteractiveBody onPartClick={handlePartClick} selectedPart={selectedPartId} />
          </div>
          <p className="absolute bottom-4 text-[8px] sm:text-[10px] text-red-600/60 font-black uppercase tracking-[0.6em] animate-pulse pointer-events-none">TOUCH_NODES_TO_ANALYZE_FAILURE</p>
        </section>

        {/* Sidebar Controls - Optimized for all screens */}
        <section className="lg:w-[320px] shrink-0 flex flex-col gap-2 min-h-0 overflow-y-auto pb-4 no-scrollbar">
           <h3 className="text-slate-500 font-black uppercase text-[10px] tracking-[0.4em] mb-1 border-l-2 border-red-700 pl-3">FAILURE_NODES</h3>
           <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
            {BODY_PARTS.map(part => (
              <button key={part.id} onClick={() => handlePartClick(part.id)} className={`flex items-center gap-2 p-3 sm:p-4 rounded-xl border-2 transition-all ${selectedPartId === part.id ? 'bg-red-700 border-red-500 shadow-xl scale-[1.02]' : 'bg-slate-900/40 border-red-900/20 hover:border-red-600/40'}`}>
                <span className="text-xl sm:text-2xl">{part.icon}</span>
                <span className={`text-[8px] sm:text-[9px] font-black uppercase truncate tracking-widest ${selectedPartId === part.id ? 'text-white' : 'text-slate-400'}`}>{part.name}</span>
              </button>
            ))}
           </div>
        </section>
      </main>

      {/* Monetization Footer - Support the Legend */}
      <footer className="shrink-0 bg-black/90 border-t-2 border-red-600/30 py-4 px-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 z-[70] backdrop-blur-xl">
        <div className="flex flex-col items-center sm:items-start">
          <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.3em]">Official Rockstar Subsistence Fund</p>
          <p className="text-[9px] font-bold text-slate-500 uppercase italic">Donate now or get cursed with another back spasm.</p>
        </div>
        <a 
          href="https://www.paypal.com/paypalme/my/profile" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-3 bg-red-700 border-2 border-red-400 hover:bg-red-600 hover:scale-105 px-6 py-3 rounded-2xl transition-all active:scale-95 group shadow-[0_0_25px_rgba(220,38,38,0.4)]"
        >
          <span className="text-2xl group-hover:rotate-12 transition-transform">🥃</span>
          <span className="text-[11px] sm:text-[13px] font-black text-white uppercase tracking-tighter">
            Buy the old arse a whiskey and some aspirin
          </span>
        </a>
      </footer>

      {/* Cranky Fight Modal */}
      {fightMode && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-xl flex flex-col p-4 sm:p-8 animate-in zoom-in duration-300">
          <div className="max-w-2xl w-full mx-auto flex-1 flex flex-col bg-slate-900 rounded-[2rem] border-2 border-red-900/40 overflow-hidden shadow-2xl">
            <header className="p-4 sm:p-6 border-b border-red-900/20 flex justify-between items-center bg-red-950/20">
              <div>
                <h2 className="text-[10px] font-black text-red-400/50 uppercase tracking-[0.4em]">ROARING 40s PRESENTS</h2>
                <h2 className="text-2xl sm:text-3xl font-roaring text-red-600 uppercase italic">CRANKY FIGHT</h2>
              </div>
              <button onClick={handleFightToggle} className="p-3 bg-red-700 rounded-full hover:bg-red-600 active:scale-90 transition-all">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </header>
            
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 no-scrollbar">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm sm:text-base font-black uppercase tracking-tight ${msg.role === 'user' ? 'bg-red-700 text-white' : 'bg-slate-800 text-red-400 border border-red-900/20 italic'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                   <div className="bg-slate-800 px-4 py-3 rounded-2xl animate-pulse text-red-600 font-black text-xs uppercase italic">The legend is typing in your language...</div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 sm:p-6 bg-black/40 border-t border-red-900/20 flex gap-2">
              <input 
                type="text" 
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                placeholder="Roast back in any language..."
                className="flex-1 bg-slate-950 border border-red-900/40 rounded-xl px-4 py-4 text-white outline-none focus:border-red-500 text-sm"
              />
              <button 
                onClick={sendChatMessage}
                disabled={isTyping}
                className="bg-red-700 px-6 py-4 rounded-xl font-black text-white uppercase hover:bg-red-600 transition-all text-xs"
              >
                SEND
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedPartId && (
        <ReelsDrawer 
          partMetadata={BODY_PARTS.find(p => p.id === selectedPartId) || null} 
          reels={reels} 
          loading={loading} 
          error={error} 
          onRetry={() => handlePartClick(selectedPartId)} 
          onClose={() => setSelectedPartId(null)} 
          onUpdateReel={updateReelImage}
          onFightToggle={handleFightToggle}
        />
      )}
      <style>{`
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } } 
        .animate-marquee { animation: marquee 20s linear infinite; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default App;
