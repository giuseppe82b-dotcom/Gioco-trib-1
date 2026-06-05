/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Player, Resources, Improvement, MapCell, Tribe, GameLog } from './types';
import SetupScreen from './components/SetupScreen';
import GameBoard from './components/GameBoard';
import LogPanel from './components/LogPanel';
import DiceBattle from './components/DiceBattle';
import ChieftainDecisionModal from './components/ChieftainDecisionModal';
import ScoreBoard from './components/ScoreBoard';
import ZoomTransitionShowcase from './components/ZoomTransitionShowcase';
import { TRIBE_TEMPLATES, INITIAL_IMPROVEMENTS, TRIBAL_EVENTS, getStartingCoordinates, generateDecadeImprovements, EXCLUSIVE_IMPROVEMENTS, INTERACTIVE_EVENTS, InteractiveEvent } from './data';
import { Swords, Star, Coins, UserCheck, ShieldAlert, Award, ArrowRight, Home, HelpCircle, Activity, LayoutGrid, CheckSquare, Save, Upload } from 'lucide-react';
import InteractiveEventModal from './components/InteractiveEventModal';
import CoupDetatModal from './components/CoupDetatModal';

export default function App() {
  // Game state
  const [gameState, setGameState] = useState<'setup' | 'election' | 'playing' | 'dice_battle' | 'decision_surrender' | 'decision_steal' | 'score_summary' | 'game_over'>('setup');
  
  // Game configurations
  const [currentTurn, setCurrentTurn] = useState<number>(1);
  const [maxTurns, setMaxTurns] = useState<number | 'infinite'>(30);
  const [tribes, setTribes] = useState<Tribe[]>([]);
  const [cells, setCells] = useState<MapCell[]>([]);
  const [improvementsPool, setImprovementsPool] = useState<Improvement[]>(() => {
    const decadeImps: Improvement[] = [];
    for (let d = 1; d <= 10; d++) {
      decadeImps.push(...generateDecadeImprovements(d));
    }
    return [
      ...INITIAL_IMPROVEMENTS,
      ...EXCLUSIVE_IMPROVEMENTS,
      ...decadeImps
    ];
  });
  const [logs, setLogs] = useState<GameLog[]>([]);
  
  // Active Turn Tracker
  const [activeTribeIndex, setActiveTribeIndex] = useState<number>(0);
  const [selectedAction, setSelectedAction] = useState<'idle' | 'occupying' | 'attacking'>('idle');
  
  // Election details
  const [electionTribeId, setElectionTribeId] = useState<string | null>(null);
  const [electionWinner, setElectionWinner] = useState<Player | null>(null);
  const [isElecting, setIsElecting] = useState<boolean>(false);

  // Battle details
  const [activeBattle, setActiveBattle] = useState<{
    attackerId: string;
    defenderId: string;
    cell: MapCell;
  } | null>(null);
  const [battleResult, setBattleResult] = useState<{
    winnerId: string;
    loserId: string;
  } | null>(null);

  // Chieftain final transfer nominees
  const [nominatedSurrenderPlayer, setNominatedSurrenderPlayer] = useState<Player | null>(null);

  // Active turn state updates and UI feedback
  const [justGathered, setJustGathered] = useState<string | null>(null);
  const [activeEvent, setActiveEvent] = useState<{
    title: string;
    description: string;
    logText: string;
  } | null>(null);
  const [activeInteractiveEvent, setActiveInteractiveEvent] = useState<InteractiveEvent | null>(null);
  const [isCoupActive, setIsCoupActive] = useState<boolean>(false);

  const activeTribe = tribes[activeTribeIndex] || null;

  // Automated visual banner notification state (auto-closing)
  const [saveLoadNotification, setSaveLoadNotification] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const triggerNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setSaveLoadNotification({ message, type });
    setTimeout(() => {
      setSaveLoadNotification(null);
    }, 4500);
  };

  // Funzione di salvataggio del file JSON
  const handleSaveGame = () => {
    try {
      const saveObj = {
        version: '1.0.0',
        gameState,
        currentTurn,
        maxTurns,
        tribes,
        cells,
        improvementsPool,
        logs,
        activeTribeIndex,
        selectedAction,
        electionTribeId,
        electionWinner,
        isElecting,
        activeBattle,
        battleResult,
        nominatedSurrenderPlayer,
        justGathered,
        activeEvent,
        activeInteractiveEvent,
        isCoupActive
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(saveObj, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `saga-tribu-salvataggio-turno-${currentTurn}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      addLog('sistema', `💾 Partita salvata correttamente su file al Turno ${currentTurn}.`, 'info');
      triggerNotification("Partita salvata su file con successo! 💾");
    } catch (err) {
      console.error(err);
      triggerNotification("Errore riscontrato durante il salvataggio su file!", "error");
    }
  };

  // Funzione per caricare il file JSON di una partita precedente
  const handleLoadGame = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = e.target.files?.[0];
    if (!file) return;

    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        
        // Validation check for minimal structural fields
        if (parsed.gameState && parsed.tribes && parsed.cells) {
          setGameState(parsed.gameState);
          setCurrentTurn(parsed.currentTurn ?? 1);
          setMaxTurns(parsed.maxTurns ?? 30);
          setTribes(parsed.tribes);
          setCells(parsed.cells);
          setImprovementsPool(parsed.improvementsPool ?? []);
          setLogs(parsed.logs ?? []);
          setActiveTribeIndex(parsed.activeTribeIndex ?? 0);
          setSelectedAction(parsed.selectedAction ?? 'idle');
          setElectionTribeId(parsed.electionTribeId ?? null);
          setElectionWinner(parsed.electionWinner ?? null);
          setIsElecting(parsed.isElecting ?? false);
          setActiveBattle(parsed.activeBattle ?? null);
          setBattleResult(parsed.battleResult ?? null);
          setNominatedSurrenderPlayer(parsed.nominatedSurrenderPlayer ?? null);
          setJustGathered(parsed.justGathered ?? null);
          setActiveEvent(parsed.activeEvent ?? null);
          setActiveInteractiveEvent(parsed.activeInteractiveEvent ?? null);
          setIsCoupActive(parsed.isCoupActive ?? false);

          // Clear the file input so same file can be uploaded again if needed
          e.target.value = '';

          addLog('sistema', `📂 Caricata partita dal file di salvataggio (Turno ${parsed.currentTurn}). Interfaccia aggiornata!`, 'info');
          triggerNotification("Partita caricata correttamente dal file! 📂");
        } else {
          triggerNotification("File non riconosciuto o corrotto! Verifica il formato.", "error");
        }
      } catch (err) {
        console.error(err);
        triggerNotification("Errore di parsing del file di salvataggio!", "error");
      }
    };

    fileReader.readAsText(file);
  };

  // Soundless visual logging helper
  const addLog = (tribeId: string, message: string, type: GameLog['type'] = 'info') => {
    const t = tribes.find(tribe => tribe.id === tribeId);
    const newLog: GameLog = {
      id: `log_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      turn: currentTurn,
      tribeId: tribeId,
      tribeName: t ? t.name : "Sistema",
      color: t ? t.color : "#d4d4d8",
      message,
      type
    };
    setLogs(prev => [...prev, newLog]);
  };

  // Setup the Game
  const handleStartGame = (config: {
    playerNames: string[];
    tribeCount: number;
    maxTurns: number | 'infinite';
    humanTribes: string[];
  }) => {
    setMaxTurns(config.maxTurns);
    setCurrentTurn(1);
    setActiveTribeIndex(0);
    setJustGathered(null);
    setActiveEvent(null);
    setActiveInteractiveEvent(null);
    setIsCoupActive(false);
    setNominatedSurrenderPlayer(null);
    setBattleResult(null);

    // 1. Distribute players into N tribes
    let allocatedPlayers: Player[][] = Array.from({ length: config.tribeCount }, () => []);
    config.playerNames.forEach((name, idx) => {
      const tribeIdx = idx % config.tribeCount;
      allocatedPlayers[tribeIdx].push({
        id: `player_${idx}_${Date.now()}`,
        name: name,
        isChieftain: false,
        role: "Membro Ordinario"
      });
    });

    // Make sure each tribe has a minimum pool
    allocatedPlayers = allocatedPlayers.map((arr, idx) => {
      if (arr.length === 0) {
        return [{
          id: `player_fallback_${idx}_${Date.now()}`,
          name: `Eroe #${idx + 1}`,
          isChieftain: false,
          role: "Fondatore"
        }];
      }
      return arr;
    });

    // 2. Initialize the Tribes list
    const initialTribes: Tribe[] = TRIBE_TEMPLATES.slice(0, config.tribeCount).map((template, idx) => {
      const tribeId = `tribe_${idx}`;
      return {
        id: tribeId,
        name: template.name,
        color: template.color,
        players: allocatedPlayers[idx],
        chieftainId: null, // to be elected in turn 1
        resources: {
          food: 10,
          gold: 15,
          metal: 5,
          stone: 5
        },
        improvements: [],
        improvementsBoughtThisDecade: 0,
        score: 0,
        isAI: !config.humanTribes.includes(tribeId),
        isActive: true,
        skippedTurnsCount: 0,
        morale: 80,
        stability: 80,
        eventsSufferedCount: 0
      };
    });

    // 3. Initialize 10x10 Board Cell grid & map starting coordinates
    const grid: MapCell[] = [];
    const boardSize = 10;
    
    // Balanced Resource list
    for (let r = 0; r < boardSize; r++) {
      for (let c = 0; c < boardSize; c++) {
        let cellResource: MapCell['resource'] = null;
        // Distribute specialized resources semi-randomly (approx 35% density)
        const rand = Math.random();
        if (rand < 0.10) cellResource = 'food';
        else if (rand < 0.18) cellResource = 'gold';
        else if (rand < 0.26) cellResource = 'metal';
        else if (rand < 0.34) cellResource = 'stone';

        grid.push({
          row: r,
          col: c,
          resource: cellResource,
          occupiedByTribeId: null
        });
      }
    }

    // Allocate initial cells to each tribe far apart
    initialTribes.forEach((t, index) => {
      const coord = getStartingCoordinates(index, config.tribeCount);
      const cellIndex = coord.row * 10 + coord.col;
      if (grid[cellIndex]) {
        grid[cellIndex].occupiedByTribeId = t.id;
      }
    });

    setCells(grid);
    setTribes(initialTribes);
    const decadeImps: Improvement[] = [];
    for (let d = 1; d <= 10; d++) {
      decadeImps.push(...generateDecadeImprovements(d));
    }
    setImprovementsPool([
      ...INITIAL_IMPROVEMENTS,
      ...EXCLUSIVE_IMPROVEMENTS,
      ...decadeImps
    ]);

    // Initial narrative log
    const systemId = "system_log";
    const initialLogs: GameLog[] = initialTribes.map(t => ({
      id: `init_${t.id}`,
      turn: 1,
      tribeId: t.id,
      tribeName: t.name,
      color: t.color,
      message: `La ${t.name} sorge dalle terre selvagge con ${t.players.length} compagni! Categoria della guida: ${t.isAI ? "CPU IA" : "Giocatore Umano"}.`,
      type: 'info'
    }));

    setLogs(initialLogs);

    // Start with Election requirement for Turn 1
    const firstTribe = initialTribes[0];
    setElectionTribeId(firstTribe.id);
    setGameState('election');
  };

  // Core Election Trigger
  const triggerElection = (tribe: Tribe) => {
    setIsElecting(true);
    // Simulating votes between tribal characters
    setTimeout(() => {
      if (tribe.players.length === 0) return;
      const winnerIdx = Math.floor(Math.random() * tribe.players.length);
      const chosen = tribe.players[winnerIdx];
      setElectionWinner(chosen);
      setIsElecting(false);
    }, 1500);
  };

  const confirmElection = () => {
    if (!electionTribeId || !electionWinner) return;

    // Update tribe state with newly crowned chieftain
    setTribes(prev => prev.map(t => {
      if (t.id === electionTribeId) {
        return {
          ...t,
          chieftainId: electionWinner.id,
          players: t.players.map(p => {
            if (p.id === electionWinner.id) {
              return { ...p, isChieftain: true, role: "Capotribù Eletto 👑" };
            }
            return p;
          })
        };
      }
      return t;
    }));

    const activeT = tribes.find(t => t.id === electionTribeId);
    if (activeT) {
      addLog(electionTribeId, `🗳️ Grandioso Consiglio! ${electionWinner.name} viene ufficialmente incoronato Capotribù sovrano! Ha d'ora in avanti l'ultima parola su ogni decisione.`, 'info');
    }

    setElectionWinner(null);
    setElectionTribeId(null);
    
    // Check if other active tribes need an election in Turn 1
    const activeList = tribes.filter(t => t.isActive);
    const nextTribeNeedingElectionIndex = tribes.findIndex(t => t.id === electionTribeId) + 1;
    
    if (nextTribeNeedingElectionIndex < tribes.length) {
      const nextT = tribes[nextTribeNeedingElectionIndex];
      setElectionTribeId(nextT.id);
      setGameState('election');
    } else {
      // Completed all elections, proceed to active turn gameplay
      setGameState('playing');
      processTurnGathering(0);
    }
  };

  // Turn resource harvesting and event manager
  const processTurnGathering = (index: number) => {
    const t = tribes[index];
    if (!t || !t.isActive) {
      // Skip dead tribes
      advanceTurnSelection(index);
      return;
    }

    // Check if tribe is skipped due to natural disaster (earthquake)
    if (t.skippedTurnsCount > 0) {
      setTribes(prev => prev.map((trib, i) => {
        if (trib.id === t.id) {
          return { ...trib, skippedTurnsCount: trib.skippedTurnsCount - 1 };
        }
        return trib;
      }));
      addLog(t.id, `🌋 Turno Saltato! La tribù sta faticosamente ricostruendo le capanne dopo il devastante terremoto.`, 'event');
      // Slide to next automatically
      setTimeout(() => {
        advanceTurnSelection(index);
      }, 2500);
      return;
    }

    // 1. Gather resources from cells
    const owned = cells.filter(c => c.occupiedByTribeId === t.id);
    let foodEarned = 0;
    let goldEarned = 0;
    let metalEarned = 0;
    let stoneEarned = 0;

    owned.forEach(c => {
      if (c.resource === 'food') foodEarned += 2;
      else if (c.resource === 'gold') goldEarned += 2;
      else if (c.resource === 'metal') metalEarned += 2;
      else if (c.resource === 'stone') stoneEarned += 2;
      else {
        foodEarned += 1; // Standard plains give food
        goldEarned += 1; // Standard plain gives basic taxes
      }
    });

    // Update resources in state
    setTribes(prev => prev.map(trib => {
      if (trib.id === t.id) {
        return {
          ...trib,
          resources: {
            food: trib.resources.food + foodEarned,
            gold: trib.resources.gold + goldEarned,
            metal: trib.resources.metal + metalEarned,
            stone: trib.resources.stone + stoneEarned
          }
        };
      }
      return trib;
    }));

    setJustGathered(`+🌾${foodEarned} +🪙${goldEarned} +🔩${metalEarned} +🪨${stoneEarned}`);
    addLog(t.id, `🌾 Raccolto del Mattino: la tribù incassa +${foodEarned} Cibo, +${goldEarned} Oro, +${metalEarned} Metallo e +${stoneEarned} Pietra dai propri insediamenti.`, 'info');

    // 2. Roll for standard Random Event or Interactive Event, balanced across all active tribes
    const activeTribes = tribes.filter(tr => tr.isActive);
    const selfEventsCount = t.eventsSufferedCount || 0;
    const minEventsInGame = activeTribes.length > 0 ? Math.min(...activeTribes.map(tr => tr.eventsSufferedCount || 0)) : 0;
    const maxEventsInGame = activeTribes.length > 0 ? Math.max(...activeTribes.map(tr => tr.eventsSufferedCount || 0)) : 0;
    
    let eventThreshold = 0.30;
    if (maxEventsInGame > minEventsInGame) {
      if (selfEventsCount === maxEventsInGame) {
        eventThreshold = 0.10; // Reducing chance for the tribe with the highest event count
      } else if (selfEventsCount === minEventsInGame) {
        eventThreshold = 0.50; // Increasing chance for the tribe lagging behind
      }
    }

    const eventChance = Math.random();
    if (eventChance < eventThreshold) {
      const isInteractive = Math.random() < 0.65;
      
      if (isInteractive && INTERACTIVE_EVENTS.length > 0) {
        const randomInteractive = INTERACTIVE_EVENTS[Math.floor(Math.random() * INTERACTIVE_EVENTS.length)];
        setActiveInteractiveEvent(randomInteractive);
        setActiveEvent(null);
        
        // Increment the event counter for balance tracking
        setTribes(prev => prev.map(trib => {
          if (trib.id === t.id) {
            return {
              ...trib,
              eventsSufferedCount: (trib.eventsSufferedCount || 0) + 1
            };
          }
          return trib;
        }));
        // Do NOT trigger executeAIEngine immediately. The choice modal will trigger it after resolving.
      } else {
        const randomEventTemplate = TRIBAL_EVENTS[Math.floor(Math.random() * TRIBAL_EVENTS.length)];
        const result = randomEventTemplate.trigger(t);
        
        const updatedWithCountObj = {
          ...result.updatedTribe,
          eventsSufferedCount: (result.updatedTribe.eventsSufferedCount || 0) + 1
        };

        setTribes(prev => prev.map(trib => {
          if (trib.id === t.id) {
            return updatedWithCountObj;
          }
          return trib;
        }));

        setActiveEvent({
          title: randomEventTemplate.title,
          description: randomEventTemplate.description,
          logText: result.logMessage
        });
        setActiveInteractiveEvent(null);

        addLog(t.id, `🚨 EVENTO IMPREVISTO! ${result.logMessage}`, 'event');
        
        // Trigger AI standard wait if AI controlled
        if (t.isAI) {
          setTimeout(() => {
            executeAIEngine(updatedWithCountObj, index);
          }, 3000);
        }
      }
    } else {
      setActiveEvent(null);
      setActiveInteractiveEvent(null);
      
      // Trigger AI automatic actions since no event blocks the path
      if (t.isAI) {
        setTimeout(() => {
          executeAIEngine(t, index);
        }, 3000);
      }
    }
  };

  // Resolve player or AI choices for interactive events
  const handleResolveInteractiveChoice = (choice: any) => {
    if (!activeTribe) return;

    const result = choice.effect(activeTribe);

    setTribes(prev => prev.map(trib => {
      if (trib.id === activeTribe.id) {
        return result.updatedTribe;
      }
      return trib;
    }));

    addLog(activeTribe.id, `⚖️ DECRETO CHIEFTAIN: ${result.logText}`, 'event');
    setActiveInteractiveEvent(null);

    setActiveEvent({
      title: activeInteractiveEvent?.title || "Scelta Conclusa",
      description: result.consequenceText,
      logText: `Condotta della fazione riscontrata.`
    });

    if (activeTribe.isAI) {
      setTimeout(() => {
        executeAIEngine(result.updatedTribe, activeTribeIndex);
      }, 3000);
    }
  };

  // Resolve Coup d'État complete action
  const handleCoupComplete = (results: {
    winner: Player;
    loser: Player;
    challengerWon: boolean;
    moraleShift: number;
    stabilityShift: number;
    goldCost: number;
    foodCost: number;
    exileTribeId?: string;
  }) => {
    if (!activeTribe) return;

    const isNewPlayer = !activeTribe.players.some(p => p.id === results.winner.id || p.id === results.loser.id);

    setTribes(prev => prev.map(t => {
      // 1. If it is the active tribe performing the coup
      if (t.id === activeTribe.id) {
        let newPlayers = [...t.players];
        if (isNewPlayer) {
          const challengerCandidate = results.challengerWon ? results.winner : results.loser;
          newPlayers.push(challengerCandidate);
        }

        // If the challenger lost and is exiled to another tribe, remove them from this tribe's roster
        if (!results.challengerWon && results.exileTribeId) {
          newPlayers = newPlayers.filter(p => p.id !== results.loser.id);
        } else {
          newPlayers = newPlayers.map(p => {
            if (p.id === results.winner.id) {
              return {
                ...p,
                isChieftain: true,
                role: results.challengerWon ? "Capotribù Usurpatore 👑" : "Capotribù Trionfante 👑"
              };
            }
            if (p.id === results.loser.id) {
              return {
                ...p,
                isChieftain: false,
                role: results.challengerWon ? "Reggente Deposto ⛓️" : "Cospiratore Giustiziato 💀"
              };
            }
            return p;
          });
        }

        const updatedGold = Math.max(0, t.resources.gold - results.goldCost);
        const updatedFood = Math.max(0, t.resources.food - results.foodCost);

        const updatedMorale = Math.min(100, Math.max(0, t.morale + results.moraleShift));
        const updatedStability = Math.min(100, Math.max(0, t.stability + results.stabilityShift));

        return {
          ...t,
          chieftainId: results.winner.id,
          players: newPlayers,
          resources: {
            ...t.resources,
            gold: updatedGold,
            food: updatedFood
          },
          morale: updatedMorale,
          stability: updatedStability
        };
      }

      // 2. If it is the target exile tribe accepting the refugee
      if (results.exileTribeId && t.id === results.exileTribeId) {
        const exiledPlayer: Player = {
          ...results.loser,
          isChieftain: false,
          role: `Rifugiato Esiliato ⛺`
        };
        const filteredPlayers = t.players.filter(p => p.id !== exiledPlayer.id);
        return {
          ...t,
          players: [...filteredPlayers, exiledPlayer]
        };
      }

      return t;
    }));

    // Find the destination opponent name for logging
    let destTribeName = "una fazione ribelle rivale";
    if (results.exileTribeId) {
      const opposingT = tribes.find(t => t.id === results.exileTribeId);
      if (opposingT) destTribeName = opposingT.name;
    }

    const logMsg = results.challengerWon
      ? `💥 COLPO DI STATO riuscito! Il ribelle ${results.winner.name} spodesta ${results.loser.name} e si proclama nuovo Chieftain di ${activeTribe.name}! (Stabilità: ${results.stabilityShift}%, Morale: +${results.moraleShift}%)`
      : `🛡️ GOLPE SFOCATO! Il Chieftain ${results.winner.name} schiaccia la rivolta di ${results.loser.name}! ${
          results.exileTribeId
            ? `Lo sfidante sconfitto fuggendo in esilio si unisce alla fazione '${destTribeName}'!`
            : `Lo sfidante viene bandsccociato dai registri.`
        }`;

    addLog(activeTribe.id, logMsg, 'event');

    if (results.exileTribeId) {
      addLog(results.exileTribeId, `⛺ ACCOGLIENZA ESULE: Il dissidente estromesso ${results.loser.name} fugge da '${activeTribe.name}' e si rifugia da noi!`, 'info');
    }

    setIsCoupActive(false);

    // End human turn
    advanceTurnSelection(activeTribeIndex);
  };

  // AI Decision Automator
  const executeAIEngine = (aiTribe: Tribe, index: number) => {
    // Check for potential AI internal Coup d'État if political stability is critically low
    if (aiTribe.stability < 45 && Math.random() < 0.25) {
      const currentChief = aiTribe.players.find(p => p.id === aiTribe.chieftainId) || aiTribe.players[0];
      const otherPlayers = aiTribe.players.filter(p => p.id !== currentChief.id);
      
      let challengerName = "Anziano Cospiratore";
      let challengerId = `ai_rebel_${Date.now()}`;
      if (otherPlayers.length > 0) {
        const randP = otherPlayers[Math.floor(Math.random() * otherPlayers.length)];
        challengerName = randP.name;
        challengerId = randP.id;
      } else {
        const fallbackNames = ["Catilina", "Bruto Sempronio", "Spartaco", "Zenobia"];
        challengerName = fallbackNames[Math.floor(Math.random() * fallbackNames.length)] + " Ribelle";
      }

      // Roll virtual dice
      const rebelRoll = Math.floor(Math.random() * 6) + 1;
      const chiefRoll = Math.floor(Math.random() * 6) + 1;
      const chiefBonus = aiTribe.stability >= 80 ? 1 : 0;

      const rebelTotal = rebelRoll;
      const chiefTotal = chiefRoll + chiefBonus;
      const rebelWon = rebelTotal > chiefTotal;

      setTribes(prev => prev.map(t => {
        if (t.id === aiTribe.id) {
          let updatedPlayers = [...t.players];
          if (!updatedPlayers.some(p => p.id === challengerId) && !otherPlayers.length) {
            updatedPlayers.push({ id: challengerId, name: challengerName, role: "Pretendente Ribelle 🔥", isChieftain: false });
          }

          updatedPlayers = updatedPlayers.map(p => {
            if (p.id === (rebelWon ? challengerId : currentChief.id)) {
              return { ...p, isChieftain: true, role: rebelWon ? "Capotribù Usurpatore 👑" : "Capotribù Trionfante 👑" };
            }
            if (p.id === (rebelWon ? currentChief.id : challengerId)) {
              return { ...p, isChieftain: false, role: rebelWon ? "Reggente Deposto ⛓️" : "Cospiratore Giustiziato 💀" };
            }
            return p;
          });

          return {
            ...t,
            chieftainId: rebelWon ? challengerId : currentChief.id,
            players: updatedPlayers,
            stability: rebelWon ? Math.max(0, t.stability - 15) : Math.min(100, t.stability + 15),
            morale: rebelWon ? Math.min(100, t.morale + 15) : Math.max(0, t.morale - 10)
          };
        }
        return t;
      }));

      const alertMsg = rebelWon
        ? `🔥 RIVOLUZIONE CPU: La fazione '${aiTribe.name}' soffre un colpo di stato interno! Il congiurato ${challengerName} usurpa il trono spodestando ${currentChief.name}!`
        : `⚔️ RIVOLUZIONE SEDATA: Un tentativo di colpo di stato è fallito presso la fazione '${aiTribe.name}'! Il Chieftain ${currentChief.name} giustizia il cospiratore ${challengerName}!`;

      addLog(aiTribe.id, alertMsg, 'event');
      setTimeout(() => advanceTurnSelection(index), 3000);
      return;
    }

    // Determine neighbor targets
    const owned = cells.filter(c => c.occupiedByTribeId === aiTribe.id);
    const adjacentCells = cells.filter(cell => {
      if (cell.occupiedByTribeId === aiTribe.id) return false;
      return owned.some(o => {
        const rDiff = Math.abs(o.row - cell.row);
        const cDiff = Math.abs(o.col - cell.col);
        return (rDiff <= 1 && cDiff <= 1) && !(rDiff === 0 && cDiff === 0);
      });
    });

    // 1. Attack strategy: If nearby enemy exists and army looks ready
    const enemyNeighbors = adjacentCells.filter(c => c.occupiedByTribeId !== null && c.occupiedByTribeId !== aiTribe.id);
    const militaryBonus = aiTribe.improvements.filter(i => i.type === 'military').reduce((sum, i) => sum + i.bonus, 0);

    if (enemyNeighbors.length > 0 && (militaryBonus > 1 || Math.random() < 0.40) && aiTribe.resources.food >= 2) {
      // Attack!
      const target = enemyNeighbors[Math.floor(Math.random() * enemyNeighbors.length)];
      // Deduct food attack logistics
      setTribes(prev => prev.map(tr => {
        if (tr.id === aiTribe.id) return { ...tr, resources: { ...tr.resources, food: Math.max(0, tr.resources.food - 2) } };
        return tr;
      }));

      addLog(aiTribe.id, `🏹 Il Capotribù CPU ordina la marcia dei soldati e dichiara guerra! Attacca il territorio nemico.`, 'battle');
      setTimeout(() => {
        handleConfirmBattle(aiTribe.id, target);
      }, 1500);
      return;
    }

    // 2. Occupy strategy: If adjacent neutral cells exist and enough Food
    const neutralNeighbors = adjacentCells.filter(c => c.occupiedByTribeId === null);
    if (neutralNeighbors.length > 0 && aiTribe.resources.food >= 3) {
      const targetCell = neutralNeighbors[Math.floor(Math.random() * neutralNeighbors.length)];
      setCells(prev => prev.map(c => {
        if (c.row === targetCell.row && c.col === targetCell.col) {
          return { ...c, occupiedByTribeId: aiTribe.id };
        }
        return c;
      }));

      setTribes(prev => prev.map(tr => {
        if (tr.id === aiTribe.id) {
          return {
            ...tr,
            resources: { ...tr.resources, food: tr.resources.food - 3 },
            score: tr.score + 10 // +10 points for cell conquest
          };
        }
        return tr;
      }));

      addLog(aiTribe.id, `🌿 Espansione Territoriale: i coloni occupano una fertile cella vergine adiacente (${targetCell.row}, ${targetCell.col}) spendendo 3 Cibo.`, 'info');
      setTimeout(() => advanceTurnSelection(index), 2000);
      return;
    }

    // 3. Purchase upgrades
    // Decennial purchases limits check
    if (aiTribe.improvementsBoughtThisDecade < 3) {
      // Try to buy a military upgrade if we have metal & gold
      const affordableMils = improvementsPool.filter(imp => 
        imp.type === 'military' && 
        aiTribe.resources.gold >= imp.cost.gold && 
        aiTribe.resources.metal >= imp.cost.metal
      );

      if (affordableMils.length > 0) {
        const bestMil = affordableMils[affordableMils.length - 1]; // buy strongest
        buyImprovementForTribe(aiTribe.id, bestMil);
        setTimeout(() => advanceTurnSelection(index), 2000);
        return;
      }

      // Try to buy a tech upgrade if we have stone & gold
      const affordableTechs = improvementsPool.filter(imp => 
        imp.type === 'tech' && 
        aiTribe.resources.gold >= imp.cost.gold && 
        aiTribe.resources.stone >= imp.cost.stone
      );

      if (affordableTechs.length > 0) {
        const bestTech = affordableTechs[affordableTechs.length - 1];
        buyImprovementForTribe(aiTribe.id, bestTech);
        setTimeout(() => advanceTurnSelection(index), 2000);
        return;
      }
    }

    // 4. Fallback: Gather reserves and pass
    addLog(aiTribe.id, `⛺ Turno Consolidato: il Capotribù ordina di rimpinguare i magazzini di sussistenza e attende sviluppi futuri.`, 'info');
    setTimeout(() => advanceTurnSelection(index), 2000);
  };

  // Human player clicked to occupy adjacent empty cell
  const handleStartOccupyMode = () => {
    if (!activeTribe) return;
    if (activeTribe.resources.food < 3) {
      alert("Risorse insufficienti! Ti servono almeno 3 Punti Cibo (Sopravvivenza) per inviare insediamenti ed espanderti.");
      return;
    }
    setSelectedAction(selectedAction === 'occupying' ? 'idle' : 'occupying');
  };

  // Human clicked to attack adjacent enemy cell
  const handleStartAttackMode = () => {
    if (!activeTribe) return;
    if (activeTribe.resources.food < 2) {
      alert("La tua guarnigione è denutrita! Hai bisogno di almeno 2 Cibo per finanziare una marcia bellica d'attacco.");
      return;
    }
    setSelectedAction(selectedAction === 'attacking' ? 'idle' : 'attacking');
  };

  // General Cell Action Resolver (From click on GameBoard pulsing cells)
  const handleCellActionResolver = (cell: MapCell) => {
    if (!activeTribe || activeEvent) return;

    if (selectedAction === 'occupying') {
      // Deduct food & paint board mapping
      setCells(prev => prev.map(c => {
        if (c.row === cell.row && c.col === cell.col) {
          return { ...c, occupiedByTribeId: activeTribe.id };
        }
        return c;
      }));

      setTribes(prev => prev.map(t => {
        if (t.id === activeTribe.id) {
          return {
            ...t,
            resources: { ...t.resources, food: t.resources.food - 3 },
            score: t.score + 10
          };
        }
        return t;
      }));

      addLog(activeTribe.id, `☘️ Nuovo territorio conquistato! Fondata una colonia saggia nella cella (${cell.row}, ${cell.col}) spendendo 3 Cibo.`, 'info');
      setSelectedAction('idle');
      advanceTurnSelection(activeTribeIndex);

    } else if (selectedAction === 'attacking') {
      // Attacking costs 2 food
      setTribes(prev => prev.map(t => {
        if (t.id === activeTribe.id) {
          return { ...t, resources: { ...t.resources, food: t.resources.food - 2 } };
        }
        return t;
      }));

      setSelectedAction('idle');
      handleConfirmBattle(activeTribe.id, cell);
    }
  };

  // Battle Initiation
  const handleConfirmBattle = (attackerId: string, cell: MapCell) => {
    const defenderId = cell.occupiedByTribeId;
    if (!defenderId) return;

    setActiveBattle({
      attackerId,
      defenderId,
      cell
    });
    setGameState('dice_battle');
  };

  // Dice Battle Outcome Complete Handler
  const handleBattleCompleted = (results: {
    winnerId: string;
    loserId: string;
    rolls: Array<{ attackerRoll: number; defenderRoll: number; attackerTotal: number; defenderTotal: number }>;
  }) => {
    // Store results and move into chieftain player seizure choices
    setBattleResult({
      winnerId: results.winnerId,
      loserId: results.loserId
    });

    const winT = tribes.find(t => t.id === results.winnerId);
    const losT = tribes.find(t => t.id === results.loserId);
    
    if (winT && losT) {
      addLog(results.winnerId, `⚔️ Vittoria sfolgorante in battaglia contro la ${losT.name}! Il Capotribù nemico deve inchinarsi.`, 'battle');
    }

    // Dynamic routing: if the losing tribe is a human player, they choose what player to surrender.
    // If the losing tribe is CPU, we go to winner choosing (either human winner or CPU winner decides).
    if (losT && !losT.isAI) {
      setGameState('decision_surrender');
    } else {
      setGameState('decision_steal');
    }
  };

  // Step 1: Chieftain of defeated tribe selected who player to banish
  const handleSurrenderNominated = (banishedPlayer: Player) => {
    setNominatedSurrenderPlayer(banishedPlayer);
    
    // Bypass Step 2 since the losing player has decided with supreme authority who to surrender!
    // We execute the direct transfer of that nominated player immediately.
    handleStealCompleted(banishedPlayer);
  };

  // Step 2: Chieftain of winning tribe completes player capture
  const handleStealCompleted = (capturedPlayer: Player) => {
    if (!battleResult || !activeBattle) return;

    const { winnerId, loserId } = battleResult;
    const targetCell = activeBattle.cell;

    // Resolve Player Transfer
    setTribes(prev => prev.map(t => {
      // 1. Remove player from loser tribe
      if (t.id === loserId) {
        const updatedPlayers = t.players.filter(p => p.id !== capturedPlayer.id);
        return {
          ...t,
          players: updatedPlayers
        };
      }
      // 2. Add player to winner tribe
      if (t.id === winnerId) {
        const assimilatedPlayer: Player = {
          ...capturedPlayer,
          isChieftain: false, // loses prior chieftain role
          role: "Prigioniero Assimilato 🌱"
        };
        return {
          ...t,
          players: [...t.players, assimilatedPlayer]
        };
      }
      return t;
    }));

    // Update cell ownership because attacker conquered it!
    // Wait, did attacker win?
    const attackerWon = winnerId === activeBattle.attackerId;
    if (attackerWon) {
      setCells(prev => prev.map(c => {
        if (c.row === targetCell.row && c.col === targetCell.col) {
          return { ...c, occupiedByTribeId: winnerId };
        }
        return c;
      }));
      // Award score to winner for conquering cell (+10)
      setTribes(prev => prev.map(t => {
        if (t.id === winnerId) return { ...t, score: t.score + 10 };
        return t;
      }));
      addLog(winnerId, `🚩 Territorio Conquistato! La cella (${targetCell.row}, ${targetCell.col}) cade in mano dell'attaccante.`, 'battle');
    }

    const winnerT = tribes.find(t => t.id === winnerId);
    const loserT = tribes.find(t => t.id === loserId);

    addLog(winnerId, `👤 Prigionia Assimilata: ${capturedPlayer.name} viene prelevato dalla ${loserT?.name} ed entra felicemente a far parte della ${winnerT?.name}!`, 'info');

    // Reset battle memory
    setActiveBattle(null);
    setBattleResult(null);
    setNominatedSurrenderPlayer(null);

    // Run elimination check on the loser tribe
    setTimeout(() => {
      verifyTribesStatus(winnerId, loserId);
    }, 500);
  };

  // Safety elimination check
  const verifyTribesStatus = (winId: string, losId: string) => {
    // Re-verify from state: get current counts
    setTribes(currentTribes => {
      const loserTribe = currentTribes.find(t => t.id === losId);
      if (!loserTribe || !loserTribe.isActive) return currentTribes;

      // Count owned cells
      const ownedCount = cells.filter(c => c.occupiedByTribeId === losId).length;
      const playerCount = loserTribe.players.length;

      // Check if only the Chieftain is left
      const isChieftainOnly = playerCount === 1 && (loserTribe.chieftainId ? loserTribe.players[0].id === loserTribe.chieftainId : true);

      // ELIMINATION CONDITIONS:
      // A tribe dies if player count drops to 0, OR cell count drops to 0, OR only the Chieftain remains.
      if (playerCount === 0 || ownedCount === 0 || isChieftainOnly) {
        let logMsg = `💀 ESTINZIONE DELLA TRIBÙ! La dinastia crolla definitivamente per mancanza di guerrieri o territori sovrani.`;
        if (isChieftainOnly) {
          logMsg = `💀 ESTINZIONE DELLA TRIBÙ: In ${loserTribe.name} rimane solo il Capotribù dopo la sconfitta! La fazione si estingue e tutti i suoi territori e superstiti passano alla fazione vincitrice.`;
          
          // Transfer cells to winner!
          setTimeout(() => {
            setCells(prev => prev.map(c => {
              if (c.occupiedByTribeId === losId) {
                return { ...c, occupiedByTribeId: winId };
              }
              return c;
            }));
          }, 0);
        }

        addLog(losId, logMsg, 'event');
        
        let remainingPlayersToTransfer = [...loserTribe.players];

        // Transfer remaining players if any to winner
        return currentTribes.map(t => {
          if (t.id === losId) {
            return { ...t, isActive: false, players: [] };
          }
          if (t.id === winId) {
            const assimilatedList = remainingPlayersToTransfer.map(p => ({
              ...p,
              isChieftain: false,
              role: "Esule Assimilato 🌱"
            }));

            addLog(winId, `👥 SOTTOMISSIONE: ${assimilatedList.length} superstiti della sottomessa ${loserTribe.name} (incluso il Capotribù) si uniscono alle nostre file!`, 'info');

            return {
              ...t,
              players: [...t.players, ...assimilatedList],
              score: t.score + 30 // Bonus points for full tribe conquest
            };
          }
          return t;
        });
      }

      return currentTribes;
    });

    // Check if only one active tribe is left, if so trigger instant victory!
    setTimeout(() => {
      setTribes(latestTribes => {
        const liveTribes = latestTribes.filter(t => t.isActive);
        if (liveTribes.length <= 1) {
          setGameState('game_over');
        } else {
          setGameState('playing');
          advanceTurnSelection(activeTribeIndex);
        }
        return latestTribes;
      });
    }, 500);
  };

  // Manage buying scientific or tactical developments
  const handleBuyImprovement = (imp: Improvement) => {
    if (!activeTribe) return;
    buyImprovementForTribe(activeTribe.id, imp);
    advanceTurnSelection(activeTribeIndex);
  };

  const buyImprovementForTribe = (tribeId: string, imp: Improvement) => {
    setTribes(prev => prev.map(t => {
      if (t.id === tribeId) {
        return {
          ...t,
          resources: {
            food: t.resources.food, // food untouched
            gold: t.resources.gold - imp.cost.gold,
            metal: t.resources.metal - imp.cost.metal,
            stone: t.resources.stone - imp.cost.stone
          },
          improvements: [...t.improvements, imp],
          improvementsBoughtThisDecade: t.improvementsBoughtThisDecade + 1,
          score: t.score + imp.bonus // Upgrade bonus corresponds to value points
        };
      }
      return t;
    }));

    addLog(tribeId, `🛠️ Progresso Sbloccato: acquistato con successo "${imp.name}" (${imp.type === 'tech' ? 'Civile' : 'Militare'}) per ${imp.cost.gold} Oro, ${imp.cost.metal} Metallo, ${imp.cost.stone} Pietra.`, 'improvement');
  };

  // Voluntary turn surrender/pass
  const handlePassTurn = () => {
    if (!activeTribe) return;
    if (activeEvent) {
      addLog(activeTribe.id, `⚖️ Risolto: la tribù dedica le proprie scorte e l'intero turno a risolvere l'evento "${activeEvent.title}".`, 'info');
    } else {
      addLog(activeTribe.id, `💤 Passato: il Capotribù organizza ronde di guardia e risparmia preziose scorte.`, 'info');
    }
    advanceTurnSelection(activeTribeIndex);
  };

  // Shift turning cursor
  const advanceTurnSelection = (currentIndex: number) => {
    setJustGathered(null);
    setActiveEvent(null);
    setSelectedAction('idle');
    
    const activeList = tribes.filter(t => t.isActive);
    if (activeList.length <= 1) {
      setGameState('game_over');
      return;
    }

    const nextIndex = currentIndex + 1;
    if (nextIndex < tribes.length) {
      setActiveTribeIndex(nextIndex);
      // Wait dynamic delay for rendering, then start gathering
      setTimeout(() => {
        processTurnGathering(nextIndex);
      }, 500);
    } else {
      // Completed full round of all tribes! Calculate score leaderboard ratios
      setTribes(currentTribes => {
        return currentTribes.map(t => {
          const cellsOwned = cells.filter(c => c.occupiedByTribeId === t.id).length;
          // Calculate score based on cells owned * 10 + sum of improvements points
          const upgradesScore = t.improvements.reduce((sum, item) => sum + (item.type === 'tech' ? item.bonus : 10), 0);
          return {
            ...t,
            score: (cellsOwned * 10) + upgradesScore + Math.floor(t.resources.gold / 2)
          };
        });
      });

      setGameState('score_summary');
    }
  };

  // Next round transitions
  const handleProceedToNextRound = () => {
    const nextTurnNum = currentTurn + 1;
    
    // Check game round end limit conditions
    if (maxTurns !== 'infinite' && nextTurnNum > maxTurns) {
      setGameState('game_over');
      return;
    }

    setCurrentTurn(nextTurnNum);
    setActiveTribeIndex(0);

    // Every 10 turns, reset decade buying caps (max 3 every 10 turns)
    const decadeEvent = nextTurnNum > 1 && (nextTurnNum - 1) % 10 === 0;
    if (decadeEvent) {
      // Reset purchasing decade limitations
      setTribes(prev => prev.map(t => ({
        ...t,
        improvementsBoughtThisDecade: 0
      })));
    }

    setGameState('playing');
    
    // Trigger first element in play
    setTimeout(() => {
      processTurnGathering(0);
    }, 600);
  };

  // Helper shortcut functions
  const handleForceAIElection = (tribe: Tribe) => {
    if (tribe.players.length === 0) return;
    const winnerIdx = Math.floor(Math.random() * tribe.players.length);
    const chosen = tribe.players[winnerIdx];
    
    setTribes(prev => prev.map(t => {
      if (t.id === tribe.id) {
        return {
          ...t,
          chieftainId: chosen.id,
          players: t.players.map(p => {
            if (p.id === chosen.id) {
              return { ...p, isChieftain: true, role: "Capotribù Eletto 👑" };
            }
            return p;
          })
        };
      }
      return t;
    }));

    addLog(tribe.id, `🗳️ Incoronazione Automatica: ${chosen.name} assume il bastone del comando della ${tribe.name}!`, 'info');
    
    // Check next election required
    const nextTribeNeedingElectionIndex = tribes.findIndex(t => t.id === tribe.id) + 1;
    if (nextTribeNeedingElectionIndex < tribes.length) {
      const nextT = tribes[nextTribeNeedingElectionIndex];
      setElectionTribeId(nextT.id);
    } else {
      setGameState('playing');
      processTurnGathering(0);
    }
  };

  // Quick helper: check count of cells owned
  const getOwnedCellCountRef = (tribeId: string) => {
    return cells.filter(c => c.occupiedByTribeId === tribeId).length;
  };

  // Get cumulative military roll bonus for tribe
  const getMilitaryBonusRef = (tribe: Tribe) => {
    return tribe.improvements.filter(i => i.type === 'military').reduce((sum, item) => sum + item.bonus, 0);
  };

  return (
    <div id="game-mainframe" className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950 transition-colors duration-300">
      
      {/* Dynamic Save/Load floating notification banner */}
      <AnimatePresence>
        {saveLoadNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-2 px-4 py-3 rounded-lg border shadow-2xl backdrop-blur-md text-xs font-bold pointer-events-none font-sans"
            style={{
              backgroundColor: saveLoadNotification.type === 'success' ? 'rgba(6, 78, 59, 0.95)' : 'rgba(127, 29, 29, 0.95)',
              borderColor: saveLoadNotification.type === 'success' ? '#10b981' : '#f43f5e',
              color: '#f8fafc'
            }}
          >
            <span>{saveLoadNotification.type === 'success' ? '✨' : '⚠️'}</span>
            <span>{saveLoadNotification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. SETUP GAME SCREEN */}
      {gameState === 'setup' && (
        <SetupScreen onStartGame={handleStartGame} onLoadGameFile={handleLoadGame} />
      )}

      {/* 2. FIRST TURN ELECTION SCENE */}
      {gameState === 'election' && electionTribeId && (
        <div id="election-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg">
          <div className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-3xl p-6 md:p-8 flex flex-col items-center text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1.5" style={{ backgroundColor: tribes.find(t=>t.id===electionTribeId)?.color }} />
            
            <div className="h-14 w-14 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4 border border-amber-500/20 shadow-md">
              <Award size={28} />
            </div>

            <h2 className="text-xl md:text-3xl font-black text-white mb-2">ELEZIONE DEL CAPOTRIBÙ</h2>
            <p className="text-xs text-neutral-400 max-w-sm mb-6">
              È giunto il primo turno per la <strong style={{ color: tribes.find(t=>t.id===electionTribeId)?.color }}>{tribes.find(t=>t.id===electionTribeId)?.name}</strong>. L'assemblea si riunisce per nominare il Chieftain supremo!
            </p>

            {/* Candidates List Preview */}
            <div className="w-full bg-neutral-950 p-4 rounded-2xl border border-neutral-905 mb-6 text-left max-h-[180px] overflow-y-auto">
              <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                <LayoutGrid size={12} />
                Candidati Nobili della Dinastia:
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                {tribes.find(t=>t.id===electionTribeId)?.players.map(p => (
                  <div key={p.id} className="p-2 border border-neutral-900 bg-neutral-950 rounded-lg flex items-center gap-1.5 text-neutral-300">
                    <span className="text-[10px]">👤</span>
                    <span className="truncate">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Animation state or coronation result choice */}
            {isElecting ? (
              <div className="flex flex-col items-center gap-2 mb-4">
                <div className="h-10 w-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-neutral-400 font-mono">Gli anziani gettano le rune votive...</span>
              </div>
            ) : electionWinner ? (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 mb-6 text-center animate-[bounce_1.5s_infinite]">
                <div className="text-3xl mb-1">👑</div>
                <h4 className="text-lg font-black text-white">{electionWinner.name}</h4>
                <p className="text-xs text-amber-300 font-mono mt-0.5 uppercase tracking-wider">È il Capotribù designato dalla volontà degli spiriti!</p>
              </div>
            ) : null}

            {/* Controls */}
            <div className="flex justify-center w-full">
              {!electionWinner ? (
                <button
                  onClick={() => triggerElection(tribes.find(t=>t.id===electionTribeId)!)}
                  disabled={isElecting}
                  id="btn-elect-roll"
                  className="px-8 py-3 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 hover:from-amber-600 hover:to-orange-600 text-neutral-950 text-xs font-black tracking-widest uppercase rounded-xl shadow-lg transition cursor-pointer disabled:opacity-40"
                >
                  Esegui Chiamata alle Votazioni
                </button>
              ) : (
                <button
                  onClick={confirmElection}
                  id="btn-confirm-coronation"
                  className="px-8 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-950 text-xs font-black tracking-widest uppercase rounded-xl shadow-lg transition cursor-pointer"
                >
                  Incorona e Continua →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. ACTIVE GAME PLAYING SCREEN */}
      {(gameState === 'playing' || gameState === 'dice_battle' || gameState === 'decision_surrender' || gameState === 'decision_steal') && activeTribe && (
        <div className="flex-1 flex flex-col">
          
          {/* Top navigation header panel */}
          <header className="bg-slate-950 border-b border-slate-800 py-3.5 px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 z-20">
            <div className="flex items-center gap-3">
              <span className="text-2xl filter drop-shadow">🏛️</span>
              <div>
                <h2 className="text-sm md:text-base font-black text-white font-sans tracking-wide leading-none">LA SAGA DELLE TRIBÙ</h2>
                <span className="text-[10px] font-mono font-bold text-slate-500 tracking-wider">CIVILIZATION BOARD STRATEGIC GAME</span>
              </div>
            </div>

            {/* Save & Load Controls paired with Turn Badge */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Salva/Carica Buttons */}
              <div className="flex items-center gap-2 bg-slate-900/60 p-1 rounded border border-slate-800/80">
                <button
                  onClick={handleSaveGame}
                  className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-800 text-slate-300 hover:text-amber-400 transition text-[11px] font-bold uppercase tracking-wider font-sans rounded cursor-pointer"
                  title="Salva la partita corrente in un file .json"
                >
                  <Save size={13} />
                  <span>Salva</span>
                </button>
                
                <div className="h-4 w-px bg-slate-850" />
                
                <label className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-800 text-slate-300 hover:text-amber-400 transition text-[11px] font-bold uppercase tracking-wider font-sans rounded cursor-pointer">
                  <Upload size={13} className="text-amber-500" />
                  <span>Carica</span>
                  <input
                    type="file"
                    onChange={handleLoadGame}
                    accept=".json"
                    className="hidden"
                  />
                </label>
              </div>

              {/* Turn & Limit Badge */}
              <div className="flex items-center gap-2 bg-slate-900 p-1.5 px-3.5 rounded border border-slate-850">
                <span className="text-xs text-slate-400 font-bold font-sans">Turno:</span>
                <span className="text-xs font-bold text-amber-500 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {currentTurn} / {maxTurns === 'infinite' ? "⚔️ Infinito" : maxTurns}
                </span>
              </div>
            </div>
          </header>

          {/* Dynamic Drop-down Zoom Transition Era Visualizer showcase */}
          <div className="px-4 md:px-8 max-w-[1400px] w-full mx-auto mt-4">
            <ZoomTransitionShowcase />
          </div>

          {/* Core play area container */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 md:p-8 max-w-[1400px] w-full mx-auto">
            
            {/* Left Column: Game Map and quick summary stats (8 cols) */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              
              {/* Active Tribe Announcement HUD */}
              <div 
                className="bg-slate-900 border rounded p-5 shadow-xl transition-all duration-300 relative overflow-hidden"
                style={{ borderColor: `${activeTribe.color}44` }}
              >
                {/* Background color block accent */}
                <div className="absolute right-0 top-0 bottom-0 w-24 opacity-5 pointer-events-none" style={{ backgroundColor: activeTribe.color }} />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  
                  {/* Tribe Info Title */}
                  <div className="flex items-start gap-4">
                    <div 
                      className="h-12 w-12 rounded flex items-center justify-center text-3xl shadow-md shrink-0 border border-white/10"
                      style={{ backgroundColor: activeTribe.color }}
                    >
                      👑
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg md:text-xl font-bold text-white leading-none">
                          In Turno: <span style={{ color: activeTribe.color }}>{activeTribe.name}</span>
                        </h3>
                        {activeTribe.isAI ? (
                          <span className="bg-slate-800 text-[10px] font-mono px-2 py-0.5 rounded text-slate-400 border border-slate-700">CPU IA</span>
                        ) : (
                          <span className="bg-amber-500/20 text-[10px] font-mono px-2 py-0.5 rounded text-amber-500 border border-amber-500/30 font-bold">GIOCATORE UMANO</span>
                        )}
                      </div>
                      
                      {/* Current elected chieftain HUD */}
                      <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1.5 flex-wrap">
                        Capotribù Corrente: 
                        <strong className="text-slate-250 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-[11px] font-sans flex items-center gap-1 shrink-0">
                          👤 {activeTribe.players.find(p=>p.id===activeTribe.chieftainId)?.name || "Nessuno"}
                        </strong>
                      </p>

                      {/* Morale and Stability status indicators */}
                      <div className="flex gap-2 mt-2.5 flex-wrap">
                        <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded border border-slate-800 text-[10px] font-mono leading-none" title="Morale della Tribù">
                          <span>😄</span>
                          <span className="text-slate-400 ml-0.5">Morale:</span>
                          <strong className="text-emerald-400 ml-1">{activeTribe.morale}%</strong>
                        </div>
                        <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded border border-slate-800 text-[10px] font-mono leading-none" title="Stabilità Territoriale">
                          <span>🛡️</span>
                          <span className="text-slate-400 ml-0.5">Stabilità:</span>
                          <strong className="text-cyan-400 ml-1">{activeTribe.stability}%</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Resource Counters Widget details */}
                  <div className="bg-slate-950/80 p-3 rounded border border-slate-800">
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 text-center font-mono">RISORSE DELLA TRIBÙ</p>
                    <div className="flex gap-4 text-xs font-mono text-slate-300 items-center">
                      <div className="flex items-center gap-1" title="Cibo: Punti Sopravvivenza / utile per estendersi">
                        <span>🌾</span>
                        <strong className="text-emerald-500 font-bold">{activeTribe.resources.food}</strong>
                      </div>
                      <div className="flex items-center gap-1" title="Oro: Punti Oro / per commercio">
                        <span>🪙</span>
                        <strong className="text-amber-500 font-bold">{activeTribe.resources.gold}</strong>
                      </div>
                      <div className="flex items-center gap-1" title="Metallo: indispensabile per sbloccare armi">
                        <span>🔩</span>
                        <strong className="text-cyan-500 font-bold">{activeTribe.resources.metal}</strong>
                      </div>
                      <div className="flex items-center gap-1" title="Pietra: indispensabile per sbloccare scienze">
                        <span>🪨</span>
                        <strong className="text-slate-400 font-bold">{activeTribe.resources.stone}</strong>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Turn income alert notification popup */}
                {justGathered && (
                  <div className="mt-3.5 p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-xs font-semibold flex items-center justify-between">
                    <span>🌾 Raccolto del Mattino completato:</span>
                    <strong className="font-mono tracking-wider font-extrabold">{justGathered}</strong>
                  </div>
                )}
              </div>

              {/* Natural Random Event Toast Overlay */}
              {activeEvent && (
                <div className="border border-amber-500/30 bg-amber-500/10 p-4 rounded-2xl flex items-start gap-4 animate-[bounce_1.5s_infinite]">
                  <span className="text-2xl mt-0.5">🚨</span>
                  <div>
                    <h4 className="text-sm font-extrabold uppercase tracking-widest text-amber-300 font-sans">{activeEvent.title}</h4>
                    {activeTribe && (
                      <div className="text-[10px] uppercase font-black tracking-wider mt-0.5" style={{ color: activeTribe.color }}>
                        Tribù colpita: {activeTribe.name} 👥
                      </div>
                    )}
                    <p className="text-xs text-neutral-300 mt-1 leading-relaxed font-sans">{activeEvent.description}</p>
                    <p className="text-[10px] font-mono text-amber-400 mt-1 font-bold">Esito saggio: {activeEvent.logText}</p>
                  </div>
                </div>
              )}

              {/* Game Map grid layout panel */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Activity size={14} className="text-amber-400" />
                    Mappa del Mondo (10x10)
                  </h3>
                  {selectedAction !== 'idle' && (
                    <div className="animate-pulse bg-amber-500/20 border border-amber-500/40 text-amber-300 px-3 py-1 rounded-full text-[10px] font-bold font-mono">
                      {selectedAction === 'occupying' ? "🎯 SELEZIONA CELLA VUOTA DA OCCUPARE" : "⚔️ SELEZIONA CELLA NEMICA DA ATTACCARE!"}
                    </div>
                  )}
                </div>
                
                <GameBoard
                  cells={cells}
                  tribes={tribes}
                  activeTribeId={activeTribe.id}
                  mode={selectedAction}
                  onCellClick={handleCellActionResolver}
                />
              </div>

            </div>

            {/* Right Column: Decisions, Store, Upgrades marketplace & Log panel (4 cols) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              
              {/* Decision Box: Commands & Actions HUD */}
              <div className="bg-slate-900 border border-slate-700/80 rounded p-5 shadow-xl">
                <div className="border-b border-slate-800 pb-3 mb-4">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1 font-sans">
                    <CheckSquare size={14} className="text-amber-500" />
                    Pannello Scelte Chieftain
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Le tribù ordinano esattamente un'azione militare o civile per ciascun turno.</p>
                </div>

                {activeTribe.isAI ? (
                  /* AI Autopilot overlay */
                  <div className="bg-slate-950/60 border border-slate-800 p-6 rounded text-center flex flex-col items-center">
                    <div className="h-10 w-10 rounded bg-slate-900 border border-slate-800 flex items-center justify-center mb-3">
                      🤖
                    </div>
                    <h4 className="text-xs font-bold text-slate-300">Autopilota CPU IA Attivo</h4>
                    <p className="text-[10px] text-slate-550 mt-1 max-w-xs font-sans">
                      Il Capotribù {activeTribe.players.find(p=>p.id===activeTribe.chieftainId)?.name} sta valutando la propria mappa geopolitica...
                    </p>
                  </div>
                ) : activeEvent ? (
                  /* Suffering random unexpected event - Block operations and show exclusive Pass Turn btn */
                  <div className="bg-amber-950/25 border border-amber-500/40 p-5 rounded-lg text-center flex flex-col items-center relative animate-[pulse_3s_infinite] font-sans">
                    <div className="h-12 w-12 rounded-full bg-amber-500/10 border border-amber-550/30 flex items-center justify-center mb-3 text-xl">
                      🚨
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">Imprevisto in Corso</h4>
                    
                    <div className="mt-1 px-3 py-1 rounded border border-amber-500/30 bg-amber-950/50 text-xs font-bold" style={{ color: activeTribe.color }}>
                      Tribù Coinvolta: {activeTribe.name}
                    </div>

                    <p className="text-[11px] text-slate-200 mt-2.5 max-w-xs leading-relaxed font-semibold">
                      La tribù è vittima della sventura: <span className="text-amber-300 font-bold font-mono">"{activeEvent.title}"</span>. I canali commerciali e militari sono bloccati per gestire l'emergenza.
                    </p>

                    <p className="text-[10px] text-slate-400 mt-1 sm:mt-2 leading-relaxed">
                      Non puoi eseguire mosse di espansione, attacchi o acquisti di miglioramenti tecnologici in questo turno.
                    </p>
                    
                    <button
                      onClick={handlePassTurn}
                      id="btn-force-pass-event"
                      className="mt-6 w-full py-3.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-450 text-slate-950 font-black rounded text-xs uppercase tracking-widest transition duration-150 cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.25)] text-center flex items-center justify-center gap-1.5"
                    >
                      <span>Risolvi & Passa Turno</span>
                      <span>➡️</span>
                    </button>
                  </div>
                ) : (
                  /* Interactive Human Operations */
                  <div className="flex flex-col gap-2.5 font-sans">
                    
                    {/* Action 1: Expand territory */}
                    <button
                      onClick={handleStartOccupyMode}
                      disabled={activeTribe.resources.food < 3}
                      className={`w-full p-3 text-left rounded border select-none transition flex items-center justify-between cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        selectedAction === 'occupying'
                          ? 'border-emerald-500 bg-emerald-500/10 text-white shadow'
                          : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="font-extrabold text-xs flex items-center gap-1.5">
                          <span className="text-base font-sans">🌾</span>
                          Espandi Confini
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5">Occupare una cella neutrale adiacente</p>
                      </div>
                      <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase shrink-0">-3 Cibo</span>
                    </button>

                    {/* Action 2: Attack enemy territory */}
                    <button
                      onClick={handleStartAttackMode}
                      disabled={activeTribe.resources.food < 2}
                      className={`w-full p-3 text-left rounded border select-none transition flex items-center justify-between cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        selectedAction === 'attacking'
                          ? 'border-red-500 bg-red-500/10 text-white shadow'
                          : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="font-extrabold text-xs flex items-center gap-1.5">
                          <span className="text-base font-sans">⚔️</span>
                          Dichiara Assalto
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5">Attacca territorio nemico adiacente</p>
                      </div>
                      <span className="bg-red-500/15 text-red-400 border border-red-500/20 text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase shrink-0">-2 Cibo</span>
                    </button>

                    {/* Action 2.5: Colpo di Stato */}
                    <button
                      onClick={() => setIsCoupActive(true)}
                      className="w-full p-3 text-left rounded border select-none transition flex items-center justify-between cursor-pointer border-slate-800 bg-slate-950/40 text-slate-300 hover:border-red-500/50 hover:bg-slate-900/40"
                    >
                      <div>
                        <div className="font-extrabold text-xs flex items-center gap-1.5 text-red-500">
                          <span className="text-base font-sans">🔥</span>
                          Colpo di Stato
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5">Scatena una ribellione interna per rimpiazzare il Capotribù con dadi virtuali</p>
                      </div>
                      <span className="bg-red-500/15 text-red-400 border border-red-500/20 text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase shrink-0">Ribellione</span>
                    </button>

                    {/* Decade buys info */}
                    <div className="bg-slate-950 p-2 border border-slate-800 rounded text-center text-[10px] text-slate-500 font-mono">
                      Miglioramenti: <strong className="text-amber-500">{activeTribe.improvementsBoughtThisDecade} / 3</strong> nel decennio corrente.
                      <span className="block text-[8px] text-slate-600 mt-0.5 font-sans font-bold uppercase tracking-wider">Regola: Max 1 per turno, Max 3 ogni 10 turni (Decennio)</span>
                    </div>

                    {/* Action 3 & 4: Marketplace for developments buy */}
                    <div className="space-y-1.5">
                      <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">MIGLIORAMENTI AL MERCATO CORRENTE:</p>
                      
                      {activeTribe.improvementsBoughtThisDecade >= 3 ? (
                        <div className="text-[10px] p-2 bg-slate-950 border border-slate-800 rounded italic text-slate-600 text-center">
                          Limite acquisti raggiunto per questo decennio! Attendi il prossimo rintocco di 10 turni.
                        </div>
                      ) : (
                        <div className="space-y-1 max-h-[160px] overflow-y-auto pr-1">
                          {improvementsPool
                            .filter(imp => !imp.exclusiveTo || imp.exclusiveTo === activeTribe.name)
                            .map((imp) => {
                              const alreadyOwned = activeTribe.improvements.some(owned => owned.id === imp.id);
                              const canAfford = 
                                activeTribe.resources.gold >= imp.cost.gold &&
                                activeTribe.resources.metal >= imp.cost.metal &&
                                activeTribe.resources.stone >= imp.cost.stone;

                              return (
                                <button
                                  key={imp.id}
                                  disabled={alreadyOwned || !canAfford}
                                  onClick={() => handleBuyImprovement(imp)}
                                  className={`w-full p-2 rounded border text-left flex items-start justify-between gap-2.5 transition leading-tight ${
                                    alreadyOwned
                                      ? 'bg-slate-950 border-slate-850 opacity-20 cursor-default'
                                      : canAfford
                                        ? 'bg-slate-900 border-slate-800 hover:border-amber-500/30'
                                        : 'bg-slate-950 border-slate-950 opacity-40 cursor-not-allowed'
                                  }`}
                                >
                                  <div className="truncate flex-1">
                                    <div className="flex items-center gap-1.5">
                                      {imp.exclusiveTo && (
                                        <span className="text-[7px] bg-amber-500/20 text-amber-500 px-1 py-0.5 rounded font-mono font-extrabold uppercase tracking-wider border border-amber-500/30 shrink-0">
                                          ★ Univalente
                                        </span>
                                      )}
                                      <h4 className={`text-xs font-extrabold truncate ${alreadyOwned ? 'line-through text-slate-600' : 'text-slate-200'}`}>
                                        {imp.name}
                                      </h4>
                                    </div>
                                    <p className="text-[9px] text-slate-500 truncate mt-0.5">{imp.description}</p>
                                  </div>

                                <div className="flex flex-col items-end shrink-0 text-[10px] font-mono leading-none">
                                  <span className="font-bold text-amber-500 mb-0.5">+{imp.bonus} Pt</span>
                                  <span className="text-[9px] text-slate-400">
                                    {imp.cost.gold > 0 && `🪙${imp.cost.gold} `}
                                    {imp.cost.metal > 0 && `🔩${imp.cost.metal} `}
                                    {imp.cost.stone > 0 && `🪨${imp.cost.stone} `}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Passive Skip button */}
                    <button
                      onClick={handlePassTurn}
                      id="btn-pass-turn"
                      className="mt-2 w-full py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded text-xs font-semibold uppercase tracking-wider transition cursor-pointer select-none text-center"
                    >
                      Consolida Turno (Riposo e Passa)
                    </button>

                  </div>
                )}
              </div>

              {/* Campaign transaction logs feed */}
              <div className="flex-1 min-h-[300px]">
                <LogPanel logs={logs} />
              </div>

            </div>

          </div>

          {/* 3.5 INTERACTIVE EVENT CHOICE MODAL */}
          {activeInteractiveEvent && activeTribe && (
            <InteractiveEventModal
              activeEvent={activeInteractiveEvent}
              tribe={activeTribe}
              onSelectChoice={handleResolveInteractiveChoice}
            />
          )}

          {/* 3.6 COUP D'ETAT ACTIVE MODAL */}
          {isCoupActive && activeTribe && (
            <CoupDetatModal
              tribe={activeTribe}
              opposingTribes={tribes.filter(t => t.id !== activeTribe.id && t.isActive)}
              onCoupComplete={handleCoupComplete}
              onCancel={() => setIsCoupActive(false)}
            />
          )}

          {/* 4. ACTIVE ENCOUNTER MODAL DADOS */}
          {gameState === 'dice_battle' && activeBattle && (
            <DiceBattle
              attacker={tribes.find(t=>t.id===activeBattle.attackerId)!}
              defender={tribes.find(t=>t.id===activeBattle.defenderId)!}
              attackerBonus={getMilitaryBonusRef(tribes.find(t=>t.id===activeBattle.attackerId)!)}
              defenderBonus={getMilitaryBonusRef(tribes.find(t=>t.id===activeBattle.defenderId)!)}
              onBattleComplete={handleBattleCompleted}
            />
          )}

          {/* 5. LOSER NOMINATION INTERACTIVE MODAL */}
          {gameState === 'decision_surrender' && battleResult && (
            <ChieftainDecisionModal
              winnerTribe={tribes.find(t=>t.id===battleResult.winnerId)!}
              loserTribe={tribes.find(t=>t.id===battleResult.loserId)!}
              decisionType="surrender"
              onOptionSelected={handleSurrenderNominated}
            />
          )}

          {/* 6. WINNER CATCH PLAYER INTERACTIVE MODAL */}
          {gameState === 'decision_steal' && battleResult && (
            <ChieftainDecisionModal
              winnerTribe={tribes.find(t=>t.id===battleResult.winnerId)!}
              loserTribe={tribes.find(t=>t.id===battleResult.loserId)!}
              decisionType="steal"
              onOptionSelected={handleStealCompleted}
            />
          )}

        </div>
      )}

      {/* 7. END OF ROUND LEADERBOARDS SCORE CARD SUMMARY */}
      {gameState === 'score_summary' && (
        <ScoreBoard
          tribes={tribes}
          cells={cells}
          currentTurn={currentTurn}
          maxTurns={maxTurns}
          onNextTurnReady={handleProceedToNextRound}
          isGameOver={false}
        />
      )}

      {/* 8. GAME OVER TOTAL VICTORY SCREEN */}
      {gameState === 'game_over' && (
        <ScoreBoard
          tribes={tribes}
          cells={cells}
          currentTurn={currentTurn}
          maxTurns={maxTurns}
          onNextTurnReady={() => {}}
          isGameOver={true}
        />
      )}

    </div>
  );
}
