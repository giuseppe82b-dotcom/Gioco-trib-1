import React from 'react';
import { Tribe, MapCell } from '../types';
import { Calendar, Swords, ShieldAlert, Award, Star, Trophy, Users, Zap } from 'lucide-react';
import { TRIBE_TEMPLATES } from '../data';

interface ScoreBoardProps {
  tribes: Tribe[];
  cells: MapCell[];
  currentTurn: number;
  maxTurns: number | 'infinite';
  onNextTurnReady: () => void;
  isGameOver: boolean;
}

export default function ScoreBoard({ tribes, cells, currentTurn, maxTurns, onNextTurnReady, isGameOver }: ScoreBoardProps) {
  // Sort tribes by active score descending
  const sortedTribes = [...tribes].sort((a, b) => b.score - a.score);

  // Helper to count territory owned by tribe
  const getCellCount = (tribeId: string) => {
    return cells.filter(c => c.occupiedByTribeId === tribeId).length;
  };

  // Helper to count improvements of type
  const getImprovementsCount = (tribe: Tribe, type?: 'tech' | 'military') => {
    if (!type) return tribe.improvements.length;
    return tribe.improvements.filter(i => i.type === type).length;
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded p-6 md:p-8 flex flex-col shadow-2xl relative my-8">
        
        {/* Animated Trophy decoration for GameOver */}
        {isGameOver && (
          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-amber-500 text-slate-950 p-3 h-16 w-16 rounded-full flex items-center justify-center shadow-lg border-4 border-slate-900 animate-bounce">
            <Trophy size={32} />
          </div>
        )}

        {/* Dynamic Title */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-500 rounded text-xs font-mono mb-2">
            <Calendar size={12} />
            {isGameOver ? "CAMPAGNA TERMINATA" : `FINE DEL TURNO ${currentTurn}`}
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white">
            {isGameOver ? "📜 VERDETTO DELLA STORIA 📜" : "📊 RAPPORTO STATO DEL MONDO"}
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            {isGameOver 
              ? "Tutti i turni sono stati consumati o una tribù ha conquistato l'intero tabellone. Classifica finale:" 
              : "La campana dei turni rintocca. Le carovane rientrano e gli scribi aggiornano gli annali dei punteggi."
            }
          </p>
        </div>

        {/* Score Leaderboard Cards */}
        <div className="space-y-2 mb-6">
          {sortedTribes.map((tribe, index) => {
            const cellCount = getCellCount(tribe.id);
            const template = TRIBE_TEMPLATES.find(t => t.name.startsWith(tribe.name.split(' ')[0]));
            const isTribeWinner = isGameOver && index === 0;

            return (
              <div
                key={tribe.id}
                id={`score-card-${tribe.id}`}
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded border transition ${
                  tribe.isActive 
                    ? isTribeWinner 
                      ? 'bg-amber-500/10 border-amber-500 shadow-md scale-[1.01]' 
                      : 'bg-slate-950/40 border-slate-800'
                    : 'bg-red-950/10 border-red-950/40 opacity-40'
                }`}
              >
                {/* Pos & Tribe Name */}
                <div className="flex items-center gap-3 w-full sm:w-auto truncate mb-2 sm:mb-0">
                  <div className={`h-8 w-8 rounded flex items-center justify-center font-mono font-extrabold text-sm ${
                    index === 0 ? 'bg-amber-500 text-slate-950' :
                    index === 1 ? 'bg-slate-300 text-slate-950' :
                    index === 2 ? 'bg-amber-700/60 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    #{index + 1}
                  </div>
                  <div className="truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg">{template?.bannerEmoji || "⛺"}</span>
                      <h3 className="font-extrabold text-slate-100 truncate text-sm" style={{ color: tribe.color }}>
                        {tribe.name}
                      </h3>
                      {tribe.isAI && (
                        <span className="px-1 py-0.5 rounded text-[8px] bg-slate-850 text-slate-450 font-mono font-bold">IA</span>
                      )}
                      {!tribe.isActive && (
                        <span className="bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider">Estinta</span>
                      )}
                    </div>
                    {/* Tribe population members count */}
                    <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-1 flex-wrap">
                      <span className="flex items-center gap-0.5 text-slate-400">
                        <Users size={10} />
                        {tribe.isActive ? `${tribe.players.length} membri` : "Nessuno"}
                      </span>
                      {tribe.isActive && (
                        <div className="flex items-center gap-1.5 font-mono">
                          <span className="text-slate-700">&bull;</span>
                          <span className="text-emerald-500">😄 {tribe.morale ?? 80}%</span>
                          <span className="text-slate-700">&bull;</span>
                          <span className="text-cyan-500">🛡️ {tribe.stability ?? 80}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Score breakdown metrics */}
                <div className="flex items-center gap-4 text-xs font-mono font-semibold w-full sm:w-auto justify-end">
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-500 tracking-wider">CELLE</span>
                    <span className="text-slate-200">{cellCount}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-500 tracking-wider">TECNOLOGIE</span>
                    <span className="text-slate-200">{getImprovementsCount(tribe, 'tech')}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-500 tracking-wider">MILITARE</span>
                    <span className="text-slate-200">{getImprovementsCount(tribe, 'military')}</span>
                  </div>
                  <div className="h-8 w-px bg-slate-800 ml-1 hidden sm:block" />
                  <div className="flex flex-col items-end ml-1">
                    <span className="text-[10px] text-amber-500 font-bold tracking-wider">PUNTEGGIO</span>
                    <span className="text-lg font-black text-amber-500">{tribe.score} Pt</span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        {/* Resources Summary Section */}
        {!isGameOver && (
          <div className="bg-slate-950/60 border border-slate-800 p-4 rounded mb-6">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-1.5 mb-2 flex items-center gap-1.5">
              <Zap size={12} className="text-amber-500" />
              Forzieri Risorse Correnti delle Tribù Attive
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {tribes.filter(t => t.isActive).map((tribe) => (
                <div key={tribe.id} className="flex justify-between items-center bg-slate-900/40 p-2 rounded border border-slate-800/30">
                  <span className="truncate max-w-[80px]" style={{ color: tribe.color }}>{tribe.name.split(' ')[0]}</span>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono">
                    <span title="Cibo">🌾{tribe.resources.food}</span>
                    <span title="Oro">🪙{tribe.resources.gold}</span>
                    <span title="Metallo">🔩{tribe.resources.metal}</span>
                    <span title="Pietra">🪨{tribe.resources.stone}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Decade milestone alert */}
        {currentTurn > 0 && currentTurn % 10 === 0 && !isGameOver && (
          <div className="p-3.5 bg-blue-505/10 border border-blue-500/20 text-blue-300 rounded mb-6 flex items-start gap-3 animate-pulse">
            <span className="text-xl">🌌</span>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-200">Passaggio del Decennio sbloccato!</h4>
              <p className="text-[11px] text-slate-400 mt-0.5 font-sans leading-normal">
                Sono passati 10 turni. Al mercato globale sono stati aggiunti d'ufficio nuovi tecnologici e militari dell'era avanzante!
              </p>
            </div>
          </div>
        )}

        {/* Dynamic Action Buttons */}
        <div className="flex justify-center border-t border-slate-800 pt-6">
          {isGameOver ? (
            <button
              onClick={() => window.location.reload()}
              id="btn-restart"
              className="px-8 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-600 hover:to-orange-600 text-white font-bold tracking-widest rounded shadow px-8 py-3 uppercase text-xs transition-colors cursor-pointer"
            >
              🔄 Gioca Nuova Partita
            </button>
          ) : (
            <button
              onClick={onNextTurnReady}
              id="btn-next-turn"
              className="px-8 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-950 font-bold uppercase tracking-wider rounded shadow text-xs transition duration-150 cursor-pointer flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              Prosegui al Turno {currentTurn + 1}
              <span className="bg-slate-250 text-slate-950 px-1.5 py-0.5 rounded text-[10px] font-mono font-black ml-1 border border-slate-350">
                LANCIA 🎲
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
