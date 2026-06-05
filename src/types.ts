export interface Player {
  id: string;
  name: string;
  role?: string;
  isChieftain: boolean;
}

export interface Resources {
  food: number;   // Survivor points / survival
  gold: number;   // Gold points
  metal: number;  // Used to buy military improvements
  stone: number;  // Used to buy civil/tech improvements
}

export interface Improvement {
  id: string;
  name: string;
  type: 'tech' | 'military';
  cost: {
    gold: number;
    metal: number;
    stone: number;
  };
  bonus: number; // Value added to dice or score
  description: string;
  exclusiveTo?: string; // Tribe ID or name mapping
}

export interface MapCell {
  row: number;
  col: number;
  resource: 'food' | 'gold' | 'metal' | 'stone' | null;
  occupiedByTribeId: string | null;
}

export interface Tribe {
  id: string;
  name: string;
  color: string;
  players: Player[];
  chieftainId: string | null;
  resources: Resources;
  improvements: Improvement[];
  improvementsBoughtThisDecade: number; // Max 3 every 10 turns
  score: number;
  isAI: boolean;
  isActive: boolean; // still has players & at least one cell
  skippedTurnsCount: number; // e.g. from earthquake
  morale: number; // Morale level from 0 to 100
  stability: number; // Political stability level from 0 to 100
  eventsSufferedCount?: number; // Total number of random events suffered for balancing
}

export interface GameLog {
  id: string;
  turn: number;
  tribeId: string;
  tribeName: string;
  color: string;
  message: string;
  type: 'info' | 'battle' | 'improvement' | 'event' | 'turn';
}

