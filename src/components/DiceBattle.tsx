import React, { useState, useEffect } from 'react';
import { Shield, Swords, RefreshCw, Trophy, Zap } from 'lucide-react';
import { Tribe } from '../types';

interface DiceBattleProps {
  attacker: Tribe;
  defender: Tribe;
  attackerBonus: number;
  defenderBonus: number;
  onBattleComplete: (results: {
    winnerId: string;
    loserId: string;
    rolls: Array<{ attackerRoll: number; defenderRoll: number; attackerTotal: number; defenderTotal: number }>;
  }) => void;
}

export default function DiceBattle({ attacker, defender, attackerBonus, defenderBonus, onBattleComplete }: DiceBattleProps) {
  const [isRolling, setIsRolling] = useState(false);
  const [roundLogs, setRoundLogs] = useState<Array<{
    round: number;
    attackerRoll: number;
    defenderRoll: number;
    attackerTotal: number;
    defenderTotal: number;
    outcome: 'attacker' | 'defender' | 'tie';
  }>>([]);
  
  const [attackerDisplay, setAttackerDisplay] = useState(1);
  const [defenderDisplay, setDefenderDisplay] = useState(1);
  const [statusMessage, setStatusMessage] = useState("Il Capotribù ordina l'attacco! Pronti a lanciare i dadi.");
  const [winner, setWinner] = useState<Tribe | null>(null);
  const [loser, setLoser] = useState<Tribe | null>(null);

  // Soundless visual rumble/flicker effect during roll
  useEffect(() => {
    let interval: any = null;
    if (isRolling) {
      interval = setInterval(() => {
        setAttackerDisplay(Math.floor(Math.random() * 6) + 1);
        setDefenderDisplay(Math.floor(Math.random() * 6) + 1);
      }, 70);
    }
    return () => clearInterval(interval);
  }, [isRolling]);

  const executeRoll = (currentRound: number = 1, accumulatedLogs: typeof roundLogs = []) => {
    setIsRolling(true);
    setStatusMessage("I dadi stanno rotolando sulle arene sabbiose...");

    setTimeout(() => {
      const attRoll = Math.floor(Math.random() * 6) + 1;
      const defRoll = Math.floor(Math.random() * 6) + 1;

      const attTotal = attRoll + attackerBonus;
      const defTotal = defRoll + defenderBonus;

      setAttackerDisplay(attRoll);
      setDefenderDisplay(defRoll);
      setIsRolling(false);

      let outcome: 'attacker' | 'defender' | 'tie' = 'tie';
      if (attTotal > defTotal) outcome = 'attacker';
      else if (defTotal > attTotal) outcome = 'defender';

      const newLog = {
        round: currentRound,
        attackerRoll: attRoll,
        defenderRoll: defRoll,
        attackerTotal: attTotal,
        defenderTotal: defTotal,
        outcome
      };

      const updatedLogs = [...accumulatedLogs, newLog];
      setRoundLogs(updatedLogs);

      if (outcome === 'tie') {
        setStatusMessage(`Pareggio al Turno di Lancio ${currentRound}! Si rigioca finché non c'è un trionfatore...`);
        // Tie resolved recursively by automatic re-rolling after 1.8 seconds
        setTimeout(() => {
          executeRoll(currentRound + 1, updatedLogs);
        }, 1800);
      } else {
        const battleWinner = outcome === 'attacker' ? attacker : defender;
        const battleLoser = outcome === 'attacker' ? defender : attacker;
        
        setWinner(battleWinner);
        setLoser(battleLoser);
        setStatusMessage(`La battaglia è conclusa! Vittoria per la ${battleWinner.name.split(' ')[0]}!`);
      }
    }, 1200);
  };

  const handleFinish = () => {
    if (!winner || !loser) return;
    onBattleComplete({
      winnerId: winner.id,
      loserId: loser.id,
      rolls: roundLogs.map(l => ({
        attackerRoll: l.attackerRoll,
        defenderRoll: l.defenderRoll,
        attackerTotal: l.attackerTotal,
        defenderTotal: l.defenderTotal
      }))
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="w-full max-w-3xl bg-neutral-900 border-2 border-amber-500/30 rounded-2xl p-6 md:p-8 flex flex-col items-center shadow-2xl relative overflow-hidden">
        {/* Animated Battle Line Overlay */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-500 via-amber-400 to-red-500 animate-[pulse_2s_infinite]" />

        <div className="flex items-center gap-2 text-amber-400 font-mono text-sm uppercase tracking-wider mb-2">
          <Swords size={16} />
          CONFLITTO TRIBALE
        </div>
        <h2 className="text-xl md:text-3xl font-black text-center text-white mb-6">ORDINE DI BATTAGLIA</h2>

        {/* Competitor Grid */}
        <div className="grid grid-cols-1 md:grid-cols-7 w-full gap-6 items-center mb-8">
          
          {/* Attacker Block */}
          <div className="md:col-span-3 bg-neutral-950/60 border border-neutral-800 p-5 rounded-xl text-center relative flex flex-col items-center">
            <div className="absolute top-2 left-2 text-[10px] text-red-500 font-mono font-extrabold uppercase tracking-widest bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
              Attaccante
            </div>
            <div className="w-12 h-12 rounded-full bg-neutral-900 border-2 border-red-500 flex items-center justify-center text-2xl mb-3 shadow-[0_0_12px_rgba(239,68,68,0.2)]">
              ⚔️
            </div>
            <h3 className="text-lg font-bold text-white mb-0.5" style={{ color: attacker.color }}>
              {attacker.name}
            </h3>
            <p className="text-xs text-neutral-400 mb-3">
              Capo: <strong className="text-neutral-200">{attacker.players.find(p => p.id === attacker.chieftainId)?.name || "Nessuno"}</strong>
            </p>

            {/* Militaries list & cumulative bonus */}
            <div className="bg-neutral-900/80 rounded-lg p-2.5 w-full text-xs text-neutral-400 border border-neutral-800/80">
              <div className="font-semibold text-neutral-300 flex justify-between mb-1.5 border-b border-neutral-800 pb-1">
                <span>Bonus Militari:</span>
                <span className="text-cyan-400 font-mono font-black">+{attackerBonus}</span>
              </div>
              {attacker.improvements.filter(i => i.type === 'military').length === 0 ? (
                <div className="italic text-neutral-600 text-[11px]">Nessun potenziamento</div>
              ) : (
                <ul className="space-y-1 text-center font-medium">
                  {attacker.improvements.filter(i => i.type === 'military').map(i => (
                    <li key={i.id} className="text-neutral-300 flex items-center justify-center gap-1">
                      <Zap size={10} className="text-cyan-400 shrink-0" />
                      {i.name} (+{i.bonus})
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Dice Render */}
            <div className="mt-5 flex flex-col items-center gap-2">
              <span className="text-xs text-neutral-500 uppercase tracking-widest font-mono">Dado Virtuale</span>
              <div className={`w-14 h-14 bg-red-600 border-2 border-red-400 rounded-xl flex items-center justify-center text-3xl font-black text-white shadow-lg ${
                isRolling ? 'rotate-animation' : ''
              }`}>
                {attackerDisplay}
              </div>
              <div className="text-xs font-mono font-black text-white bg-red-950/40 border border-red-500/20 px-2 py-0.5 rounded mt-1">
                Totale: {isRolling ? "?" : `${attackerDisplay} + ${attackerBonus} = ${attackerDisplay + attackerBonus}`}
              </div>
            </div>
          </div>

          {/* Versus Visualizer */}
          <div className="md:col-span-1 flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-black text-amber-400 font-mono shadow-inner">
              VS
            </div>
          </div>

          {/* Defender Block */}
          <div className="md:col-span-3 bg-neutral-950/60 border border-neutral-800 p-5 rounded-xl text-center relative flex flex-col items-center">
            <div className="absolute top-2 right-2 text-[10px] text-blue-500 font-mono font-extrabold uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
              Difensore
            </div>
            <div className="w-12 h-12 rounded-full bg-neutral-900 border-2 border-blue-500 flex items-center justify-center text-2xl mb-3 shadow-[0_0_12px_rgba(59,130,246,0.2)]">
              🛡️
            </div>
            <h3 className="text-lg font-bold text-white mb-0.5" style={{ color: defender.color }}>
              {defender.name}
            </h3>
            <p className="text-xs text-neutral-400 mb-3">
              Capo: <strong className="text-neutral-200">{defender.players.find(p => p.id === defender.chieftainId)?.name || "Nessuno"}</strong>
            </p>

            {/* Militaries list & cumulative bonus */}
            <div className="bg-neutral-900/80 rounded-lg p-2.5 w-full text-xs text-neutral-400 border border-neutral-800/80">
              <div className="font-semibold text-neutral-300 flex justify-between mb-1.5 border-b border-neutral-800 pb-1">
                <span>Bonus Militari:</span>
                <span className="text-cyan-400 font-mono font-black">+{defenderBonus}</span>
              </div>
              {defender.improvements.filter(i => i.type === 'military').length === 0 ? (
                <div className="italic text-neutral-600 text-[11px]">Nessun potenziamento</div>
              ) : (
                <ul className="space-y-1 text-center font-medium">
                  {defender.improvements.filter(i => i.type === 'military').map(i => (
                    <li key={i.id} className="text-neutral-300 flex items-center justify-center gap-1">
                      <Zap size={10} className="text-cyan-400 shrink-0" />
                      {i.name} (+{i.bonus})
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Dice Render */}
            <div className="mt-5 flex flex-col items-center gap-2">
              <span className="text-xs text-neutral-500 uppercase tracking-widest font-mono">Dado Virtuale</span>
              <div className={`w-14 h-14 bg-blue-600 border-2 border-blue-400 rounded-xl flex items-center justify-center text-3xl font-black text-white shadow-lg ${
                isRolling ? 'rotate-animation' : ''
              }`}>
                {defenderDisplay}
              </div>
              <div className="text-xs font-mono font-black text-white bg-blue-950/40 border border-blue-500/20 px-2 py-0.5 rounded mt-1">
                Totale: {isRolling ? "?" : `${defenderDisplay} + ${defenderBonus} = ${defenderDisplay + defenderBonus}`}
              </div>
            </div>
          </div>

        </div>

        {/* Status Message Banner */}
        <div id="battle-status" className="w-full text-center py-3 px-4 bg-neutral-950 border border-neutral-800 rounded-xl text-xs md:text-sm text-neutral-300 mb-6 font-medium animate-pulse">
          {statusMessage}
        </div>

        {/* Historic Round Rolles Table (For ties review) */}
        {roundLogs.length > 0 && (
          <div className="w-full bg-neutral-950/40 border border-neutral-800/60 p-3.5 rounded-xl mb-6 max-h-[160px] overflow-y-auto">
            <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-widest border-b border-neutral-800 pb-1.5 mb-2">Resoconto Lanci</h4>
            <div className="space-y-1 text-xs font-mono">
              {roundLogs.map((log) => (
                <div key={log.round} className="flex justify-between items-center text-neutral-400 py-0.5 px-1 rounded hover:bg-neutral-900/60">
                  <span>Lancio #{log.round}:</span>
                  <div className="flex items-center gap-2 text-[11px] font-bold">
                    <span className="text-red-400">Att: {log.attackerTotal} ({log.attackerRoll}+{attackerBonus})</span>
                    <span>vs</span>
                    <span className="text-blue-400">Dif: {log.defenderTotal} ({log.defenderRoll}+{defenderBonus})</span>
                  </div>
                  <span className={`px-1 rounded text-[10px] font-black ${
                    log.outcome === 'attacker' ? 'bg-red-500/20 text-red-400' :
                    log.outcome === 'defender' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-neutral-800 text-neutral-400'
                  }`}>
                    {log.outcome === 'attacker' ? 'ATT VINCITOR' :
                     log.outcome === 'defender' ? 'DIF VINCITOR' :
                     'PAREGGIO'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Button Controls */}
        <div className="flex justify-center border-t border-neutral-800 pt-6 w-full">
          {!winner && (
            <button
              onClick={() => executeRoll(roundLogs.length + 1, roundLogs)}
              disabled={isRolling}
              id="btn-dice-roll"
              className="px-8 py-3.5 bg-gradient-to-r from-red-600 via-amber-500 to-red-600 hover:from-red-700 hover:to-red-700 disabled:from-neutral-800 disabled:to-neutral-800 text-white font-extrabold tracking-wider rounded-xl shadow-lg border border-red-400/20 transition flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed uppercase text-sm"
            >
              {isRolling ? <RefreshCw className="animate-spin" size={16} /> : <div className="w-2.5 h-2.5 rounded-full bg-red-400 animate-ping inline-block" />}
              {isRolling ? 'Lancio in corso...' : 'Lancia i Dadi d\'Assalto'}
            </button>
          )}

          {winner && (
            <button
              onClick={handleFinish}
              id="btn-battle-continue"
              className="px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-neutral-950 font-black tracking-widest rounded-xl shadow-xl transition flex items-center gap-2 cursor-pointer uppercase text-sm"
            >
              <Trophy size={16} className="text-neutral-950" />
              Continua alla Decisione!
            </button>
          )}
        </div>
      </div>

      {/* Embedded Rotation Dice Animation Styles */}
      <style>{`
        @keyframes rotateDice {
          0% { transform: rotate(0deg) scale(0.9); }
          25% { transform: rotate(90deg) scale(1.1); }
          50% { transform: rotate(180deg) scale(0.9); }
          75% { transform: rotate(270deg) scale(1.1); }
          100% { transform: rotate(360deg) scale(1.0); }
        }
        .rotate-animation {
          animation: rotateDice 0.2s infinite linear;
        }
      `}</style>
    </div>
  );
}
