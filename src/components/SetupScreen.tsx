import React, { useState, useRef } from 'react';
import { Upload, ChevronRight, Users, Play, HelpCircle, Swords, AlertCircle, FileText } from 'lucide-react';
import { TRIBE_TEMPLATES, DEFAULT_PLAYER_NAMES } from '../data';

interface SetupScreenProps {
  onStartGame: (config: {
    playerNames: string[];
    tribeCount: number;
    maxTurns: number | 'infinite';
    humanTribes: string[]; // List of tribe ids that are human-controlled
  }) => void;
  onLoadGameFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function SetupScreen({ onStartGame, onLoadGameFile }: SetupScreenProps) {
  const [playerInput, setPlayerInput] = useState<string>(DEFAULT_PLAYER_NAMES.join('\n'));
  const [tribeCount, setTribeCount] = useState<number>(4);
  const [useInfiniteTurns, setUseInfiniteTurns] = useState<boolean>(false);
  const [turnCount, setTurnCount] = useState<number>(30);
  
  // Custom Selection of who is human-controlled. By default, Tribe index 0 is Human, others are CPU
  const [humanTribes, setHumanTribes] = useState<string[]>(['tribe_0']);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        // Parse names split by newline or comma or semicolon
        const lines = text
          .split(/[\n,;]+/)
          .map(name => name.trim())
          .filter(name => name.length > 0);

        if (lines.length > 0) {
          setPlayerInput(lines.join('\n'));
          setUploadSuccess(`Successo! Caricati ${lines.length} giocatori dal file.`);
        } else {
          alert("Nessun nome valido trovato nel file TXT.");
        }
      }
    };
    reader.readAsText(file);
  };

  const handleTribeToggle = (tribeId: string) => {
    // Ensure at least one tribe is human, or allow all AI (simulation) if they want, but let's encourage at least one
    if (humanTribes.includes(tribeId)) {
      setHumanTribes(humanTribes.filter(id => id !== tribeId));
    } else {
      setHumanTribes([...humanTribes, tribeId]);
    }
  };

  const cleanPlayerNames = (): string[] => {
    return playerInput
      .split('\n')
      .map(n => n.trim())
      .filter(n => n.length > 0);
  };

  const handleStart = () => {
    const names = cleanPlayerNames();
    if (names.length < tribeCount) {
      alert(`Hai inserito solo ${names.length} giocatori per ${tribeCount} tribù! Incolla più nomi nel pannello (almeno uno per ciascuna tribù).`);
      return;
    }

    onStartGame({
      playerNames: names,
      tribeCount,
      maxTurns: useInfiniteTurns ? 'infinite' : turnCount,
      humanTribes: humanTribes
    });
  };

  const parsedNamesCount = cleanPlayerNames().length;

  return (
    <div id="setup-screen" className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 flex items-center justify-center font-sans relative overflow-hidden selection:bg-amber-500 selection:text-slate-950">
      {/* Decorative ambient gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-amber-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[50%] bg-purple-500/10 rounded-full blur-[120px]" />

      <main className="w-full max-w-4xl bg-slate-800 border border-slate-700 rounded p-6 md:p-10 shadow-2xl z-10 relative">
        {/* Header and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded text-xs font-mono tracking-wider mb-3 animate-pulse">
            <Swords size={12} />
            STRATEGICO A TURNI MULTIPLAYER & AI
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white mb-2 font-sans bg-gradient-to-r from-amber-200 via-orange-300 to-amber-500 bg-clip-text text-transparent">
            La Saga delle Tribù
          </h1>
          <p className="text-sm md:text-base text-slate-350 max-w-xl mx-auto">
            Governa la tua tribù nell'era del bronzo. Gestisci cibo, oro, metallo e pietra, guida i tuoi guerrieri in battaglia coi dadi ed eleggi un Capotribù saggio.
          </p>
        </div>

        {/* Form Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Column 1: Loading Players & Files */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Users size={18} className="text-amber-500" />
                Carica Giocatori ({parsedNamesCount})
              </h2>
            </div>

            {/* Drag & Drop File Upload Box */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-slate-700 hover:border-amber-500/50 bg-slate-950/35 rounded p-4 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 group"
            >
              <Upload size={28} className="text-slate-500 group-hover:text-amber-400 transition" />
              <div>
                <p className="text-xs font-bold text-slate-300 group-hover:text-amber-300 transition uppercase tracking-wider">Carica File .txt dei Giocatori</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Un nome per riga o separati da virgole</p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept=".txt" 
                className="hidden" 
              />
            </div>

            {/* Upload Notification Success */}
            {uploadSuccess && (
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded flex items-center gap-2">
                <FileText size={14} />
                <span>{uploadSuccess}</span>
              </div>
            )}

            {/* Editable Names Area */}
            <div className="flex flex-col gap-1.5 flex-1">
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider">Oppure inserisci la lista giocatori:</label>
              <textarea
                value={playerInput}
                onChange={(e) => {
                  setPlayerInput(e.target.value);
                  setUploadSuccess(null);
                }}
                className="w-full flex-1 min-h-[140px] px-3 py-2 bg-slate-950 border border-slate-700 focus:border-amber-500/40 rounded text-slate-200 text-xs focus:outline-none font-mono resize-none leading-relaxed transition"
                placeholder="Inserisci un nome di giocatore per riga..."
              />
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>Separatore: Nuova riga (\n)</span>
                <button 
                  onClick={() => {
                    setPlayerInput(DEFAULT_PLAYER_NAMES.join('\n'));
                    setUploadSuccess(null);
                  }}
                  className="hover:text-amber-400 underline transition cursor-pointer"
                >
                  Carica default epico
                </button>
              </div>
            </div>
          </div>

          {/* Column 2: Tribes Configuration */}
          <div className="flex flex-col gap-6">
            {/* Number of Tribes Selector */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Numero di Tribù</span>
                <span className="px-2.5 py-0.5 bg-slate-950 text-amber-500 rounded text-xs font-mono font-bold border border-slate-700">{tribeCount} Tribù</span>
              </div>
              <input 
                type="range" 
                min={2} 
                max={6} 
                value={tribeCount}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setTribeCount(val);
                  // Readjust human default selection if higher than tribe size
                  setHumanTribes(prev => prev.filter(id => parseInt(id.split('_')[1]) < val));
                }}
                className="w-full h-1 bg-slate-700 rounded appearance-none cursor-pointer accent-amber-500 focus:outline-none"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>Min: 2</span>
                <span>Max: 6</span>
              </div>
            </div>

            {/* Game Rounds Settings */}
            <div className="flex flex-col gap-2 bg-slate-950/20 border border-slate-700 p-4 rounded">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Durata della Partita</span>
                <span className="text-xs font-mono font-bold text-amber-500">
                  {useInfiniteTurns ? "Infinite 🏮" : `${turnCount} Turni`}
                </span>
              </div>

              {!useInfiniteTurns && (
                <div className="mt-2 text-center">
                  <input 
                    type="range" 
                    min={10} 
                    max={100} 
                    step={5} 
                    value={turnCount}
                    onChange={(e) => setTurnCount(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-700 rounded appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                    <span>10 turni</span>
                    <span>100 turni</span>
                  </div>
                </div>
              )}

              {/* Infinite turn checkbox */}
              <label className="flex items-center gap-2 mt-2 cursor-pointer select-none">
                <input 
                  type="checkbox"
                  checked={useInfiniteTurns}
                  onChange={(e) => setUseInfiniteTurns(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-700 text-amber-500 focus:ring-0 cursor-pointer h-4 w-4"
                />
                <span className="text-xs text-slate-300">Turni Infiniti (continua finchè rimane una sola tribù)</span>
              </label>
            </div>

            {/* Direct controls: Who plays? (Human vs Computer) */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Scegli Controlli Tribù:</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {TRIBE_TEMPLATES.slice(0, tribeCount).map((tribe, index) => {
                  const tribeId = `tribe_${index}`;
                  const isHuman = humanTribes.includes(tribeId);
                  return (
                    <button
                      key={tribeId}
                      onClick={() => handleTribeToggle(tribeId)}
                      className={`flex items-center justify-between p-2.5 rounded border text-left transition ${
                        isHuman 
                          ? 'bg-amber-500/10 border-amber-500/50 text-white font-bold' 
                          : 'bg-slate-950/30 border-slate-700 text-slate-400 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="text-sm">{tribe.bannerEmoji}</span>
                        <span className="truncate">{tribe.name.replace(/\s[^\s]+$/, '')}</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                        isHuman ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-500'
                      }`}>
                        {isHuman ? "Umano" : "CPU"}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-500 leading-normal">
                💡 Le tribù indicate come <span className="text-amber-500 font-bold">Umano</span> prenderanno decisioni manualmente. Quelle indicate come <span className="text-slate-400 font-bold">CPU</span> agiscono automaticamente!
              </p>
            </div>
          </div>
        </div>

        {/* Guidelines / Game Info Box */}
        <div className="border border-slate-700 bg-slate-950/20 p-4 rounded flex items-start gap-3 mb-8">
          <HelpCircle size={32} className="text-slate-500 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-400 space-y-1">
            <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[10px] mb-1">Regole del Conflitto Tattico:</h4>
            <p>1. **Risorse**: Cibo (espansione), Oro (punti), Metallo (armi), Pietra (tecnologia).</p>
            <p>2. **Elezioni**: All'inizio eleggerai un Capotribù che deciderà le azioni e la gestione dei prigionieri di guerra.</p>
            <p>3. **Battaglie**: Scontri adiacenti decisi dal tiro di 2 dadi + potenziamento militare. Chi vince ruba un giocatore.</p>
            <p>4. **Miglioramenti**: Massimo 3 acquisti ogni 10 turni. Al decimo turno si sbloccano nuove epoche!</p>
          </div>
        </div>

        {/* Start Game Action */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-t border-slate-700 pt-6">
          <div className="text-xs text-slate-500 max-w-sm text-center sm:text-left">
            Si raccomanda di inserire abbastanza nomi. I nomi mancanti saranno generati automaticamente.
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto font-sans">
            <label className="w-full sm:w-auto px-6 py-3.5 bg-slate-900 hover:bg-slate-950 border border-slate-700 text-slate-300 font-bold uppercase text-xs tracking-wider transition-colors text-center flex items-center justify-center gap-2 cursor-pointer rounded">
              <Upload size={14} className="text-amber-500" />
              Carica Partita (.json)
              <input 
                type="file" 
                onChange={onLoadGameFile} 
                accept=".json" 
                className="hidden" 
              />
            </label>
            <button
              onClick={handleStart}
              id="btn-start"
              className="w-full sm:w-auto px-8 py-3.5 bg-amber-600 hover:bg-amber-500 text-white font-bold uppercase text-xs tracking-widest transition-colors shadow-inner shadow-white/20 text-center flex items-center justify-center gap-2 cursor-pointer rounded"
            >
              <Play size={14} fill="currentColor" />
              Inizia la Campagna
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
