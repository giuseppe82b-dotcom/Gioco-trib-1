import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, AlertTriangle, ShieldCheck, Heart, Zap, History, Users } from 'lucide-react';
import { Tribe, Player } from '../types';
import { InteractiveEvent, InteractiveEventChoice } from '../data';

interface InteractiveEventModalProps {
  activeEvent: InteractiveEvent;
  tribe: Tribe;
  onSelectChoice: (choice: InteractiveEventChoice) => void;
}

export default function InteractiveEventModal({ activeEvent, tribe, onSelectChoice }: InteractiveEventModalProps) {
  const [cpuCountdown, setCpuCountdown] = useState<number>(3);
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState<number | null>(null);
  const [consequenceFeedback, setConsequenceFeedback] = useState<string | null>(null);

  // If the tribe is AI, make an automatic selection after a brief countdown
  useEffect(() => {
    if (tribe.isAI) {
      const interval = setInterval(() => {
        setCpuCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            // Auto choose a random option the tribe can afford
            const choices = activeEvent.choices;
            const chosenIdx = Math.floor(Math.random() * choices.length);
            const chosenChoice = choices[chosenIdx];
            
            setSelectedChoiceIndex(chosenIdx);
            
            // Wait 1.5s to show selected choice, then trigger effect
            setTimeout(() => {
              onSelectChoice(chosenChoice);
            }, 1800);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [tribe.id, activeEvent.id]);

  const handleHumanSelect = (choice: InteractiveEventChoice, index: number) => {
    if (tribe.isAI || selectedChoiceIndex !== null) return;
    setSelectedChoiceIndex(index);
    onSelectChoice(choice);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded p-6 shadow-2xl relative overflow-hidden my-4">
        
        {/* Color accent strip representing the tribe color */}
        <div className="absolute top-0 inset-x-0 h-1.5" style={{ backgroundColor: tribe.color }} />

        {/* Header Ribbon */}
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <AlertTriangle size={16} />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">
            Evento Sismico di Carriera &bull; Scelta Cruciale
          </span>
        </div>

        {/* Narrative Title & Info */}
        <div className="space-y-2 mb-6">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <span className="text-2xl">{activeEvent.icon}</span>
            {activeEvent.title}
          </h2>
          
          <div className="p-3.5 bg-slate-950 border border-slate-800/80 rounded leading-relaxed text-xs text-slate-300 font-sans italic">
            "{activeEvent.description}"
          </div>
        </div>

        {/* Current status indicators for context decision */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-950 p-2.5 rounded border border-slate-800 text-[10px] font-mono mb-5 mb-6">
          <div className="flex flex-col">
            <span className="text-slate-500 text-[9px] uppercase tracking-wider">MORALE CIVILE</span>
            <span className="text-slate-200 flex items-center gap-1 font-bold">
              😄 {tribe.morale} / 100
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-slate-500 text-[9px] uppercase tracking-wider">STABILITÀ INTERNA</span>
            <span className="text-slate-200 flex items-center gap-1 font-bold">
              🛡️ {tribe.stability} / 100
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-slate-500 text-[9px] uppercase tracking-wider">ORO DISPONIBILE</span>
            <span className="text-amber-505 text-amber-500 flex items-center gap-1 font-bold">
              🪙 {tribe.resources.gold}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-slate-500 text-[9px] uppercase tracking-wider">CIBO DISPONIBILE</span>
            <span className="text-emerald-500 flex items-center gap-1 font-bold">
              🌾 {tribe.resources.food}
            </span>
          </div>
        </div>

        {/* Choices Option Grid */}
        <div className="space-y-3 font-sans">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
            Quale ordine impartirà il Capotribù?
          </span>

          <div className="grid grid-cols-1 gap-2.5">
            {activeEvent.choices.map((choice, index) => {
              const isSelected = selectedChoiceIndex === index;
              const isAnySelected = selectedChoiceIndex !== null;
              
              return (
                <button
                  key={choice.text}
                  onClick={() => handleHumanSelect(choice, index)}
                  disabled={isAnySelected}
                  className={`w-full p-3.5 text-left rounded border transition relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs leading-normal ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500/10 text-white shadow'
                      : isAnySelected
                        ? 'opacity-35 border-slate-850 bg-slate-950/20 text-slate-500 cursor-default'
                        : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:border-slate-700 hover:bg-slate-900/60 cursor-pointer'
                  }`}
                >
                  <div className="flex-1">
                    <p className="font-bold flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500">#{index + 1}</span>
                      {choice.text}
                    </p>
                    <p className="text-[9px] text-slate-400 mt-1 font-mono leading-none">
                      CONSEGUENZE: <span className="text-amber-500/90 font-medium">{choice.costDescription}</span>
                    </p>
                  </div>
                  
                  {isSelected && (
                    <span className="bg-amber-600/20 text-amber-500 border border-amber-500/30 px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-widest font-black shrink-0">
                      Ordinato
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* CPU Decision Indicator Overlay */}
        {tribe.isAI && selectedChoiceIndex === null && (
          <div className="mt-6 p-3 bg-slate-950 border border-slate-800 rounded text-center flex items-center justify-center gap-2">
            <span className="animate-spin text-amber-500 text-xs">🌀</span>
            <span className="text-[11px] font-mono text-slate-400">
              L'IA della <strong style={{ color: tribe.color }}>{tribe.name}</strong> deciderà tra <strong className="text-white">{cpuCountdown}</strong> secondi...
            </span>
          </div>
        )}

        {tribe.isAI && selectedChoiceIndex !== null && (
          <div className="mt-6 p-3 bg-slate-950 border border-slate-800 rounded text-center text-[11px] font-mono text-amber-400 font-bold flex items-center justify-center gap-2 animate-pulse">
            <span>✨</span>
            <span>La CPU ha preso una decisione strategica vitale! Applicazione risolta.</span>
          </div>
        )}

      </div>
    </div>
  );
}
