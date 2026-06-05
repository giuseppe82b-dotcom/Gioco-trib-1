import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Crown, Swords, Shield, Coins, Skull, RefreshCw, Sparkles, UserX, AlertCircle, ArrowRight, Home } from 'lucide-react';
import { Tribe, Player } from '../types';

interface CoupDetatModalProps {
  tribe: Tribe;
  opposingTribes: Tribe[];
  onCoupComplete: (results: {
    winner: Player;
    loser: Player;
    challengerWon: boolean;
    moraleShift: number;
    stabilityShift: number;
    goldCost: number;
    foodCost: number;
    exileTribeId?: string; // Optional target tribe for exiled challenger
  }) => void;
  onCancel: () => void;
}

// Famous names pool for dynamic challenger creation
const CHALLENGER_NAMES = [
  "Bruto Sempronio",
  "Spartaco il Ribelle",
  "Cassio Longino",
  "Boadicea d'Acciaio",
  "Zenobia la Fiera",
  "Giugurta l'Ombra",
  "Genserico il Feroce",
  "Catilina il Cospiratore",
  "Vercingetorige",
  "Massenzia la Giusta"
];

export default function CoupDetatModal({ tribe, opposingTribes, onCoupComplete, onCancel }: CoupDetatModalProps) {
  // Identify the current Chieftain (Defender)
  const chieftain = tribe.players.find(p => p.id === tribe.chieftainId) || tribe.players[0];

  // Candidates lists
  const possibleChallengers = tribe.players.filter(p => p.id !== chieftain.id);

  // Phase layout:
  // 'select_challenger' -> 'preparations' -> 'rolling' -> 'defeat_exile' (optional) -> 'finished'
  const [modalPhase, setModalPhase] = useState<'select_challenger' | 'preparations' | 'rolling' | 'defeat_exile' | 'finished'>('select_challenger');

  const [selectedChallenger, setSelectedChallenger] = useState<Player | null>(null);
  
  // Custom generated candidate choices
  const [presetRebels] = useState<Player[]>(() => {
    // Generate 3 unique rebel candidates
    const shuffled = [...CHALLENGER_NAMES].sort(() => 0.5 - Math.random());
    return [
      { id: `rebel_recruited_1_${Date.now()}`, name: shuffled[0], role: "Ribelle Insorto 🔥", isChieftain: false },
      { id: `rebel_recruited_2_${Date.now()}`, name: shuffled[1], role: "Gladiatore Rivoltoso ⚔️", isChieftain: false },
      { id: `rebel_recruited_3_${Date.now()}`, name: shuffled[2], role: "Legato Corrotto 🪙", isChieftain: false }
    ];
  });

  // Default selection fallback if nothing else
  useEffect(() => {
    if (possibleChallengers.length > 0 && !selectedChallenger) {
      setSelectedChallenger(possibleChallengers[0]);
    } else if (possibleChallengers.length === 0 && !selectedChallenger) {
      setSelectedChallenger(presetRebels[0]);
    }
  }, [possibleChallengers, presetRebels, selectedChallenger]);

  // Dice visual rolling values
  const [challengerDice, setChallengerDice] = useState(1);
  const [chieftainDice, setChieftainDice] = useState(1);
  const [isRolling, setIsRolling] = useState(false);

  const [rounds, setRounds] = useState<Array<{
    round: number;
    challengerRoll: number;
    chieftainRoll: number;
    challengerTotal: number;
    chieftainTotal: number;
    winner: 'challenger' | 'chieftain' | 'tie';
  }>>([]);

  const [outcomeMessage, setOutcomeMessage] = useState("Chi oserà sfidare l'autorità suprema?");

  // Bribe/Influence options
  const [bribedGuards, setBribedGuards] = useState(false); // +1 to Challenger Roll, costs 3 Gold
  const [ralliedFolks, setRalliedFolks] = useState(false); // +1 to Challenger Roll, costs 3 Food

  const goldCost = bribedGuards ? 3 : 0;
  const foodCost = ralliedFolks ? 3 : 0;

  const challengerBonus = (bribedGuards ? 1 : 0) + (ralliedFolks ? 1 : 0);
  const chieftainBonus = tribe.stability >= 80 ? 1 : 0; // Defender gets support if stability is high

  // Winner calculation state
  const [finalWinner, setFinalWinner] = useState<Player | null>(null);
  const [finalLoser, setFinalLoser] = useState<Player | null>(null);
  const [exileTribeId, setExileTribeId] = useState<string>('');

  // Soundless visual rumble/flicker effect
  useEffect(() => {
    let interval: any = null;
    if (isRolling) {
      interval = setInterval(() => {
        setChallengerDice(Math.floor(Math.random() * 6) + 1);
        setChieftainDice(Math.floor(Math.random() * 6) + 1);
      }, 70);
    }
    return () => clearInterval(interval);
  }, [isRolling]);

  const handleStartCoupRolling = (currentRound: number = 1, accumulatedLogs: typeof rounds = []) => {
    if (!selectedChallenger) return;
    setModalPhase('rolling');
    setIsRolling(true);
    setOutcomeMessage("Spade sguainate! I pretendenti si affrontano nel cerchio dei dadi d'acciaio...");

    setTimeout(() => {
      const chalRoll = Math.floor(Math.random() * 6) + 1;
      const chiefRoll = Math.floor(Math.random() * 6) + 1;

      const chalTotal = chalRoll + challengerBonus;
      const chiefTotal = chiefRoll + chieftainBonus;

      setChallengerDice(chalRoll);
      setChieftainDice(chiefRoll);
      setIsRolling(false);

      let roundWinner: 'challenger' | 'chieftain' | 'tie' = 'tie';
      if (chalTotal > chiefTotal) roundWinner = 'challenger';
      else if (chiefTotal > chalTotal) roundWinner = 'chieftain';

      const newRound = {
        round: currentRound,
        challengerRoll: chalRoll,
        chieftainRoll: chiefRoll,
        challengerTotal: chalTotal,
        chieftainTotal: chiefTotal,
        winner: roundWinner
      };

      const updatedRounds = [...accumulatedLogs, newRound];
      setRounds(updatedRounds);

      if (roundWinner === 'tie') {
        setOutcomeMessage(`Scontro alla pari sotto lo sguardo atterrito dei sudditi! Si lancia di nuovo...`);
        setTimeout(() => {
          handleStartCoupRolling(currentRound + 1, updatedRounds);
        }, 1800);
      } else {
        const hasChallengerWon = roundWinner === 'challenger';
        const winnerPlayer = hasChallengerWon ? selectedChallenger : chieftain;
        const loserPlayer = hasChallengerWon ? chieftain : selectedChallenger;

        setFinalWinner(winnerPlayer);
        setFinalLoser(loserPlayer);

        if (hasChallengerWon) {
          setOutcomeMessage(`Il colpo di stato ha avuto successo! ${winnerPlayer.name} spodesta il Capotribù precedente con un glorioso blitz militare!`);
          setModalPhase('finished');
        } else {
          setOutcomeMessage(`Il golpe è fallito! Il Capotribù ${winnerPlayer.name} ha represso nel sangue il tradimento di ${loserPlayer.name}.`);
          // If there are opposing tribes, the loser can migrate/flee
          if (opposingTribes.length > 0) {
            setModalPhase('defeat_exile');
          } else {
            setModalPhase('finished');
          }
        }
      }
    }, 1500);
  };

  const handleFinishCoup = () => {
    if (!finalWinner || !finalLoser) return;

    const challengerWon = finalWinner.id === selectedChallenger?.id;

    // Determine Shifts
    let moraleShift = 0;
    let stabilityShift = 0;

    if (challengerWon) {
      stabilityShift = -15; // Chaos after a coup
      moraleShift = 15;     // Hope and celebration for a new era
    } else {
      stabilityShift = 15;  // Reign secured tightly
      moraleShift = -10;    // Regret among citizens/terror
    }

    onCoupComplete({
      winner: finalWinner,
      loser: finalLoser,
      challengerWon,
      moraleShift,
      stabilityShift,
      goldCost,
      foodCost,
      exileTribeId: exileTribeId || undefined
    });
  };

  return (
    <div id="coup-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-2xl bg-slate-900 border-2 border-red-500/40 rounded p-6 shadow-2xl relative overflow-hidden my-4 font-sans">
        
        {/* Animated blood/combat ribbon */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-red-600 via-amber-500 to-red-600 animate-pulse" />

        {/* Header tag */}
        <div className="flex items-center gap-2 mb-4 font-mono">
          <div className="p-1 rounded bg-red-500/10 text-red-500 border border-red-500/20">
            <Swords size={16} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-red-500">
            Fazione in Subbuglio &bull; Scontro per il Trono
          </span>
        </div>

        {/* 1. PHASE: CHOOSE CHALLENGER/PRETENDENTE */}
        {modalPhase === 'select_challenger' && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <span>🔥</span> SCEGLI IL PRETENDENTE AL TRONO
              </h2>
              <p className="text-xs text-slate-400">
                L'ambizione divide i ranghi di <strong style={{ color: tribe.color }}>{tribe.name}</strong>. Chi guiderà l'insurrezione militare per spodestare il Chieftain <strong>{chieftain.name}</strong>?
              </p>
            </div>

            {/* List existing non-chieftains */}
            {possibleChallengers.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cospiratori Interni (Membri Esistenti)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {possibleChallengers.map((candidate) => {
                    const isSelected = selectedChallenger?.id === candidate.id;
                    return (
                      <button
                        key={candidate.id}
                        onClick={() => setSelectedChallenger(candidate)}
                        className={`p-3 text-left rounded border transition cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'border-red-500 bg-red-950/20 text-white'
                            : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:bg-slate-900/60'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-extrabold text-xs">{candidate.name}</span>
                          {isSelected && <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.2 rounded font-mono uppercase font-black">X</span>}
                        </div>
                        <span className="text-[10px] text-slate-500 mt-1 italic">{candidate.role || "Membro influente"}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* List new external preset candidates */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {possibleChallengers.length > 0 ? "Oppure: Assolda un Condottiero Ribelle" : "Recluta un Condottiero Esterno (Nessun membro disponibile)"}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {presetRebels.map((candidate) => {
                  const isSelected = selectedChallenger?.id === candidate.id;
                  return (
                    <button
                      key={candidate.id}
                      onClick={() => setSelectedChallenger(candidate)}
                      className={`p-3 text-left rounded border transition cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-red-500 bg-red-950/20 text-white'
                          : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:bg-slate-900/40'
                      }`}
                    >
                      <span className="font-extrabold text-xs block truncate">{candidate.name}</span>
                      <span className="text-[9px] text-red-400 mt-1 uppercase font-bold">{candidate.role}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedChallenger && (
              <div className="bg-slate-950 border border-slate-850 p-4 rounded flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Candidato Selezionato</span>
                  <span className="text-sm font-extrabold text-white">{selectedChallenger.name}</span>
                  <span className="text-[10px] text-red-500 font-bold block">{selectedChallenger.role || "Ribelle d'Assalto"}</span>
                </div>
                <button
                  onClick={() => setModalPhase('preparations')}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold uppercase tracking-wider rounded cursor-pointer transition flex items-center gap-1"
                >
                  <span>Continua</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2. PHASE: PREPARATIONS & INFLUENCE */}
        {modalPhase === 'preparations' && selectedChallenger && (
          <div className="space-y-5 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <span>🛡️</span> PREPARAZIONE DEL COLPO
              </h2>
              <p className="text-xs text-slate-400">
                Ogni sovrano forte riscuote la stima dei pretoriani, ma i ribelli possono comprare la vittoria spendendo preziose scorte di cibo e oro.
              </p>
            </div>

            {/* Contenders summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950 p-4 border border-slate-850 rounded">
              <div className="border-r border-slate-850/60 pr-4">
                <span className="text-[9px] text-red-400 font-bold uppercase block">I Cospiratori</span>
                <span className="text-sm font-black text-white">{selectedChallenger.name}</span>
                <p className="text-xs text-slate-500 mt-0.5 font-mono">Bonus applicati: +{challengerBonus}</p>
              </div>
              <div className="pl-0 sm:pl-4">
                <span className="text-[9px] text-amber-500 font-bold uppercase block">Regime Dominante</span>
                <span className="text-sm font-black text-white">{chieftain.name}</span>
                <p className="text-xs text-slate-500 mt-0.5 font-mono">
                  Bonus Stabilità: +{chieftainBonus} {tribe.stability >= 80 ? "(Stabilità Eccellente)" : "(Debole)"}
                </p>
              </div>
            </div>

            {/* Conspiracy funding options */}
            <div className="bg-slate-950 border border-slate-850 p-4 rounded space-y-3">
              <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Sparkles size={11} className="text-amber-500" /> CORROMPI E FINANZIA LA COSPIRAZIONE (Opzionale)
              </h5>
              <p className="text-[10px] text-slate-550 leading-tight">
                Spendi le scorte della tribù <strong style={{ color: tribe.color }}>{tribe.name}</strong> per amplificare il sostegno d'assalto dei rivoltosi.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Optional bribing of guards */}
                <button
                  onClick={() => {
                    if (tribe.resources.gold >= 3) {
                      setBribedGuards(!bribedGuards);
                    }
                  }}
                  disabled={tribe.resources.gold < 3}
                  className={`p-2.5 rounded border text-left flex items-start justify-between gap-2.5 transition leading-tight cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    bribedGuards
                      ? 'border-amber-500 bg-amber-500/10 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <h6 className="text-[11px] font-black">Corrompi Guardie Reali</h6>
                    <p className="text-[9px] text-slate-550 mt-0.5">Assicura il sabotaggio. Offre +1 fisso al Dado Ribelle</p>
                  </div>
                  <span className="bg-amber-500/15 text-amber-400 border border-amber-500/20 text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold shrink-0">
                    -3 Oro {bribedGuards && '✓'}
                  </span>
                </button>

                {/* Optional rallying of folks */}
                <button
                  onClick={() => {
                    if (tribe.resources.food >= 3) {
                      setRalliedFolks(!ralliedFolks);
                    }
                  }}
                  disabled={tribe.resources.food < 3}
                  className={`p-2.5 rounded border text-left flex items-start justify-between gap-2.5 transition leading-tight cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    ralliedFolks
                      ? 'border-emerald-500 bg-emerald-500/10 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <h6 className="text-[11px] font-black">Banchetto dei Rivoltosi</h6>
                    <p className="text-[9px] text-slate-550 mt-0.5">Sazia il malcontento popolare. Offre +1 fisso al Dado Ribelle</p>
                  </div>
                  <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold shrink-0">
                    -3 Cibo {ralliedFolks && '✓'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex justify-between border-t border-slate-800 pt-4">
              <button
                onClick={() => setModalPhase('select_challenger')}
                className="px-4 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-400 text-xs font-bold uppercase rounded cursor-pointer transition"
              >
                Indietro
              </button>
              <button
                onClick={() => handleStartCoupRolling(1, [])}
                className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider rounded cursor-pointer transition shadow-inner shadow-white/10"
              >
                Incomincia Duello dei Dadi
              </button>
            </div>
          </div>
        )}

        {/* 3. PHASE: ROLLING DICES */}
        {modalPhase === 'rolling' && selectedChallenger && (
          <div className="space-y-5 animate-fade-in">
            {/* Contenders visualizer */}
            <div className="grid grid-cols-1 sm:grid-cols-7 gap-4 items-stretch mb-2">
              
              {/* Challenger block (Attacker) */}
              <div className="sm:col-span-3 bg-slate-950 border border-red-500/20 p-4 rounded flex flex-col items-center justify-between text-center relative">
                <span className="absolute top-2 left-2 text-[8px] font-mono font-extrabold uppercase tracking-wider bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded border border-red-500/30">
                  Cospiratore Ribelle
                </span>

                <div className="w-12 h-12 rounded-full border border-red-500 bg-red-950/40 flex items-center justify-center text-xl mt-3 shadow-[0_0_12px_rgba(239,68,68,0.25)]">
                  🔥
                </div>

                <div className="my-2">
                  <h4 className="text-sm font-extrabold text-white">{selectedChallenger.name}</h4>
                  <p className="text-[10px] text-slate-500 italic mt-0.5">{selectedChallenger.role || "Promotore della Rivolta"}</p>
                </div>

                {/* Virtual Dice */}
                <div className="mt-4 flex flex-col items-center w-full">
                  <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest mb-1.5">Dado Ribelle</span>
                  <div className={`w-12 h-12 bg-red-600 border border-red-400 text-white font-black rounded-lg flex items-center justify-center text-2xl transition shadow-md ${
                    isRolling ? 'animate-bounce animate-pulse' : ''
                  }`}>
                    {challengerDice}
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 mt-1.5 font-extrabold">
                    Totale: {isRolling ? '?' : challengerDice + challengerBonus} ({challengerDice} + {challengerBonus})
                  </span>
                </div>
              </div>

              {/* Versus Spacer */}
              <div className="sm:col-span-1 flex flex-col items-center justify-center font-mono font-bold text-slate-600">
                <span className="text-sm tracking-wider bg-slate-950 p-2 rounded-full border border-slate-800">VS</span>
              </div>

              {/* Current Chieftain block (Defender) */}
              <div className="sm:col-span-3 bg-slate-950 border border-amber-500/20 p-4 rounded flex flex-col items-center justify-between text-center relative">
                <span className="absolute top-2 right-2 text-[8px] font-mono font-extrabold uppercase tracking-wider bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded border border-amber-500/30">
                  Regime Corrente
                </span>

                <div className="w-12 h-12 rounded-full border border-amber-500 bg-amber-950/40 flex items-center justify-center text-xl mt-3 shadow-[0_0_12px_rgba(245,158,11,0.25)]">
                  👑
                </div>

                <div className="my-2">
                  <h4 className="text-sm font-extrabold text-white">{chieftain.name}</h4>
                  <p className="text-[10px] text-slate-550 italic mt-0.5">Capotribù in Carica</p>
                </div>

                {/* Virtual Dice */}
                <div className="mt-4 flex flex-col items-center w-full">
                  <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest mb-1.5">Dado Capotribù</span>
                  <div className={`w-12 h-12 bg-amber-600 border border-amber-400 text-white font-black rounded-lg flex items-center justify-center text-2xl transition shadow-md ${
                    isRolling ? 'animate-bounce' : ''
                  }`}>
                    {chieftainDice}
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 mt-1.5 font-extrabold">
                    Totale: {isRolling ? '?' : chieftainDice + chieftainBonus} ({chieftainDice} + {chieftainBonus})
                  </span>
                </div>
              </div>
            </div>

            {/* Narrative status banner */}
            <div className="w-full text-center py-3.5 px-4 bg-slate-950 border border-slate-850 rounded text-xs text-slate-350 font-mono italic animate-pulse">
              {outcomeMessage}
            </div>

            {/* Show logs for tie rounds */}
            {rounds.length > 0 && (
              <div className="w-full bg-slate-950 border border-slate-850 p-3 rounded max-h-[120px] overflow-y-auto">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-1 mb-2 font-mono">Cronologia degli assalti</h4>
                <div className="space-y-1 text-xs font-mono">
                  {rounds.map((round) => (
                    <div key={round.round} className="flex justify-between items-center text-slate-400 py-0.5 px-1 rounded">
                      <span>Assalto #{round.round}:</span>
                      <div className="flex items-center gap-2 text-[11px] font-bold">
                        <span className="text-red-400">Ribelle: {round.challengerTotal}</span>
                        <span>vs</span>
                        <span className="text-amber-400">Capo: {round.chieftainTotal}</span>
                      </div>
                      <span className={`px-1 rounded text-[9px] font-black ${
                        round.winner === 'challenger' ? 'bg-red-500/20 text-red-400' :
                        round.winner === 'chieftain' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {round.winner === 'challenger' ? 'VITTORIA RIBELLE' :
                         round.winner === 'chieftain' ? 'VITTORIA REGIME' :
                         'PAREGGIO'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. PHASE: EXILE DESTINATION OPTION ON DEFEAT */}
        {modalPhase === 'defeat_exile' && selectedChallenger && finalLoser && (
          <div className="space-y-5 animate-fade-in">
            <div className="p-4 bg-red-950/25 border border-red-500/30 rounded text-center">
              <Skull className="mx-auto text-red-500 mb-2 animate-bounce" size={24} />
              <h3 className="text-md font-black text-red-400 uppercase">⚠️ LA RIBELLIONE È CORSA AI RIPARI!</h3>
              <p className="text-xs text-slate-300 mt-1 max-w-lg mx-auto">
                Lo sfidante ribelle <strong>{finalLoser.name}</strong> è riuscito miracolosamente a sfuggire alle lame dei pretoriani fedeli al Chieftain <strong>{finalWinner?.name}</strong>.
              </p>
              <p className="text-xs mt-2 text-red-400 font-bold">
                Deve ora fuggire in esilio e unirsi a una fazione avversaria! Scegline il destino:
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Scegli la Fazione d'Accoglienza</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {opposingTribes.map((opponent) => {
                  const isSelected = exileTribeId === opponent.id;
                  return (
                    <button
                      key={opponent.id}
                      onClick={() => setExileTribeId(opponent.id)}
                      className={`p-3 text-left rounded border transition cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                        isSelected
                          ? 'border-amber-500 bg-amber-950/30 text-white'
                          : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {/* Color strip accent */}
                      <div className="absolute top-0 right-0 h-full w-1" style={{ backgroundColor: opponent.color }} />
                      
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs block truncate" style={{ color: opponent.color }}>
                          {opponent.name}
                        </span>
                        {isSelected && <span className="text-[8px] font-bold bg-amber-500 text-slate-950 px-1 py-0.5 rounded font-mono uppercase">Unisciti</span>}
                      </div>
                      
                      <div className="flex justify-between items-center mt-1 text-[9px] text-slate-500 font-mono">
                        <span>Popolazione: {opponent.players.length}</span>
                        <span>Stabilità: {opponent.stability}%</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {exileTribeId && (
              <div className="border-t border-slate-800 pt-5 mt-2 text-right">
                <button
                  onClick={handleFinishCoup}
                  className="px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-slate-950 font-black tracking-widest rounded transition uppercase text-[11px] font-sans cursor-pointer shadow-md inline-flex items-center gap-1.5"
                >
                  <span>Invia {finalLoser.name} in Esilio</span>
                  <ArrowRight size={13} fill="currentColor" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* 5. PHASE: COMPLETED */}
        {modalPhase === 'finished' && finalWinner && finalLoser && (
          <div className="space-y-5 animate-fade-in">
            <div className="border-2 border-slate-800 bg-slate-950 p-6 rounded text-center">
              {finalWinner.id === selectedChallenger?.id ? (
                <>
                  <div className="h-14 w-14 rounded-full border-2 border-emerald-500 bg-emerald-950/30 flex items-center justify-center mx-auto text-2xl mb-4 text-emerald-400 animate-pulse">
                    👑
                  </div>
                  <h3 className="text-lg font-black text-emerald-400 uppercase">GLORIOSA INQUISIZIONE & VITTORIA!</h3>
                  <p className="text-xs text-slate-350 mt-1 max-w-md mx-auto">
                    Il vecchio ordine cede il passo! <strong>{finalWinner.name}</strong> è asceso al potere e regna incontrastato sulla fazione. Il deposto leader <strong>{finalLoser.name}</strong> è ora in prigione o ridotto al silenzio.
                  </p>
                </>
              ) : (
                <>
                  <div className="h-14 w-14 rounded-full border-2 border-red-500 bg-red-950/30 flex items-center justify-center mx-auto text-2xl mb-3 text-red-400">
                    💀
                  </div>
                  <h3 className="text-lg font-black text-red-400 uppercase">NEMORALI GIUSTIZIATI: GOLPE SCONFITTO</h3>
                  <p className="text-xs text-slate-350 mt-1 max-w-md mx-auto">
                    La legge del Chieftain regna sovrana! Il tentativo di golpe guidato da <strong>{finalLoser.name}</strong> è stato demolito. Il congiurato è stato escluso per sempre dal consiglio.
                  </p>
                </>
              )}
            </div>

            {/* Turn end button */}
            <div className="border-t border-slate-800 pt-5 mt-2 flex justify-end">
              <button
                onClick={handleFinishCoup}
                className="px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-slate-950 font-black tracking-widest rounded transition uppercase text-[11px] font-sans cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>Trascrivi nel Libro della Saga</span>
                <span>🚪</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
