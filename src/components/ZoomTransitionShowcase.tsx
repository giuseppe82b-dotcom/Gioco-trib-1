import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Image, RefreshCw, Layers, ChevronDown, ChevronUp, History, Sparkles } from 'lucide-react';

const PRESETS = [
  {
    name: "Dalle Tende all'Impero Caelum",
    photoA: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=1000&q=85",
    photoB: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1000&q=85",
    descrA: "Un modesto accampamento ai piedi della montagna sacra nell'Età dell'Ottone.",
    descrB: "La mastodontica capitale dorata, celebrata con templi di pietra e colonne regali.",
    accent: "#f59e0b" // Amber
  },
  {
    name: "Dalla Steppa Nomade alla Fortezza di Marmo",
    photoA: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=85", // Beautiful ancient ruins/desert hills
    photoB: "https://images.unsplash.com/photo-1599812185449-f0270a316b2c?auto=format&fit=crop&w=1000&q=85", // Epic roman columns/city
    descrA: "Antichi focolari consumati dal vento sferzante della steppa.",
    descrB: "Una maestosa fortezza costiera, protetta da spesse mura in espansione.",
    accent: "#3b82f6" // Blue
  },
  {
    name: "Da Villaggio Lacustre a Venezia Antica",
    photoA: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1000&q=85", // Water / island
    photoB: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1000&q=85", // Ancient coastal port
    descrA: "Zattere rudimentali e palafitte adagiate sulle calme acque costiere.",
    descrB: "Un opulento scalo mercantile, solcato da galee e protetto da fari imponenti.",
    accent: "#10b981" // Emerald
  }
];

export default function ZoomTransitionShowcase() {
  const [isOpen, setIsOpen] = useState(false);
  const [presetIndex, setPresetIndex] = useState(0);
  const [isZooming, setIsZooming] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<'start' | 'transition' | 'end'>('start');
  
  // Custom uploaded photos status inside the playground
  const [customPhotoA, setCustomPhotoA] = useState('');
  const [customPhotoB, setCustomPhotoB] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const activePreset = PRESETS[presetIndex];
  const srcA = useCustom ? (customPhotoA || activePreset.photoA) : activePreset.photoA;
  const srcB = useCustom ? (customPhotoB || activePreset.photoB) : activePreset.photoB;

  const handleStartZoom = () => {
    if (isZooming) return;
    setIsZooming(true);
    setAnimationPhase('transition');

    // Cascade step 2: halfway through the zoom transition, reveal photo B
    setTimeout(() => {
      setAnimationPhase('end');
    }, 1500);

    // Conclude animation state
    setTimeout(() => {
      setIsZooming(false);
    }, 3200);
  };

  const handleResetZoom = () => {
    setAnimationPhase('start');
    setIsZooming(false);
  };

  // Automatically start transition once preview drops down to delight user
  useEffect(() => {
    if (isOpen) {
      const initDelay = setTimeout(() => {
        handleStartZoom();
      }, 400);
      return () => clearTimeout(initDelay);
    } else {
      handleResetZoom();
    }
  }, [isOpen, presetIndex]);

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded shadow-xl overflow-hidden mb-6 select-none">
      {/* Interactive Trigger Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 py-3 bg-slate-950/80 hover:bg-slate-950 flex items-center justify-between text-left transition cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <Layers size={16} className="text-amber-500 animate-pulse" />
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-200 font-sans">
              Transizione Era: Effetto Dropped Zoom (A → B)
            </h4>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">
              Dimostrative visuale del progresso dall'accampamento primitivo alla civiltà dorata
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <span className="text-[9px] font-mono font-bold bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
            {isOpen ? "CHIUDI" : "APRI PANNELLO"}
          </span>
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {/* Expanded Dropped Down Content Layer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="border-t border-slate-800 bg-slate-900/50 p-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              
              {/* Left Column Controls */}
              <div className="md:col-span-4 flex flex-col justify-between gap-4 bg-slate-950/40 border border-slate-800 p-4 rounded.5">
                <div className="space-y-4">
                  <div>
                    <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <History size={12} className="text-amber-500" />
                      Seleziona Era di Partenza
                    </h5>
                    
                    {/* Preset Buttons Grid */}
                    <div className="grid grid-cols-1 gap-1.5 mt-2">
                      {PRESETS.map((p, idx) => (
                        <button
                          key={p.name}
                          onClick={() => {
                            setUseCustom(false);
                            setPresetIndex(idx);
                          }}
                          className={`w-full text-left p-2 rounded text-[11px] font-medium border transition cursor-pointer ${
                            !useCustom && presetIndex === idx 
                              ? "bg-slate-800 border-slate-600 text-slate-100" 
                              : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/40"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            <span style={{ color: p.accent }}>●</span>
                            <span className="truncate">{p.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom URL inputs option */}
                  <div className="space-y-2 border-t border-slate-800/80 pt-3">
                    <label className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={useCustom}
                        onChange={(e) => setUseCustom(e.target.checked)}
                        className="rounded bg-slate-950 border-slate-800 text-amber-500 focus:ring-0"
                      />
                      Personalizza Immagini
                    </label>

                    {useCustom && (
                      <div className="space-y-1.5 text-[10px] font-mono">
                        <div>
                          <span className="text-[9px] text-slate-500 block mb-0.5">Photo A (Primitiva):</span>
                          <input 
                            type="text" 
                            placeholder="Incolla URL Immagine..." 
                            value={customPhotoA}
                            onChange={(e) => setCustomPhotoA(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[10px] focus:outline-none focus:border-amber-500 text-slate-300"
                          />
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 block mb-0.5">Photo B (Gloriosa):</span>
                          <input 
                            type="text" 
                            placeholder="Incolla URL Immagine..." 
                            value={customPhotoB}
                            onChange={(e) => setCustomPhotoB(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[10px] focus:outline-none focus:border-amber-500 text-slate-300"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Animation Trigger Tools */}
                <div className="space-y-2 pt-3 border-t border-slate-800/85">
                  <div className="flex gap-2">
                    <button
                      onClick={handleStartZoom}
                      disabled={isZooming}
                      className="flex-1 bg-amber-600 hover:bg-amber-500 text-white py-2 rounded text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer disabled:bg-slate-850 disabled:text-slate-500"
                    >
                      Avvia Zoom Era
                    </button>
                    <button
                      onClick={handleResetZoom}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded text-[11px] font-bold uppercase transition cursor-pointer"
                      title="Ripristina a Photo A"
                    >
                      <RefreshCw size={12} className={isZooming ? "animate-spin" : ""} />
                    </button>
                  </div>
                  <p className="text-[9px] text-slate-500 italic leading-normal">
                    💡 Clicca per innescare lo zoom cinetico continuo. Photo A si ingrandirà svanendo per svelare l'era matura di Photo B!
                  </p>
                </div>

              </div>

              {/* Right Column: Dynamic Canvas Frame Screen */}
              <div className="md:col-span-8 flex flex-col justify-between border border-slate-800 rounded tokens-visualizer-container overflow-hidden bg-slate-950 min-h-[260px] relative">
                
                {/* 3D Depth Viewport Container */}
                <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                  
                  {/* Photo A Layer with zoom scales */}
                  <motion.div
                    animate={{
                      scale: animationPhase === 'start' ? 1.0 : animationPhase === 'transition' ? 1.7 : 2.5,
                      opacity: animationPhase === 'start' ? 1.0 : animationPhase === 'transition' ? 0.45 : 0,
                    }}
                    transition={{ duration: 2.2, ease: "easeInOut" }}
                    className="absolute inset-0 z-10 origin-center bg-center bg-cover"
                    style={{ backgroundImage: `url(${srcA})` }}
                  />

                  {/* Photo B Layer with fade in scale entry */}
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{
                      scale: animationPhase === 'start' ? 0.5 : animationPhase === 'transition' ? 0.85 : 1.0,
                      opacity: animationPhase === 'start' ? 0 : animationPhase === 'transition' ? 0.55 : 1.0,
                    }}
                    transition={{ duration: 2.2, ease: "easeInOut" }}
                    className="absolute inset-0 z-0 origin-center bg-center bg-cover"
                    style={{ backgroundImage: `url(${srcB})` }}
                  />

                  {/* Black visual shroud ambient filter */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/40 z-20 pointer-events-none" />

                  {/* Real-time Era Status HUD overlays */}
                  <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5 px-2 py-0.5 bg-slate-950/85 border border-slate-800 rounded-[3px] text-[8px] font-mono uppercase tracking-wider text-slate-300">
                    <Camera size={8} className="text-amber-500" />
                    <span>LENTE FOCALE ERA {animationPhase === 'start' ? "A" : animationPhase === 'transition' ? "ZOOM-IN" : "B"}</span>
                  </div>

                  {/* Narrative Floating Box */}
                  <div className="absolute bottom-3 inset-x-3 z-30 bg-slate-950/85 border border-slate-800/80 p-3 rounded font-sans">
                    <div className="flex items-center gap-1 text-[10px] font-mono text-amber-400 font-bold uppercase mb-1">
                      <Sparkles size={10} />
                      <span>
                        {animationPhase === 'start' ? "L'Origine: Età Primitiva" :
                         animationPhase === 'transition' ? "Transizione Era in Corso..." :
                         "L'Apogeo: Civiltà Fiorita"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-medium leading-normal">
                      {animationPhase === 'start' ? activePreset.descrA :
                       animationPhase === 'transition' ? "I tempi cambiano. I sentieri si fondono. I saggi gettano le fondamenta del domani..." :
                       activePreset.descrB}
                    </p>
                  </div>

                </div>

              </div>
              
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
