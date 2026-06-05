import React from 'react';
import { MapCell, Tribe } from '../types';
import { TRIBE_TEMPLATES } from '../data';

interface GameBoardProps {
  cells: MapCell[];
  tribes: Tribe[];
  activeTribeId: string | null;
  mode: 'idle' | 'occupying' | 'attacking';
  onCellClick: (cell: MapCell) => void;
}

export default function GameBoard({ cells, tribes, activeTribeId, mode, onCellClick }: GameBoardProps) {
  const activeTribe = tribes.find(t => t.id === activeTribeId);

  // Helper to check if two cells are adjacent (8-way grid connectivity)
  const isAdjacent = (cell1: MapCell, cell2: MapCell) => {
    const rDiff = Math.abs(cell1.row - cell2.row);
    const cDiff = Math.abs(cell1.col - cell2.col);
    return (rDiff <= 1 && cDiff <= 1) && !(rDiff === 0 && cDiff === 0);
  };

  // Helper to determine if a cell is adjacent to ANY cell owned by the active tribe
  const isAdjacentToOwned = (cell: MapCell) => {
    if (!activeTribeId) return false;
    const ownedCells = cells.filter(c => c.occupiedByTribeId === activeTribeId);
    return ownedCells.some(owned => isAdjacent(owned, cell));
  };

  // Check if a cell is an action target
  const getCellStatus = (cell: MapCell): 'none' | 'selectable_occupy' | 'selectable_attack' => {
    if (mode === 'idle') return 'none';

    // Must be adjacent to owned land
    if (!isAdjacentToOwned(cell)) return 'none';

    if (mode === 'occupying') {
      // Cell must be neutral
      if (cell.occupiedByTribeId === null) {
        return 'selectable_occupy';
      }
    } else if (mode === 'attacking') {
      // Cell must belong to another active tribe
      if (cell.occupiedByTribeId !== null && cell.occupiedByTribeId !== activeTribeId) {
        const ownerOfTarget = tribes.find(t => t.id === cell.occupiedByTribeId);
        if (ownerOfTarget && ownerOfTarget.isActive) {
          return 'selectable_attack';
        }
      }
    }

    return 'none';
  };

  // Match cell color based on occupant
  const getCellTribeColorAndDetails = (cell: MapCell) => {
    if (!cell.occupiedByTribeId) return null;
    const tribe = tribes.find(t => t.id === cell.occupiedByTribeId);
    if (!tribe || !tribe.isActive) return null;

    const template = TRIBE_TEMPLATES.find(t => t.name.startsWith(tribe.name.split(' ')[0]));
    return {
      color: tribe.color,
      emoji: template?.bannerEmoji || '⛺',
      shortName: tribe.name.substring(0, 3).toUpperCase()
    };
  };

  // Get resource styling and emoji
  const getResourceRender = (resource: MapCell['resource']) => {
    switch (resource) {
      case 'food':
        return { emoji: '🌾', text: 'Cibo', colorClass: 'text-emerald-400' };
      case 'gold':
        return { emoji: '🪙', text: 'Oro', colorClass: 'text-amber-400' };
      case 'metal':
        return { emoji: '🔩', text: 'Metallo', colorClass: 'text-cyan-400' };
      case 'stone':
        return { emoji: '🪨', text: 'Pietra', colorClass: 'text-neutral-400' };
      default:
        return null;
    }
  };

  return (
    <div id="game-board-container" className="flex flex-col items-center select-none bg-slate-900/80 border border-slate-700/80 p-4 md:p-5 rounded shadow-xl w-full">
      {/* Table grid layout 10x10 */}
      <div className="overflow-auto max-w-full p-2 bg-slate-950/60 rounded border border-slate-850">
        <div className="grid grid-cols-10 gap-1 min-w-[480px] md:min-w-[540px]">
          {cells.map((cell) => {
            const occupant = getCellTribeColorAndDetails(cell);
            const resource = getResourceRender(cell.resource);
            const status = getCellStatus(cell);

            // Conditional Border & Background Styles
            let borderStyle = 'border-slate-800';
            let bgStyle = 'bg-slate-800/20 hover:bg-slate-700/30';
            let cursorStyle = 'cursor-default';

            if (occupant) {
              borderStyle = `border-2 shadow-sm`;
              bgStyle = `bg-slate-950/40`;
            }

            if (status === 'selectable_occupy') {
              borderStyle = 'border-emerald-500 border-2 shadow-[0_0_6px_rgba(16,185,129,0.3)]';
              bgStyle = 'bg-emerald-500/10 hover:bg-emerald-500/20 animate-pulse';
              cursorStyle = 'cursor-pointer scale-[1.01] transition-all duration-150';
            } else if (status === 'selectable_attack') {
              borderStyle = 'border-rose-500 border-2 shadow-[0_0_6px_rgba(244,63,94,0.4)]';
              bgStyle = 'bg-rose-500/10 hover:bg-rose-500/20';
              cursorStyle = 'cursor-pointer scale-[1.01] transition-all duration-150';
            }

            return (
              <div
                key={`cell-${cell.row}-${cell.col}`}
                id={`cell-${cell.row}-${cell.col}`}
                onClick={() => (status !== 'none') && onCellClick(cell)}
                style={occupant ? { borderColor: occupant.color } : {}}
                className={`relative aspect-square w-11 h-11 md:w-12 md:h-12 rounded flex flex-col items-center justify-center transition border ${bgStyle} ${borderStyle} ${cursorStyle} group`}
              >
                {/* Coordinates (Only visible on hover) */}
                <div className="absolute top-[1px] left-[2px] text-[7px] text-slate-600 font-mono hidden md:block">
                  {cell.row},{cell.col}
                </div>

                {/* Tribe Banner / Occupant Indicator */}
                {occupant && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                    <span className="text-lg md:text-xl">{occupant.emoji}</span>
                  </div>
                )}

                {/* Resource Indicator */}
                {resource && (
                  <div className={`z-10 text-center font-bold filter drop-shadow flex flex-col items-center ${occupant ? 'mt-[-1px]' : ''}`}>
                    <span className="text-base md:text-lg">
                      {resource.emoji}
                    </span>
                  </div>
                )}

                {/* Mini owner badge */}
                {occupant && (
                  <div 
                    style={{ backgroundColor: occupant.color }}
                    className="absolute bottom-[2px] px-1 rounded-[2px] text-[7px] md:text-[8px] text-slate-950 font-black font-mono tracking-wider scale-[0.85] z-10 shadow"
                  >
                    {occupant.shortName}
                  </div>
                )}

                {/* Grid Overlay Tooltip */}
                <div className="absolute bottom-[105%] left-1/2 transform -translate-x-1/2 bg-slate-950 border border-slate-800 text-slate-200 text-[10px] py-1 px-2 rounded pointer-events-none opacity-0 group-hover:opacity-100 transition z-30 shadow-xl whitespace-nowrap">
                  <div className="font-bold flex items-center gap-1">
                    {occupant ? `Territorio ${tribes.find(t=>t.id===cell.occupiedByTribeId)?.name.split(' ')[0]}` : "Cella Neutrale"}
                    <span>({cell.row}, {cell.col})</span>
                  </div>
                  {resource && (
                    <div className="text-amber-400 mt-0.5 font-sans">
                      Risorsa: <strong className={resource.colorClass}>{resource.text} (+2/turno)</strong>
                    </div>
                  )}
                  {!resource && <div className="text-slate-500 font-sans font-medium">Risorsa standard (+1 Oro/turno)</div>}
                  {status === 'selectable_occupy' && <div className="text-emerald-400 font-bold mt-1 font-sans">Clicca per OCCUPARE (-3 Cibo)</div>}
                  {status === 'selectable_attack' && <div className="text-rose-400 font-bold mt-1 font-sans">Clicca per ATTACCARE!</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend below the Board */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-3.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
        <div className="flex items-center gap-1 bg-slate-950/65 px-2.5 py-1 rounded border border-slate-800">
          <span>🌾 Cibo</span>
        </div>
        <div className="flex items-center gap-1 bg-slate-950/65 px-2.5 py-1 rounded border border-slate-800">
          <span>🪙 Oro</span>
        </div>
        <div className="flex items-center gap-1 bg-slate-950/65 px-2.5 py-1 rounded border border-slate-800">
          <span>🔩 Metallo</span>
        </div>
        <div className="flex items-center gap-1 bg-slate-950/65 px-2.5 py-1 rounded border border-slate-800">
          <span>🪨 Pietra</span>
        </div>
      </div>
    </div>
  );
}
