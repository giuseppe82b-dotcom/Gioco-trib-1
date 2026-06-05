import React, { useState, useEffect } from 'react';
import { ShieldAlert, Users, Award, HeartHandshake, Skull, Crown } from 'lucide-react';
import { Player, Tribe } from '../types';

interface ChieftainDecisionModalProps {
  winnerTribe: Tribe;
  loserTribe: Tribe;
  // Which decision is currently being made?
  // First, the loser's Chieftain selects who to surrender.
  // OR the winner's Chieftain selects who to steal from the loser's roster.
  // The rules state:
  // "dopo una battaglia persa è il capotribù a decidere chi passerà nella tribù avversaria"
  // "dopo una battaglia vinta è il capotribù a decidere chi prendere dall'altra tribù perdente"
  // Let's implement BOTH in consecutive steps!
  // Step 1: Loser Chieftain nominates a player to put on the surrender table.
  // Step 2: Winner Chieftain decides which of the eligible losing players to actually seize!
  // Actually, let's keep it highly playable and simple:
  // - If Loser is Human, Loser Chieftain chooses who from their tribe (excluding chieftain) to banish to the winners.
  // - If Winner is Human, Winner Chieftain chooses which player of the loser tribe (excluding chieftain) to capture.
  // To avoid redundant dialog screens and keep it quick, we can show a unified dialogue.
  // Let's check who is Human:
  // If the Loser is Human, we ask the Loser Chieftain: "Di chi ti priverai?"
  // If the Winner is Human and Loser is AI, we ask the Winner Chieftain: "Chi catturerai?"
  // If both are AI, we choose automatically and display the narration!
  decisionType: 'surrender' | 'steal'; 
  onOptionSelected: (selectedPlayer: Player) => void;
}

export default function ChieftainDecisionModal({ winnerTribe, loserTribe, decisionType, onOptionSelected }: ChieftainDecisionModalProps) {
  // Determine which tribe is deciding
  const activeDeciderTribe = decisionType === 'surrender' ? loserTribe : winnerTribe;
  const targetTribe = decisionType === 'surrender' ? winnerTribe : loserTribe;
  const deciderChieftainName = activeDeciderTribe.players.find(p => p.id === activeDeciderTribe.chieftainId)?.name || 'Vecchio Saggio';

  // Get eligible players to select:
  // - If surrender (loser deciding): can choose from loser's players, excluding the chieftain (unless they are the last player left)
  // - If steal (winner deciding): can choose from loser's players, excluding the chieftain (unless they are the last player left)
  const getEligiblePlayers = (): Player[] => {
    const list = decisionType === 'surrender' ? loserTribe.players : loserTribe.players;
    const chId = decisionType === 'surrender' ? loserTribe.chieftainId : loserTribe.chieftainId;
    
    const candidates = list.filter(p => p.id !== chId);
    return candidates.length > 0 ? candidates : list; // Fallback to entire list if only chieftain remains
  };

  const eligiblePlayers = getEligiblePlayers();
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(eligiblePlayers[0]?.id || '');

  // Handle auto-decision for CPU tribes
  useEffect(() => {
    if (activeDeciderTribe.isAI) {
      // Pick a random eligible player
      const delay = setTimeout(() => {
        if (eligiblePlayers.length > 0) {
          const rand = eligiblePlayers[Math.floor(Math.random() * eligiblePlayers.length)];
          onOptionSelected(rand);
        }
      }, 3000); // 3 seconds of suspenseful watch for humans
      return () => clearTimeout(delay);
    }
  }, [activeDeciderTribe.isAI, eligiblePlayers]);

  const handleSubmit = () => {
    const p = eligiblePlayers.find(pl => pl.id === selectedPlayerId);
    if (p) {
      onOptionSelected(p);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded p-6 shadow-2xl relative overflow-hidden">
        {/* Border accent based on tribe color */}
        <div className="absolute top-0 inset-x-0 h-1" style={{ backgroundColor: activeDeciderTribe.color }} />

        {/* Header Decider */}
        <div className="flex items-center gap-2 mb-4">
          <Crown size={20} style={{ color: activeDeciderTribe.color }} />
          <span className="text-xs font-mono uppercase tracking-widest text-slate-400">
            La Decisione del Capotribù ({activeDeciderTribe.isAI ? "CPU IA" : "Giocatore"})
          </span>
        </div>

        {/* Narrative title based on context */}
        {decisionType === 'surrender' ? (
          <div>
            <h2 className="text-lg md:text-xl font-black text-white mb-2">
              SCONFITTA: Chi manderai in esilio?
            </h2>
            <p className="text-xs text-slate-400 mb-6 font-sans leading-relaxed">
              La <strong style={{ color: loserTribe.color }}>{loserTribe.name}</strong> ha perso il duello dei dadi. Il Capotribù <strong className="text-white">{deciderChieftainName}</strong> deve decidere chi consegnare ai vincitori della <strong style={{ color: winnerTribe.color }}>{winnerTribe.name}</strong> per scongiurare un massacro.
            </p>
          </div>
        ) : (
          <div>
            <h2 className="text-lg md:text-xl font-black text-white mb-2">
              VITTORIA: Chi porterai alla tua tribù?
            </h2>
            <p className="text-xs text-slate-400 mb-6 font-sans leading-relaxed">
              La <strong style={{ color: winnerTribe.color }}>{winnerTribe.name}</strong> ha vinto! Il Capotribù <strong className="text-white">{deciderChieftainName}</strong> scruta i prigionieri sconfitti e deve scegliere quale guerriero/cittadino della <strong style={{ color: loserTribe.color }}>{loserTribe.name}</strong> assimilare nella propria tribù.
            </p>
          </div>
        )}

        {/* AI Auto pilot message */}
        {activeDeciderTribe.isAI ? (
          <div className="bg-slate-950/60 border border-slate-800 rounded p-6 text-center space-y-4 mb-4">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10 text-amber-500 animate-pulse font-mono text-lg">
              🧠
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-300">
                La IA di {activeDeciderTribe.name} sta riflettendo...
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                Il Capotribù {deciderChieftainName} prenderà la decisione strategica a breve.
              </p>
            </div>
          </div>
        ) : (
          /* Human Interactive Lists */
          <div className="space-y-4 mb-6 font-sans">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Seleziona un membro della tribù ({loserTribe.name}):
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
              {eligiblePlayers.map((player) => {
                const isSelected = player.id === selectedPlayerId;
                return (
                  <button
                    key={player.id}
                    onClick={() => setSelectedPlayerId(player.id)}
                    className={`flex items-center justify-between p-3 rounded border text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/10 text-white shadow-md'
                        : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                      }`}>
                        👤
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate text-slate-205">{player.name}</p>
                        <p className="text-[10px] text-slate-500 font-medium truncate">
                          {player.role || 'Guerriero standard'}
                        </p>
                      </div>
                    </div>
                    {player.isChieftain && (
                      <span className="bg-amber-500/20 text-amber-500 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold border border-amber-500/30 uppercase">
                        Capo
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer controls for Humans */}
        {!activeDeciderTribe.isAI && (
          <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
            <button
              onClick={handleSubmit}
              disabled={!selectedPlayerId}
              className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold tracking-wider uppercase rounded transition duration-150 cursor-pointer disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed"
            >
              Conferma Scelta Chieftain
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
