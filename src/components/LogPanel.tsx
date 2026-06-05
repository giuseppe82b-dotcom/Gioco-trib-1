import React, { useState } from 'react';
import { GameLog } from '../types';
import { Scroll, Flag, Swords, Shield, Star, AlertTriangle, Cpu } from 'lucide-react';

interface LogPanelProps {
  logs: GameLog[];
}

export default function LogPanel({ logs }: LogPanelProps) {
  const [filter, setFilter] = useState<GameLog['type'] | 'all'>('all');

  const filteredLogs = logs.filter((log) => {
    if (filter === 'all') return true;
    return log.type === filter;
  });

  const getLogIcon = (type: GameLog['type']) => {
    switch (type) {
      case 'battle':
        return <Swords size={12} className="text-red-400" />;
      case 'event':
        return <AlertTriangle size={12} className="text-amber-400" />;
      case 'improvement':
        return <Star size={12} className="text-cyan-400" />;
      case 'turn':
        return <Scroll size={12} className="text-purple-400" />;
      default:
        return <Flag size={12} className="text-neutral-400" />;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded p-4 flex flex-col h-full shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5 font-sans">
          <Scroll size={14} className="text-amber-500" />
          Annali della Campagna
        </h3>
        <span className="px-2 py-0.5 bg-slate-950 text-slate-550 rounded text-[9px] font-mono leading-none">
          {logs.length} totali
        </span>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1 mb-3">
        {(['all', 'turn', 'battle', 'event', 'improvement', 'info'] as const).map((tab) => {
          const isActive = filter === tab;
          let label = tab === 'all' ? 'Tutti' :
                      tab === 'turn' ? 'Turni' :
                      tab === 'battle' ? 'Battaglie' :
                      tab === 'event' ? 'Imprevisti' :
                      tab === 'improvement' ? 'Scienze' : 'Sistemi';

          return (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-2 py-1 text-[10px] font-bold font-sans rounded transition border cursor-pointer select-none leading-none ${
                isActive
                  ? 'bg-amber-500/10 border-amber-500/35 text-amber-500'
                  : 'bg-slate-950 border-slate-800 text-slate-550 hover:text-slate-300'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Logs Container List */}
      <div className="relative flex-1 bg-slate-950/40 rounded border border-slate-800 overflow-y-auto max-h-[280px] md:max-h-none p-3 scrollbar-thin scrollbar-thumb-slate-800">
        {filteredLogs.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-xs italic text-slate-650 font-mono">
            Nessun evento registrato per questo filtro.
          </div>
        ) : (
          <div className="space-y-1.5">
            {[...filteredLogs].reverse().map((log) => (
              <div
                key={log.id}
                id={`game-log-${log.id}`}
                className="p-2 border border-slate-800 bg-slate-950/20 rounded flex items-start gap-2 text-[11px] leading-relaxed transition hover:border-slate-700"
              >
                {/* Channel Icon */}
                <span className="mt-0.5 shrink-0 bg-slate-950 p-1 rounded">
                  {getLogIcon(log.type)}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span 
                      style={{ color: log.color }} 
                      className="font-bold cursor-help truncate max-w-[120px]"
                    >
                      {log.tribeName}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-slate-650">
                      T{log.turn}
                    </span>
                  </div>
                  <p className="text-slate-300 mt-0.5 whitespace-pre-wrap">{log.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
