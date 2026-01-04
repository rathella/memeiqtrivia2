
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, Player, Question, LeaderboardEntry, Badge, ViewTab, LanguageCode, ShopItem } from './types';
import { CATEGORIES, MOCK_AVATARS, INITIAL_LEADERBOARD, DAILY_CHALLENGE, WEEKLY_GAUNTLET, BADGES, LANGUAGES, TRANSLATIONS, SHOP_ITEMS } from './constants';
import { generateMemeQuestions } from './services/geminiService';

// --- Improved Sound Engine (Now supports custom triggers) ---
const playSound = (type: 'correct' | 'incorrect' | 'start' | 'win' | 'lose' | 'click', customId?: string, muted?: boolean) => {
  if (muted) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    // Simulate custom sounds for items
    if (customId === 'rizz_sound') {
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);
      gain.gain.setValueAtTime(0.1, now);
      osc.start(now); osc.stop(now + 0.5);
      return;
    }
    if (customId === 'emotional_damage' || customId === 'fart_reverb') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(50, now + 0.5);
      gain.gain.setValueAtTime(0.2, now);
      osc.start(now); osc.stop(now + 0.6);
      return;
    }

    // Default sounds
    switch (type) {
      case 'click':
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.05, now);
        osc.start(now); osc.stop(now + 0.05);
        break;
      case 'correct':
        osc.frequency.setValueAtTime(523, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        osc.start(now); osc.stop(now + 0.2);
        break;
      case 'incorrect':
        osc.type = 'square';
        osc.frequency.setValueAtTime(110, now);
        gain.gain.setValueAtTime(0.1, now);
        osc.start(now); osc.stop(now + 0.2);
        break;
    }
  } catch(e) { console.warn("Audio error"); }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('HOME');
  const [muted, setMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  
  const [gameState, setGameState] = useState<GameState>({
    status: 'LOBBY',
    currentQuestionIndex: 0,
    questions: [],
    players: [],
    timer: 15,
  });

  const [userProfile, setUserProfile] = useState<Player>({
    id: 'me',
    name: 'Sigma_Player',
    avatar: MOCK_AVATARS[2].url,
    score: 0,
    isReady: true,
    streak: 3,
    badges: [BADGES.SIGMA],
    aura: 1000,
    language: 'tr',
    inventory: {
      items: [],
      equippedSounds: { correct: 'default', wrong: 'default' }
    }
  });

  const t = (key: string) => TRANSLATIONS[userProfile.language][key] || TRANSLATIONS['en'][key] || key;

  const handlePurchase = (item: ShopItem) => {
    playSound('click', undefined, muted);
    setPurchaseSuccess(item.name);
    setUserProfile(prev => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        items: [...prev.inventory.items, item.id]
      }
    }));
    setTimeout(() => setPurchaseSuccess(null), 3000);
  };

  const handleEquipSound = (slot: 'correct' | 'wrong', soundId: string) => {
    setUserProfile(prev => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        equippedSounds: { ...prev.inventory.equippedSounds, [slot]: soundId }
      }
    }));
  };

  const handleStartGame = async (category: string, type: 'RANKED' | 'DAILY' | 'WEEKLY' = 'RANKED') => {
    setIsLoading(true);
    setGameState(prev => ({ ...prev, status: 'MATCHMAKING', gameType: type }));
    
    try {
      const theme = type === 'DAILY' ? DAILY_CHALLENGE.theme : category;
      const qs = await generateMemeQuestions(theme, userProfile.language);
      
      setTimeout(() => {
        setGameState({
          status: 'BATTLE',
          currentQuestionIndex: 0,
          questions: qs,
          players: [userProfile, { ...userProfile, id: 'bot', name: 'Rival_AI', score: 0 }],
          timer: 15,
          gameType: type
        });
        setIsLoading(false);
      }, 1500);
    } catch (err) {
      setIsLoading(false);
      setGameState(p => ({...p, status: 'LOBBY'}));
    }
  };

  const processAnswerReveal = (optionIndex: number) => {
    if (selectedOption !== null || revealed) return;
    setSelectedOption(optionIndex);
    playSound('click', undefined, muted);

    setTimeout(() => {
      setRevealed(true);
      const isCorrect = optionIndex === gameState.questions[gameState.currentQuestionIndex].correctAnswer;
      
      const customSound = isCorrect 
        ? userProfile.inventory.equippedSounds.correct 
        : userProfile.inventory.equippedSounds.wrong;
      
      playSound(isCorrect ? 'correct' : 'incorrect', customSound === 'default' ? undefined : customSound, muted);

      setGameState(prev => {
        const newPlayers = [...prev.players];
        newPlayers[0].score += isCorrect ? Math.round(prev.timer * 100) : 0;
        newPlayers[1].score += (Math.random() > 0.4 ? 400 : 0);
        return { ...prev, players: newPlayers };
      });

      setTimeout(() => {
        setGameState(prev => {
          const nextIdx = prev.currentQuestionIndex + 1;
          if (nextIdx >= prev.questions.length) return { ...prev, status: 'RESULTS' };
          setSelectedOption(null);
          setRevealed(false);
          return { ...prev, currentQuestionIndex: nextIdx, timer: 15 };
        });
      }, 1500);
    }, 1500);
  };

  useEffect(() => {
    let interval: any;
    if (gameState.status === 'BATTLE' && selectedOption === null && !revealed) {
      interval = setInterval(() => {
        setGameState(prev => {
          if (prev.timer <= 1) { processAnswerReveal(-1); return { ...prev, timer: 0 }; }
          return { ...prev, timer: prev.timer - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState.status, selectedOption, revealed]);

  return (
    <div className="flex flex-col h-screen max-w-screen-sm mx-auto overflow-hidden bg-[#0f0c29] text-white">
      
      {/* Lobby Header - Tightened */}
      {gameState.status === 'LOBBY' && (
        <header className="px-6 py-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <div className={`w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-400/20 rotate-3 ${userProfile.inventory.items.includes('neon_avatar') ? 'animate-pulse bg-gradient-to-r from-purple-500 to-pink-500' : ''}`}>
              <span className="text-2xl">🗿</span>
            </div>
            <div>
              <h1 className="bungee text-xl leading-none tracking-tighter">MEMEIQ</h1>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-yellow-400 text-[8px] font-black italic">AURA</span>
                <span className="text-[10px] font-bold">+{userProfile.aura}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-1.5">
            <button onClick={() => setShowLangMenu(true)} className="glass w-10 h-10 rounded-xl flex items-center justify-center text-base active:scale-90 transition-transform">{LANGUAGES.find(l => l.code === userProfile.language)?.flag || '🌐'}</button>
            <button onClick={() => setMuted(!muted)} className="glass w-10 h-10 rounded-xl flex items-center justify-center text-lg active:scale-90 transition-transform">{muted ? '🔇' : '🔊'}</button>
          </div>
        </header>
      )}

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto px-5 pb-28 no-scrollbar">
        {gameState.status === 'LOBBY' && (
          <div className="animate-in fade-in duration-500">
            {activeTab === 'HOME' && (
              <div className="space-y-6 py-1 animate-in fade-in slide-in-from-bottom-2 duration-500">
                {/* CHALLENGE CARDS - Reduced Size */}
                <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-5 px-5">
                  <button onClick={() => handleStartGame(DAILY_CHALLENGE.theme, 'DAILY')} className={`shrink-0 w-64 h-32 rounded-[32px] p-1 bg-gradient-to-br ${DAILY_CHALLENGE.color} active:scale-95 transition-transform`}>
                    <div className="bg-[#0f0c29]/90 h-full w-full rounded-[28px] p-4 flex flex-col justify-between text-left relative overflow-hidden">
                       <div className="absolute -right-4 -top-4 text-7xl opacity-10">{DAILY_CHALLENGE.icon}</div>
                       <span className="bg-yellow-400 text-black text-[8px] font-black px-2 py-0.5 rounded-full w-fit uppercase">{t('daily_quest')}</span>
                       <h3 className="bungee text-lg leading-tight mt-1">{DAILY_CHALLENGE.title}</h3>
                       <p className="text-[9px] text-white/40 font-bold uppercase">{t('reward')}: {DAILY_CHALLENGE.reward}</p>
                    </div>
                  </button>
                  <button onClick={() => handleStartGame(WEEKLY_GAUNTLET.theme, 'WEEKLY')} className={`shrink-0 w-64 h-32 rounded-[32px] p-1 bg-gradient-to-br ${WEEKLY_GAUNTLET.color} active:scale-95 transition-transform`}>
                    <div className="bg-[#0f0c29]/90 h-full w-full rounded-[28px] p-4 flex flex-col justify-between text-left relative overflow-hidden">
                       <div className="absolute -right-4 -top-4 text-7xl opacity-10">{WEEKLY_GAUNTLET.icon}</div>
                       <span className="bg-indigo-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full w-fit uppercase">{t('weekly_quest')}</span>
                       <h3 className="bungee text-lg leading-tight mt-1">{WEEKLY_GAUNTLET.title}</h3>
                       <p className="text-[9px] text-white/40 font-bold uppercase">{t('reward')}: {WEEKLY_GAUNTLET.reward}</p>
                    </div>
                  </button>
                </div>

                {/* ARENA GRID - Reduced Item Size */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <h2 className="bungee text-lg italic">{t('select_arena')}</h2>
                    <span className="text-[9px] font-bold text-white/20 uppercase tracking-[0.2em]">{t('ranked_mode')}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {CATEGORIES.map((cat, idx) => (
                      <button key={cat.id} onClick={() => handleStartGame(cat.id)} className="h-32 rounded-[28px] glass border-white/5 relative overflow-hidden group active:scale-95 transition-all animate-in zoom-in-95 duration-300" style={{ animationDelay: `${idx * 50}ms` }}>
                        <div className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-20 group-hover:opacity-40 transition-opacity`}></div>
                        <div className="relative z-10 flex flex-col items-center gap-1.5 pt-2">
                           <span className="text-3xl floating">{cat.icon}</span>
                           <span className="bungee text-xs">{cat.label}</span>
                           <div className="text-[8px] font-black bg-black/40 px-2 py-0.5 rounded-full mt-1">
                              {Math.floor(Math.random()*800+200)} LIVE
                           </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'SHOP' && (
              <div className="mt-4 space-y-5 animate-in fade-in slide-in-from-right-4 duration-500">
                 <div className="text-center">
                    <h2 className="bungee text-2xl italic">{t('shop')}</h2>
                    <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mt-0.5">Exclusive Brainrot Gear</p>
                 </div>
                 
                 {purchaseSuccess && (
                   <div className="bg-green-500 py-3 px-4 rounded-2xl text-center bungee text-xs animate-bounce shadow-lg shadow-green-500/30">
                      PURCHASED: {purchaseSuccess}! 💎
                   </div>
                 )}

                 <div className="grid grid-cols-1 gap-3 pb-20">
                    {SHOP_ITEMS.map((item, idx) => {
                      const isOwned = userProfile.inventory.items.includes(item.id);
                      return (
                        <div 
                          key={item.id} 
                          className={`group glass p-4 rounded-[28px] border-white/10 flex items-center gap-3 transition-all duration-300 hover:scale-[1.01] hover:bg-white/[0.06] hover:border-white/20 active:scale-[0.98] ${isOwned ? 'opacity-60 grayscale-[0.5]' : ''} animate-in slide-in-from-bottom-2 duration-300`} 
                          style={{ animationDelay: `${idx * 75}ms` }}
                        >
                           <div className="relative w-14 h-14 bg-white/5 rounded-xl flex items-center justify-center text-3xl shadow-inner overflow-hidden">
                              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                              <span className="group-hover:scale-110 transition-transform duration-500 group-hover:animate-pulse">
                                {item.icon}
                              </span>
                           </div>
                           <div className="flex-1">
                              <h4 className="font-bold text-base leading-none group-hover:text-yellow-400 transition-colors">{item.name}</h4>
                              <p className="text-[9px] text-white/40 mt-1">{item.description}</p>
                           </div>
                           <button 
                             disabled={isOwned}
                             onClick={() => handlePurchase(item)}
                             className={`px-3 py-2 rounded-xl bungee text-[10px] transition-all duration-300 ${isOwned ? 'bg-white/10 text-white/40' : 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20 active:scale-95'}`}
                           >
                              {isOwned ? t('owned') : `$${item.price}`}
                           </button>
                        </div>
                      )
                    })}
                 </div>
              </div>
            )}

            {activeTab === 'PROFILE' && (
              <div className="mt-6 space-y-8 animate-in zoom-in-95 duration-500">
                 <div className="flex flex-col items-center gap-4">
                    <button 
                      onClick={() => setShowAvatarMenu(true)}
                      className="group relative"
                    >
                      <div className={`w-32 h-32 rounded-[40px] border-4 border-yellow-400 p-1.5 rotate-3 shadow-2xl transition-all group-hover:scale-105 active:scale-95 ${userProfile.inventory.items.includes('gold_frame') ? 'ring-6 ring-yellow-400 ring-offset-2 ring-offset-[#0f0c29]' : ''}`}>
                         <img src={userProfile.avatar} className="w-full h-full rounded-[28px] object-cover" alt="me" />
                      </div>
                      <div className="absolute bottom-0 right-0 bg-yellow-400 text-black w-8 h-8 rounded-full flex items-center justify-center shadow-lg transform translate-x-1/4 translate-y-1/4 border-2 border-[#0f0c29] text-lg">
                        ✨
                      </div>
                    </button>
                    <div className="text-center">
                       <h2 className="bungee text-3xl italic">{userProfile.name}</h2>
                       <p className="text-yellow-400 font-bold uppercase text-[10px] mt-1 tracking-widest">Aura King • Lv. 12</p>
                    </div>
                 </div>

                 {/* Avatar Selector */}
                 <div className="space-y-3">
                    <h3 className="bungee text-[10px] px-2 uppercase text-white/40 tracking-widest">{t('change_avatar')}</h3>
                    <div className="flex gap-3 overflow-x-auto no-scrollbar py-1 -mx-5 px-5">
                       {MOCK_AVATARS.map((av) => (
                         <button 
                           key={av.id}
                           onClick={() => setUserProfile(p => ({...p, avatar: av.url}))}
                           className={`shrink-0 w-16 h-16 rounded-xl border-2 transition-all ${userProfile.avatar === av.url ? 'border-yellow-400 scale-105 shadow-lg shadow-yellow-400/20' : 'border-white/10 opacity-50'}`}
                         >
                           <img src={av.url} className="w-full h-full rounded-lg object-cover" alt={av.name} />
                         </button>
                       ))}
                    </div>
                 </div>

                 {/* Settings */}
                 <div className="space-y-5 bg-white/5 p-5 rounded-[32px] border border-white/10 shadow-xl">
                    <h3 className="bungee text-base flex items-center gap-2">⚙️ {t('sound_settings')}</h3>
                    
                    <div className="space-y-3">
                       <div className="space-y-1.5">
                          <label className="text-[9px] font-black uppercase text-white/40 px-1">{t('correct_trigger')}</label>
                          <select 
                            value={userProfile.inventory.equippedSounds.correct}
                            onChange={(e) => handleEquipSound('correct', e.target.value)}
                            className="w-full bg-[#16213e] p-3 rounded-xl outline-none font-bold text-xs border-2 border-white/5 focus:border-yellow-400 transition-all appearance-none"
                            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'white\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
                          >
                             <option value="default">{t('default')}</option>
                             {SHOP_ITEMS.filter(i => i.type === 'SOUND' && userProfile.inventory.items.includes(i.id)).map(s => (
                               <option key={s.id} value={s.id}>{s.name}</option>
                             ))}
                          </select>
                       </div>

                       <div className="space-y-1.5">
                          <label className="text-[9px] font-black uppercase text-white/40 px-1">{t('wrong_trigger')}</label>
                          <select 
                            value={userProfile.inventory.equippedSounds.wrong}
                            onChange={(e) => handleEquipSound('wrong', e.target.value)}
                            className="w-full bg-[#16213e] p-3 rounded-xl outline-none font-bold text-xs border-2 border-white/5 focus:border-yellow-400 transition-all appearance-none"
                            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'white\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
                          >
                             <option value="default">{t('default')}</option>
                             {SHOP_ITEMS.filter(i => i.type === 'SOUND' && userProfile.inventory.items.includes(i.id)).map(s => (
                               <option key={s.id} value={s.id}>{s.name}</option>
                             ))}
                          </select>
                       </div>
                    </div>
                 </div>
              </div>
            )}

            {activeTab === 'LEADERBOARD' && (
              <div className="mt-4 space-y-5 animate-in fade-in slide-in-from-bottom-8 duration-700">
                 <div className="text-center">
                    <h2 className="bungee text-2xl italic">{t('tops')}</h2>
                    <p className="text-yellow-400/60 text-[9px] font-black tracking-[0.3em] uppercase mt-0.5">Global Brainrot Ranking</p>
                 </div>
                 
                 <div className="space-y-2.5 pb-24">
                   {INITIAL_LEADERBOARD.map((p, i) => (
                     <div 
                       key={i} 
                       className={`glass p-4 rounded-[28px] flex items-center gap-3 transition-all hover:bg-white/5 border-white/10 animate-in slide-in-from-bottom-4 zoom-in-95 duration-500`}
                       style={{ animationDelay: `${i * 100}ms` }}
                     >
                        <div className="flex flex-col items-center min-w-[28px]">
                           <span className="bungee text-xl text-white/10">#{i+1}</span>
                           {i === 0 && <span className="text-xs">👑</span>}
                        </div>
                        <div className="relative">
                          <img src={p.avatar} className={`w-12 h-12 rounded-xl border-2 ${i === 0 ? 'border-yellow-400' : 'border-white/10'}`} alt="" />
                          {i < 3 && <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-yellow-400 animate-pulse"></div>}
                        </div>
                        <div className="flex-1">
                           <p className="font-bold text-xs">{p.name}</p>
                           <div className="flex gap-1 mt-0.5">
                             {p.badges.map(b => (
                               <span key={b.id} className="text-[10px] opacity-60" title={b.label}>{b.icon}</span>
                             ))}
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="bungee text-base text-yellow-400 leading-none">{p.score}</p>
                           <p className="text-[8px] font-black text-white/20 uppercase tracking-tighter">Aura</p>
                        </div>
                     </div>
                   ))}
                 </div>
              </div>
            )}
          </div>
        )}

        {/* BATTLE UI - Scaled Down */}
        {gameState.status === 'BATTLE' && (
          <div className="h-full flex flex-col gap-4 pt-3 animate-in fade-in zoom-in-95">
             <div className="glass p-4 rounded-[32px] flex justify-between items-center border-white/10 relative">
                <div className="flex flex-col items-center gap-0.5">
                   <img src={gameState.players[0].avatar} className={`w-14 h-14 rounded-[20px] border-2 border-yellow-400 ${userProfile.inventory.items.includes('neon_avatar') ? 'animate-pulse ring-2 ring-purple-500' : ''}`} alt="" />
                   <p className="bungee text-xl text-yellow-400">{gameState.players[0].score}</p>
                </div>
                <div className="bungee text-lg w-12 h-12 rounded-full border-4 border-yellow-400 flex items-center justify-center">{gameState.timer}</div>
                <div className="flex flex-col items-center gap-0.5 opacity-50">
                   <img src={gameState.players[1].avatar} className="w-14 h-14 rounded-[20px] border-2 border-white/10" alt="" />
                   <p className="bungee text-xl text-white/20">{gameState.players[1].score}</p>
                </div>
             </div>

             <div className="flex-1 flex flex-col justify-center gap-6">
                <div className="glass p-6 rounded-[40px] text-center min-h-[120px] flex items-center justify-center border-white/20 shadow-inner">
                   <h3 className="text-xl font-black leading-tight text-white drop-shadow-lg">{gameState.questions[gameState.currentQuestionIndex]?.question}</h3>
                </div>
                <div className="grid grid-cols-1 gap-3">
                   {gameState.questions[gameState.currentQuestionIndex]?.options.map((opt, idx) => {
                      let color = "glass hover:bg-white/5 border-white/10";
                      if(selectedOption === idx) color = "border-yellow-400 bg-yellow-400/10 scale-[1.02]";
                      if(revealed) {
                        if(idx === gameState.questions[gameState.currentQuestionIndex].correctAnswer) color = "bg-green-500 border-green-400 shadow-[0_0_30px_rgba(34,197,94,0.3)]";
                        else if(selectedOption === idx) color = "bg-red-500 border-red-400 opacity-60";
                        else color = "opacity-20 glass";
                      }
                      return (
                        <button key={idx} disabled={selectedOption !== null} onClick={() => processAnswerReveal(idx)} className={`p-5 rounded-[24px] border-2 text-left font-bold text-base transition-all active:scale-95 ${color}`}>
                           {opt}
                        </button>
                      )
                   })}
                </div>
             </div>
          </div>
        )}
      </main>

      {/* Nav Bar - Reduced Height */}
      {gameState.status === 'LOBBY' && (
        <nav className="fixed bottom-0 left-0 right-0 h-24 bg-black/60 backdrop-blur-3xl border-t border-white/5 flex justify-around items-center px-6 pb-4 z-[60]">
           {[
             { id: 'HOME', icon: '🔥', label: t('play') },
             { id: 'LEADERBOARD', icon: '🏆', label: t('tops') },
             { id: 'SHOP', icon: '🛍️', label: t('shop') },
             { id: 'PROFILE', icon: '👤', label: t('me') }
           ].map(tab => (
             <button key={tab.id} onClick={() => setActiveTab(tab.id as ViewTab)} className={`flex flex-col items-center gap-0.5 transition-all relative ${activeTab === tab.id ? 'text-yellow-400 scale-105' : 'text-white/30 hover:text-white/60'}`}>
                <span className="text-2xl">{tab.icon}</span>
                <span className="text-[9px] font-black uppercase tracking-tighter">{tab.label}</span>
                {activeTab === tab.id && <div className="absolute -bottom-2 w-1 h-1 bg-yellow-400 rounded-full animate-pulse"></div>}
             </button>
           ))}
        </nav>
      )}

      {/* Language Menu - Adjusted */}
      {showLangMenu && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 backdrop-blur-md animate-in fade-in" onClick={() => setShowLangMenu(false)}>
           <div className="w-full max-w-screen-sm bg-[#16213e] rounded-t-[40px] p-6 space-y-5 animate-in slide-in-from-bottom-20 duration-300" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center">
                <h2 className="bungee text-xl">{t('language')}</h2>
                <button onClick={() => setShowLangMenu(false)} className="w-8 h-8 flex items-center justify-center glass rounded-full font-bold text-sm">✕</button>
              </div>
              <div className="grid grid-cols-2 gap-2.5 max-h-[40vh] overflow-y-auto no-scrollbar py-1">
                 {LANGUAGES.map(l => (
                   <button key={l.code} onClick={() => { setUserProfile(p => ({...p, language: l.code})); setShowLangMenu(false); }} className={`p-3.5 rounded-2xl flex items-center gap-2.5 transition-all active:scale-95 ${userProfile.language === l.code ? 'bg-yellow-400 text-black' : 'glass hover:bg-white/5'}`}>
                      <span className="text-xl">{l.flag}</span>
                      <span className="font-bold text-sm">{l.label}</span>
                   </button>
                 ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
